# 55 — Test evidence register · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** no
**Run after:** `50`–`54` (and `56`, `57` results added when they run)
**Attach / @-reference:** `docs/engineering/TESTING_STRATEGY.md` ("Release gate / evidence register"), `docs/handover/HANDOVER.md` ("Acceptance evidence"), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S7), `_state/PROGRESS.md`
**Anchor:** the table format in `TESTING_STRATEGY.md`
**Gate:** CP-07 (fixture IDs and acceptance signatory) in `_state/SPEC-LOCK.md`
**Human inputs needed:** the named reviewer for each result; the owner's hand-calculated fixture IDs
**Produces:** new file `docs/engineering/TEST_EVIDENCE.md` and updates to `_state/PROGRESS.md`. Existing docs are not edited. Protected: existing `docs/` files stay unchanged.

## Role
You are a test lead recording only what has actually been run for CoachPlan.

## Context
- `TESTING_STRATEGY.md` says: all current results are NOT RUN; each case needs fixture, environment, result, timestamp, reviewer and sanitised evidence.
- Evidence items required: test execution (test ID, fixture ID, environment, result, timestamp, reviewer); calculation evidence (food values/quantities, expected vs actual daily totals and rounding); share/log evidence (plan version, share grant, meal action, actor, timestamp); handover (accepted limitations, retention owner, client signatory).
- `HANDOVER.md` says to retain evidence in `TESTING_STRATEGY.md`; this suite writes a separate `TEST_EVIDENCE.md` and proposes text for the doc instead of editing it (GAP-13).
- Cases: `CP-F1-P/F`, `CP-F2-P/F`, `CP-F3-P/F`, `CP-F4-P/F` and derived `CPX-*` checks listed in `_state/PROGRESS.md`.
- Release gate: no unresolved critical/high security, cross-client access, calculation or data-loss defect; the coach owner approves F1–F4, rounding/week/sharing/log rules and exclusions.
- Staging smoke, restore and one representative verification are recorded later by `70` and `71`.

## Task
- Run the whole suite (unit, integration, e2e, negative, concurrency) and record each case ID's result.
- Create `docs/engineering/TEST_EVIDENCE.md` with the four evidence tables above, one row per case, status `PASS`, `FAIL` or `NOT RUN`, fixture ID, environment (local, CI, staging), provider mode (`none — no provider exists`), timestamp (UTC), reviewer (blank until a human signs).
- Fill calculation evidence from the hand-calculated fixture and the test output side by side.
- Mark every case the suite does not prove as `NOT RUN`; never infer a pass.
- Update `_state/PROGRESS.md` case statuses from the same run.

## Process
1. **Explore (read-only):** read `TESTING_STRATEGY.md`, the test list and `_state/PROGRESS.md`.
2. **Plan:** at most 6 bullets (run order, mapping of tests to case IDs, gaps).
3. **Tests first:** not applicable; no new tests unless a case has none, in which case stop and report.
4. **Implement:** run the commands from `AGENTS.md`, capture output, write the register.
5. **Verify:** each recorded result matches a real run id or CI link; no placeholder passes.
6. **Self-review the diff:** only the evidence file and progress updates.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: facts only, no narrative.
- Standards for this stage: `02-STANDARDS.md §S7` (record test ID, fixture, environment, provider mode, result, timestamp, reviewer; unrun means `NOT RUN`).
- Do not build: new features or tests, claims of acceptance, certification language.
- Never edit `docs/engineering/TESTING_STRATEGY.md` or any existing doc. Proposed edits go in the report.
- Do not include client data, tokens or real credentials in evidence; use fixture IDs.
- No new dependencies. Protected files: none.

## Acceptance (done means)
- [ ] Every case ID from `_state/PROGRESS.md` has a row in `docs/engineering/TEST_EVIDENCE.md`
- [ ] Each `PASS` links to a recorded run; unrun cases are `NOT RUN`
- [ ] Calculation evidence shows expected vs actual totals and rounding for the fixture
- [ ] Reviewer column left for a human to fill; no self-sign
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only the evidence file and progress updates
- [ ] No personal data in evidence
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs with status, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: rows marked `PASS`, reviewer sign-off, proposed text for `TESTING_STRATEGY.md`. Then propose one Conventional Commit message (`docs(test): record test evidence`) and a PR description.

## Stop and ask if
A case has no test, a test failed and the cause is unclear, evidence would need real client data, or someone asks you to mark a case as passed without a run.
