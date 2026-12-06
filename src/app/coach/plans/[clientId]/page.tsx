import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell, PageHeading, Message } from "@/components/shell";
import { requireActor } from "@/lib/session";
import { db } from "@/lib/db";
import { changePlan, createPlan, setShare } from "@/lib/actions";
import { currentWeek, formatQuantity, mealTypes, type Week } from "@/lib/plans";
const names = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
type Plan = {
  id: string;
  current_version: number;
  days: Week;
  share_status: string | null;
  share_version: number | null;
};
export default async function Planner({
  params,
  searchParams,
}: {
  params: Promise<{ clientId: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const actor = await requireActor("coach");
  const { clientId } = await params;
  const query = await searchParams;
  const client = await db.query<{ name: string }>(
    'SELECT name FROM "user" WHERE id=$1 AND "businessId"=$2 AND role=\'client\' AND active=true',
    [clientId, actor.businessId],
  );
  if (!client.rows[0]) notFound();
  const [plan, foods] = await Promise.all([
    db.query<Plan>(
      `SELECT p.id,p.current_version,v.days,g.status AS share_status,g.version AS share_version FROM meal_plan p JOIN plan_version v ON v.plan_id=p.id AND v.version=p.current_version LEFT JOIN share_grant g ON g.plan_id=p.id WHERE p.client_id=$1 AND p.business_id=$2 AND p.week_start=$3`,
      [clientId, actor.businessId, currentWeek()],
    ),
    db.query<{ id: string; name: string; serving: string; calories: number }>(
      "SELECT id,name,serving,calories FROM food WHERE business_id=$1 AND active=true ORDER BY name LIMIT 200",
      [actor.businessId],
    ),
  ]);
  const week = plan.rows[0];
  let done = 0;
  let planned = 0;
  let activity: {
    meal_id: string;
    done: boolean;
    note: string | null;
    updated_at: Date;
    mealName: string;
  }[] = [];
  if (week?.share_status === "active") {
    const adherence = await db.query<{ days: Week; done: string }>(
      `SELECT v.days,(SELECT count(*) FROM meal_log l WHERE l.plan_version_id=v.id AND l.client_id=$2 AND l.done=true) AS done FROM plan_version v WHERE v.plan_id=$1 AND v.version=$3`,
      [week.id, clientId, week.share_version],
    );
    if (adherence.rows[0]) {
      done = Number(adherence.rows[0].done);
      planned = adherence.rows[0].days.reduce(
        (sum, day) => sum + day.meals.length,
        0,
      );
      const logs = await db.query<{
        meal_id: string;
        done: boolean;
        note: string | null;
        updated_at: Date;
      }>(
        "SELECT l.meal_id,l.done,l.note,l.updated_at FROM meal_log l JOIN plan_version v ON v.id=l.plan_version_id WHERE v.plan_id=$1 AND v.version=$2 AND l.client_id=$3 ORDER BY l.updated_at DESC",
        [week.id, week.share_version, clientId],
      );
      const mealNames = new Map(
        adherence.rows[0].days.flatMap((day) =>
          day.meals.map((meal) => [meal.id, meal.name] as const),
        ),
      );
      activity = logs.rows.map((log) => ({
        ...log,
        mealName: mealNames.get(log.meal_id) ?? "Meal",
      }));
    }
  }
  return (
    <Shell actor={actor} active="Clients">
      <Link className="back-link" href="/coach/clients">
        ← All clients
      </Link>
      <PageHeading
        eyebrow="WEEKLY PLANNER"
        title={`${client.rows[0].name}’s week`}
        description={`Week of ${currentWeek()} · Asia/Kolkata`}
      />
      <Message {...query} />
      {!week ? (
        <div className="panel empty-plan">
          <span className="large-icon">✳</span>
          <h2>A fresh week awaits.</h2>
          <p>Create a seven-day plan to start adding meals and movement.</p>
          <form action={createPlan}>
            <input type="hidden" name="idempotencyKey" value={randomUUID()} />
            <input type="hidden" name="clientId" value={clientId} />
            <button className="button primary">
              Create this week’s plan ↗
            </button>
          </form>
        </div>
      ) : (
        <>
          <div className="share-bar">
            <div>
              <span
                className={`status-dot ${week.share_status === "active" ? "live" : ""}`}
              />
              <strong>
                {week.share_status === "active"
                  ? "Shared with client"
                  : "Not shared yet"}
              </strong>
              <small>
                {week.share_status === "active"
                  ? week.share_version === week.current_version
                    ? "Client can see this version"
                    : `Client sees version ${week.share_version}; re-share to publish edits`
                  : "Only you can see this plan"}
              </small>
            </div>
            <div className="share-actions">
              {week.share_status === "active" && (
                <span className="adherence">
                  {done}/{planned} meals done
                </span>
              )}
              <form action={setShare}>
                <input
                  type="hidden"
                  name="idempotencyKey"
                  value={randomUUID()}
                />
                <input type="hidden" name="clientId" value={clientId} />
                <input
                  type="hidden"
                  name="version"
                  value={week.current_version}
                />
                <input type="hidden" name="share" value="true" />
                <button className="button primary small">
                  {week.share_status === "active"
                    ? "Re-share version"
                    : "Share this week"}{" "}
                  ↗
                </button>
              </form>
              {week.share_status === "active" && (
                <form action={setShare}>
                  <input
                    type="hidden"
                    name="idempotencyKey"
                    value={randomUUID()}
                  />
                  <input type="hidden" name="clientId" value={clientId} />
                  <input
                    type="hidden"
                    name="version"
                    value={week.current_version}
                  />
                  <input type="hidden" name="share" value="false" />
                  <button className="button outline small">Revoke</button>
                </form>
              )}
            </div>
          </div>
          {week.share_status === "active" && (
            <details className="panel activity-panel">
              <summary>Client check-ins · {activity.length}</summary>
              {activity.length ? (
                activity.map((log) => (
                  <div key={log.meal_id} className="activity-row">
                    <strong>{log.mealName}</strong>
                    <span>
                      {log.done ? "Done" : "Not done"} ·{" "}
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }).format(log.updated_at)}
                    </span>
                    {log.note && <p>Note: {log.note}</p>}
                  </div>
                ))
              ) : (
                <p className="empty-inline">No check-ins yet.</p>
              )}
            </details>
          )}
          <div className="planner-note">
            ✳ &nbsp; Changes make a new version. Your client sees the last
            shared version until you re-share.
          </div>
          <div className="days">
            {week.days.map((day, index) => (
              <details
                className="day-card"
                id={`day-${index}`}
                key={names[index]}
                open={index === 0}
              >
                <summary>
                  <div>
                    <span className="day-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <strong>{names[index]}</strong>
                      <small>
                        {day.meals.length} meals · {day.workouts.length}{" "}
                        exercises
                      </small>
                    </span>
                  </div>
                  <div className="day-total">
                    {day.meals.length
                      ? `${day.total} kcal`
                      : "No foods assigned — 0 kcal"}{" "}
                    <span>⌄</span>
                  </div>
                </summary>
                <div className="day-body">
                  <div className="day-column">
                    <div className="mini-heading">
                      <h3>Meals</h3>
                      <span>COACH-ENTERED VALUES</span>
                    </div>
                    {day.meals.length ? (
                      day.meals.map((meal) => (
                        <div className="plan-item" key={meal.id}>
                          <span className="food-icon">◉</span>
                          <span>
                            <strong>{meal.name}</strong>
                            <small>
                              {meal.type} · {formatQuantity(meal.quarters)} ×{" "}
                              {meal.serving}
                            </small>
                          </span>
                          <span className="item-detail">
                            {Math.floor(
                              (meal.calories * meal.quarters + 2) / 4,
                            )}{" "}
                            kcal
                          </span>
                          <details className="inline-details">
                            <summary aria-label={`Edit ${meal.name}`}>
                              Edit
                            </summary>
                            <div className="details-content">
                              <form action={changePlan} className="form-stack">
                                <input
                                  type="hidden"
                                  name="clientId"
                                  value={clientId}
                                />
                                <input type="hidden" name="day" value={index} />
                                <input
                                  type="hidden"
                                  name="version"
                                  value={week.current_version}
                                />
                                <input
                                  type="hidden"
                                  name="op"
                                  value="editMeal"
                                />
                                <input
                                  type="hidden"
                                  name="itemId"
                                  value={meal.id}
                                />
                                <label>
                                  Meal type
                                  <select
                                    name="mealType"
                                    defaultValue={meal.type}
                                  >
                                    {mealTypes.map((type) => (
                                      <option key={type}>{type}</option>
                                    ))}
                                  </select>
                                </label>
                                <label>
                                  Servings
                                  <input
                                    name="quantity"
                                    type="number"
                                    min="0.25"
                                    max="1000"
                                    step="0.25"
                                    defaultValue={formatQuantity(meal.quarters)}
                                    required
                                  />
                                </label>
                                <button className="button primary small">
                                  Save meal
                                </button>
                              </form>
                            </div>
                          </details>
                          <form action={changePlan}>
                            <input
                              type="hidden"
                              name="clientId"
                              value={clientId}
                            />
                            <input type="hidden" name="day" value={index} />
                            <input
                              type="hidden"
                              name="version"
                              value={week.current_version}
                            />
                            <input type="hidden" name="op" value="removeMeal" />
                            <input
                              type="hidden"
                              name="itemId"
                              value={meal.id}
                            />
                            <button
                              className="icon-button"
                              aria-label={`Remove ${meal.name}`}
                            >
                              ×
                            </button>
                          </form>
                        </div>
                      ))
                    ) : (
                      <p className="empty-inline">
                        No foods assigned — 0 kcal.
                      </p>
                    )}
                    <details className="add-details">
                      <summary>+ Add a meal</summary>
                      <form
                        action={changePlan}
                        className="form-stack inset-form"
                      >
                        <input type="hidden" name="clientId" value={clientId} />
                        <input type="hidden" name="day" value={index} />
                        <input
                          type="hidden"
                          name="version"
                          value={week.current_version}
                        />
                        <input type="hidden" name="op" value="addMeal" />
                        <label>
                          Meal type
                          <select name="mealType">
                            {mealTypes.map((type) => (
                              <option key={type}>{type}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Food
                          <select name="foodId" required defaultValue="">
                            <option value="" disabled>
                              Select a food
                            </option>
                            {foods.rows.map((food) => (
                              <option key={food.id} value={food.id}>
                                {food.name} · {food.serving} · {food.calories}{" "}
                                kcal
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Servings
                          <input
                            type="number"
                            name="quantity"
                            min="0.25"
                            max="1000"
                            step="0.25"
                            defaultValue="1"
                            required
                          />
                        </label>
                        <button
                          className="button primary small"
                          disabled={!foods.rows.length}
                        >
                          Add meal
                        </button>
                        {!foods.rows.length && (
                          <Link href="/coach/foods" className="text-link">
                            Add a food first ↗
                          </Link>
                        )}
                      </form>
                    </details>
                  </div>
                  <div className="day-column">
                    <div className="mini-heading">
                      <h3>Movement</h3>
                      <span>WORKOUT</span>
                    </div>
                    {day.workouts.length ? (
                      day.workouts.map((w) => (
                        <div className="plan-item" key={w.id}>
                          <span className="workout-icon">↗</span>
                          <span>
                            <strong>{w.exercise}</strong>
                            <small>
                              {w.sets} sets × {w.reps} reps
                              {w.notes ? ` · ${w.notes}` : ""}
                            </small>
                          </span>
                          <details className="inline-details">
                            <summary aria-label={`Edit ${w.exercise}`}>
                              Edit
                            </summary>
                            <div className="details-content">
                              <form action={changePlan} className="form-stack">
                                <input
                                  type="hidden"
                                  name="clientId"
                                  value={clientId}
                                />
                                <input type="hidden" name="day" value={index} />
                                <input
                                  type="hidden"
                                  name="version"
                                  value={week.current_version}
                                />
                                <input
                                  type="hidden"
                                  name="op"
                                  value="editWorkout"
                                />
                                <input
                                  type="hidden"
                                  name="itemId"
                                  value={w.id}
                                />
                                <label>
                                  Exercise
                                  <input
                                    name="exercise"
                                    defaultValue={w.exercise}
                                    maxLength={100}
                                    required
                                  />
                                </label>
                                <label>
                                  Sets
                                  <input
                                    name="sets"
                                    type="number"
                                    min="1"
                                    max="20"
                                    defaultValue={w.sets}
                                    required
                                  />
                                </label>
                                <label>
                                  Reps
                                  <input
                                    name="reps"
                                    type="number"
                                    min="1"
                                    max="100"
                                    defaultValue={w.reps}
                                    required
                                  />
                                </label>
                                <label>
                                  Notes
                                  <input
                                    name="notes"
                                    maxLength={200}
                                    defaultValue={w.notes}
                                  />
                                </label>
                                <button className="button primary small">
                                  Save exercise
                                </button>
                              </form>
                            </div>
                          </details>
                          <form action={changePlan}>
                            <input
                              type="hidden"
                              name="clientId"
                              value={clientId}
                            />
                            <input type="hidden" name="day" value={index} />
                            <input
                              type="hidden"
                              name="version"
                              value={week.current_version}
                            />
                            <input
                              type="hidden"
                              name="op"
                              value="removeWorkout"
                            />
                            <input type="hidden" name="itemId" value={w.id} />
                            <button
                              className="icon-button"
                              aria-label={`Remove ${w.exercise}`}
                            >
                              ×
                            </button>
                          </form>
                        </div>
                      ))
                    ) : (
                      <p className="empty-inline">No exercises added yet.</p>
                    )}
                    <details className="add-details">
                      <summary>+ Add an exercise</summary>
                      <form
                        action={changePlan}
                        className="form-stack inset-form"
                      >
                        <input type="hidden" name="clientId" value={clientId} />
                        <input type="hidden" name="day" value={index} />
                        <input
                          type="hidden"
                          name="version"
                          value={week.current_version}
                        />
                        <input type="hidden" name="op" value="addWorkout" />
                        <label>
                          Exercise
                          <input
                            name="exercise"
                            required
                            maxLength={100}
                            placeholder="e.g. Squats"
                          />
                        </label>
                        <div className="form-pair">
                          <label>
                            Sets
                            <input
                              name="sets"
                              type="number"
                              min="1"
                              max="20"
                              required
                              defaultValue="3"
                            />
                          </label>
                          <label>
                            Reps
                            <input
                              name="reps"
                              type="number"
                              min="1"
                              max="100"
                              required
                              defaultValue="10"
                            />
                          </label>
                        </div>
                        <label>
                          Notes (optional)
                          <input
                            name="notes"
                            maxLength={200}
                            placeholder="e.g. Take your time"
                          />
                        </label>
                        <button className="button primary small">
                          Add exercise
                        </button>
                      </form>
                    </details>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">
        Not medical advice. Calorie numbers are the values the coach typed.
      </p>
    </Shell>
  );
}
