# 57 — Performance smoke · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** no
**Run after:** `51`, `56`
**Attach / @-reference:** `docs/product/PRD.md` ("Non-functional baseline"), `docs/architecture/ARCHITECTURE.md`, `docs/operations/DEPLOYMENT.md` ("Monitoring and cost control"), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S12, §S6), `_state/PLAN.md`
**Anchor:** the integration test fixtures from `51`
**Gate:** none (the docs sell no availability or response-time SLA; `02-STANDARDS.md §S12` defaults apply)
**Human inputs needed:** none
**Produces:** a small smoke script, query-plan notes, performance rows in `docs/engineering/TEST_EVIDENCE.md`; index or query fixes only if a check fails. Protected: new migrations if an index is needed.

## Role
You are a performance-minded engineer sanity-checking CoachPlan at pilot scale.

## Context
- Baseline workload is one coach workspace, not a multi-tenant platform (`PRD.md`). Availability, response time and recovery SLAs are not sold at this price.
- Defaults from `02-STANDARDS.md §S12`: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a mid-range phone; p95 < 500 ms on staging with pilot data.
- Hot queries: food library list (paginated), load a seven-day plan with slots and workouts, client current-week view, adherence count, share-grant lookup by client and status, audit list.
- Pilot-sized data: one coach, a handful of clients (about 20), weeks of plans per client, each plan seven days with up to about six meal slots per day.
- Database: PostgreSQL; indexes on every foreign key and the hot lookups are set in `14`.
- Case: `CPX-PERF-1`.

## Task
- Seed a pilot-sized synthetic dataset on a disposable database.
- Run `EXPLAIN` (with analyze) on each hot query; confirm index use; record plans; fix a missing index with a migration only if a query does a sequential scan on a growing table.
- Check for N+1 loading of plan → days → slots → workouts using a query counter in a test.
- Run a small load smoke (e.g. dozens of concurrent client-week reads and a few plan saves) and record p50/p95 and errors.
- Measure the client week view on a throttled mobile profile (Lighthouse or equivalent): LCP, INP, CLS, JS size.
- Record the numbers and commands in `docs/engineering/TEST_EVIDENCE.md`; mark unrun checks `NOT RUN`.

## Process
1. **Explore (read-only):** read the query code, schema indexes and `38`/`56` notes.
2. **Plan:** at most 6 bullets (queries, tools, dataset size, thresholds, risks).
3. **Tests first:** add the query-count test and a failing threshold check where a regression is plausible.
4. **Implement:** minimal fixes (index, query shape) only if a check fails.
5. **Verify:** re-run the checks, the test suite, format, lint, typecheck, `npm audit`.
6. **Self-review the diff:** only measurement code, evidence and necessary fixes.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: smallest fix, no caching layer.
- Standards for this stage: `02-STANDARDS.md §S12` (targets above, `EXPLAIN`, no scale the docs exclude), §S6 (index every foreign key, avoid N+1, hard pagination cap).
- Do not build: caching, CDN setup, queues, read replicas, load beyond one coach workspace, an SLA claim.
- No new dependencies unless `_state/PLAN.md` names them (a load-test or Lighthouse tool must be named and verified first).
- Never edit an existing test or an applied migration; add a new migration if needed.
- Never run load against anything but a disposable local or staging environment with synthetic data.
- Protected files: new migrations only.

## Acceptance (done means)
- [ ] `EXPLAIN` notes for each hot query show index use or a justified exception
- [ ] No N+1 on plan load (query-count test)
- [ ] Load smoke results recorded (p50, p95, errors) and p95 < 500 ms on staging-sized data
- [ ] Client week view LCP/INP/CLS recorded on a throttled mobile profile
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only performance work
- [ ] No real data
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands, numbers and results, (3) case IDs covered, (4) new dependencies, (5) assumptions, (6) open questions, (7) human review focus: any migration, any threshold that was missed. Then propose one Conventional Commit message (`perf: add query checks and smoke results`) and a PR description.

## Stop and ask if
A target cannot be met without scope outside the pilot, a tool needs a new dependency, measurement needs real data, or results suggest a design change to versioning (report; do not redesign).
