import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("environment", () => {
  it("rejects a missing DATABASE_URL", () => {
    expect(() => parseEnv({})).toThrow();
  });

  it("accepts synthetic development configuration", () => {
    const env = parseEnv({
      DATABASE_URL: "postgresql://example:example@localhost:5432/coachplan",
      APP_ORIGIN: "http://localhost:3000",
      SESSION_SECRET: "synthetic-development-secret-not-for-production",
    });
    expect(env.PLAN_TIME_ZONE).toBe("Asia/Kolkata");
  });
});
