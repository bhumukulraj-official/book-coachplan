import { randomUUID } from "node:crypto";
import { Shell, PageHeading, Message } from "@/components/shell";
import { requireActor } from "@/lib/session";
import { db } from "@/lib/db";
import { currentWeek, formatQuantity, type Week } from "@/lib/plans";
import { setMealLog } from "@/lib/actions";
const names = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export default async function ClientWeek({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const actor = await requireActor("client");
  const params = await searchParams;
  const result = await db.query<{ version_id: string; days: Week }>(
    `SELECT v.id AS version_id,v.days FROM meal_plan p JOIN share_grant g ON g.plan_id=p.id AND g.status='active' JOIN plan_version v ON v.plan_id=p.id AND v.version=g.version WHERE p.client_id=$1 AND p.business_id=$2 AND p.week_start=$3`,
    [actor.id, actor.businessId, currentWeek()],
  );
  const plan = result.rows[0];
  const logs = plan
    ? await db.query<{ meal_id: string; done: boolean; note: string | null }>(
        "SELECT meal_id,done,note FROM meal_log WHERE client_id=$1 AND plan_version_id=$2",
        [actor.id, plan.version_id],
      )
    : { rows: [] };
  const byMeal = new Map(logs.rows.map((log) => [log.meal_id, log]));
  const total = plan?.days.reduce((n, day) => n + day.meals.length, 0) ?? 0;
  const done = logs.rows.filter((l) => l.done).length;
  return (
    <Shell actor={actor} active="My week">
      <PageHeading
        eyebrow="YOUR PLAN"
        title={`You’ve got this, ${actor.name.split(" ")[0]}.`}
        description={`Your plan for the week of ${currentWeek()}. One day at a time.`}
      />
      <Message {...params} />
      {!plan ? (
        <div className="panel empty-plan">
          <span className="large-icon">✳</span>
          <h2>Your week is on its way.</h2>
          <p>
            Your coach hasn’t shared a plan for this week yet. Check back soon.
          </p>
        </div>
      ) : (
        <>
          <div className="client-banner">
            <div>
              <p className="eyebrow">A LITTLE PROGRESS ADDS UP</p>
              <h2>Let’s take it day by day.</h2>
              <p>Mark your meals as you go. You can always undo a check-in.</p>
            </div>
            <div className="progress-ring">
              <strong>
                {done}/{total}
              </strong>
              <small>MEALS DONE</small>
            </div>
          </div>
          <div className="section-title">
            <div>
              <p className="eyebrow">YOUR WEEK AT A GLANCE</p>
              <h2>Your daily plan</h2>
            </div>
          </div>
          <div className="days">
            {plan.days.map((day, index) => (
              <details
                className="day-card client-day"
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
                      <span>YOUR CHECK-INS</span>
                    </div>
                    {day.meals.length ? (
                      day.meals.map((meal) => {
                        const log = byMeal.get(meal.id);
                        return (
                          <div className="client-meal-group" key={meal.id}>
                            <div className="client-meal">
                              <span className="food-icon">◉</span>
                              <span>
                                <strong>{meal.name}</strong>
                                <small>
                                  {meal.type} · {formatQuantity(meal.quarters)}{" "}
                                  × {meal.serving}
                                </small>
                                {log?.note && <small>Note: {log.note}</small>}
                              </span>
                              <form action={setMealLog}>
                                <input
                                  type="hidden"
                                  name="idempotencyKey"
                                  value={randomUUID()}
                                />
                                <input
                                  type="hidden"
                                  name="versionId"
                                  value={plan.version_id}
                                />
                                <input
                                  type="hidden"
                                  name="mealId"
                                  value={meal.id}
                                />
                                <input
                                  type="hidden"
                                  name="done"
                                  value={String(!log?.done)}
                                />
                                <input
                                  type="hidden"
                                  name="note"
                                  value={log?.note ?? ""}
                                />
                                <button
                                  className={`button small ${log?.done ? "done" : "outline"}`}
                                >
                                  {log?.done ? "✓ Done · Undo" : "Mark done"}
                                </button>
                              </form>
                            </div>
                            <details className="add-details meal-note">
                              <summary>
                                {log?.note ? "Edit note" : "+ Add a note"}
                              </summary>
                              <form
                                action={setMealLog}
                                className="form-stack inset-form"
                              >
                                <input
                                  type="hidden"
                                  name="idempotencyKey"
                                  value={randomUUID()}
                                />
                                <input
                                  type="hidden"
                                  name="versionId"
                                  value={plan.version_id}
                                />
                                <input
                                  type="hidden"
                                  name="mealId"
                                  value={meal.id}
                                />
                                <input
                                  type="hidden"
                                  name="done"
                                  value={String(log?.done ?? false)}
                                />
                                <label>
                                  Note for your coach
                                  <input
                                    name="note"
                                    maxLength={200}
                                    defaultValue={log?.note ?? ""}
                                  />
                                </label>
                                <button className="button primary small">
                                  Save note
                                </button>
                              </form>
                            </details>
                          </div>
                        );
                      })
                    ) : (
                      <p className="empty-inline">
                        No foods assigned — 0 kcal.
                      </p>
                    )}
                  </div>
                  <div className="day-column">
                    <div className="mini-heading">
                      <h3>Movement</h3>
                      <span>YOUR WORKOUT</span>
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
                        </div>
                      ))
                    ) : (
                      <p className="empty-inline">
                        No exercises planned for this day.
                      </p>
                    )}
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
