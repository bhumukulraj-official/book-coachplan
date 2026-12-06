CREATE TABLE IF NOT EXISTS business (id text PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS "user" (
  id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, "emailVerified" boolean NOT NULL DEFAULT false,
  image text, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
  role text NOT NULL CHECK (role IN ('coach', 'client')), "businessId" text NOT NULL REFERENCES business(id),
  active boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS user_business_idx ON "user" ("businessId", role);
CREATE TABLE IF NOT EXISTS session (
  id text PRIMARY KEY, "expiresAt" timestamptz NOT NULL, token text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS session_user_idx ON session ("userId");
CREATE TABLE IF NOT EXISTS account (
  id text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE, "accessToken" text, "refreshToken" text, "idToken" text,
  "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, scope text, password text,
  "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("providerId", "accountId")
);
CREATE INDEX IF NOT EXISTS account_user_idx ON account ("userId");
CREATE TABLE IF NOT EXISTS verification (
  id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL, "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS verification_identifier_idx ON verification (identifier);
CREATE TABLE IF NOT EXISTS food (
  id text PRIMARY KEY, business_id text NOT NULL REFERENCES business(id), name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  serving text NOT NULL CHECK (length(serving) BETWEEN 1 AND 100), calories integer NOT NULL CHECK (calories BETWEEN 0 AND 10000),
  active boolean NOT NULL DEFAULT true, version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (id,business_id)
);
CREATE INDEX IF NOT EXISTS food_business_idx ON food (business_id, active, name);
CREATE TABLE IF NOT EXISTS meal_plan (
  id text PRIMARY KEY, business_id text NOT NULL REFERENCES business(id), client_id text NOT NULL REFERENCES "user"(id),
  week_start date NOT NULL, time_zone text NOT NULL DEFAULT 'Asia/Kolkata', current_version integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, client_id, week_start)
);
CREATE INDEX IF NOT EXISTS plan_client_week_idx ON meal_plan(client_id, week_start);
CREATE TABLE IF NOT EXISTS plan_version (
  id text PRIMARY KEY, plan_id text NOT NULL REFERENCES meal_plan(id), version integer NOT NULL CHECK(version > 0),
  days jsonb NOT NULL CHECK (jsonb_typeof(days)='array' AND jsonb_array_length(days)=7),
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(plan_id,version)
);
CREATE INDEX IF NOT EXISTS plan_version_plan_idx ON plan_version(plan_id);
CREATE TABLE IF NOT EXISTS share_grant (
  plan_id text PRIMARY KEY REFERENCES meal_plan(id), version integer NOT NULL, status text NOT NULL CHECK(status IN ('active','revoked')),
  granted_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz,
  FOREIGN KEY(plan_id,version) REFERENCES plan_version(plan_id,version)
);
CREATE TABLE IF NOT EXISTS meal_log (
  id text PRIMARY KEY, client_id text NOT NULL REFERENCES "user"(id), plan_version_id text NOT NULL REFERENCES plan_version(id),
  meal_id text NOT NULL, done boolean NOT NULL, note text CHECK (length(note)<=200), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(client_id,plan_version_id,meal_id)
);
CREATE INDEX IF NOT EXISTS meal_log_client_idx ON meal_log(client_id,plan_version_id);
CREATE TABLE IF NOT EXISTS audit_entry (
  id text PRIMARY KEY, actor_id text, business_id text, action text NOT NULL, resource_id text, outcome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_business_idx ON audit_entry(business_id,created_at DESC);
