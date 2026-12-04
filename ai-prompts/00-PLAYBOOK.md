# 00 — Playbook · CoachPlan prompt suite

For the human running the build. Every prompt in this folder is written for a coding agent with no memory of anything else. All file names below are in this `ai-prompts/` folder; `_state/` files are created by the agents as they work. Doc paths are relative to the repo root.

## 1. Product, stack, gates
- **CoachPlan:** a coach keeps a food library with calories the coach typed, builds a 7-day meal plan with daily sums, adds daily workouts, shares the current week; the client marks own meals done or undone. Bounded pilot, ₹32,500 (provisional), one coach workspace. Not medical advice.
- **Stack:** one Next.js full-stack app + PostgreSQL + one maintained auth mechanism (`docs/architecture/adr/`). Language, ORM, auth library and test runners are chosen in `11` (GAP-15).
- **Gates:** **M1** scope feasibility (F1 inputs, sample data, access/permissions); **M2** reviewable pilot: F1–F4 and failure handling on staging; **M3** handover: acceptance tests, repository/export, deployment instructions, restore evidence, named signatory acceptance.

## 2. Run order
Run `10` first. **Exception to numeric order: `16` runs before any `20+` feature prompt** (it follows `14` and `15`). Use Plan Mode for `10`, `11`, `91` and the review prompts. Run `53` and `62` in fresh chats.

| Prompt | Mode | Fresh chat | Attach | Artifact | Checkpoint question for you |
|---|---|---|---|---|---|
| `10` | Plan, read-only | yes | all docs, `01`, `02` | `_state/SPEC-LOCK.md` | Did the owner answer or approve every default? |
| `11` | Plan then Agent | yes | docs, `_state/SPEC-LOCK.md` | `_state/PLAN.md` | Approve the plan and stack before `12`. |
| `12` | Plan then Agent | no | ADR-001, DEPLOYMENT, `_state/PLAN.md` | scaffold, `AGENTS.md`, `.env.example` | Do commands run from a clean clone? |
| `13` | Plan then Agent | no | `_state/PLAN.md` | CI, guards, `CODEOWNERS` | Have you enabled branch protection and reviewers? |
| `14` | Plan then Agent | no | ARCHITECTURE, ADR-002, SPEC-LOCK | schema, migrations, seed | Approve the schema before migrations apply. |
| `15` | Plan then Agent | no | ADR-003, PILOT_SPEC roles | auth, sessions, policy | Read the policy module; are denials right? |
| `16` | Plan then Agent | no | ARCHITECTURE, DEPLOYMENT | logger, errors, health, guards | Is redaction list complete? |
| `20`–`23` | Plan then Agent | no | PILOT_SPEC, TESTING_STRATEGY, anchor | F1–F4 | After `20`: approve it as the golden example. |
| `33` | Plan then Agent | no | DEPLOYMENT, SPEC-LOCK | export (only if approved) | Is export in scope (GAP-07)? Usually skip. |
| `38` | Plan then Agent | no | PRD | UI states, a11y fixes | Keyboard pass by a human. |
| `39` | Plan then Agent | no | ARCHITECTURE, DEPLOYMENT | consent, erasure, retention scripts | Owner approved retention and these hooks? Minors answered? |
| `50`–`52` | Agent | yes for `50`, `51` | TESTING_STRATEGY | tests | Are expected values hand-calculated? |
| `53` | Agent | **yes** | docs only | negative tests, findings | A human reviews every test. |
| `54` | Agent | no | ADR-002 | race/idempotency tests | Stable over ten runs? |
| `55` | Agent | no | TESTING_STRATEGY | `docs/engineering/TEST_EVIDENCE.md` | Reviewers named for each result? |
| `56`, `57` | Agent | no | PRD, S4/S12 | a11y and perf evidence | Manual passes done? |
| `60` | Agent | no | the diff | clean-up commits | Read every changed file. |
| `61` | Read-only | yes | security model | findings | Triage; critical → `90`. |
| `62` | Read-only | **yes** | docs, repo | findings | Which findings become `90` tasks? |
| `63` | Agent | no | package files | `docs/handover/DEPENDENCIES.md` | Any licence concern for counsel? |
| `70` | Plan then Agent | no | DEPLOYMENT | `docs/operations/STAGING_RUN.md` | Staging host and secrets ready (yours to supply)? |
| `71` | Plan then Agent | no | DEPLOYMENT | `docs/operations/RUNBOOK.md`, restore drill | Who owns backups? |
| `72` | Plan then Agent | no | HANDOVER | `docs/handover/AS_BUILT.md`, `CHANGELOG.md` | Facts match code? |
| `73` | Read-only | yes | gate docs, evidence | `docs/engineering/RELEASE_GATE_REPORT.md` | Which sign-offs remain human? |
| `90`–`93` | Agent | yes | as needed | fix / change note / context / bump | — |

