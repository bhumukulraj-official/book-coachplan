import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { hash } from "argon2";
import pg from "pg";
const database = process.env.TEST_DATABASE_URL,
  origin = process.env.TEST_APP_ORIGIN;
if (
  process.env.ALLOW_SYNTHETIC_TESTS !== "yes" ||
  !database ||
  !origin ||
  !["localhost", "127.0.0.1"].includes(new URL(database).hostname) ||
  !["localhost", "127.0.0.1"].includes(new URL(origin).hostname)
)
  throw new Error("Disposable loopback test configuration required");
const pool = new pg.Pool({ connectionString: database }),
  business = randomUUID(),
  user = randomUUID(),
  email = `client-${user}@example.test`,
  oldPassword = "SyntheticInitialPass123!",
  newPassword = "SyntheticChangedPass123!";
async function login(password) {
  const r = await fetch(`${origin}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email, password }),
    redirect: "manual",
  });
  return {
    status: r.status,
    cookie: r.headers
      .getSetCookie()
      .map((x) => x.split(";")[0])
      .join("; "),
  };
}
try {
  await pool.query("INSERT INTO business(id,name) VALUES($1,$2)", [
    business,
    "Synthetic workspace",
  ]);
  await pool.query(
    'INSERT INTO "user"(id,name,email,role,"businessId","mustChangePassword") VALUES($1,$2,$3,$4,$5,true)',
    [user, "Synthetic client", email, "client", business],
  );
  await pool.query(
    'INSERT INTO account(id,"accountId","providerId","userId",password) VALUES($1,$2,$3,$4,$5)',
    [randomUUID(), user, "credential", user, await hash(oldPassword)],
  );
  const first = await login(oldPassword);
  assert.equal(first.status, 200);
  const protectedPage = await fetch(origin + "/client", {
    headers: { cookie: first.cookie },
    redirect: "manual",
  });
  const text = await protectedPage.text();
  assert.ok(
    text.includes("change-password") ||
      protectedPage.headers.get("location")?.includes("change-password"),
    "temporary credential requires change",
  );
  const page = await fetch(origin + "/change-password", {
    headers: { cookie: first.cookie },
  });
  const html = await page.text();
  const action = html.match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(action);
  const form = new FormData();
  form.set(action, "");
  form.set("currentPassword", oldPassword);
  form.set("newPassword", newPassword);
  form.set("confirmPassword", newPassword);
  const result = await fetch(origin + "/change-password", {
    method: "POST",
    headers: { cookie: first.cookie, origin },
    body: form,
    redirect: "manual",
  });
  assert.equal(result.status, 303);
  assert.match(result.headers.get("location") ?? "", /login/);
  assert.equal(
    Number(
      (
        await pool.query('SELECT count(*) FROM session WHERE "userId"=$1', [
          user,
        ])
      ).rows[0].count,
    ),
    0,
    "all existing sessions revoked",
  );
  assert.notEqual(
    (await login(oldPassword)).status,
    200,
    "old credential no longer works",
  );
  const second = await login(newPassword);
  assert.equal(second.status, 200, "new credential works");
  const loggedIn = await fetch(origin + "/client", {
    headers: { cookie: second.cookie },
  });
  assert.ok(
    !(await loggedIn.text()).includes("change-password?setup=1"),
    "new password unlocks client area",
  );
  console.log(
    "PASS: initial password must be changed, old credential and sessions revoked",
  );
} finally {
  await pool.query("DELETE FROM audit_entry WHERE business_id=$1", [business]);
  await pool.query('DELETE FROM "user" WHERE "businessId"=$1', [business]);
  await pool.query("DELETE FROM business WHERE id=$1", [business]);
  await pool.end();
}
