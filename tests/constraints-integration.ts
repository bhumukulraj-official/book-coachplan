import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";

async function main() {
  const database = process.env.TEST_DATABASE_URL;
  if (
    process.env.ALLOW_SYNTHETIC_TESTS !== "yes" ||
    !database ||
    !["127.0.0.1", "localhost"].includes(new URL(database).hostname)
  )
    throw new Error("Disposable loopback test configuration required");
  const pool = new pg.Pool({ connectionString: database });
  const business = randomUUID(),
    coach = randomUUID(),
    client = randomUUID(),
    other = randomUUID(),
    plan = randomUUID(),
    version = randomUUID(),
    mealId = randomUUID(),
    food = randomUUID();
  try {
    await pool.query("INSERT INTO business(id,name) VALUES($1,$2)", [
      business,
      "Synthetic",
    ]);
    for (const [id, role] of [
      [coach, "coach"],
      [client, "client"],
      [other, "client"],
    ])
      await pool.query(
        'INSERT INTO "user"(id,name,email,role,"businessId") VALUES($1,$2,$3,$4,$5)',
        [id, "Synthetic", `${id}@example.test`, role, business],
      );
    await pool.query(
      "INSERT INTO food(id,business_id,name,serving,calories) VALUES($1,$2,$3,$4,$5)",
      [food, business, "Synthetic food", "one serving", 100],
    );
    await pool.query(
      "INSERT INTO meal_plan(id,business_id,client_id,week_start,current_version) VALUES($1,$2,$3,$4,1)",
      [plan, business, client, "2026-12-07"],
    );
    const days = Array.from({ length: 7 }, () => ({
      meals: [],
      workouts: [],
      total: 0,
    }));
    days[0] = {
      meals: [
        {
          id: mealId,
          foodId: food,
          name: "Synthetic food",
          serving: "one serving",
          calories: 100,
          quarters: 4,
          type: "Breakfast",
        },
      ] as never[],
      workouts: [],
      total: 100,
    };
    await pool.query(
      "INSERT INTO plan_version(id,plan_id,version,days) VALUES($1,$2,1,$3)",
      [version, plan, JSON.stringify(days)],
    );
    await assert.rejects(
      pool.query("UPDATE plan_version SET days=$1 WHERE id=$2", [
        JSON.stringify(days),
        version,
      ]),
      "snapshots must be immutable",
    );
    await assert.rejects(
      pool.query("DELETE FROM food WHERE id=$1", [food]),
      "food referenced by a snapshot cannot be deleted",
    );
    await assert.rejects(
      pool.query(
        "INSERT INTO meal_log(id,client_id,plan_version_id,meal_id,done) VALUES($1,$2,$3,$4,true)",
        [randomUUID(), other, version, mealId],
      ),
      "another client cannot own a log for this version",
    );
    await assert.rejects(
      pool.query(
        "INSERT INTO meal_log(id,client_id,plan_version_id,meal_id,done) VALUES($1,$2,$3,$4,true)",
        [randomUUID(), client, version, randomUUID()],
      ),
      "meal must exist in version",
    );
    const badDays = structuredClone(days);
    badDays[0].total = 99;
    await assert.rejects(
      pool.query(
        "INSERT INTO plan_version(id,plan_id,version,days) VALUES($1,$2,2,$3)",
        [randomUUID(), plan, JSON.stringify(badDays)],
      ),
      "incorrect day total must be rejected",
    );
    console.log(
      "PASS: immutable snapshots, scoped logs and saved total constraints",
    );
  } finally {
    await pool.query("DELETE FROM meal_log WHERE client_id=ANY($1::text[])", [
      [client, other],
    ]);
    await pool.query("DELETE FROM plan_version WHERE plan_id=$1", [plan]);
    await pool.query("DELETE FROM meal_plan WHERE id=$1", [plan]);
    await pool.query("DELETE FROM food WHERE business_id=$1", [business]);
    await pool.query('DELETE FROM "user" WHERE "businessId"=$1', [business]);
    await pool.query("DELETE FROM business WHERE id=$1", [business]);
    await pool.end();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
