CREATE UNIQUE INDEX IF NOT EXISTS user_identity_scope_key ON "user" (id, "businessId");
DO $$ BEGIN
  ALTER TABLE meal_plan ADD CONSTRAINT meal_plan_client_business_fk
    FOREIGN KEY (client_id, business_id) REFERENCES "user" (id, "businessId");
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
