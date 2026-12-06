CREATE TABLE IF NOT EXISTS idempotency_entry (
  actor_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  key uuid NOT NULL,
  request_digest text NOT NULL,
  result text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (actor_id, key)
);
