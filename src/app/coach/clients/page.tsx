import { randomUUID } from "node:crypto";
import Link from "next/link";
import { Shell, PageHeading, Message } from "@/components/shell";
import { requireActor } from "@/lib/session";
import { db } from "@/lib/db";
import { createClient, deactivateClient } from "@/lib/actions";
export default async function Clients({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const actor = await requireActor("coach");
  const params = await searchParams;
  const clients = await db.query<{
    id: string;
    name: string;
    email: string;
    active: boolean;
  }>(
    'SELECT id,name,email,active FROM "user" WHERE "businessId"=$1 AND role=\'client\' ORDER BY active DESC,name LIMIT 200',
    [actor.businessId],
  );
  return (
    <Shell actor={actor} active="Clients">
      <PageHeading
        eyebrow="YOUR PEOPLE"
        title="Clients"
        description="A little more organised, a lot more connected."
      />
      <Message {...params} />
      <div className="two-column">
        <section className="panel form-panel">
          <div className="panel-heading">
            <span className="icon-box">♧</span>
            <div>
              <h2>Add a client</h2>
              <p>Create a private client account.</p>
            </div>
          </div>
          <form action={createClient} className="form-stack">
            <input type="hidden" name="idempotencyKey" value={randomUUID()} />
            <label>
              Client name
              <input
                name="name"
                required
                maxLength={100}
                placeholder="Client name"
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                placeholder="client@example.com"
              />
            </label>
            <label>
              Initial password
              <input
                name="password"
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                placeholder="At least 12 characters"
              />
            </label>
            <p className="footnote">
              Share the initial credentials privately. No email is sent by this
              app.
            </p>
            <button className="button primary">+ Add client</button>
          </form>
        </section>
        <section>
          <div className="section-title compact">
            <div>
              <p className="eyebrow">YOUR WORKSPACE</p>
              <h2>
                All clients <span className="count">{clients.rows.length}</span>
              </h2>
            </div>
          </div>
          <div className="panel">
            {!clients.rows.length ? (
              <p className="empty">
                No clients yet. Add a client to create their first plan.
              </p>
            ) : (
              clients.rows.map((client) => (
                <div className="client-row" key={client.id}>
                  <span className="avatar">{client.name[0]}</span>
                  <span>
                    <strong>{client.name}</strong>
                    <small>
                      {client.email} {client.active ? "" : " · Inactive"}
                    </small>
                  </span>
                  {client.active && (
                    <>
                      <Link
                        href={`/coach/plans/${client.id}`}
                        className="button outline small"
                      >
                        View plan ↗
                      </Link>
                      <form action={deactivateClient}>
                        <input type="hidden" name="id" value={client.id} />
                        <button
                          className="link-button"
                          title="Deactivate client"
                        >
                          Deactivate
                        </button>
                      </form>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
          <p className="footnote">
            For this prototype, use synthetic accounts only. Real minor
            onboarding is not enabled.
          </p>
        </section>
      </div>
    </Shell>
  );
}
