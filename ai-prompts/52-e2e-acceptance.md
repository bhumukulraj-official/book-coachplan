# 52 — E2E acceptance journeys · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** no
**Run after:** `51`
**Attach / @-reference:** `docs/engineering/TESTING_STRATEGY.md` (feature acceptance cases), `docs/product/PRD.md` ("Main user journey"), `docs/product/PILOT_SPEC.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S7, §S4), `_state/PLAN.md`, `_state/PROGRESS.md`
**Anchor:** the e2e runner setup from `12`/`_state/PLAN.md`
**Gate:** CP-01, CP-02, CP-05, CP-06, CP-07 in `_state/SPEC-LOCK.md`
**Human inputs needed:** none
**Produces:** a small e2e suite (three journeys) and test seed helpers. Protected: none.

## Role
You are a test engineer writing only the critical end-to-end journeys for CoachPlan.

## Context
- Main journey (`PRD.md`): the coach creates foods, builds a seven-day plan, adds workouts and shares the current week; the client views only that plan and marks meals done or undoes them; a plan edit creates a version and follows the approved re-share rule.
- Cases proved at lower levels stay there (validators, calories, state table, denial matrix, concurrency). E2E proves only the happy paths and one version journey through the real UI, database and sessions.
- Case IDs for E2E: `CP-F1-P`, `CP-F2-P`, `CP-F3-P`, `CP-F4-P` and `CPX-VER-1` (journey).
- Journeys: **J1 Coach authoring** (`CP-F1-P`, `CP-F2-P`, `CP-F3-P` coach part): login, add foods, build a seven-day plan, see daily totals matching a hand-calculated fixture, add workouts, share. **J2 Client logging** (`CP-F4-P`, `CP-F3-P` client part): client logs in, sees only the shared current week with workouts, marks a meal done, undoes it. **J3 Edit and re-share** (`CPX-VER-1`): coach edits a shared plan, client still sees the last shared version until re-share, old log remains tied to the old version, coach revokes and client loses access.
- Synthetic coaches and clients only; fixed clock for week resolution.
- UI states and accessibility are checked separately in `56`.

## Task
- Write J1–J3 with names embedding the case IDs. Use real login; use seed fixtures and a fixed clock via the test environment only.
- Assert user-visible outcomes (totals text, workout list, "no foods assigned — 0 kcal", visibility after revoke), not internals.
- Keep runtime short; no retries that mask flakiness.

## Process
1. **Explore (read-only):** read the e2e setup, seeds and screens; confirm which cases lower levels already prove.
2. **Plan:** at most 6 bullets (journeys, fixtures, risks).
3. **Tests first:** write the journeys; run them and show they fail for the right reason if the feature is broken locally (revert).
4. **Implement:** only test code and seed helpers; do not change production code.
5. **Verify:** run the e2e suite three times; format, lint, typecheck, `npm audit`.
6. **Self-review the diff:** only tests and helpers.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: user-level locators, no sleeps, behaviour names with case IDs.
- Standards for this stage: `02-STANDARDS.md §S7` (small E2E set, deterministic, no flaky quarantine without an issue ID), §S4 (use accessible roles/labels in locators).
- Anti-cheating: no hard-coded expected values lifted from the implementation (totals come from the hand-calculated fixture), no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test, no swallowing exceptions, no deleted tests or reduced assertion counts.
- Do not build: E2E for every case, visual regression suites, load tests, tests of future channels (WhatsApp, public links).
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit an existing test. Test hooks must not exist in production builds.
- Never run against a non-disposable environment.
- Protected files: none.

## Acceptance (done means)
- [ ] J1, J2, J3 pass three consecutive runs
- [ ] Test names embed `CP-F1-P`, `CP-F2-P`, `CP-F3-P`, `CP-F4-P`, `CPX-VER-1`
- [ ] No case duplicated from lower levels without reason
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only e2e code
- [ ] No real data in fixtures
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: fixtures, clock control, assertions on visibility after revoke. Then propose one Conventional Commit message (`test(e2e): add coach and client journeys`) and a PR description.

## Stop and ask if
A journey is flaky after the fix budget, the clock cannot be controlled without a production backdoor, a journey needs real client data, or the re-share rule is not closed.
