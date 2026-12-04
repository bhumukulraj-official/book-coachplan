# 14 — Data model · CoachPlan

**Stage:** Start
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `12`, `13` — scaffold and CI green; `_state/SPEC-LOCK.md` has CP-02…CP-07 and GAP-01/03/04/05/14/16
**Attach / @-reference:** `docs/architecture/ARCHITECTURE.md` ("Conceptual data model", "State flow"), `adr/ADR-002-data.md`, `docs/product/PILOT_SPEC.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S3, §S5, §S6), `_state/SPEC-LOCK.md`, `_state/PLAN.md`
**Anchor:** none yet
**Gate:** CP-01 (identity records), CP-02 (week/time zone columns), CP-03 (calorie precision), CP-04 (sets/reps bounds), CP-05 (version/share model), CP-06 (log/audit), CP-07 (fixtures, retention), GAP-01, GAP-03, GAP-04, GAP-05, GAP-14, GAP-16 — all `CLOSED` or `ASSUMED-APPROVED`
**Human inputs needed:** a disposable local or container PostgreSQL; approval of the schema diagram before migrations are applied
**Produces:** schema, first reversible migration(s), constraint/index definitions, synthetic seed script, schema tests. Protected: migrations (this prompt creates them, never edits applied ones).

## Role
You are a senior backend engineer designing CoachPlan's PostgreSQL schema with the ORM chosen in `_state/PLAN.md`.

## Context
- Entities from `ARCHITECTURE.md`: `Food(id,businessId,name,serving,calories,precision,active,version)`, `MealPlan(id,businessId,clientId,weekStart,timeZone,status,version,sharedAt)`, `PlanDay(id,planId,dayIndex)`, `MealSlot(id,planDayId,mealType,foodId,quantity)`, `Workout(id,planDayId,exercise,sets,reps,notes)`, `MealLog(id,clientId,mealSlotId,planVersion,status,actor,loggedAt)`, `ShareGrant(id,planId,clientId,status,grantedAt,revokedAt)`, `AuditEntry(actor,action,resource,timestamp,outcome)`. All carry stable IDs, business scope and created/updated timestamps.
- Plan states: `library_ready → plan_built → shared → logged`.
- `ADR-002`: one current log per client + plan meal slot; totals reproducible from saved slots; old logs not rewritten by plan edits; foreign keys prevent cross-coach/client/plan relationships.
- Identity records (business, coach, client) are not in the docs; their shape comes from `_state/SPEC-LOCK.md` GAP-01.
- Weeks and time zones: `weekStart` is a date plus stored `timeZone` (CP-02). Timestamps are `timestamptz` UTC.
- Role access (`ARCHITECTURE.md`): Coach read/write; Client reads own shared; Worker reads projections; `AuditEntry` is service-append and coach-read.
- No exports, uploads or provider tables exist.

## Task
Implement the schema and migrations:
- Tables for all entities plus identity records as locked; opaque non-sequential public IDs; `businessId` on every coach-owned row.
- Constraints: one `MealPlan` per client per `weekStart` (docs: one 7-day plan per client/week); `PlanDay.dayIndex` 0–6 unique per plan; exactly seven days enforced at write (transaction) and tested; composite foreign keys that include `businessId` so a plan cannot reference another coach's client or food; calories ≥ 0 and within the locked sanity bound; sets/reps check constraints from CP-04; unique current `MealLog` per (`clientId`, `mealSlotId`); `AuditEntry` append-only (no update/delete from the app role).
- Versioning exactly as locked in GAP-03 (immutable snapshots vs in-place); `MealLog.planVersion` set from the shared version.
- Exact-decimal types for calories and quantity; no floats.
- Indexes on every foreign key and on the hot lookups: client + `weekStart`, plan id for day/slot/workout load, `ShareGrant` by client + status.
- An idempotency-key table (key, actor, request hash, stored result, created time; unique per actor + key) used by `16`'s helper.
- Reversible migrations; a seed script with synthetic data only: two businesses (to prove isolation), one coach each, two clients, a few foods, one full seven-day plan with workouts, one shared plan with a log (fixtures per CP-07).

## Process
1. **Explore (read-only):** read the attached docs, `_state/SPEC-LOCK.md` and the scaffold. Find the ORM conventions in `_state/PLAN.md`.
2. **Plan:** at most 6 bullets (tables, constraints, versioning model, files, tests, risks). Show a short schema outline; ask if any gate is open.
3. **Tests first:** write failing database tests for each constraint: duplicate plan for client+week, eighth or duplicate day, negative calories, cross-business reference, duplicate current log, update of an audit row. Show them fail for the right reason.
4. **Implement:** schema and migration, smallest change that passes.
5. **Verify:** apply migrations to a disposable database, roll back and re-apply, run the seed, run format, lint, typecheck, tests, `npm audit`.
6. **Self-review the diff:** remove unneeded columns and indexes; list changed files not in *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: domain names (`mealSlot`, `shareGrant`), no generic base classes, no unused columns.
- Standards for this stage: `02-STANDARDS.md §S6` (constraints in the database, `timestamptz`, exact decimals, opaque IDs, reversible migrations), §S3 (collect only the inventory fields; no DOB, weight, phone, address), §S5 (migrations are a separate deploy step, backward compatible).
- Do not build: export tables, notification/queue tables, public-link tokens, macros/nutrition columns, weekly-total columns (unless GAP-06 changes), multi-coach tenancy tables beyond `businessId` scoping, payments.
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit an applied migration; add a new one. Never edit existing tests.
- Seed data is synthetic only; never real names, phones or food logs.
- Protected files this stage may change: new migrations, ORM config.

## Acceptance (done means)
- [ ] Migrations apply, roll back and re-apply on a disposable database
- [ ] Constraint tests pass for the rules above (supports `CP-F1-F`, `CP-F2-F`, `CPX-CONC-1`, `CPX-SEC-2`)
- [ ] Seed script creates the synthetic fixtures and nothing else
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Standards checks: S6 constraints and types, S3 inventory-only columns
- [ ] Diff contains only this stage's work; no real data
- [ ] `_state/PROGRESS.md` updated for `14`

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) exact commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: migration SQL, constraints, audit append-only rule, seed script. Then propose one Conventional Commit message (`feat(db): add coachplan schema and constraints`) and a PR description.

## Stop and ask if
GAP-03 (versioning model) or any CP value is `OPEN`, the identity model is undecided, the seed needs real data, a constraint cannot be expressed without leaving the docs' model, or a migration would run against a non-disposable database.
