CREATE OR REPLACE FUNCTION coachplan_validate_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  workspace text;
  day jsonb;
  meal jsonb;
  workout jsonb;
  meal_ids text[] := ARRAY[]::text[];
  workout_ids text[] := ARRAY[]::text[];
  quarter_calories bigint;
  meal_calories integer;
  quarters integer;
BEGIN
  IF TG_OP = 'UPDATE' THEN RAISE EXCEPTION 'plan snapshots are immutable' USING ERRCODE='23514'; END IF;
  SELECT business_id INTO workspace FROM meal_plan WHERE id = NEW.plan_id;
  IF workspace IS NULL OR jsonb_typeof(NEW.days) <> 'array' OR jsonb_array_length(NEW.days) <> 7 THEN
    RAISE EXCEPTION 'invalid plan snapshot' USING ERRCODE='23514';
  END IF;
  FOR day IN SELECT * FROM jsonb_array_elements(NEW.days) LOOP
    IF jsonb_typeof(day->'meals') IS DISTINCT FROM 'array' OR jsonb_typeof(day->'workouts') IS DISTINCT FROM 'array'
       OR COALESCE(day->>'total','') !~ '^[0-9]+$' OR jsonb_array_length(day->'meals') > 50 OR jsonb_array_length(day->'workouts') > 50 THEN
      RAISE EXCEPTION 'invalid plan day' USING ERRCODE='23514';
    END IF;
    quarter_calories := 0;
    FOR meal IN SELECT * FROM jsonb_array_elements(day->'meals') LOOP
      IF COALESCE(meal->>'id','') = '' OR (meal->>'id') = ANY(meal_ids)
         OR COALESCE(meal->>'type','') NOT IN ('Breakfast','Lunch','Snack','Dinner')
         OR length(COALESCE(meal->>'name','')) NOT BETWEEN 1 AND 100
         OR length(COALESCE(meal->>'serving','')) NOT BETWEEN 1 AND 100
         OR COALESCE(meal->>'calories','') !~ '^[0-9]+$' OR COALESCE(meal->>'quarters','') !~ '^[0-9]+$'
         OR NOT EXISTS (SELECT 1 FROM food WHERE id=meal->>'foodId' AND business_id=workspace) THEN
        RAISE EXCEPTION 'invalid snapshot meal' USING ERRCODE='23514';
      END IF;
      meal_calories := (meal->>'calories')::integer; quarters := (meal->>'quarters')::integer;
      IF meal_calories NOT BETWEEN 0 AND 10000 OR quarters NOT BETWEEN 1 AND 4000 THEN
        RAISE EXCEPTION 'invalid snapshot meal amount' USING ERRCODE='23514';
      END IF;
      meal_ids := array_append(meal_ids,meal->>'id');
      quarter_calories := quarter_calories + meal_calories::bigint * quarters;
    END LOOP;
    IF (day->>'total')::bigint <> (quarter_calories + 2) / 4 THEN
      RAISE EXCEPTION 'invalid snapshot day total' USING ERRCODE='23514';
    END IF;
    FOR workout IN SELECT * FROM jsonb_array_elements(day->'workouts') LOOP
      IF COALESCE(workout->>'id','') = '' OR (workout->>'id') = ANY(workout_ids)
         OR length(COALESCE(workout->>'exercise','')) NOT BETWEEN 1 AND 100
         OR length(COALESCE(workout->>'notes','')) > 200
         OR COALESCE(workout->>'sets','') !~ '^[0-9]+$' OR COALESCE(workout->>'reps','') !~ '^[0-9]+$' THEN
        RAISE EXCEPTION 'invalid workout' USING ERRCODE='23514';
      END IF;
      IF (workout->>'sets')::integer NOT BETWEEN 1 AND 20 OR (workout->>'reps')::integer NOT BETWEEN 1 AND 100 THEN
        RAISE EXCEPTION 'invalid workout bounds' USING ERRCODE='23514';
      END IF;
      workout_ids := array_append(workout_ids,workout->>'id');
    END LOOP;
  END LOOP;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS plan_version_validate ON plan_version;
CREATE TRIGGER plan_version_validate BEFORE INSERT OR UPDATE ON plan_version FOR EACH ROW EXECUTE FUNCTION coachplan_validate_snapshot();

CREATE OR REPLACE FUNCTION coachplan_validate_meal_log() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM plan_version v JOIN meal_plan p ON p.id=v.plan_id,
      LATERAL jsonb_array_elements(v.days) day,
      LATERAL jsonb_array_elements(day->'meals') meal
    WHERE v.id=NEW.plan_version_id AND p.client_id=NEW.client_id AND meal->>'id'=NEW.meal_id
  ) THEN
    RAISE EXCEPTION 'meal log does not belong to this client and version' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS meal_log_validate ON meal_log;
CREATE TRIGGER meal_log_validate BEFORE INSERT OR UPDATE ON meal_log FOR EACH ROW EXECUTE FUNCTION coachplan_validate_meal_log();
