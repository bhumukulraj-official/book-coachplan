import { createHmac } from "node:crypto";
import type pg from "pg";

export function validIdempotencyKey(key: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    key,
  );
}
export function requestDigest(
  secret: string,
  action: string,
  fields: string[],
): string {
  return createHmac("sha256", secret)
    .update(JSON.stringify([action, fields]))
    .digest("hex");
}
export async function once(
  client: pg.PoolClient,
  actorId: string,
  key: string,
  action: string,
  fields: string[],
  work: () => Promise<string>,
): Promise<string> {
  if (!validIdempotencyKey(key)) return "invalid";
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("SESSION_SECRET is not configured");
  const digest = requestDigest(secret, action, fields);
  const inserted = await client.query(
    "INSERT INTO idempotency_entry(actor_id,key,request_digest) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING key",
    [actorId, key, digest],
  );
  if (!inserted.rowCount) {
    const existing = await client.query<{
      request_digest: string;
      result: string | null;
    }>(
      "SELECT request_digest,result FROM idempotency_entry WHERE actor_id=$1 AND key=$2 FOR UPDATE",
      [actorId, key],
    );
    if (!existing.rows[0] || existing.rows[0].request_digest !== digest)
      return "conflict";
    if (existing.rows[0].result === null)
      throw new Error("Incomplete idempotency result");
    return existing.rows[0].result;
  }
  const result = await work();
  await client.query(
    "UPDATE idempotency_entry SET result=$3 WHERE actor_id=$1 AND key=$2",
    [actorId, key, result],
  );
  return result;
}
