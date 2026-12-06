# CoachPlan specification lock

Status: **partial — owner decisions remain open**. The user approved the presented defaults and the additional technical and privacy defaults, and stated that both adults and minors may use the pilot. The minors workflow and real onboarding remain blocked until parental-consent requirements are decided. No real client data should be used. Source: `docs/product/PILOT_SPEC.md` and `ai-prompts/10-discovery-spec-lock.md`.

## Decision ledger

`ASSUMED-APPROVED` means the proposed default was explicitly included in the summary approved in conversation; `OPEN` includes decisions awaiting a detail or answer. CP-01–CP-06 are owned by the client coach owner; CP-07 by the client owner; CP-08 by the studio lead and client owner. Gap ownership is noted below. Approval has not established the identity of an acceptance signatory.

| ID | Decision | Proposed default | Owner answer / outstanding detail | Status | Blocks prompts |
|---|---|---|---|---|---|
| CP-01 | Account provisioning and access | ASSUMPTION — needs owner approval: admin script creates coach; coach creates clients and hands over a one-time setup link or initial credential privately; no self-signup or messaging provider; coach may deactivate a client and revoke sessions and grants. | User approved provisioning, private delivery, minimal identity records and client deactivation revoking sessions and grants. | ASSUMED-APPROVED | 14, 15, 20, 23, 70 |
| CP-02 | Week and rollover | ASSUMPTION — needs owner approval: week starts Monday at 00:00 in Asia/Kolkata; plan stores time zone; current week is the local week. | User approved Monday and midnight in Asia/Kolkata. | ASSUMED-APPROVED | 12, 14, 16, 21, 23 |
| CP-03 | Serving and calorie rules | ASSUMPTION — needs owner approval: whole non-negative kcal; positive quantity in 0.25 steps, at most two decimals; daily half-up rounding once; empty-day label; name and serving at most 100 characters. | User approved whole kcal, 0.25 quantity steps, once-per-day half-up rounding, the stated bounds and empty-day label. | ASSUMED-APPROVED | 12, 14, 16, 20, 21 |
| CP-04 | Workout rules | ASSUMPTION — needs owner approval: reps-based only, sets 1–20, reps 1–100, whole numbers; optional note at most 200 plain-text characters. | User approved reps-based workouts, the stated ranges and 200-character optional notes. | ASSUMED-APPROVED | 12, 14, 22 |
| CP-05 | Sharing and versioning | ASSUMPTION — needs owner approval: edits create a new version; client keeps seeing last shared version until re-share; revocation is immediate, keeps the plan; no share expiry. | User approved immutable versions, last-shared visibility, immediate revocation and no share expiry. | ASSUMED-APPROVED | 14, 16, 21, 22, 23, 54 |
| CP-06 | Log editing and audit | ASSUMPTION — needs owner approval: only clients create/change/undo their own logs; coach reads logs and read-only audit. | User approved these permissions. | ASSUMED-APPROVED | 14, 15, 23, 54 |
| CP-07 | Fixtures, acceptance and retention | ASSUMPTION — needs owner approval: synthetic fixtures with two businesses and clients; named acceptance signatory; keep plans/logs until client removal; erasure on request; no real client data before retention approval. | User approved synthetic development fixtures, plan/log retention until removal, erasure on request and seven daily encrypted backups. Signatory will be named later; final acceptance remains blocked. | ASSUMED-APPROVED | 11, 14, 39, 55, 71, 72 |
| CP-08 | Commercial terms | ASSUMPTION — needs owner approval: none; do not guess tax, revisions, warranty, support, cancellation or IP. | Not answered. | OPEN | 63, 72, 73, 91 (commercial gate) |
| GAP-01 | Identity tables; owner: coach owner | ASSUMPTION — needs owner approval: minimal business, coach and client records. | User approved minimal identity records. | ASSUMED-APPROVED | 14, 15 |
| GAP-02 | Invitation delivery; owner: coach owner | ASSUMPTION — needs owner approval: private out-of-band initial credential or one-time setup link; no provider. | User approved private delivery without a messaging provider. | ASSUMED-APPROVED | 14, 15 |
| GAP-03 | Version snapshots and totals; owner: coach owner | ASSUMPTION — needs owner approval: immutable snapshots, totals computed and stored on save, logs tied to the version's slot. | User approved immutable versions, totals stored on save and logs tied to snapshot slots. | ASSUMED-APPROVED | 14, 21, 22, 23 |
| GAP-04 | State-machine gaps; owner: coach owner | ASSUMPTION — needs owner approval: edit creates plan_built version; revoke returns to plan_built; library_ready is derived per coach. | User approved edit and revoke returning to plan_built and library_ready being derived per coach. | ASSUMED-APPROVED | 14, 21, 23 |
| GAP-05 | Optional client note; owner: coach owner | ASSUMPTION — needs owner approval: plain-text note at most 200 characters, visible only to that client and coach. | User approved visibility and a 200-character note limit. | ASSUMED-APPROVED | 14, 23 |
| GAP-06 | Weekly total; owner: coach owner | ASSUMPTION — needs owner approval: no weekly total. | Approved. | ASSUMED-APPROVED | 21 |
| GAP-07 | Export; owner: client owner | ASSUMPTION — needs owner approval: no plan/log export in pilot. | Approved. | ASSUMED-APPROVED | 33 (skip unless scope changes) |
| GAP-08 | Minors; owner: client owner | ASSUMPTION — needs owner approval: unknown; collect no age data; answer before real onboarding. | User stated “adults and minors both” and selected coach verification offline. For a synthetic prototype the user approved an adult/minor indicator and coach confirmation, notice version and timestamp, without date of birth or guardian contact details. Jurisdiction, age threshold, verification procedure and counsel review remain undecided; no real minor onboarding. | CLOSED | 39 |
| GAP-09 | Privacy hooks; owner: client owner | ASSUMPTION — needs owner approval: minimal consent, withdrawal, erasure and retention hooks; notice is a draft for counsel. | User approved consent, withdrawal, erasure and retention hooks and a draft notice for counsel review. Implementation remains gated by the minors decision. | ASSUMED-APPROVED | 39 |
| GAP-10 | Locale and devices; owner: client owner | ASSUMPTION — needs owner approval: English, current evergreen browsers, mobile-first for low-end Android. | User approved English, evergreen browsers and low-end Android mobile-first target. | ASSUMED-APPROVED | 38, 56 |
| GAP-11 | Settings storage; owner: coach owner | ASSUMPTION — needs owner approval: validated environment settings for one workspace. | User approved environment-based settings. | ASSUMED-APPROVED | 12, 16 |
| GAP-12 | M1 provider evidence; owner: client owner | ASSUMPTION — needs owner approval: synthetic fixtures and access/permissions demo instead of provider sandbox. | User approved the fixture and access demo instead of a provider sandbox. | ASSUMED-APPROVED | 70, 73 |
| GAP-13 | Evidence location; owner: client owner | ASSUMPTION — needs owner approval: separate `docs/engineering/TEST_EVIDENCE.md`, with proposed changes to the existing handover text. | User approved a separate test-evidence register. | ASSUMED-APPROVED | 55, 72, 73 |
| GAP-14 | Meal types; owner: coach owner | ASSUMPTION — needs owner approval: breakfast, lunch, snack, dinner. | Approved. | ASSUMED-APPROVED | 14, 21 |
| GAP-15 | Stack details; owner: client owner | ASSUMPTION — needs owner approval: TypeScript, Prisma, maintained authentication library, test runners and GitHub Actions selected in the plan. | User approved Next.js, TypeScript, PostgreSQL, Prisma, Better Auth with Argon2id, Zod, Vitest, Playwright, axe-core, GitHub Actions, ESLint and Prettier; implementation plan and compatibility still require review. | ASSUMED-APPROVED | 11, 12 |
| GAP-16 | Food deletion; owner: coach owner | ASSUMPTION — needs owner approval: deactivate referenced foods; hard-delete only when unreferenced. | User approved deactivating referenced foods and hard deletion only when unreferenced. | ASSUMED-APPROVED | 14, 20 |
| GAP-17 | Calorie bound; owner: coach owner | ASSUMPTION — needs owner approval: maximum 10,000 kcal per serving to catch typos; no warnings or advice. | User approved the 10,000 kcal bound and no nutrition advice. | ASSUMED-APPROVED | 20, 21 |

