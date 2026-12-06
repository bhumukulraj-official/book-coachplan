import "server-only";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { db } from "./db";

export type Actor = {
  id: string;
  role: "coach" | "client";
  businessId: string;
  name: string;
};
export async function requireActor(
  role?: Actor["role"],
  allowPasswordChange = false,
): Promise<Actor> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const result = await db.query<
    Actor & { active: boolean; mustChangePassword: boolean }
  >(
    'SELECT id, role, "businessId", name, active, "mustChangePassword" FROM "user" WHERE id=$1',
    [session.user.id],
  );
  const actor = result.rows[0];
  if (!actor || !actor.active) redirect("/login?error=inactive");
  if (role && actor.role !== role) {
    await db.query(
      "INSERT INTO audit_entry(id,actor_id,business_id,action,resource_id,outcome) VALUES($1,$2,$3,$4,$5,$6)",
      [
        randomUUID(),
        actor.id,
        actor.businessId,
        "authorization.denied",
        role,
        "denied",
      ],
    );
    redirect(actor.role === "coach" ? "/coach" : "/client");
  }
  if (actor.mustChangePassword && !allowPasswordChange)
    redirect("/change-password?setup=1");
  return actor;
}