## 3. Traceability (case → prompt → level)
26 cases: 8 from `TESTING_STRATEGY.md` plus 15 derived `CPX-*` from its checks and ADR-002, plus 3 baseline (`CPX-PRIV-1`, `CPX-A11Y-1`, `CPX-PERF-1`). The full table with status is in `_state/PROGRESS.md`.

| Case | Owner prompt | Level |
|---|---|---|
| CP-F1-P / CP-F1-F | `20` (+`52`, `53`) | unit + integration; e2e for P |
| CP-F2-P / CP-F2-F | `21` (+`52`, `53`, `54`) | unit + integration; e2e for P |
| CP-F3-P / CP-F3-F | `22` (+`23`, `52`, `53`) | unit + integration; e2e for P |
| CP-F4-P / CP-F4-F | `23` (+`52`, `53`) | integration; e2e for P |
| CPX-CALC-1/2, CPX-WEEK-1 | `21` (+`50`, `51`, `23`) | unit (+integration for week) |
| CPX-STATE-1, CPX-VER-1, CPX-AUD-1 | `23` (+`21`, `50`, `51`, `52`, `54`) | unit + integration; e2e for VER |
| CPX-SEC-1/2/3 | `15` (+`53`) | integration |
| CPX-SEC-4 | `16` (+`53`, `33`) | unit + integration |
| CPX-CONC-1/2 | `54` | integration |
| CPX-OPS-1/3 | `70` | staging |
| CPX-OPS-2 | `71` | staging |
| CPX-PRIV-1 | `39` | integration |
| CPX-A11Y-1 / CPX-PERF-1 | `56` / `57` | tool + manual |

## 4. Open-decision register
`10` runs first. The owner must answer (or approve the stated default) before any gated prompt. Defaults are assumptions until approved.

| ID | Decision | Owner | Blocks |
|---|---|---|---|
| CP-01 | Coach/client provisioning, authentication, client access | Client coach owner | `14`, `15`, `20`, `23`, `70` |
| CP-02 | Week start, time zone, rollover | Client coach owner | `12`, `14`, `16`, `21`, `23` |
| CP-03 | Serving/quantity precision, calorie rounding, zero display | Client coach owner | `14`, `16`, `20`, `21` |
| CP-04 | Workout units, sets/reps bounds, notes | Client coach owner | `14`, `22` |
| CP-05 | Share/version/re-share/revoke | Client coach owner | `14`, `16`, `21`, `22`, `23` |
| CP-06 | Who edits/undoes client logs, audit visibility | Client coach owner | `14`, `15`, `23`, `54` |
| CP-07 | Fixtures, acceptance signatory, retention | Client owner | `14`, `39`, `55`, `71`, `72` |
| CP-08 | Tax, revisions, warranty/support/cancellation/IP | Studio lead + Client owner | `63`, `72`, `73`, `91` (commercial, not code) |

Gaps raised while reading the docs (detail and defaults in `10`): GAP-01 identity tables missing; GAP-02 client invitation without a provider; GAP-03 versioning model; GAP-04 state-machine gaps; GAP-05 client note field; GAP-06 weekly total; GAP-07 export in scope; GAP-08 minors; GAP-09 consent/erasure hooks; GAP-10 locale/devices; GAP-11 settings storage; GAP-12 M1 "provider sandbox"; GAP-13 evidence location; GAP-14 meal types; GAP-15 stack details and CI host; GAP-16 food delete vs deactivate; GAP-17 calorie sanity bound.