## Owner questions

1. Both adults and minors may use the pilot. The user selected coach verification offline and approved a minimal synthetic prototype record. What jurisdiction and age threshold apply, what evidence and verification process will the coach use, and will counsel approve the notice and procedure? No real minor onboarding until resolved. (GAP-08, GAP-09)
2. Who is the named acceptance signatory? The user will name one later; final acceptance remains blocked. Confirm the detailed fixture set before acceptance. (CP-07)
3. Review the implementation plan and dependency list before scaffolding. The proposed stack was approved. (GAP-15)
4. What are the commercial terms for tax, revisions, warranty, support, cancellation and IP? They are a separate commercial gate. (CP-08)

## Risk flags and data classification

Personal data: yes. Sensitive data: yes, including fitness and meal/adherence logs. Workspace isolation: yes; enterprise multi-tenancy is out of scope. Public UI: yes, with anonymous access denied to protected data. Minors: **yes**. Parental consent and any additional data collection need a separate owner decision. Export: no under approved pilot scope. Scheduler, realtime, payments, LLM, file upload, external fetch, inbound webhooks and externally exposed API: no.

Inventory: coach/client identity, foods, plans, workouts, meal logs with optional notes, share grants and audit entries. The user approved an adult/minor indicator plus a minimal coach confirmation record for a synthetic prototype; this changes the original data inventory and requires change-control review. Do not add date of birth, guardian contact, weight, phone, address or other personal fields without a decision. Supporting real minors requires a separately approved process and counsel review. Use synthetic data only until privacy and retention gates are met.

