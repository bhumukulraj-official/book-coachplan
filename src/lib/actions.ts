"use server";

import { randomUUID } from "node:crypto";
import { hash, verify } from "argon2";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "./db";
import { once } from "./idempotency";
import { requireActor, type Actor } from "./session";
import {
  caloriesForDay,
  currentWeek,
  emptyWeek,
  foodSchema,
  mealTypes,
  parseQuarters,
  workoutSchema,
  type Week,
} from "./plans";
import type pg from "pg";

async function requireMutationActor(
  role?: Actor["role"],
  allowPasswordChange = false,
): Promise<Actor> {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!origin || !host) throw new Error("Invalid request origin");
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new Error("Invalid request origin");
  }
  if (originHost !== host) throw new Error("Invalid request origin");
  return requireActor(role, allowPasswordChange);
}
function value(form: FormData, key: string): string {
  return String(form.get(key) ?? "");
}
async function audit(
  client: pg.PoolClient,
  actor: Actor,
  action: string,
  resource: string,
) {
  await client.query(
    "INSERT INTO audit_entry(id,actor_id,business_id,action,resource_id,outcome) VALUES($1,$2,$3,$4,$5,$6)",
    [randomUUID(), actor.id, actor.businessId, action, resource, "success"],
  );
}
async function transaction<T>(
  callback: (client: pg.PoolClient) => Promise<T>,
): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function saveFood(form: FormData) {
  const actor = await requireMutationActor("coach");
  const parsed = foodSchema.safeParse({
    name: value(form, "name"),
    serving: value(form, "serving"),
    calories: value(form, "calories"),
  });
  if (!parsed.success) redirect("/coach/foods?error=invalid");
  const id = value(form, "id");
  const result = await transaction(async (client) => {
    if (id) {
      const updated = await client.query(
        "UPDATE food SET name=$1,serving=$2,calories=$3,version=version+1,updated_at=now() WHERE id=$4 AND business_id=$5 AND version=$6 RETURNING id",
        [
          parsed.data.name,
          parsed.data.serving,
          parsed.data.calories,
          id,
          actor.businessId,
          Number(value(form, "version")),
        ],
      );
      if (!updated.rowCount) return "stale";
      await audit(client, actor, "food.edit", id);
      return "saved";
    }
    return once(
      client,
      actor.id,
      value(form, "idempotencyKey"),
      "food.create",
      [parsed.data.name, parsed.data.serving, String(parsed.data.calories)],
      async () => {
        const foodId = randomUUID();
        await client.query(
          "INSERT INTO food(id,business_id,name,serving,calories) VALUES($1,$2,$3,$4,$5)",
          [
            foodId,
            actor.businessId,
            parsed.data.name,
            parsed.data.serving,
            parsed.data.calories,
          ],
        );
        await audit(client, actor, "food.create", foodId);
        return "saved";
      },
    );
  });
  revalidatePath("/coach/foods");
  redirect(
    result === "saved"
      ? "/coach/foods?saved=1"
      : `/coach/foods?error=${result}`,
  );
}
export async function setFoodActive(form: FormData) {
  const actor = await requireMutationActor("coach");
  const id = value(form, "id");
  const active = value(form, "active") === "true";
  const changed = await transaction(async (client) => {
    const result = await client.query(
      "UPDATE food SET active=$1,version=version+1,updated_at=now() WHERE id=$2 AND business_id=$3 AND version=$4 RETURNING id",
      [active, id, actor.businessId, Number(value(form, "version"))],
    );
    if (result.rowCount)
      await audit(
        client,
        actor,
        active ? "food.activate" : "food.deactivate",
        id,
      );
    return result.rowCount;
  });
  revalidatePath("/coach/foods");
  redirect(changed ? "/coach/foods?saved=1" : "/coach/foods?error=stale");
}
export async function deleteFood(form: FormData) {
  const actor = await requireMutationActor("coach");
  const id = value(form, "id");
  const version = Number(value(form, "version"));
  const result = await transaction(async (client) => {
    const food = await client.query(
      "SELECT id FROM food WHERE id=$1 AND business_id=$2 AND version=$3 FOR UPDATE",
      [id, actor.businessId, version],
    );
    if (!food.rowCount) return "stale";
    const refs = await client.query(
      "SELECT 1 FROM snapshot_food_ref WHERE food_id=$1 AND business_id=$2 LIMIT 1",
      [id, actor.businessId],
    );
    if (refs.rowCount) return "referenced";
    await client.query("DELETE FROM food WHERE id=$1 AND business_id=$2", [
      id,
      actor.businessId,
    ]);
    await audit(client, actor, "food.delete", id);
    return "saved";
  });
  revalidatePath("/coach/foods");
  redirect(
    result === "saved"
      ? "/coach/foods?saved=1"
      : `/coach/foods?error=${result}`,
  );
}
export async function createClient(form: FormData) {
  const actor = await requireMutationActor("coach");
  const name = value(form, "name").trim(),
    email = value(form, "email").trim().toLowerCase(),
    password = value(form, "password");
  if (
    !name ||
    name.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 12 ||
    password.length > 128
  )
    redirect("/coach/clients?error=invalid");
  let result = "save";
  try {
    result = await transaction((client) =>
      once(
        client,
        actor.id,
        value(form, "idempotencyKey"),
        "client.create",
        [name, email, password],
        async () => {
          const id = randomUUID();
          const passwordHash = await hash(password);
          await client.query(
            'INSERT INTO "user"(id,name,email,role,"businessId","mustChangePassword") VALUES($1,$2,$3,$4,$5,true)',
            [id, name, email, "client", actor.businessId],
          );
          await client.query(
            'INSERT INTO account(id,"accountId","providerId","userId",password) VALUES($1,$2,$3,$4,$5)',
            [randomUUID(), id, "credential", id, passwordHash],
          );
          await audit(client, actor, "client.create", id);
          return "saved";
        },
      ),
    );
  } catch {
    result = "save";
  }
  revalidatePath("/coach/clients");
  redirect(
    result === "saved"
      ? "/coach/clients?saved=1"
      : `/coach/clients?error=${result}`,
  );
}
export async function deactivateClient(form: FormData) {
  const actor = await requireMutationActor("coach");
  const id = value(form, "id");
  await transaction(async (client) => {
    const result = await client.query(
      'UPDATE "user" SET active=false WHERE id=$1 AND "businessId"=$2 AND role=$3 RETURNING id',
      [id, actor.businessId, "client"],
    );
    if (result.rowCount) {
      await client.query(
        "SELECT id FROM meal_plan WHERE client_id=$1 AND business_id=$2 FOR UPDATE",
        [id, actor.businessId],
      );
      await client.query('DELETE FROM session WHERE "userId"=$1', [id]);
      await client.query(
        "UPDATE share_grant SET status='revoked',revoked_at=now() WHERE plan_id IN (SELECT id FROM meal_plan WHERE client_id=$1 AND business_id=$2)",
        [id, actor.businessId],
      );
      await audit(client, actor, "client.deactivate", id);
    }
  });
  revalidatePath("/coach/clients");
  redirect("/coach/clients?saved=1");
}
export async function createPlan(form: FormData) {
  const actor = await requireMutationActor("coach");
  const clientId = value(form, "clientId");
  const week = currentWeek();
  const result = await transaction((client) =>
    once(
      client,
      actor.id,
      value(form, "idempotencyKey"),
      "plan.create",
      [clientId, week],
      async () => {
        const exists = await client.query(
          'SELECT id FROM "user" WHERE id=$1 AND "businessId"=$2 AND role=$3 AND active=true FOR UPDATE',
          [clientId, actor.businessId, "client"],
        );
        if (!exists.rowCount) return "notfound";
        const planId = randomUUID();
        const plan = await client.query(
          "INSERT INTO meal_plan(id,business_id,client_id,week_start,current_version) VALUES($1,$2,$3,$4,1) ON CONFLICT (business_id,client_id,week_start) DO NOTHING RETURNING id",
          [planId, actor.businessId, clientId, week],
        );
        if (plan.rowCount) {
          await client.query(
            "INSERT INTO plan_version(id,plan_id,version,days) VALUES($1,$2,1,$3)",
            [randomUUID(), planId, JSON.stringify(emptyWeek())],
          );
          await audit(client, actor, "plan.create", planId);
        }
        return "saved";
      },
    ),
  );
  if (result !== "saved") redirect(`/coach/clients?error=${result}`);
  revalidatePath(`/coach/plans/${clientId}`);
  redirect(`/coach/plans/${encodeURIComponent(clientId)}`);
}
export async function changePlan(form: FormData) {
  const actor = await requireMutationActor("coach");
  const clientId = value(form, "clientId");
  const path = `/coach/plans/${encodeURIComponent(clientId)}`;
  const dayIndex = Number(value(form, "day"));
  const expected = Number(value(form, "version"));
  const op = value(form, "op");
  if (
    !Number.isInteger(dayIndex) ||
    dayIndex < 0 ||
    dayIndex > 6 ||
    !Number.isInteger(expected)
  )
    redirect(`${path}?error=invalid`);
  const result = await transaction(async (client) => {
    const res = await client.query<{
      id: string;
      current_version: number;
      days: Week;
    }>(
      `SELECT p.id,p.current_version,v.days FROM meal_plan p JOIN plan_version v ON v.plan_id=p.id AND v.version=p.current_version WHERE p.client_id=$1 AND p.business_id=$2 AND p.week_start=$3 FOR UPDATE OF p`,
      [clientId, actor.businessId, currentWeek()],
    );
    const plan = res.rows[0];
    if (!plan || plan.current_version !== expected) return "stale";
    const days = plan.days;
    const day = days[dayIndex];
    if (op === "addMeal") {
      const quarters = parseQuarters(value(form, "quantity"));
      const type = value(form, "mealType");
      if (!quarters || !mealTypes.includes(type as (typeof mealTypes)[number]))
        return "invalid";
      const food = await client.query<{
        id: string;
        name: string;
        serving: string;
        calories: number;
      }>(
        "SELECT id,name,serving,calories FROM food WHERE id=$1 AND business_id=$2 AND active=true",
        [value(form, "foodId"), actor.businessId],
      );
      if (!food.rows[0] || day.meals.length >= 50) return "invalid";
      day.meals.push({
        ...food.rows[0],
        foodId: food.rows[0].id,
        id: randomUUID(),
        type: type as (typeof mealTypes)[number],
        quarters,
      });
    } else if (op === "editMeal") {
      const meal = day.meals.find((item) => item.id === value(form, "itemId"));
      const quarters = parseQuarters(value(form, "quantity"));
      const type = value(form, "mealType");
      if (
        !meal ||
        !quarters ||
        !mealTypes.includes(type as (typeof mealTypes)[number])
      )
        return "invalid";
      meal.quarters = quarters;
      meal.type = type as (typeof mealTypes)[number];
    } else if (op === "removeMeal") {
      const before = day.meals.length;
      day.meals = day.meals.filter((meal) => meal.id !== value(form, "itemId"));
      if (day.meals.length === before) return "stale";
    } else if (op === "addWorkout") {
      const parsed = workoutSchema.safeParse({
        exercise: value(form, "exercise"),
        sets: value(form, "sets"),
        reps: value(form, "reps"),
        notes: value(form, "notes"),
      });
      if (!parsed.success || day.workouts.length >= 50) return "invalid";
      day.workouts.push({ id: randomUUID(), ...parsed.data });
    } else if (op === "editWorkout") {
      const workout = day.workouts.find(
        (item) => item.id === value(form, "itemId"),
      );
      const parsed = workoutSchema.safeParse({
        exercise: value(form, "exercise"),
        sets: value(form, "sets"),
        reps: value(form, "reps"),
        notes: value(form, "notes"),
      });
      if (!workout || !parsed.success) return "invalid";
      Object.assign(workout, parsed.data);
    } else if (op === "removeWorkout") {
      const before = day.workouts.length;
      day.workouts = day.workouts.filter(
        (workout) => workout.id !== value(form, "itemId"),
      );
      if (before === day.workouts.length) return "stale";
    } else return "invalid";
    const ids = [
      ...new Set(days.flatMap((d) => d.meals.map((meal) => meal.foodId))),
    ];
    const foods = await client.query<{
      id: string;
      name: string;
      serving: string;
      calories: number;
    }>(
      "SELECT id,name,serving,calories FROM food WHERE business_id=$1 AND id=ANY($2::text[])",
      [actor.businessId, ids],
    );
    const byId = new Map(foods.rows.map((food) => [food.id, food]));
    for (const d of days) {
      for (const meal of d.meals) {
        const food = byId.get(meal.foodId);
        if (!food) return "invalid";
        meal.id = randomUUID();
        meal.name = food.name;
        meal.serving = food.serving;
        meal.calories = food.calories;
      }
      for (const workout of d.workouts) workout.id = randomUUID();
      d.total = caloriesForDay(d.meals);
    }
    await client.query(
      "INSERT INTO plan_version(id,plan_id,version,days) VALUES($1,$2,$3,$4)",
      [randomUUID(), plan.id, expected + 1, JSON.stringify(days)],
    );
    await client.query(
      "UPDATE meal_plan SET current_version=$1,updated_at=now() WHERE id=$2",
      [expected + 1, plan.id],
    );
    await audit(client, actor, "plan.edit", plan.id);
    return "saved";
  });
  revalidatePath(path);
  redirect(
    `${path}?${result === "saved" ? "saved=1" : `error=${result}`}#day-${dayIndex}`,
  );
}
export async function setShare(form: FormData) {
  const actor = await requireMutationActor("coach");
  const clientId = value(form, "clientId"),
    rawShare = value(form, "share");
  if (rawShare !== "true" && rawShare !== "false")
    redirect(`/coach/plans/${encodeURIComponent(clientId)}?error=invalid`);
  const share = rawShare === "true",
    version = Number(value(form, "version"));
  const result = await transaction(async (client) => {
    const active = await client.query(
      'SELECT id FROM "user" WHERE id=$1 AND "businessId"=$2 AND role=$3 AND active=true FOR UPDATE',
      [clientId, actor.businessId, "client"],
    );
    if (!active.rowCount) return "stale";
    const query = await client.query<{ id: string; current_version: number }>(
      "SELECT p.id,p.current_version FROM meal_plan p WHERE p.client_id=$1 AND p.business_id=$2 AND p.week_start=$3 FOR UPDATE",
      [clientId, actor.businessId, currentWeek()],
    );
    const plan = query.rows[0];
    if (!plan || plan.current_version !== version) return "stale";
    return once(
      client,
      actor.id,
      value(form, "idempotencyKey"),
      "plan.share",
      [clientId, String(version), rawShare],
      async () => {
        if (share)
          await client.query(
            "INSERT INTO share_grant(plan_id,version,status,granted_at,revoked_at) VALUES($1,$2,'active',now(),NULL) ON CONFLICT(plan_id) DO UPDATE SET version=$2,status='active',granted_at=now(),revoked_at=NULL",
            [plan.id, version],
          );
        else
          await client.query(
            "UPDATE share_grant SET status='revoked',revoked_at=now() WHERE plan_id=$1",
            [plan.id],
          );
        await audit(
          client,
          actor,
          share ? "plan.share" : "plan.revoke",
          plan.id,
        );
        return "saved";
      },
    );
  });
  revalidatePath(`/coach/plans/${clientId}`);
  revalidatePath("/client");
  redirect(
    `/coach/plans/${encodeURIComponent(clientId)}?${result === "saved" ? "saved=1" : `error=${result}`}`,
  );
}
export async function setMealLog(form: FormData) {
  const actor = await requireMutationActor("client");
  const target = value(form, "done"),
    note = value(form, "note").trim();
  if ((target !== "true" && target !== "false") || note.length > 200)
    redirect("/client?error=invalid");
  const result = await transaction(async (client) => {
    const active = await client.query(
      'SELECT id FROM "user" WHERE id=$1 AND "businessId"=$2 AND active=true FOR UPDATE',
      [actor.id, actor.businessId],
    );
    if (!active.rowCount) return "stale";
    const locked = await client.query<{ id: string }>(
      "SELECT id FROM meal_plan WHERE client_id=$1 AND business_id=$2 AND week_start=$3 FOR UPDATE",
      [actor.id, actor.businessId, currentWeek()],
    );
    if (!locked.rows[0]) return "stale";
    const result = await client.query<{
      id: string;
      version_id: string;
      days: Week;
    }>(
      `SELECT p.id,v.id AS version_id,v.days FROM meal_plan p JOIN share_grant g ON g.plan_id=p.id AND g.status='active' JOIN plan_version v ON v.plan_id=p.id AND v.version=g.version WHERE p.id=$1`,
      [locked.rows[0].id],
    );
    const plan = result.rows[0],
      mealId = value(form, "mealId");
    if (
      !plan ||
      plan.version_id !== value(form, "versionId") ||
      !plan.days.some((d) => d.meals.some((meal) => meal.id === mealId))
    )
      return "stale";
    return once(
      client,
      actor.id,
      value(form, "idempotencyKey"),
      "meal.log",
      [plan.version_id, mealId, target, note],
      async () => {
        await client.query(
          "INSERT INTO meal_log(id,client_id,plan_version_id,meal_id,done,note) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(client_id,plan_version_id,meal_id) DO UPDATE SET done=$5,note=$6,updated_at=now()",
          [
            randomUUID(),
            actor.id,
            plan.version_id,
            mealId,
            target === "true",
            note || null,
          ],
        );
        await audit(
          client,
          actor,
          target === "true" ? "meal.done" : "meal.undo",
          mealId,
        );
        return "saved";
      },
    );
  });
  revalidatePath("/client");
  redirect(result === "saved" ? "/client?saved=1" : `/client?error=${result}`);
}

