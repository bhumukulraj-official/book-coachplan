# 51 — Integration tests · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `50`
**Attach / @-reference:** `docs/engineering/TESTING_STRATEGY.md`, `docs/product/PILOT_SPEC.md`, `docs/architecture/ARCHITECTURE.md`, `adr/ADR-002-data.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S7, §S6), `_state/PLAN.md`, `_state/PROGRESS.md`
**Anchor:** the F1 integration tests
**Gate:** CP-01…CP-07 recorded in `_state/SPEC-LOCK.md`
**Human inputs needed:** none
**Produces:** integration tests and small fixture builders only. Protected: none.

## Role
You are a test engineer proving CoachPlan's handlers, services and PostgreSQL work together.

## Context
- Real database in a disposable container or schema; real route handlers and services; there is no provider to fake. Only the clock and ID/random sources are injected.
- Features: F1 library, F2 plan with sums, F3 workouts, F4 share and logging; each has `P` and `F` cases in `TESTING_STRATEGY.md` (`CP-F1-P` … `CP-F4-F`).
- Database rules to exercise: one plan per client per week, seven `PlanDay` rows, one current `MealLog` per client + slot, composite scoping by `businessId`, append-only `AuditEntry`.
- Version behaviour: stale writes return 409 and leave the saved data unchanged; plan edits create a new version; old logs stay on the original version (`CPX-VER-1`).
- Audit: plan, share and log mutations and denied attempts create `AuditEntry` rows (`CPX-AUD-1`).
- Fixture shape: two businesses, one coach each, two clients, foods, a seven-day plan with workouts, a shared plan with a log (synthetic only).

## Task
- Fill gaps so each of `CP-F1-P/F`, `CP-F2-P/F`, `CP-F3-P/F`, `CP-F4-P/F` is proved end to end at handler + database level (not duplicating what `20`–`23` already prove; check `_state/PROGRESS.md`).
- Add integration tests for `CPX-STATE-1` (full flow: build → share → log → undo → edit → re-share → revoke), `CPX-VER-1`, `CPX-AUD-1`, `CPX-WEEK-1` (current-week visibility across rollover with a fixed clock), and the database constraints through the API.
- Build small fixture helpers; each test creates its own data and cleans up; tests do not depend on order.
- Contract-style checks: response shapes use the error envelope (400/422, 401, 403, 404, 409, 429).

## Process
1. **Explore (read-only):** read existing integration tests and the fixture helpers; find overlap with `20`–`23`.
2. **Plan:** at most 6 bullets (missing cases, fixtures, risks).
3. **Tests first:** write the tests; confirm they fail when behaviour is broken locally (revert after).
4. **Implement:** no production code; if a defect shows, stop and use `90-bugfix.md`.
5. **Verify:** run format, lint, typecheck, the integration suite twice (order independence), `npm audit`.
6. **Self-review the diff:** only tests and fixtures changed.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: real collaborators, small helpers, behaviour names with case IDs.
- Standards for this stage: `02-STANDARDS.md §S7` (real DB, deterministic clock, no sleeps), §S6 (409 on stale, envelope, constraints).
- Anti-cheating: no hard-coded expected values lifted from the implementation, no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test, no swallowing exceptions to get green, no deleted tests or reduced assertion counts. Assert behaviour; readable failure messages.
- Do not build: production code, new endpoints, test-only backdoors in production code.
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit an existing test; add new ones.
- Never point tests at a non-disposable database. Synthetic data only.
- Protected files: none.

## Acceptance (done means)
- [ ] Each F1–F4 `P` and `F` case is covered at integration level or noted as covered in `20`–`23` with the test name
- [ ] `CPX-STATE-1`, `CPX-VER-1`, `CPX-AUD-1`, `CPX-WEEK-1` pass
- [ ] Suite is order-independent (run twice, shuffled if supported)
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Standards: S7 and S6 checks above
- [ ] Diff contains only test code
- [ ] No personal data in fixtures or logs
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: fixtures, flow test, audit assertions. Then propose one Conventional Commit message (`test: add handler and database integration tests`) and a PR description.

## Stop and ask if
A test fails because of a likely product defect or a doc conflict, the test database is not disposable, a case needs real client data, or an open CP decision changes the expected result.
