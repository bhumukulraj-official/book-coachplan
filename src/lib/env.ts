import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .url()
    .refine(
      (value) =>
        value.startsWith("postgresql://") || value.startsWith("postgres://"),
      "Expected a PostgreSQL URL",
    ),
  APP_ORIGIN: z.url(),
  SESSION_SECRET: z.string().min(32),
  PLAN_WEEK_START: z.literal("monday").default("monday"),
  PLAN_TIME_ZONE: z.literal("Asia/Kolkata").default("Asia/Kolkata"),
  PLAN_ROLLOVER_RULE: z.literal("local-midnight").default("local-midnight"),
  SERVING_PRECISION: z.literal("0.25").default("0.25"),
  CALORIE_ROUNDING_MODE: z.literal("half-up").default("half-up"),
  WORKOUT_LIMITS_JSON: z
    .string()
    .default('{"setsMax":20,"repsMax":100}')
    .refine((value) => {
      try {
        const parsed: unknown = JSON.parse(value);
        return z
          .object({ setsMax: z.literal(20), repsMax: z.literal(100) })
          .safeParse(parsed).success;
      } catch {
        return false;
      }
    }, "Invalid workout limits"),
  CLIENT_LOG_EDIT_POLICY: z.literal("client-only").default("client-only"),
  BACKUP_RETENTION_DAYS: z.coerce.number().int().positive().default(7),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export function parseEnv(input: Record<string, string | undefined>) {
  const result = envSchema.safeParse(input);
  if (!result.success) {
    throw new Error(
      `Invalid environment: ${result.error.issues.map((issue) => issue.path.join(".")).join(", ")}`,
    );
  }
  if (
    input.NODE_ENV === "production" &&
    result.data.SESSION_SECRET.includes("replace-this")
  ) {
    throw new Error(
      "Invalid environment: SESSION_SECRET must be replaced for production",
    );
  }
  return result.data;
}
