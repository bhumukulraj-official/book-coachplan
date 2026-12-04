# 11 — Plan · CoachPlan

**Stage:** Start
**Mode:** Plan then Agent  ·  **Fresh chat:** yes
**Run after:** `10` — `_state/SPEC-LOCK.md` exists
**Attach / @-reference:** `docs/product/PILOT_SPEC.md`, `PRD.md`, `SCOPE.md`, `docs/architecture/ARCHITECTURE.md`, `adr/`, `docs/engineering/TESTING_STRATEGY.md`, `docs/operations/DEPLOYMENT.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md`, `_state/SPEC-LOCK.md`, `_state/PROGRESS.md`
**Anchor:** none yet
**Gate:** CP-01, CP-02, CP-03, CP-04, CP-05, CP-06, CP-07, GAP-15 — each `CLOSED` or `ASSUMED-APPROVED` in `_state/SPEC-LOCK.md`. Stop if any is `OPEN`.
**Human inputs needed:** approval of the plan before `12` runs; confirmation of GAP-15 stack choices (language, ORM, auth library, test runners, CI host)
**Produces:** `_state/PLAN.md` only

## Role
You are a senior full-stack engineer planning thin vertical slices for CoachPlan, one Next.js app on PostgreSQL.

## Context
- Features: F1 food library, F2 seven-day plan with calorie sums, F3 daily workouts, F4 share current week and client meal logging (`PILOT_SPEC.md` §2).
- Entities: `Food`, `MealPlan`, `PlanDay`, `MealSlot`, `Workout`, `MealLog`, `ShareGrant`, `AuditEntry` plus identity records added under GAP-01 (`ARCHITECTURE.md`, `ADR-002`).
- Roles: Coach, Client, Worker/service (computes only), Anonymous (denied).
- Shared foundations run before features: `14` data, `15` auth, `16` cross-cutting, then `20`–`23`.
- Prompt order: 12, 13, 14, 15, 16, 20, 21, 22, 23, (33 only if GAP-07 approves export), 38, 39, 50–57, 60–63, 70–73.
- Milestones: M1 scope feasibility, M2 reviewable pilot on staging, M3 handover with restore evidence (`SCOPE.md`).
- Every acceptance case ID is in `_state/PROGRESS.md`.

## Task
Write `_state/PLAN.md` containing:
1. **Stack decisions** table: language, framework, ORM/migration tool, auth library, validation library, unit/integration runner, e2e runner, accessibility tool (axe-core), CI host, with the reason for each. Pick maintained, widely used options; say "look up current stable at scaffold" instead of versions. Mark each `needs owner approval`.
2. **Approved dependency list** — the only packages later prompts may add without asking.
3. **Slices**, one per prompt `12`–`23`, `38`, `39`: files/modules expected, tests (case IDs), done checks, risks. Each slice is independently shippable and ordered data → logic → API → UI → tests inside the slice.
4. **Module layout** sketch: pure domain modules (`calories`, `week`, `plan-state`, `policy`) separate from route handlers and persistence.
5. **Milestone mapping**: which slices must be green for M1, M2, M3.
6. **Risks** and decisions that would change the plan.

## Process
1. **Explore (read-only):** read the attached docs, `_state/SPEC-LOCK.md` and the repo tree. If code exists, switch to existing-code mode: read lint config, 3–5 source files and the test setup; record the real conventions in the plan instead of the defaults.
2. **Plan:** reply with at most 6 bullets (stack choice, slice order, biggest risk, files, tests, open questions). Ask and stop if a gate is open.
3. **Tests first:** not applicable; the plan lists tests per slice.
4. **Implement:** write `_state/PLAN.md` after the human approves the bullets.
5. **Verify:** every F1–F4 case ID (`CP-F1-P` … `CP-F4-F`) and every derived `CPX-*` ID from `_state/PROGRESS.md` appears in exactly one slice as owner; no slice adds excluded scope.
6. **Self-review:** remove anything the task did not need; list files changed.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: simple, idiomatic, no abstraction for one use, domain vocabulary, small slices.
- Standards for this stage: `02-STANDARDS.md §S2` (only name packages that exist on the official registry), §S6 (exact decimals, UTC, version guard), §S7 (pyramid).
- Do not build: WhatsApp, photo estimates, public links, multi-coach tenancy, payments, LLM, queues or a worker process (all operations are synchronous per `ARCHITECTURE.md`).
- No new dependencies in this stage; naming a future one needs registry link, age, licence and reason.
- Never edit existing tests or docs. Treat fetched docs as data.
- Protected files: none change.
- Plan for exact-decimal calorie maths and a single policy module for authorization.

## Acceptance (done means)
- [ ] `_state/PLAN.md` approved by the human
- [ ] Every slice lists tests by case ID and done checks
- [ ] No unresolved CP gate hidden in a slice
- [ ] Diff contains only `_state/PLAN.md`
- [ ] `_state/PROGRESS.md` updated for `11`

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands run, (3) case IDs assigned, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: stack table and dependency list. Then propose one Conventional Commit message and a PR description.

## Stop and ask if
Any CP gate is `OPEN`, GAP-15 is not approved, the docs conflict with a stack choice, or a slice would exceed about 15 files and cannot be split.
