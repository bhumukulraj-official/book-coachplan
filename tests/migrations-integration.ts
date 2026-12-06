import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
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
  const schema = `migration_test_${randomUUID().replaceAll("-", "")}`;
  function migrate() {
    return spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/migrate.ts"],
      {
        encoding: "utf8",
        env: {
          ...process.env,
          DATABASE_URL: database,
          PGOPTIONS: `-c search_path=${schema}`,
          ADOPT_SYNTHETIC_SCHEMA: "",
        },
      },
    );
  }
  try {
    await pool.query(`CREATE SCHEMA "${schema}"`);
    const first = migrate();
    assert.equal(first.status, 0, first.stderr);
    const repeat = migrate();
    assert.equal(repeat.status, 0, repeat.stderr);
    assert.doesNotMatch(repeat.stdout, /Applied /);
    const entries = await pool.query(
      `SELECT count(*)::int AS count FROM "${schema}".coachplan_migration`,
    );
    assert.equal(entries.rows[0].count, 6);
    await pool.query(
      `UPDATE "${schema}".coachplan_migration SET checksum='invalid' WHERE name='001_initial.sql'`,
    );
    const drift = migrate();
    assert.notEqual(drift.status, 0);
    assert.match(drift.stderr, /missing or changed/);
    console.log(
      "PASS: clean bootstrap, no-op replay and migration drift rejection",
    );
  } finally {
    await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await pool.end();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
