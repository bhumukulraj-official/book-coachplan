# PROGRESS — CoachPlan build ledger

Build agents update this file at the end of every stage. Statuses: `NOT STARTED`, `IN PROGRESS`, `DONE`, `SKIPPED` (with reason). Case statuses: `NOT RUN`, `PASS`, `FAIL` (a `PASS` needs a recorded run in `docs/engineering/TEST_EVIDENCE.md`).

Companion files created by the build: `_state/SPEC-LOCK.md` (written by `10`), `_state/PLAN.md` (written by `11`).

## Prompts

| Prompt | Stage | Status | Notes / commit |
|---|---|---|---|
| `10-discovery-spec-lock.md` | Start | IN PROGRESS | Defaults recorded; minors verification details and acceptance signatory still open. |
| `11-plan.md` | Start | IN PROGRESS | Stack and implementation sequence approved; plan recorded. |
| `12-scaffold.md` | Start | IN PROGRESS | Scaffold and smoke tests added; ESLint 9 is deprecated, and E2E and database are not configured. |
| `13-ci-guardrails.md` | Start | IN PROGRESS | Basic CI added; guard scripts, secret scanning and human branch protection remain. |
| `14-data-model.md` | Start | IN PROGRESS | PostgreSQL migrations, checksums, snapshot/log/food-reference constraints and synthetic seed added; existing data audit and rollback need review. |
| `15-auth-permissions.md` | Start | IN PROGRESS | Better Auth, Argon2id, scoped actions and forced client setup password change added; password-change abuse protection and full security matrix pending. |
| `16-cross-cutting-foundations.md` | Start | IN PROGRESS | Basic configuration, audit, health and selected mutation idempotency exist; security and retention foundations remain incomplete. |
| `20-feature-F1.md` | Build | IN PROGRESS | Coach food create/edit/deactivate and unreferenced delete implemented; full acceptance and human golden-example review pending. |
| `21-feature-F2.md` | Build | IN PROGRESS | Seven-day snapshots and exact daily sums implemented; broader tests pending. |
| `22-feature-F3.md` | Build | IN PROGRESS | Add/edit/remove workouts implemented; full acceptance pending. |
| `23-feature-F4.md` | Build | IN PROGRESS | Share/revoke, client logging and notes implemented; full acceptance and audit coverage pending. |
| `33-files-and-storage.md` | Build | NOT STARTED | skip unless GAP-07 is `CLOSED` with an approved export |
| `38-ui-states-and-a11y.md` | Build | NOT STARTED | |
| `39-privacy-consent-retention.md` | Build | NOT STARTED | |
| `50-unit-test-gap-pass.md` | Test | NOT STARTED | |
| `51-integration-tests.md` | Test | NOT STARTED | |
| `52-e2e-acceptance.md` | Test | NOT STARTED | |
| `53-negative-security-privacy-tests.md` | Test | NOT STARTED | fresh chat |
| `54-concurrency-idempotency-resilience.md` | Test | IN PROGRESS | Partial concurrent replay and rollback tests; full races and ten-run suite pending. |
| `55-test-evidence-register.md` | Test | NOT STARTED | |
| `56-accessibility-and-responsive-checks.md` | Test | NOT STARTED | |
| `57-performance-smoke.md` | Test | NOT STARTED | |
| `60-self-review-and-human-pass.md` | Review | NOT STARTED | repeat per stage |
| `61-security-review.md` | Review | NOT STARTED | |
| `62-independent-review.md` | Review | NOT STARTED | fresh chat |
| `63-supply-chain-and-license-audit.md` | Review | NOT STARTED | |
| `70-deployment-staging.md` | Ship | NOT STARTED | |
| `71-backup-restore-runbook.md` | Ship | NOT STARTED | |
| `72-handover-docs.md` | Ship | NOT STARTED | |
| `73-release-gate-audit.md` | Ship | NOT STARTED | |
| `90-bugfix.md` | Utility | n/a | on demand |
| `91-change-request.md` | Utility | n/a | on demand |
| `92-resume-context.md` | Utility | n/a | on demand |
| `93-dependency-update.md` | Utility | n/a | on demand |

## Acceptance cases

