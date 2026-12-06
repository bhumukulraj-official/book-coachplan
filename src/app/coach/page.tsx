import Link from "next/link";
import { Shell, PageHeading } from "@/components/shell";
import { db } from "@/lib/db";
import { requireActor } from "@/lib/session";
import { currentWeek } from "@/lib/plans";
export default async function CoachHome() {
  const actor = await requireActor("coach");
  const [clients, foods, plans] = await Promise.all([
    db.query<{ count: string }>(
      'SELECT count(*) FROM "user" WHERE "businessId"=$1 AND role=\'client\' AND active=true',
      [actor.businessId],
    ),
    db.query<{ count: string }>(
      "SELECT count(*) FROM food WHERE business_id=$1 AND active=true",
      [actor.businessId],
    ),
    db.query<{ count: string }>(
      "SELECT count(*) FROM meal_plan p JOIN share_grant g ON g.plan_id=p.id AND g.status='active' WHERE p.business_id=$1 AND p.week_start=$2",
      [actor.businessId, currentWeek()],
    ),
  ]);
  const recent = await db.query<{ id: string; name: string; email: string }>(
    'SELECT id,name,email FROM "user" WHERE "businessId"=$1 AND role=\'client\' AND active=true ORDER BY "createdAt" DESC LIMIT 5',
    [actor.businessId],
  );
  return (
    <Shell actor={actor} active="Overview">
      <PageHeading
        eyebrow="YOUR COACHING SPACE"
        title={`Welcome back, ${actor.name.split(" ")[0]}.`}
        description="A little planning goes a long way. Here’s your workspace at a glance."
        action={
          <Link className="button primary" href="/coach/clients">
            View clients <span>↗</span>
          </Link>
        }
      />
      <div className="hero">
        <div>
          <span className="hero-pill">✳ &nbsp; YOUR WEEK, SIMPLIFIED</span>
          <h2>
            Good plans make
            <br />
            <em>great progress.</em>
          </h2>
          <p>
            Bring meals, movement, and your clients together in one thoughtful
            space.
          </p>
          <Link className="button light" href="/coach/clients">
            Plan this week <span>↗</span>
          </Link>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <span>✳</span>
          <i></i>
        </div>
      </div>
      <div className="section-title">
        <div>
          <p className="eyebrow">THE BIG PICTURE</p>
          <h2>At a glance</h2>
        </div>
        <span>THIS WEEK</span>
      </div>
      <div className="stats">
        <Link className="stat-card" href="/coach/clients">
          <span className="stat-icon peach">♧</span>
          <div>
            <p>Active clients</p>
            <strong>{clients.rows[0].count}</strong>
            <small>People in your workspace</small>
          </div>
          <b>↗</b>
        </Link>
        <Link className="stat-card" href="/coach/foods">
          <span className="stat-icon sage">◉</span>
          <div>
            <p>Foods in library</p>
            <strong>{foods.rows[0].count}</strong>
            <small>Ready to add to plans</small>
          </div>
          <b>↗</b>
        </Link>
        <Link className="stat-card" href="/coach/clients">
          <span className="stat-icon yellow">◷</span>
          <div>
            <p>Shared this week</p>
            <strong>{plans.rows[0].count}</strong>
            <small>Current client plans</small>
          </div>
          <b>↗</b>
        </Link>
      </div>
      <div className="section-title">
        <div>
          <p className="eyebrow">YOUR PEOPLE</p>
          <h2>Clients</h2>
        </div>
        <Link href="/coach/clients" className="text-link">
          View all clients ↗
        </Link>
      </div>
      <div className="panel">
        {recent.rows.length ? (
          recent.rows.map((c) => (
            <Link
              href={`/coach/plans/${c.id}`}
              className="client-row"
              key={c.id}
            >
              <span className="avatar">{c.name[0]}</span>
              <span>
                <strong>{c.name}</strong>
                <small>{c.email}</small>
              </span>
              <span className="row-end">Open weekly plan ↗</span>
            </Link>
          ))
        ) : (
          <p className="empty">
            No clients yet. Add your first client to start planning.
          </p>
        )}
      </div>
      <p className="disclaimer">
        Not medical advice. Calorie numbers are the values the coach typed.
      </p>
    </Shell>
  );
}
