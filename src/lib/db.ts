import "server-only";
import pg from "pg";

const globalPool = globalThis as typeof globalThis & {
  coachplanPool?: pg.Pool;
};
export const db =
  globalPool.coachplanPool ??
  new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    connectionTimeoutMillis: 5000,
  });
if (process.env.NODE_ENV !== "production") globalPool.coachplanPool = db;