`CP-F*` IDs come from `docs/engineering/TESTING_STRATEGY.md`. `CPX-*` IDs are derived in this suite from that document's "Calculation, week and version checks" and "Security and operational checks", from `docs/architecture/adr/ADR-002-data.md`, and (marked *baseline*) from `02-STANDARDS.md`. Decision IDs `CP-01`…`CP-08` are separate from case IDs.

| Case ID | What it proves | Owner prompt | Also verified in | Level | Status |
|---|---|---|---|---|---|
| CP-F1-P | Coach saves a food and sees it in the library | `20` | `52` | unit + integration + e2e | NOT RUN |
| CP-F1-F | Invalid/overlong food unsaved; client/anonymous/other coach denied | `20` | `53` | unit + integration | NOT RUN |
| CP-F2-P | Seven days built; daily totals match saved values and rounding | `21` | `52` | unit + integration + e2e | NOT RUN |
| CP-F2-F | Invalid food/quantity or stale version preserves plan; client cannot edit | `21` | `53`, `54` | unit + integration | NOT RUN |
| CP-F3-P | Workout on correct day; client sees it after sharing | `22` | `23`, `52` | integration + e2e | NOT RUN |
| CP-F3-F | Invalid sets/reps or stale version unchanged; client cannot edit | `22` | `53` | unit + integration | NOT RUN |
| CP-F4-P | Client sees only shared current week; marks/undoes meal with actor/timestamp | `23` | `52` | integration + e2e | NOT RUN |
| CP-F4-F | Unshared/stale plan or other client's meal blocked; coach edits per CP-06 audited | `23` | `53` | integration | NOT RUN |
| CPX-CALC-1 | Hand-calculated multi-food day with rounding | `21` | `50`, `55` | unit | NOT RUN |
| CPX-CALC-2 | Zero-food day labelled honestly | `21` | `50` | unit | NOT RUN |
| CPX-WEEK-1 | Current-week resolution and rollover in approved time zone | `21` | `23`, `50`, `51` | unit + integration | NOT RUN |
| CPX-STATE-1 | Every legal/illegal transition incl. food edit, re-share, revoke, undo | `23` | `21`, `50`, `51` | unit + integration | NOT RUN |
| CPX-VER-1 | Shared-plan edit follows re-share rule; logs stay on original version | `23` | `51`, `52`, `54` | integration + e2e | NOT RUN |
| CPX-SEC-1 | Client cannot access another client's plan/log or coach functions | `15` | `23`, `53` | integration | NOT RUN |
| CPX-SEC-2 | Coach cannot access another coach's workspace | `15` | `14`, `53` | integration | NOT RUN |
| CPX-SEC-3 | Anonymous denied everywhere | `15` | `53` | integration | NOT RUN |
| CPX-SEC-4 | Logs/exports hold no unnecessary client data | `16` | `53`, `33` (if built) | unit + integration | NOT RUN |
| CPX-AUD-1 | Audit of plan/share/log mutations and denied attempts | `23` | `15`, `51`, `53` | integration | NOT RUN |
| CPX-CONC-1 | One current log per client + slot under double submit and replay | `54` | `14` | integration | NOT RUN |
| CPX-CONC-2 | Concurrent saves of one plan version: one wins, one 409, plan intact | `54` | `16` | integration | NOT RUN |
| CPX-OPS-1 | Staging smoke and failure cases | `70` | | staging | NOT RUN |
| CPX-OPS-2 | Backup restore drill recorded | `71` | | staging | NOT RUN |
| CPX-OPS-3 | One food/plan/workout/share/log verified end to end on staging | `70` | | staging | NOT RUN |
| CPX-PRIV-1 | Consent, withdrawal, erasure, retention dry-run (*baseline*) | `39` | | integration | NOT RUN |
| CPX-A11Y-1 | axe-core + keyboard pass on key screens (*baseline*) | `56` | `38` | tool + manual | NOT RUN |
| CPX-PERF-1 | `EXPLAIN`, no N+1, load smoke, mobile vitals (*baseline*) | `57` | | tool | NOT RUN |

## Decisions and deviations

- 2026-12-06: User approved parameterized PostgreSQL through `pg` instead of Prisma because the Prisma schema-engine host is inaccessible. Formal ADR and independent review remain pending.
- 2026-12-06: Stages 20–23 were started before stage 16 was complete; this deviates from the prompt order. The result is a synthetic-only prototype, not a release candidate.
