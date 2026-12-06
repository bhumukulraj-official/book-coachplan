CREATE TABLE snapshot_food_ref (
  plan_version_id text NOT NULL REFERENCES plan_version(id) ON DELETE CASCADE,
  food_id text NOT NULL,
  business_id text NOT NULL,
  PRIMARY KEY (plan_version_id, food_id),
  FOREIGN KEY (food_id, business_id) REFERENCES food(id, business_id) ON DELETE RESTRICT
);
INSERT INTO snapshot_food_ref(plan_version_id, food_id, business_id)
SELECT DISTINCT v.id, meal->>'foodId', p.business_id
FROM plan_version v JOIN meal_plan p ON p.id=v.plan_id,
LATERAL jsonb_array_elements(v.days) day,
LATERAL jsonb_array_elements(day->'meals') meal;
CREATE FUNCTION coachplan_snapshot_food_refs() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO snapshot_food_ref(plan_version_id, food_id, business_id)
  SELECT DISTINCT NEW.id, meal->>'foodId', p.business_id
  FROM meal_plan p, LATERAL jsonb_array_elements(NEW.days) day,
       LATERAL jsonb_array_elements(day->'meals') meal
  WHERE p.id=NEW.plan_id;
  RETURN NEW;
END $$;
CREATE TRIGGER plan_version_food_refs AFTER INSERT ON plan_version FOR EACH ROW EXECUTE FUNCTION coachplan_snapshot_food_refs();
