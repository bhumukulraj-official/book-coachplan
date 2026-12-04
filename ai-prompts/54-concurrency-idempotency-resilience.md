# 54 — Concurrency, idempotency and resilience · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** no
**Run after:** `51`
**Attach / @-reference:** `docs/architecture/adr/ADR-002-data.md` (one current log per client + meal slot), `docs/product/PILOT_SPEC.md` (stale version error states), `docs/architecture/ARCHITECTURE.md` ("Reject invalid transitions and stale versions"), `docs/operations/DEPLOYMENT.md` (database outage), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S5, §S6, §S7), `_state/PROGRESS.md`
**Anchor:** the stale-version tests from `21`
**Gate:** CP-05, CP-06 in `_state/SPEC-LOCK.md`
**Human inputs needed:** none
**Produces:** concurrency, replay and resilience tests only. Protected: none.

## Role
You are a test engineer proving CoachPlan's version, idempotency and failure rules hold under races.

## Context
- Rules the docs define: stale plan, workout or food version leaves the prior saved data unchanged and shows a retryable error (F2/F3/F4 error states); one current log per client + plan meal slot (`ADR-002`); a failed save leaves the prior version unchanged and visible for retry (`ARCHITECTURE.md`).
- Create, share and log operations accept an idempotency key; log requests carry an explicit target status (`02-STANDARDS.md §S6`).
- Incident behaviour (`DEPLOYMENT.md`): database outage keeps plans/logs unshared, preserves retryable state and reconciles share/log versions afterwards; a bad migration stops writes.
- Cases: `CPX-CONC-1` (double submit of the same meal log, parallel done/undone, replayed idempotency key), `CPX-CONC-2` (two coaches' tabs saving the same plan version: one wins, one gets 409 with the saved plan intact), `CPX-VER-1` (re-share vs. concurrent log).
- Determinism: injected clock and ID source; no `sleep` waits.

## Task
- Parallel requests (real concurrent connections to the test DB): two saves with the same version → exactly one succeeds, one returns 409, saved plan equals the winner.
- Two simultaneous `done` requests for the same client + slot → one current `MealLog`, both return success or one replay result; no duplicate rows.
- Replay the same idempotency key (same body → same result; different body → conflict error).
- Share and revoke racing a client read/log → no log accepted after the revoke commits; no partial share.
- Failure injection at the database boundary (transaction aborted mid plan-save) → no partial plan, version unchanged, retry works.
- Readiness endpoint reports not-ready when the database is unreachable and the app returns the standard error envelope without leaking details.
- Re-run the suite repeatedly to detect flakiness.

## Process
1. **Explore (read-only):** read the version guard, idempotency helper and transaction code; check which tests already exist.
2. **Plan:** at most 6 bullets (races, tooling for parallelism, risks).
3. **Tests first:** write the tests; show they fail when the guard or constraint is disabled locally (revert).
4. **Implement:** tests only; defects go to `90-bugfix.md`.
5. **Verify:** run format, lint, typecheck, the suite ten times, `npm audit`.
6. **Self-review the diff:** only tests.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: explicit barriers instead of sleeps, small helpers for parallel calls.
- Standards for this stage: `02-STANDARDS.md §S6` (version guard, idempotency, constraints), §S5 (graceful degradation, never false success), §S7 (determinism; a flaky test is a bug).
- Anti-cheating: no hard-coded expected values lifted from the implementation, no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test, no swallowing exceptions, no deleted tests or reduced assertion counts. No `sleep`-based synchronisation.
- Do not build: queues, retries in the app, distributed locks, a worker process, chaos tooling.
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit an existing test. Run only against the disposable database; never kill a non-disposable one.
- Protected files: none.

## Acceptance (done means)
- [ ] `CPX-CONC-1`, `CPX-CONC-2` pass ten consecutive runs
- [ ] `CPX-VER-1` race (re-share vs concurrent log) passes
- [ ] Failure injection leaves no partial plan and the version unchanged
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only test code; no real data
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: parallelism helpers, failure injection, any defect found. Then propose one Conventional Commit message (`test: add concurrency and idempotency checks`) and a PR description.

## Stop and ask if
A race shows a duplicate log or lost update (report as critical, then `90-bugfix.md`), the test needs non-disposable infrastructure, CP-05/CP-06 is `OPEN`, or flakiness cannot be removed within the budget.
