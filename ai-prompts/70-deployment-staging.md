# 70 — Deployment to staging · CoachPlan

**Stage:** Ship
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `62`, `63`; review findings triaged; tests green
**Attach / @-reference:** `docs/operations/DEPLOYMENT.md`, `docs/engineering/TESTING_STRATEGY.md` ("Security and operational checks"), `docs/handover/HANDOVER.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S5, §S9), `_state/SPEC-LOCK.md`, `_state/PLAN.md`
**Anchor:** the CI workflow from `13`
**Gate:** CP-01 (access), CP-02 (week/time zone values), CP-03, CP-04, CP-05, CP-06, CP-07 (fixtures, signatory) — all `CLOSED` or `ASSUMED-APPROVED`
**Human inputs needed (human-only):** the client's hosting account and HTTPS host, a staging PostgreSQL database, staging secrets entered by the human (never pasted into chat), approval to deploy. Production deploy, DNS and production credentials are human-only and out of scope.
**Produces:** deployment configuration for staging only, `docs/operations/STAGING_RUN.md` (new file: steps, commit, migration, smoke results, rollback). Protected: CI workflows or Dockerfile only if the plan names them.

## Role
You are a release engineer deploying CoachPlan to a staging environment with synthetic data and recording the result.

## Context
- Runtime: one Next.js app and PostgreSQL; staging mirrors production; separate synthetic dev, staging and production coaches, clients and databases (`DEPLOYMENT.md`).
- Proposed sequence: pin Node and dependencies, `npm ci`, `npm test`, `npm run build`; back up before migration, apply the controlled migration (proposed `npx prisma migrate deploy`, adjust to the chosen tool); deploy staging behind HTTPS with `npm run start`; run F1–F4 smoke and failure cases; verify hand-calculated seven-day sums, workout bounds, share/version/revoke and client meal-log audit; keep the previous release for rollback (schema rollback may need a forward fix or restore).
- Smoke cases: unauthorized client access, invalid serving/calorie, week rollover, revoked plan, unauthorized log edit.
- Cases: `CPX-OPS-1` (staging smoke) and `CPX-OPS-3` (one representative food, plan, workout, share and log verified end to end).
- Env: the final names in `.env.example` (proposed: `APP_ORIGIN`, `DATABASE_URL`, `SESSION_SECRET`, `PLAN_WEEK_START`, …). No external provider exists, so there is no provider onboarding.
- Monitoring signals to wire: auth failures, plan calculation errors, share/revoke failures, log-save failures, database health, backup age; alerts carry no client payloads.
- M2 gate: demonstrate F1–F4 and failure handling on staging.

## Task
- Prepare staging config from `.env.example` with placeholders; the human sets real staging values.
- Run the controlled migration as a separate step after a backup; record the migration name and result.
- Deploy to staging, check liveness/readiness, run the smoke cases above with synthetic fixtures, and record each result in `docs/operations/STAGING_RUN.md` with timestamp, version/commit and environment.
- Write a rollback step: previous release redeploy, plus a note when the schema needs a forward fix or restore.
- Record results for `CPX-OPS-1` and `CPX-OPS-3` in `docs/engineering/TEST_EVIDENCE.md` (add rows; no edits to existing docs).
- List what the human must still do for production.

## Process
1. **Explore (read-only):** read the docs and the repo; confirm gates and human-supplied access.
2. **Plan:** at most 6 bullets (target, steps, backup point, smoke list, rollback, risks). Stop if hosting access is missing.
3. **Tests first:** write the smoke checklist as a script or manual list before deploying.
4. **Implement:** deploy to staging only.
5. **Verify:** run smoke and failure cases; confirm logs show no client data.
6. **Self-review the diff:** only deployment config and the run record.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: scripts are small and idempotent; secrets only via the host's secret store.
- Standards for this stage: `02-STANDARDS.md §S5` (env validation, migrations separate and backward compatible, rollback, health), §S1 (HTTPS, headers, no secrets in logs), §S9.
- Do not build: production deploy, DNS changes, real client data, monitoring SaaS, auto-scaling, extra environments.
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit existing tests or docs. Never print or commit secrets.
- Never run a migration without a backup point on staging; never touch production.
- Protected files: CI/Dockerfile only if the plan says so.

## Acceptance (done means)
- [ ] Staging reachable over HTTPS; liveness and readiness OK
- [ ] `CPX-OPS-1`: smoke and failure cases recorded with results
- [ ] `CPX-OPS-3`: one food, plan, workout, share and log verified, recorded
- [ ] Rollback step written and, if feasible, exercised once
- [ ] Format, lint, typecheck, tests and `npm audit` pass before deploy
- [ ] Diff contains only staging work; no secrets
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: environment values (names only), migration step, rollback. Then propose one Conventional Commit message (`docs(ops): record staging deployment`) and a PR description.

## Stop and ask if
Hosting access or staging database is missing, a gate is open, a step would touch production, real client data is requested, or the migration is not backward compatible.