export async function changePassword(form: FormData) {
  const actor = await requireMutationActor(undefined, true);
  const current = value(form, "currentPassword"),
    next = value(form, "newPassword"),
    confirm = value(form, "confirmPassword");
  if (
    !current ||
    next.length < 12 ||
    next.length > 128 ||
    next !== confirm ||
    next === current
  )
    redirect("/change-password?error=invalid");
  const changed = await transaction(async (client) => {
    const account = await client.query<{ id: string; password: string | null }>(
      'SELECT id,password FROM account WHERE "userId"=$1 AND "providerId"=$2 FOR UPDATE',
      [actor.id, "credential"],
    );
    if (
      !account.rows[0]?.password ||
      !(await verify(account.rows[0].password, current))
    )
      return false;
    const passwordHash = await hash(next);
    await client.query(
      'UPDATE account SET password=$1,"updatedAt"=now() WHERE id=$2',
      [passwordHash, account.rows[0].id],
    );
    await client.query(
      'UPDATE "user" SET "mustChangePassword"=false,"updatedAt"=now() WHERE id=$1',
      [actor.id],
    );
    await client.query('DELETE FROM session WHERE "userId"=$1', [actor.id]);
    await audit(client, actor, "account.password_change", actor.id);
    return true;
  });
  if (!changed) redirect("/change-password?error=invalid");
  redirect("/login?passwordChanged=1");
}
