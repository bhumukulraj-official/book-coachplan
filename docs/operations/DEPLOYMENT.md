# Deployment, integrations and operations — CoachPlan

Status: **proposed runbook, not a record of an existing deployment**. No source repository, host, database or production URL exists yet. Runtime: one Next.js full-stack application with server-side coach/client modules and PostgreSQL. Exact commands and variable names below are proposed and must be pinned to the implementation at M1.

## Client-owned prerequisites

- One Node.js-supported host/managed Next.js environment with HTTPS and one PostgreSQL database. Private export storage is needed only if the approved handover includes plan exports.
- Client coach owner supplies coach/client provisioning and access (CP-01), week start/time zone/rollover (CP-02), serving/calorie precision and rounding (CP-03), workout units/bounds (CP-04), plan sharing/version/revoke behavior (CP-05), client log edit/undo rights (CP-06), representative fixtures and acceptance signatory.
- No WhatsApp, photo-AI, wearable, clinical or other external provider account is required. The client pays hosting directly.

## Provider-specific readiness

There is no live outside provider. Before activation, verify coach/client authorization, week rollover, calorie arithmetic, plan share/revoke and client-log audit behavior with synthetic users. Any future WhatsApp, AI food recognition or wearable integration needs a new ADR, privacy review, integration contract and scope/price decision.

## Environment separation

Use separate synthetic development, staging and production coaches, clients and databases. Proposed configuration names (final names are implementation-defined and must appear in a redacted `.env.example`):

- `APP_ORIGIN`, `DATABASE_URL`, `SESSION_SECRET` — application origin, PostgreSQL and coach/client sessions.
- `PLAN_WEEK_START`, `PLAN_TIME_ZONE`, `PLAN_ROLLOVER_RULE` — approved current-week behavior.
- `SERVING_PRECISION`, `CALORIE_ROUNDING_MODE`, `WORKOUT_LIMITS_JSON` — approved food/workout bounds.
- `PLAN_SHARE_TTL_DAYS`, `CLIENT_LOG_EDIT_POLICY` — share/revoke and log-edit behavior.
- `BACKUP_RETENTION_DAYS`, `LOG_LEVEL` — recovery baseline and sanitized logging.

Never commit real client health/food logs, coach credentials or session secrets. Use synthetic coach/client data until production consent/retention is approved.

## Proposed commands and deployment sequence

1. Pin Node.js and dependencies in the lockfile. Install with `npm ci`, run checks with `npm test` and build with `npm run build`.
2. Provision PostgreSQL. Back up before migration, then apply the controlled migration (proposed `npx prisma migrate deploy`). Restrict network and database access.
3. Deploy staging with `npm run start` behind HTTPS. Run F1–F4 smoke and failure cases: unauthorized client access, invalid serving/calorie values, week rollover, revoked plan and unauthorized log edit.
4. Verify hand-calculated seven-day calorie sums, workout units/bounds, share/version/revoke and client meal-log audit. Confirm a coach cannot read another coach's clients and a client cannot read another client's plan/logs.
5. Deploy production only after client approval. Record version, migration, plan/rule versions and smoke result. Keep the previous release for rollback; schema rollback may require a forward fix or restore.

## Backups, retention and recovery ownership

The client coach owner/technical contact owns database backups and client-data retention. Proposed baseline until CP-07 closes: daily encrypted PostgreSQL backups with seven daily copies, stored separately from production credentials. Restore at least one isolated sample before M3 and after material schema changes. Plan/log/share retention and deletion require written agreement. Recovery point/time and acceptable data loss are not sold as an SLA.

## Monitoring and cost control

Observe authentication/authorization failures, plan calculation errors, share/revoke failures, log-save failures, database health and backup age. Alert through one client-approved channel without client food/health payloads or secrets. No external per-use provider cost exists; hosting spend remains under the client-approved cap.

## Minimal incident runbook

- **Incorrect plan/calorie calculation:** stop sharing/publishing, preserve plan/version evidence, obtain coach correction and identify affected clients.
- **Client/data exposure:** revoke affected sessions/share grants, stop public access, preserve sanitized evidence and notify the client owner under the approved response process.
- **Bad deploy/migration:** stop writes, compare version/migration, roll back only if schema-compatible; otherwise forward-fix or restore with approval.
- **Database outage:** keep plans/logs unshared, preserve retryable state and reconcile share/log versions after recovery.

Support contact, production URL, actual commands, health path, observability destination and recovery test results are required at handover and currently **not supplied**.
