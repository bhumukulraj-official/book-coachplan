import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { once } from "../src/lib/idempotency";

async function main() {
  const database = process.env.TEST_DATABASE_URL;
  if (
    process.env.ALLOW_SYNTHETIC_TESTS !== "yes" ||
    !database ||
    !["127.0.0.1", "localhost"].includes(new URL(database).hostname)
  )
    throw new Error("Disposable loopback test configuration required");
  process.env.SESSION_SECRET =
    "synthetic-idempotency-test-secret-at-least-32-characters";
  const pool = new pg.Pool({ connectionString: database });
  const business = randomUUID(),
    actor = randomUUID(),
    key = randomUUID();
  async function request(body: string, fail = false) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await once(
        client,
        actor,
        key,
        "food.create",
        [body],
        async () => {
          await client.query(
            "INSERT INTO food(id,business_id,name,serving,calories) VALUES($1,$2,$3,$4,$5)",
            [randomUUID(), business, body, "one serving", 100],
          );
          if (fail) throw new Error("injected transaction failure");
          return "saved";
        },
      );
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  try {
    await pool.query("INSERT INTO business(id,name) VALUES($1,$2)", [
      business,
      "Synthetic",
    ]);
    await pool.query(
      'INSERT INTO "user"(id,name,email,role,"businessId") VALUES($1,$2,$3,$4,$5)',
      [actor, "Synthetic", `${actor}@example.test`, "coach", business],
    );
    const results = await Promise.all([
      request("Synthetic food"),
      request("Synthetic food"),
    ]);
    assert.deepEqual(
      results,
      ["saved", "saved"],
      "same request replays result",
    );
    assert.equal(
      Number(
        (
          await pool.query("SELECT count(*) FROM food WHERE business_id=$1", [
            business,
          ])
        ).rows[0].count,
      ),
      1,
      "one mutation under concurrent replay",
    );
    assert.equal(
      await request("Changed payload"),
      "conflict",
      "different body with same key conflicts",
    );
    assert.equal(
      Number(
        (
          await pool.query("SELECT count(*) FROM food WHERE business_id=$1", [
            business,
          ])
        ).rows[0].count,
      ),
      1,
      "conflict performs no mutation",
    );
    const failureKey = randomUUID();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await assert.rejects(
        once(client, actor, failureKey, "test", [], async () => {
          throw new Error("failure");
        }),
      );
      await client.query("ROLLBACK");
    } finally {
      client.release();
    }
    assert.equal(
      Number(
        (
          await pool.query(
            "SELECT count(*) FROM idempotency_entry WHERE actor_id=$1 AND key=$2",
            [actor, failureKey],
          )
        ).rows[0].count,
      ),
      0,
      "rollback leaves no reservation",
    );
    console.log(
      "PASS: atomic replay, concurrent duplicate, conflict and rollback",
    );
  } finally {
    await pool.query("DELETE FROM food WHERE business_id=$1", [business]);
    await pool.query('DELETE FROM "user" WHERE id=$1', [actor]);
    await pool.query("DELETE FROM business WHERE id=$1", [business]);
    await pool.end();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
