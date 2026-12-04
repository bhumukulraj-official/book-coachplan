# 38 — UI states and accessibility · CoachPlan

**Stage:** Build
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `23` (and `33` if it ran) — all four features merged
**Attach / @-reference:** `docs/product/PRD.md` ("Non-functional baseline"), `docs/product/PILOT_SPEC.md` (empty/error/permission states per feature), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S4, §S1 output encoding, §S12), `_state/PLAN.md`
**Anchor:** the F1 library screen and F4 client week screen
**Gate:** GAP-10 (language/locale and device targets) — `CLOSED` or `ASSUMED-APPROVED`
**Human inputs needed:** a real low-end Android or throttled phone profile for the manual pass
**Produces:** UI fixes and shared components for states and forms, accessibility fixes, component/interaction tests. Protected: none.

## Role
You are a senior front-end engineer making CoachPlan's coach and client screens consistent, keyboard-usable and mobile-readable.

## Context
- `PRD.md`: UI must expose empty, loading and error states, keyboard-accessible controls and mobile-readable client week screens.
- Screens: coach food library (F1), plan builder with days, slots and workouts (F2/F3), coach share panel with adherence count (F4), client current-week view with the meal done/undone control (F4), login, client management (create, deactivate).
- Per-feature states from `PILOT_SPEC.md`: F1 empty library; F2 no plan → create-week action, empty day labelled "no foods assigned — 0 kcal"; F3 empty day with add-exercise; F4 no shared plan shows a true empty state, never another client's data; stale/unshared → refresh/retry.
- Permission failures show a clear denied state without revealing that another client's data exists.
- Mandatory note on plan and client screens: "Not medical advice. Calorie numbers are the values the coach typed." (`SCOPE.md` go/no-go).
- Coach free text shown to clients (food name, serving, exercise, note) is untrusted and must render encoded.
- Case: `CPX-A11Y-1` (key screens pass axe-core and a keyboard-only pass; evidence recorded in `56`).

## Task
- Audit each screen for the loading, empty, error and permission-denied state and fill gaps with one shared pattern.
- Forms: programmatic labels, errors in text with a fix hint, error summary focus, paste allowed in login, no cognitive test.
- Keyboard: logical order, visible focus, no focus hidden by sticky UI; the plan builder works without dragging.
- Meal done/undone control: at least 24×24 CSS px, state conveyed by text or icon plus accessible name, never colour alone; save results announced in a live region.
- Layout: reflows at 320 px and 200% zoom; semantic landmarks; honour `prefers-reduced-motion`; no layout shift on the client week.
- Add component/interaction tests for the shared states and the live-region announcements.

## Process
1. **Explore (read-only):** read the screens from `20`–`23`; list gaps per screen.
2. **Plan:** at most 6 bullets (shared state component, screens affected, tests, risks). Ask if the locale or device target is open.
3. **Tests first:** failing interaction tests for each missing state and for the label/error association; show them fail for the right reason.
4. **Implement:** smallest change that passes; no visual redesign.
5. **Verify:** format, lint, typecheck, tests, `npm audit`; run the accessibility tool locally on each key screen and fix findings.
6. **Self-review the diff:** remove anything unneeded; list files outside *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: reuse existing components, no new UI framework.
- Standards for this stage: `02-STANDARDS.md §S4` (keyboard, contrast 4.5:1/3:1, labels, targets ≥ 24×24, reflow, reduced motion), §S1 (output encoding), §S12 (client week LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 target).
- Do not build: dark mode, theming systems, i18n frameworks or other languages unless GAP-10 says so, animations, charts, native app shells, new features.
- No new UI dependencies unless `_state/PLAN.md` names them.
- Never edit, skip or loosen an existing test.
- Do not weaken the denied state to leak whether another client's data exists.
- Protected files: none.

## Acceptance (done means)
- [ ] Every key screen has loading, empty, error and permission states; per-feature empty-state wording matches `PILOT_SPEC.md`
- [ ] Interaction tests exist for shared states and live-region announcements
- [ ] Keyboard-only pass notes for coach and client journeys recorded in the report
- [ ] Axe run has no unexplained violations on key screens (final evidence in `56`)
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Standards: S4 and S1 encoding checks listed above
- [ ] Diff contains only UI-state/accessibility work
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered (`CPX-A11Y-1` partial), (4) new dependencies, (5) assumptions, (6) open questions, (7) human review focus: shared state component, live regions, the done/undone control. Then propose one Conventional Commit message (`feat(ui): add consistent states and accessibility fixes`) and a PR description.

## Stop and ask if
The owner wants a second language or a different device target, a fix needs a behavioural change to F1–F4 (use `91-change-request.md`), or a denied state would expose another client's existence.
