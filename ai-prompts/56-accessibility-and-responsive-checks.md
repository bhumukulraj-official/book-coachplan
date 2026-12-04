# 56 — Accessibility and responsive checks · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** no
**Run after:** `38`, `52`
**Attach / @-reference:** `docs/product/PRD.md` ("Non-functional baseline"), `docs/product/PILOT_SPEC.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S4, §S12), `_state/PLAN.md`
**Anchor:** the interaction tests from `38`
**Gate:** GAP-10 (locale, device targets) in `_state/SPEC-LOCK.md`
**Human inputs needed:** the manual keyboard-only pass confirmation and, if available, a real phone check
**Produces:** automated accessibility tests (axe-core) for key screens, evidence rows in `docs/engineering/TEST_EVIDENCE.md`, and fixes that stay within accessibility. Protected: none.

## Role
You are an accessibility engineer verifying CoachPlan's key screens against WCAG 2.2 AA.

## Context
- Key screens: login; coach food library; plan builder (days, slots, workouts); coach share panel; client management; client current-week view with the meal done/undone control.
- `PRD.md`: keyboard-accessible controls and mobile-readable client week screens. The client week view is the screen most used on low-end Android phones.
- Case: `CPX-A11Y-1`.
- Standards: keyboard only, focus visible, contrast 4.5:1 body / 3:1 large text and controls, labels, errors in text, status announced, targets ≥ 24×24 CSS px, reflow at 320 px and 200% zoom, reduced motion, no cognitive test on login, paste allowed.
- Coach free text is shown to clients; check it renders without breaking layout (long names, long notes).
- Performance numbers belong to `57`.

## Task
- Add an automated axe-core run (via the e2e runner or component tests) over every key screen in each state: loading, empty, error, populated.
- Do a keyboard-only pass for J1 and J2 journeys, then record the steps and results.
- Check 320 px width and 200% zoom for both coach and client screens; record the findings.
- Fix violations that are accessibility-only (labels, roles, focus, contrast, target size, announcements). Anything that changes behaviour goes to `91-change-request.md`.
- Record evidence rows (tool, version, screen, state, result, timestamp) in `docs/engineering/TEST_EVIDENCE.md`; unrun means `NOT RUN`.

## Process
1. **Explore (read-only):** list screens and states, existing axe setup, and the `38` notes.
2. **Plan:** at most 6 bullets (screens, states, manual steps, risks).
3. **Tests first:** write the axe tests; run and show current violations if any.
4. **Implement:** smallest accessibility fix for each violation.
5. **Verify:** re-run axe, the full suite, format, lint, typecheck, `npm audit`; do the manual keyboard and zoom pass and record it.
6. **Self-review the diff:** only accessibility changes and evidence.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: native elements before ARIA, minimal markup changes.
- Standards for this stage: `02-STANDARDS.md §S4` (all items above), §S12 (mobile-first).
- Anti-cheating: do not disable axe rules or exclude elements to get green without a written reason in the report; no `skip`/`only`/`xfail`; no deleted tests or reduced assertion counts.
- Do not build: new features, theming, new design system, other languages.
- No new dependencies unless `_state/PLAN.md` names them (axe-core integration only).
- Never edit an existing test.
- Protected files: none.

## Acceptance (done means)
- [ ] `CPX-A11Y-1`: axe has no unexplained violations on all key screens and states
- [ ] Keyboard-only pass recorded for coach and client journeys, with steps
- [ ] 320 px and 200% zoom pass recorded with findings
- [ ] Evidence rows added with commands, tool version and result
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only accessibility work
- [ ] No real data in screenshots or logs
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: any disabled rule, manual pass notes. Then propose one Conventional Commit message (`test(a11y): add axe checks and fixes`) and a PR description.

## Stop and ask if
A violation cannot be fixed without changing behaviour, contrast needs a brand decision, a manual pass cannot be done in this environment (record as `NOT RUN`), or the owner adds a second language.