## 5. Human-only tasks
Client coach owner decisions (CP-01…CP-07); client owner and studio lead terms (CP-08); hosting account, HTTPS host, staging and production databases; all real secrets and credentials; branch protection and required reviewers; naming the acceptance signatory and acceptance; production deploy and DNS; any payment or invoicing decision; legal and counsel review (section 10); supplying representative fixtures and hand-calculated days; real-phone checks.

## 6. Operating the agent safely
Use a sandbox or dev container. No auto-accept for destructive commands. No production credentials and no real client food/health data in any session. Keep `.env*` out of agent context (`.cursorignore` is created in `12`; before that, add it yourself). Read every file in each diff before committing. Record the AI tool and model in each PR description (not in code). Not allowed without your approval: `curl | sh`, force-push, dropping a non-disposable database, deleting outside the repo.

## 7. Working rules
One stage per chat for long stages. Commit after each green stage (Conventional Commits). After `20` approve it as the golden example; every later feature imitates it. If the agent drifts, revert and refine the prompt instead of patching with follow-ups. Update `_state/PROGRESS.md` every stage. Use `92` in a new chat to resume.

## 8. Skipped prompts
- `30-integration-<provider>` — Skipped: no `INTEGRATION_CONTRACT*` files; no external provider (`docs/operations/DEPLOYMENT.md`).
- `32-payments` — Skipped: no payments in the product.
- `34-llm-features` — Skipped: no model API (`ADR-001`).
- `35-background-work` — Skipped: all operations are synchronous; the "worker" is a logical role (`ARCHITECTURE.md`). Retention runs as a reviewed script in `39`.
- `36-realtime-or-live-updates` — Skipped: no realtime requirement; stale state is handled by refresh/retry.
- `33-files-and-storage` — Written but conditional: runs only if GAP-07 approves an export.

## 9. Known doc gaps and standards conflicts
- No identity/user tables in the data model (GAP-01); client invitation needs a channel but no provider exists (GAP-02).
- Version model, state-machine gaps, slot identity across versions unspecified (GAP-03, GAP-04). The lifecycle `library_ready → plan_built → shared → logged` mixes per-coach and per-plan states.
- `MealLog` lacks the optional client note named in F4 (GAP-05). `HANDOVER.md` mentions weekly sums, F2 defines daily only (GAP-06). `MealSlot.mealType` values not listed (GAP-14). `PLAN_SHARE_TTL_DAYS` implies expiry that the spec does not define.
- `SCOPE.md` M1 evidence cites "provider sandbox success" though no provider exists (GAP-12).
- `HANDOVER.md` says evidence is kept in `TESTING_STRATEGY.md`; suite writes `docs/engineering/TEST_EVIDENCE.md` and proposes text (GAP-13; the docs are never edited).
- ADRs fix Next.js and PostgreSQL; the language, ORM (Prisma only "proposed"), auth library, runners and CI host are not stated (GAP-15).
- Case IDs `CP-F1-P…` and decision IDs `CP-01…CP-08` share a prefix; the suite keeps them distinct.
- **Doc vs standards:** the docs have no consent notice, withdrawal, erasure or breach-notification steps; `02-STANDARDS.md §S3` requires technical hooks → built in `39` after owner approval and in `71`; no legal claim is made. Docs say "keyboard-accessible controls" only; WCAG 2.2 AA applies (`56`). Docs sell no performance target; `§S12` defaults apply (`57`). Docs leave minors unaddressed (GAP-08); the standard makes it an owner gate.

## 10. For the client's counsel / compliance review
DPDP Act 2023 and Rules 2025 applicability and dates (the sources state core obligations commence 13 May 2027); consent notice wording drafted in `39`; whether clients may be minors (parental consent rules); retention and erasure schedule (CP-07); breach notification wording and the Board reporting steps in the runbook; processor terms with the hosting and database provider; licence compatibility of dependencies with handover (CP-08 IP terms); tax treatment and warranty terms (CP-08); the "not medical advice" wording and the absence of unsafe-restriction guidance.
