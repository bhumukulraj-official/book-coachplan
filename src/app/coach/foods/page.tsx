import { randomUUID } from "node:crypto";
import { Shell, PageHeading, Message } from "@/components/shell";
import { requireActor } from "@/lib/session";
import { db } from "@/lib/db";
import { saveFood, setFoodActive, deleteFood } from "@/lib/actions";
type Food = {
  id: string;
  name: string;
  serving: string;
  calories: number;
  active: boolean;
  version: number;
};
export default async function Foods({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const actor = await requireActor("coach");
  const params = await searchParams;
  const foods = await db.query<Food>(
    "SELECT id,name,serving,calories,active,version FROM food WHERE business_id=$1 ORDER BY active DESC,name LIMIT 200",
    [actor.businessId],
  );
  return (
    <Shell actor={actor} active="Food library">
      <PageHeading
        eyebrow="YOUR BUILDING BLOCKS"
        title="Food library"
        description="Your go-to foods, all in one place. Calories are the values you enter."
      />
      <Message {...params} />
      <div className="two-column">
        <section className="panel form-panel">
          <div className="panel-heading">
            <span className="icon-box">✳</span>
            <div>
              <h2>Add a food</h2>
              <p>Start with a name and serving.</p>
            </div>
          </div>
          <form action={saveFood} className="form-stack">
            <input type="hidden" name="idempotencyKey" value={randomUUID()} />
            <label>
              Food name
              <input
                name="name"
                required
                maxLength={100}
                placeholder="e.g. Rolled oats"
              />
            </label>
            <label>
              Serving description
              <input
                name="serving"
                required
                maxLength={100}
                placeholder="e.g. ½ cup"
              />
            </label>
            <label>
              Calories per serving
              <input
                name="calories"
                type="number"
                min="0"
                max="10000"
                step="1"
                required
                placeholder="e.g. 150"
              />
            </label>
            <button className="button primary">+ Add to library</button>
          </form>
        </section>
        <section>
          <div className="section-title compact">
            <div>
              <p className="eyebrow">YOUR LIBRARY</p>
              <h2>
                All foods <span className="count">{foods.rows.length}</span>
              </h2>
            </div>
          </div>
          <div className="panel">
            {foods.rows.length === 0 ? (
              <p className="empty">
                Your food library is empty. Add a food to get started.
              </p>
            ) : (
              foods.rows.map((food) => (
                <div className="food-row" key={food.id}>
                  <span className="food-icon">◉</span>
                  <div className="food-info">
                    <strong>{food.name}</strong>
                    <small>
                      {food.serving} {food.active ? "" : " · Inactive"}
                    </small>
                  </div>
                  <span className="calorie">
                    <strong>{food.calories}</strong>
                    <small>kcal</small>
                  </span>
                  <details className="inline-details">
                    <summary aria-label={`Edit ${food.name}`}>•••</summary>
                    <div className="details-content">
                      <form action={saveFood} className="form-stack">
                        <input
                          type="hidden"
                          name="idempotencyKey"
                          value={randomUUID()}
                        />
                        <input type="hidden" name="id" value={food.id} />
                        <input
                          type="hidden"
                          name="version"
                          value={food.version}
                        />
                        <label>
                          Name
                          <input
                            name="name"
                            defaultValue={food.name}
                            required
                            maxLength={100}
                          />
                        </label>
                        <label>
                          Serving
                          <input
                            name="serving"
                            defaultValue={food.serving}
                            required
                            maxLength={100}
                          />
                        </label>
                        <label>
                          Calories
                          <input
                            name="calories"
                            type="number"
                            min="0"
                            max="10000"
                            defaultValue={food.calories}
                            required
                          />
                        </label>
                        <button className="button primary">Save changes</button>
                      </form>
                      <form action={setFoodActive}>
                        <input type="hidden" name="id" value={food.id} />
                        <input
                          type="hidden"
                          name="version"
                          value={food.version}
                        />
                        <input
                          type="hidden"
                          name="active"
                          value={String(!food.active)}
                        />
                        <button className="button subtle">
                          {food.active ? "Deactivate food" : "Reactivate food"}
                        </button>
                      </form>
                      <form action={deleteFood}>
                        <input type="hidden" name="id" value={food.id} />
                        <input
                          type="hidden"
                          name="version"
                          value={food.version}
                        />
                        <button className="button subtle">
                          Delete if unused
                        </button>
                      </form>
                    </div>
                  </details>
                </div>
              ))
            )}
          </div>
          <p className="footnote">
            Calories are sums of values entered by the coach, not verified
            nutritional information.
          </p>
        </section>
      </div>
    </Shell>
  );
}
