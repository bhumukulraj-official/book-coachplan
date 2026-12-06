import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { hash } from "argon2";
import pg from "pg";

const database = process.env.TEST_DATABASE_URL;
const origin = process.env.TEST_APP_ORIGIN;
if (process.env.ALLOW_SYNTHETIC_TESTS !== "yes" || !database || !origin)
  throw new Error(
    "Set ALLOW_SYNTHETIC_TESTS=yes, TEST_DATABASE_URL and TEST_APP_ORIGIN for a disposable local instance",
  );
if (
  !["127.0.0.1", "localhost"].includes(new URL(database).hostname) ||
  !["127.0.0.1", "localhost"].includes(new URL(origin).hostname)
)
  throw new Error("Tests only run against loopback");
const pool = new pg.Pool({ connectionString: database });
const business = randomUUID(),
  coach = randomUUID(),
  client = randomUUID(),
  other = randomUUID(),
  food = randomUUID();
const password = "SyntheticTestPassword123!";
const emails = {
  coach: `coach-${coach}@example.test`,
  client: `client-${client}@example.test`,
  other: `client-${other}@example.test`,
};
function forms(html) {
  return [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].map(([html]) => {
    const result = {};
    for (const [tag] of html.matchAll(/<input\b[^>]*>/g)) {
      const name = tag.match(/\bname="([^"]*)"/)?.[1];
      if (name) result[name] = tag.match(/\bvalue="([^"]*)"/)?.[1] ?? "";
    }
    return result;
  });
}
async function login(email) {
  const response = await fetch(`${origin}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: origin },
    body: JSON.stringify({ email, password }),
    redirect: "manual",
  });
  assert.equal(response.status, 200, "synthetic login");
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}
async function page(path, cookie = "") {
  const response = await fetch(origin + path, {
    headers: cookie ? { cookie } : {},
    redirect: "manual",
  });
  return { status: response.status, html: await response.text() };
}
async function submit(path, cookie, form, extra = {}) {
  assert.ok(form, "expected action form");
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...form, ...extra }))
    data.set(key, String(value));
  const response = await fetch(origin + path, {
    method: "POST",
    headers: { cookie, origin },
    body: data,
    redirect: "manual",
  });
  assert.equal(response.status, 303, "server action returned a redirect");
  return response.headers.get("location") ?? "";
}
try {
  await pool.query("INSERT INTO business(id,name) VALUES($1,$2)", [
    business,
    "Synthetic workspace",
  ]);
  const passwordHash = await hash(password);
  for (const [id, name, email, role] of [
    [coach, "Synthetic Coach", emails.coach, "coach"],
    [client, "Synthetic Client", emails.client, "client"],
    [other, "Synthetic Other", emails.other, "client"],
  ]) {
    await pool.query(
      'INSERT INTO "user"(id,name,email,role,"businessId") VALUES($1,$2,$3,$4,$5)',
      [id, name, email, role, business],
    );
    await pool.query(
      'INSERT INTO account(id,"accountId","providerId","userId",password) VALUES($1,$2,$3,$4,$5)',
      [randomUUID(), id, "credential", id, passwordHash],
    );
  }
  await pool.query(
    "INSERT INTO food(id,business_id,name,serving,calories) VALUES($1,$2,$3,$4,$5)",
    [food, business, "Synthetic oats", "one bowl", 101],
  );
  const coachCookie = await login(emails.coach),
    clientCookie = await login(emails.client),
    otherCookie = await login(emails.other);
  const foodPage = await page("/coach/foods", coachCookie);
  const foodForm = forms(foodPage.html).find(
    (form) =>
      !form.id &&
      Object.keys(form).some((key) => key.startsWith("$ACTION_ID_")),
  );
  await submit("/coach/foods", coachCookie, foodForm, {
    name: "Synthetic lentils",
    serving: "one cup",
    calories: "150",
  });
  assert.ok(
    (await page("/coach/foods", coachCookie)).html.includes(
      "Synthetic lentils",
    ),
    "CP-F1-P: food saved",
  );
  const invalidFood = await submit("/coach/foods", coachCookie, foodForm, {
    name: "Invalid food",
    serving: "",
    calories: "-1",
  });
  assert.match(invalidFood, /error=invalid/, "CP-F1-F: invalid food rejected");
  await submit("/coach/foods", clientCookie, foodForm, {
    name: "Forbidden food",
    serving: "one",
    calories: "100",
  });
  assert.equal(
    (
      await pool.query(
        "SELECT count(*) FROM food WHERE business_id=$1 AND name=$2",
        [business, "Forbidden food"],
      )
    ).rows[0].count,
    "0",
    "CPX-SEC-1: client cannot create food",
  );
  const csrf = new FormData();
  for (const [key, val] of Object.entries({
    ...foodForm,
    name: "CSRF food",
    serving: "one",
    calories: "100",
  }))
    csrf.set(key, String(val));
  const csrfResponse = await fetch(origin + "/coach/foods", {
    method: "POST",
    headers: { cookie: coachCookie, origin: "https://untrusted.example" },
    body: csrf,
    redirect: "manual",
  });
  assert.ok(csrfResponse.status >= 400, "CSRF: cross-origin mutation rejected");
  assert.equal(
    (
      await pool.query(
        "SELECT count(*) FROM food WHERE business_id=$1 AND name=$2",
        [business, "CSRF food"],
      )
    ).rows[0].count,
    "0",
    "CSRF: no write",
  );
  const anonymous = await page("/coach/foods");
  assert.ok(
    !anonymous.html.includes("Synthetic oats"),
    "CPX-SEC-3: anonymous cannot read food",
  );
  const path = `/coach/plans/${client}`;
  let html = (await page(path, coachCookie)).html;
  await submit(
    path,
    coachCookie,
    forms(html).find((x) => x.clientId === client),
  );
  html = (await page(path, coachCookie)).html;
  const add = forms(html).find((x) => x.op === "addMeal" && x.day === "0");
  await submit(path, coachCookie, add, {
    foodId: food,
    mealType: "Breakfast",
    quantity: "1.25",
  });
  html = (await page(path, coachCookie)).html;
  assert.ok(
    html.includes("126 kcal"),
    "CP-F2-P: 101 × 1.25 rounds half-up to 126",
  );
  assert.ok(
    html.includes("Synthetic oats"),
    "CP-F2-P: saved meal visible to coach",
  );
  const oldAdd = forms(html).find(
    (x) => x.op === "addWorkout" && x.day === "0",
  );
  const staleResult = await submit(
    path,
    coachCookie,
    { ...oldAdd, version: "1" },
    { exercise: "Synthetic squat", sets: "3", reps: "10", notes: "" },
  );
  assert.match(staleResult, /error=stale/, "CP-F3-F: stale save denied");
  await submit(path, coachCookie, oldAdd, {
    exercise: "Synthetic squat",
    sets: "3",
    reps: "10",
    notes: "",
  });
  html = (await page(path, coachCookie)).html;
  await submit(
    path,
    coachCookie,
    forms(html).find((x) => x.share === "true"),
  );
  let clientHtml = (await page("/client", clientCookie)).html;
  assert.ok(
    clientHtml.includes("Synthetic oats") &&
      clientHtml.includes("Synthetic squat"),
    "CP-F4-P: shared meals and workouts visible",
  );
  assert.ok(
    !(await page("/client", otherCookie)).html.includes("Synthetic oats"),
    "CPX-SEC-1: other client cannot see meal",
  );
  const forbidden = await page("/coach/foods", clientCookie);
  assert.ok(
    !forbidden.html.includes("Synthetic oats"),
    "CPX-SEC-1: client cannot read food library",
  );
  const mealForm = forms(clientHtml).find((x) => x.mealId);
  await submit("/client", clientCookie, mealForm);
  let log = await pool.query("SELECT done FROM meal_log WHERE client_id=$1", [
    client,
  ]);
  assert.equal(log.rows.length, 1);
  assert.equal(log.rows[0].done, true, "CP-F4-P: meal marked done");
  clientHtml = (await page("/client", clientCookie)).html;
  await submit(
    "/client",
    clientCookie,
    forms(clientHtml).find((x) => x.mealId),
  );
  log = await pool.query("SELECT done FROM meal_log WHERE client_id=$1", [
    client,
  ]);
  assert.equal(log.rows[0].done, false, "CP-F4-P: meal undone");
  html = (await page(path, coachCookie)).html;
  const edit = forms(html).find((x) => x.op === "addWorkout" && x.day === "1");
  await submit(path, coachCookie, edit, {
    exercise: "Synthetic lunge",
    sets: "2",
    reps: "8",
    notes: "",
  });
  clientHtml = (await page("/client", clientCookie)).html;
  assert.ok(
    !clientHtml.includes("Synthetic lunge"),
    "CPX-VER-1: client sees last shared version",
  );
  html = (await page(path, coachCookie)).html;
  const raceForm = forms(html).find(
    (x) => x.op === "addWorkout" && x.day === "2",
  );
  const race = await Promise.all([
    submit(path, coachCookie, raceForm, {
      exercise: "Race one",
      sets: "2",
      reps: "8",
      notes: "",
    }),
    submit(path, coachCookie, raceForm, {
      exercise: "Race two",
      sets: "2",
      reps: "8",
      notes: "",
    }),
  ]);
  assert.equal(
    race.filter((location) => location.includes("saved=1")).length,
    1,
    "CPX-CONC-2: exactly one concurrent save succeeds",
  );
  assert.equal(
    race.filter((location) => location.includes("error=stale")).length,
    1,
    "CPX-CONC-2: one concurrent save is stale",
  );
  html = (await page(path, coachCookie)).html;
  await submit(
    path,
    coachCookie,
    forms(html).find((x) => x.share === "true"),
  );
  clientHtml = (await page("/client", clientCookie)).html;
  assert.ok(
    clientHtml.includes("Synthetic lunge"),
    "CPX-VER-1: re-share publishes edits",
  );
  const oldLog = await pool.query(
    "SELECT plan_version_id FROM meal_log WHERE client_id=$1",
    [client],
  );
  const newForm = forms(clientHtml).find((x) => x.mealId);
  assert.notEqual(
    oldLog.rows[0].plan_version_id,
    newForm.versionId,
    "CPX-VER-1: historical logs remain tied to original version",
  );
  html = (await page(path, coachCookie)).html;
  await submit(
    path,
    coachCookie,
    forms(html).find((x) => x.share === "false"),
  );
  assert.ok(
    !(await page("/client", clientCookie)).html.includes("Synthetic oats"),
    "CP-F4-F: revocation removes access",
  );
  const staleLog = await submit("/client", clientCookie, newForm);
  assert.match(
    staleLog,
    /error=stale/,
    "CP-F4-F: revoked plan rejects logging",
  );
  console.log(
    "PASS: synthetic integration journey, version, stale write, permissions and revocation",
  );
} finally {
  await pool.query("DELETE FROM audit_entry WHERE business_id=$1", [business]);
  await pool.query("DELETE FROM meal_log WHERE client_id=ANY($1::text[])", [
    [client, other],
  ]);
  await pool.query(
    "DELETE FROM share_grant WHERE plan_id IN (SELECT id FROM meal_plan WHERE business_id=$1)",
    [business],
  );
  await pool.query(
    "DELETE FROM plan_version WHERE plan_id IN (SELECT id FROM meal_plan WHERE business_id=$1)",
    [business],
  );
  await pool.query("DELETE FROM meal_plan WHERE business_id=$1", [business]);
  await pool.query("DELETE FROM food WHERE business_id=$1", [business]);
  await pool.query('DELETE FROM "user" WHERE "businessId"=$1', [business]);
  await pool.query("DELETE FROM business WHERE id=$1", [business]);
  await pool.end();
}
