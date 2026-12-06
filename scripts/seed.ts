import { randomUUID } from "node:crypto";
import { hash } from "argon2";
import pg from "pg";
import {
  caloriesForDay,
  currentWeek,
  emptyWeek,
  type Meal,
} from "../src/lib/plans";

async function main() {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.ALLOW_SYNTHETIC_SEED !== "yes"
  )
    throw new Error(
      "Synthetic seed requires ALLOW_SYNTHETIC_SEED=yes outside production",
    );
  if (
    !process.env.DATABASE_URL ||
    !process.env.DEMO_PASSWORD ||
    process.env.DEMO_PASSWORD.length < 12
  )
    throw new Error(
      "DATABASE_URL and a synthetic DEMO_PASSWORD (12+ characters) are required",
    );
  const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO business(id,name) VALUES ('demo-business','The Coaching Studio') ON CONFLICT DO NOTHING",
    );
    const password = await hash(process.env.DEMO_PASSWORD);
    for (const [id, name, email, role] of [
      ["demo-coach", "Coach Alex", "coach@example.test", "coach"],
      ["demo-client", "Client Sam", "client@example.test", "client"],
    ]) {
      await client.query(
        'INSERT INTO "user" (id,name,email,role,"businessId") VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING',
        [id, name, email, role, "demo-business"],
      );
      await client.query(
        'INSERT INTO account (id,"accountId","providerId","userId",password) VALUES ($1,$2,$3,$4,$5) ON CONFLICT ("providerId","accountId") DO NOTHING',
        [`account-${id}`, id, "credential", id, password],
      );
    }
    for (const [name, serving, calories] of [
      ["Oats", "½ cup", 150],
      ["Greek yogurt", "1 cup", 130],
      ["Brown rice", "1 cup cooked", 215],
      ["Dal", "1 cup", 180],
      ["Banana", "1 medium", 105],
    ]) {
      await client.query(
        "INSERT INTO food (id,business_id,name,serving,calories) SELECT $1,$2,$3,$4,$5 WHERE NOT EXISTS (SELECT 1 FROM food WHERE business_id=$2 AND name=$3)",
        [randomUUID(), "demo-business", name, serving, calories],
      );
    }
    const planId = randomUUID();
    const inserted = await client.query(
      "INSERT INTO meal_plan(id,business_id,client_id,week_start,current_version) VALUES($1,$2,$3,$4,1) ON CONFLICT (business_id,client_id,week_start) DO NOTHING RETURNING id",
      [planId, "demo-business", "demo-client", currentWeek()],
    );
    if (inserted.rowCount) {
      const foods = await client.query<{
        id: string;
        name: string;
        serving: string;
        calories: number;
      }>(
        "SELECT id,name,serving,calories FROM food WHERE business_id=$1 AND name=ANY($2::text[])",
        ["demo-business", ["Oats", "Dal", "Banana"]],
      );
      const byName = new Map(foods.rows.map((food) => [food.name, food]));
      const days = emptyWeek();
      for (const [index, name, type] of [
        [0, "Oats", "Breakfast"],
        [0, "Dal", "Lunch"],
        [1, "Banana", "Snack"],
      ] as const) {
        const food = byName.get(name);
        if (!food) throw new Error("Synthetic food missing");
        const meal: Meal = {
          ...food,
          id: randomUUID(),
          foodId: food.id,
          type,
          quarters: 4,
        };
        days[index].meals.push(meal);
      }
      days[0].workouts.push({
        id: randomUUID(),
        exercise: "Bodyweight squats",
        sets: 3,
        reps: 10,
        notes: "Move at your own pace",
      });
      days[1].workouts.push({
        id: randomUUID(),
        exercise: "Standing lunges",
        sets: 3,
        reps: 8,
        notes: "",
      });
      for (const day of days) day.total = caloriesForDay(day.meals);
      await client.query(
        "INSERT INTO plan_version(id,plan_id,version,days) VALUES($1,$2,1,$3)",
        [randomUUID(), planId, JSON.stringify(days)],
      );
      await client.query(
        "INSERT INTO share_grant(plan_id,version,status) VALUES($1,1,'active')",
        [planId],
      );
    }
    await client.query("COMMIT");
    console.log(
      "Synthetic coach, client, foods and sample week created. No real data was used.",
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await db.end();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
