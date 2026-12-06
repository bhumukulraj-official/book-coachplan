import { betterAuth } from "better-auth";
import { hash, verify } from "argon2";
import { db } from "./db";

export const auth = betterAuth({
  database: db,
  secret: process.env.SESSION_SECRET,
  baseURL:
    process.env.NODE_ENV === "production"
      ? process.env.APP_ORIGIN
      : {
          allowedHosts: [
            "localhost:3000",
            "127.0.0.1:3000",
            ...(process.env.E2B_SANDBOX_ID &&
            /^[a-zA-Z0-9-]+$/.test(process.env.E2B_SANDBOX_ID)
              ? [`3000-${process.env.E2B_SANDBOX_ID}.e2b.app`]
              : []),
          ],
          fallback: process.env.APP_ORIGIN,
          protocol: "auto",
        },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: encoded, password }) => verify(encoded, password),
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: true, input: false },
      businessId: { type: "string", required: true, input: false },
      active: {
        type: "boolean",
        required: true,
        defaultValue: true,
        input: false,
      },
    },
  },
  rateLimit: { enabled: true, window: 60, max: 20 },
});