## Settings

| Setting | Value / status |
|---|---|
| Week start / time zone / rollover | Monday, 00:00, Asia/Kolkata; approved assumption |
| Serving precision | Positive quantities in 0.25 steps, at most two decimals; approved assumption |
| Calories / rounding | Non-negative whole kcal per serving, maximum 10,000; one half-up rounding of daily sum; approved assumption |
| Zero display | “No foods assigned — 0 kcal”; approved assumption |
| Workouts | Reps-based; sets 1–20, reps 1–100; optional plain-text note at most 200 characters |
| Share rules | Immutable edits; last shared version remains visible until re-share; revoke immediate; no share expiry |
| Client-log edits | Client only for own meal logs; coach read-only |
| Plan/log retention | Until client removal, erasure on request; signatory and minors-specific requirements open |
| Backup retention | Seven daily encrypted backups; approved assumption |

## Documentation discrepancies to resolve

- `docs/product/SCOPE.md` mentions provider sandbox success for M1, while the architecture and deployment docs specify no provider (GAP-12).
- `docs/handover/HANDOVER.md` mentions weekly sums and evidence in `TESTING_STRATEGY.md`, while the feature spec requires daily sums and the prompt suite proposes a separate evidence file (GAP-06 and GAP-13).
- The approved synthetic-prototype minor indicator and coach confirmation extend the original data inventory; a change-control review is needed before implementation. The offline verification process is not established as legally sufficient.
- The prompt's acceptance checklist requests updating `PROGRESS.md` but its Produces section permits only `SPEC-LOCK.md`. This file is the sole stage output; progress remains unmodified until that conflict is resolved.
