import { describe, expect, it } from "vitest";
import { requestDigest, validIdempotencyKey } from "./idempotency";

describe("idempotency keys", () => {
  it("accepts opaque UUIDs and rejects malformed keys (CPX-CONC-1)", () => {
    expect(validIdempotencyKey("a35186e1-f0c7-44ca-9d9c-ea463c88a00b")).toBe(
      true,
    );
    expect(validIdempotencyKey("same")).toBe(false);
  });
  it("binds a replay to the action and payload (CPX-CONC-1)", () => {
    const secret = "synthetic-test-secret-not-for-production";
    const first = requestDigest(secret, "meal.log", ["meal-a", "true"]);
    expect(requestDigest(secret, "meal.log", ["meal-a", "true"])).toBe(first);
    expect(requestDigest(secret, "meal.log", ["meal-a", "false"])).not.toBe(
      first,
    );
    expect(requestDigest(secret, "plan.share", ["meal-a", "true"])).not.toBe(
      first,
    );
  });
});
