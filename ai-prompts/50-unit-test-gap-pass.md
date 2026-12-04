# 50 — Unit test gap pass · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `23`, `38`, `39` — features merged, unit tests from each stage exist
**Attach / @-reference:** `docs/product/PILOT_SPEC.md` (state and action rules, validation), `docs/engineering/TESTING_STRATEGY.md` ("Calculation, week and version checks"), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S7), `_state/PLAN.md`, `_state/PROGRESS.md`
**Anchor:** the F1 unit tests
**Gate:** CP-02, CP-03, CP-04, CP-05, CP-06 recorded in `_state/SPEC-LOCK.md` (expected values come from these, not from the code)
**Human inputs needed:** the owner/reviewer's hand-calculated day(s) for `CPX-CALC-1`
**Produces:** additional unit tests only. No production code changes; if a bug is found, report it and use `90-bugfix.md`.

## Role
You are a test engineer finding untested pure logic in CoachPlan and covering it with honest unit tests.

## Context
- Pure logic lives in domain modules: calorie sums (`calories`), week resolution (`week`), plan/share/log state machine (`plan-state`), policy checks (`policy`), validators for food, workout and log actions.
- State flow `library_ready → plan_built → shared → logged`, with revoke, re-share after edit and undo (`PILOT_SPEC.md` "State and action rules").
- Calculation checks (`TESTING_STRATEGY.md`): hand-calculate at least one day with multiple foods/quantities; verify rounding, zero-food days and current-week rollover in the approved time zone.
- Expected values must come from the docs, `_state/SPEC-LOCK.md` and hand calculation, not from running the code.
- Cases owned or reinforced here: `CPX-CALC-1`, `CPX-CALC-2`, `CPX-WEEK-1`, `CPX-STATE-1`, plus validator branches for `CP-F1-F`, `CP-F2-F`, `CP-F3-F`.
- Time uses an injected clock; no real time or randomness in unit tests.

## Task
- Run the coverage report to list untested branches in the domain modules; use it only as a finder.
- Add tests for: every legal and illegal state transition (table-driven; property-based where the stack supports it); rounding at each boundary; zero-food days; many-slot days; quantity precision limits; week rollover at local midnight and at a time-zone boundary; DST-free zone assumption stated; validator bounds one each side; policy matrix for every role × action pair.
- Add mutation or fault-injection checks on `calories` and `plan-state` only if the stack makes it cheap.

## Process
1. **Explore (read-only):** read the domain modules, existing unit tests and the coverage report.
2. **Plan:** at most 6 bullets (gaps found, tests to add, expected values source, risks).
3. **Tests first:** write the tests; confirm each fails when the behaviour is deliberately broken locally (revert after).
4. **Implement:** no production code; if a test exposes a defect, stop, record it and use `90-bugfix.md`.
5. **Verify:** run format, lint, typecheck, unit tests, `npm audit`.
6. **Self-review the diff:** only test files and fixtures changed.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: arrange–act–assert, one idea per test, behaviour names with case IDs.
- Standards for this stage: `02-STANDARDS.md §S7` (every legal and illegal transition, hand-calculated calories, injected clock, no order dependence).
- Anti-cheating: no hard-coded expected values lifted from the implementation, no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test, no swallowing exceptions to get green, no deleted tests or reduced assertion counts. Assert behaviour, not implementation details; failure messages must be readable.
- Do not build: new features, refactors, production code changes.
- No new dependencies unless `_state/PLAN.md` names them (a property-testing library only if named).
- Never edit an existing test; add new ones.
- Protected files: none.

## Acceptance (done means)
- [ ] `CPX-CALC-1`, `CPX-CALC-2`, `CPX-WEEK-1`, `CPX-STATE-1` covered by named unit tests
- [ ] Every transition in the state table has a legal or illegal test
- [ ] Coverage report shows domain modules with no unexplained uncovered branch
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only test code
- [ ] No real data in fixtures
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: where expected values came from, any defect found. Then propose one Conventional Commit message (`test: cover plan maths, week and state rules`) and a PR description.

## Stop and ask if
No hand-calculated expectation exists, a test failure suggests a product defect or doc ambiguity, an expected value could only be taken from the implementation, or CP-02/CP-03/CP-05 is `OPEN`.
