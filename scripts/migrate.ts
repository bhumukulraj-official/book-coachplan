import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import pg from "pg";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const pool = new pg.Pool({ connectionString: url });
  const client = await pool.connect();
  try {
    // The session-level lock serializes migration runners, including initial setup.
    await client.query(
      "SELECT pg_advisory_lock(hashtext('coachplan-migrations'))",
    );
    const files = (await readdir("db"))
      .filter((name) => /^\d+_.+\.sql$/.test(name))
      .sort();
    const migrations = await Promise.all(
      files.map(async (name) => {
        const sql = await readFile(`db/${name}`, "utf8");
        return {
          name,
          sql,
          checksum: createHash("sha256").update(sql).digest("hex"),
        };
      }),
    );
    const existing = await client.query<{
      ledger: string | null;
      app: string | null;
    }>(
      "SELECT to_regclass('coachplan_migration')::text AS ledger, to_regclass('business')::text AS app",
    );
    if (
      !existing.rows[0].ledger &&
      existing.rows[0].app &&
      process.env.ADOPT_SYNTHETIC_SCHEMA !== "yes"
    ) {
      throw new Error(
        "Existing untracked schema: stop and review. For the disposable prototype only, set ADOPT_SYNTHETIC_SCHEMA=yes to reapply the idempotent bootstrap.",
      );
    }
    if (
      !existing.rows[0].ledger &&
      existing.rows[0].app &&
      (process.env.NODE_ENV === "production" ||
        !["localhost", "127.0.0.1", "::1"].includes(new URL(url).hostname))
    ) {
      throw new Error(
        "Schema adoption is restricted to a disposable local synthetic database.",
      );
    }
    await client.query(
      "CREATE TABLE IF NOT EXISTS coachplan_migration (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const applied = await client.query<{ name: string; checksum: string }>(
      "SELECT name,checksum FROM coachplan_migration",
    );
    const known = new Map(migrations.map((m) => [m.name, m.checksum]));
    for (const row of applied.rows) {
      if (known.get(row.name) !== row.checksum)
        throw new Error(
          `Migration missing or changed: ${row.name}; stop writes and investigate`,
        );
    }
    const done = new Set(applied.rows.map((r) => r.name));
    // Never insert a newly discovered migration before the existing history.
    const latest = applied.rows
      .map((r) => r.name)
      .sort()
      .at(-1);
    if (latest && migrations.some((m) => !done.has(m.name) && m.name < latest))
      throw new Error("Out-of-order migration detected");
    for (const migration of migrations) {
      if (done.has(migration.name)) continue;
      await client.query("BEGIN");
      try {
        await client.query(migration.sql);
        await client.query(
          "INSERT INTO coachplan_migration(name,checksum) VALUES($1,$2)",
          [migration.name, migration.checksum],
        );
        await client.query("COMMIT");
        console.log(`Applied ${migration.name}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
    console.log("Migration history verified.");
  } finally {
    await client
      .query("SELECT pg_advisory_unlock(hashtext('coachplan-migrations'))")
      .catch(() => {});
    client.release();
    await pool.end();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
