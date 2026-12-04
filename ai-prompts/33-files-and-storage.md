# 33 — Plan export (conditional) · CoachPlan

**Stage:** Build
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `23` — F1–F4 merged. **Run only if `_state/SPEC-LOCK.md` records GAP-07 as `CLOSED` with an approved export format.** Otherwise skip this prompt and note "Skipped — export not approved" in `_state/PROGRESS.md`.
**Attach / @-reference:** `docs/operations/DEPLOYMENT.md` ("Client-owned prerequisites": private export storage only if the approved handover includes plan exports), `docs/handover/HANDOVER.md` ("Confirm plan/log export"), `docs/product/SCOPE.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S1, §S3), `_state/SPEC-LOCK.md`
**Anchor:** F1–F4 handlers and the policy module
**Gate:** GAP-07 (export in scope, format, who may export), CP-07 (retention), CP-08 (price impact if export is a change) — `CLOSED`
**Human inputs needed:** written owner approval of the export format and recipients; change-request sign-off if `91-change-request.md` classified export as out of scope
**Produces:** a coach-only export of one client's plan (and, only if approved, logs) in the approved format, tests. Protected: none.

## Role
You are a senior engineer adding a narrowly approved plan export to CoachPlan with no new storage surface unless unavoidable.

## Context
- The docs mention exports only as a handover question; F1–F4 do not include one, and `SCOPE.md` requires a written change request for anything beyond them.
- `ARCHITECTURE.md` and `TESTING_STRATEGY.md` require that logs and exports contain no unnecessary client data and that client data stays out of logs/exports unless approved.
- There is no file upload feature; this prompt creates files only if the export is generated.
- Conservative design: generate the export on request and stream it to the authenticated coach, store nothing. Use private storage with short-lived signed URLs only if the approved format cannot be streamed.
- Content is the coach's own plan: client label, week, days, meals with coach-entered calories, daily sums, workouts, and the note "Not medical advice. Calorie numbers are the values the coach typed."
- Logs (done/undone history) are included only if CP-06/CP-07 say so.
- Case: `CPX-SEC-4` (exports contain no unnecessary client data).

## Task
- Implement one export action for a coach on one client's plan in the approved format, produced server-side from stored values (same calorie rules as `21`; no recalculation drift).
- Policy-check the action: coach only, own `businessId`; client/anonymous denied; audit entry per export.
- Strip fields not approved (no internal IDs beyond what the format needs, no other clients, no audit data).
- Tests: content equals stored values; no other client's data; denial paths; file name contains no personal data beyond what is approved.

## Process
1. **Explore (read-only):** read the attached docs and the plan modules. Confirm the gate.
2. **Plan:** at most 6 bullets (format, streaming vs storage, fields, tests, risks). Stop if the gate is open.
3. **Tests first:** failing tests for export content, field allow-list, denial and audit; show them fail for the right reason.
4. **Implement:** smallest change that passes; reuse existing calorie and plan code.
5. **Verify:** format, lint, typecheck, tests, `npm audit`.
6. **Self-review the diff:** remove anything unneeded; list files outside *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: reuse domain modules, no new abstraction layer.
- Standards for this stage: `02-STANDARDS.md §S1` (V5 File Handling applies only if files are stored: private storage, short-lived signed URLs, rename on store, no path traversal), §S3 (collect and export the minimum; sensitive diet data).
- Do not build: uploads of any kind, bulk or scheduled exports, public export links, email or WhatsApp delivery, export of other coaches' data, analytics exports, import.
- New dependency (a PDF/CSV library) only if `_state/PLAN.md` names it; otherwise stop and ask with name, registry link, age, licence, reason.
- Never edit, skip or loosen an existing test.
- Never include real client data in fixtures or logs.
- Protected files: none.

## Acceptance (done means)
- [ ] Export content matches stored plan values for the approved format
- [ ] `CPX-SEC-4`: no unnecessary client data; client, anonymous and other coaches denied
- [ ] Unit and integration tests pass, named after case IDs
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Standards: S1 (and V5 if stored), S3 minimisation
- [ ] Diff contains only export work
- [ ] No real data anywhere
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies, (5) assumptions, (6) open questions, (7) human review focus: field allow-list, storage choice, policy check. Then propose one Conventional Commit message (`feat(export): add coach plan export`) and a PR description.

## Stop and ask if
GAP-07 is not `CLOSED`, the format is unspecified, logs or other clients' data are requested, storage of files is required, or `91-change-request.md` has not classified the work as in scope.
