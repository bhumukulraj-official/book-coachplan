# Architecture — CoachPlan

Status: proposed minimal design for the ₹32,500 bounded pilot. No source code, migrations or runtime behavior is claimed to exist. Decision records are in `adr/`.

## Deployment shape and modules

**One Next.js full-stack application with server-side domain modules.** Modules: coach/client identity → food library → seven-day plan/versioning → workout list → share grant/current-week projection → meal logging/audit. Every mutation passes server-side validation and coach/client scope authorization. No external provider, WhatsApp, photo-AI or clinical module exists.

Data flow: coach food/plan/workout → server-side calorie calculation → share grant → client current-week view → meal log. Plan edits create a new version and follow the approved re-share rule. All operations are synchronous at this scope.

## Conceptual data model and access

- `Food(id,businessId,name,serving,calories,precision,active,version)` — Coach read/write; Client read only when included in a shared plan.
- `MealPlan(id,businessId,clientId,weekStart,timeZone,status,version,sharedAt)` — Coach read/write/share; Client read own shared version; Worker read projection.
- `PlanDay(id,planId,dayIndex)` and `MealSlot(id,planDayId,mealType,foodId,quantity)` — Coach read/write; Client read own shared; Worker read.
- `Workout(id,planDayId,exercise,sets,reps,notes)` — Coach read/write; Client read own shared.
- `MealLog(id,clientId,mealSlotId,planVersion,status,actor,loggedAt)` — Coach read and edit only if CP-06 permits; Client read/write own; Worker read.
- `ShareGrant(id,planId,clientId,status,grantedAt,revokedAt)` — Coach read/write; Client read own.
- `AuditEntry(actor,action,resource,timestamp,outcome)` — Coach read; service append.

All entities carry stable IDs, business scope and created/updated timestamps. Daily totals derive from saved food values/quantities with approved rounding. Foreign keys prevent cross-coach/client/plan relationships. Exact constraints/retention are implemented after CP-01 to CP-07 close.

## State flow and invariants

`library_ready → plan_built → shared → logged`

- First valid food makes the library ready; food edits require plan totals to recalculate on next save.
- Valid seven-day plan: `plan_built`; edits create a new version and require re-share under CP-05.
- Coach share: `plan_built → shared`; revoke removes client access without deleting the coach's plan.
- Client marks an assigned meal: creates/updates `MealLog` and `shared → logged`; undo returns to not done with audit.
- Current week uses CP-02 week start/time zone. Historical logs remain tied to their plan version.

Reject invalid transitions and stale versions. No public plan view or preview changes logs. A failed save leaves the prior version unchanged and visible for retry.

## Security and privacy model

- Coach-workspace scope. Every food, plan, workout, share and log query checks coach/client ownership; anonymous access is denied.
- Use one maintained auth mechanism with secure sessions. Clients can only read explicitly shared plans and write own meal logs; worker cannot author plans or alter logs.
- Validate food/serving/calories, quantities, sets/reps and log actions; parameterize database access. Record audit for plan, share and log mutations and denied attempts.
- Keep client data minimal and out of logs/exports unless approved. Agree retention/backup and offboarding before live client data.

## Product-specific safety / design decisions

- Calories are sums of coach-entered values, not independently verified nutrition or medical advice.
- No meal-photo estimation, clinical diet, diagnosis or autonomous coaching.
- Plan versions and share grants prevent silent changes to a client's current week.
- Client logging is attributable and undoable; cross-client access is denied.

These decisions are recorded with Status, Context, Decision and Consequences in `adr/`.
