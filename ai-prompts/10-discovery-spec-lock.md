# 10 — Discovery and spec lock · CoachPlan

**Stage:** Start
**Mode:** Read-only review (Plan Mode), then write one file  ·  **Fresh chat:** yes
**Run after:** nothing; this is the first prompt. `_state/PROGRESS.md` exists as a skeleton.
**Attach / @-reference:** `docs/product/PILOT_SPEC.md`, `PRD.md`, `SCOPE.md`, `docs/architecture/ARCHITECTURE.md`, `adr/ADR-001..003`, `docs/engineering/TESTING_STRATEGY.md`, `docs/operations/DEPLOYMENT.md`, `docs/handover/HANDOVER.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S1, §S3, §S6)
**Anchor:** none yet
**Gate:** none (this prompt creates the gates)
**Human inputs needed:** the owner's (client coach) answers to the questions below, or explicit approval of each proposed default
**Produces:** `_state/SPEC-LOCK.md` only. No source code. No edits to `docs/` or `internal-files/`.

## Role
You are a senior engineer on CoachPlan (Next.js + PostgreSQL) turning eight open decisions and a set of doc gaps into a signed-off build baseline.

## Context
- All of CP-01…CP-07 are "Open — blocker"; `PILOT_SPEC.md` §3 says they must be closed before any development prompt is build-ready. CP-08 is a commercial gate (tax, revisions, warranty, IP) and blocks quote/contract, not code.
- Owners: CP-01…CP-06 Client coach owner; CP-07 Client owner; CP-08 Studio lead + Client owner.
- Features F1 food library, F2 seven-day plan with calorie sums, F3 daily workouts, F4 share current week + client meal logging. State flow `library_ready → plan_built → shared → logged`.
- Scope fence: no meal-photo estimates, clinical diets, diagnosis, autonomous coaching, WhatsApp, public plan links, native apps, multi-coach tenancy (`SCOPE.md` "Explicitly excluded").
- `DEPLOYMENT.md` says no external provider is required, so any client-invite mechanism that needs email/SMS/WhatsApp is itself a decision.
- Risk flags to confirm with the owner: PERSONAL_DATA yes, SENSITIVE_DATA yes (diet/fitness logs), MULTI_TENANT yes (workspace isolation only), PUBLIC_UI yes, MINORS open, PDF_OR_DOCX_EXPORT open, SCHEDULER no, REALTIME no, PAYMENTS/LLM/FILE_UPLOAD/EXTERNAL_FETCH/INBOUND_WEBHOOK/EXTERNAL_API_EXPOSED no.

## Task
Write `_state/SPEC-LOCK.md` with these sections:
1. **Decision ledger** — table: ID · decision · proposed default (prefix `ASSUMPTION — needs owner approval`) · owner answer · status (`OPEN` | `CLOSED` | `ASSUMED-APPROVED`) · blocks prompts. Rows CP-01…CP-08 plus the gap rows below.
2. **Owner questions** — at most 7, in the order below, each with the default to approve or change.
3. **Risk-flag and data-classification confirmation** (the flags above; fields collected: coach/client identity, foods, plans, workouts, meal logs with optional note, share grants, audit entries; nothing else).
4. **Settings table** — the concrete values that become config: week start, time zone, rollover, serving precision, calorie rounding, zero display, workout limits, share rules, log-edit policy, retention, backup retention.

Proposed defaults (all assumptions):
- **CP-01** Coach account is created by an admin script; coach creates client accounts; no self-signup; no email/SMS provider, so the coach hands over a one-time setup link or initial credential out of band; one maintained auth library; coach can deactivate a client (revokes sessions and grants).
- **CP-02** Week starts Monday, 00:00 in `Asia/Kolkata`; time zone stored per plan; current week = plan whose `weekStart` equals the local week start today; rollover at local midnight.
- **CP-03** Calories are non-negative whole kcal per serving; quantity a positive number in steps of 0.25 with at most 2 decimals; rounding applied once to the day total, half-up; a day with no foods shows "No foods assigned — 0 kcal". Name ≤ 100 and serving ≤ 100 characters.
- **CP-04** Reps-based only (no weights/durations): sets 1–20, reps 1–100, whole numbers; optional note ≤ 200 plain-text characters.
- **CP-05** Editing a plan creates a new version in `plan_built`; the client keeps seeing the last shared version until the coach re-shares; revoke is immediate and keeps the plan; no share expiry (drop `PLAN_SHARE_TTL_DAYS`).
- **CP-06** Only the client creates, changes and undoes own logs; the coach reads logs and a read-only audit list.
- **CP-07** Three synthetic fixtures (coach, two clients, two businesses for isolation tests); a named acceptance signatory; keep plans/logs until the coach removes the client; erasure on request by script; no real client data until retention is approved.
- **CP-08** Record only; do not guess.

Doc-gap rows to carry (each with a conservative default and an owner):
- **GAP-01** No user/coach/client/business tables in the data model (`ARCHITECTURE.md` lists none). Default: add `Business`, `Coach` and `Client` identity records with the minimal fields in CP-01. Blocks `14`, `15`.
- **GAP-02** Client invitation needs a delivery channel but no provider exists. Default as CP-01.
- **GAP-03** Versioning model unclear: snapshot per version vs in-place, whether `MealSlot` identity survives an edit, how `MealLog.planVersion` maps, whether totals are stored or computed on save ("food edits require totals to recalculate on next save"). Default: plan versions are immutable snapshots; totals are computed on save and stored; logs reference the slot of the version they were made on. Blocks `14`, `21`, `23`.
- **GAP-04** State machine gaps: what state follows an edit of a `shared`/`logged` plan, what a revoked plan's state is, `library_ready` is per coach while the others are per plan. Default: edit → new version `plan_built`; revoke → `plan_built`; `library_ready` is derived. Blocks `21`, `23`.
- **GAP-05** F4 allows an optional client note but `MealLog` has no note field. Default: add `note` ≤ 200 characters, shown only to the coach and that client. Blocks `23`.
- **GAP-06** `HANDOVER.md` mentions weekly calorie sums; F2 defines daily sums only. Default: no weekly total. Blocks `21`.
- **GAP-07** Whether plan/log export is in scope (`DEPLOYMENT.md`, `HANDOVER.md`). Default: not in scope; prompt `33` stays unused. Blocks `33`.
- **GAP-08** Whether clients may be minors. Default: unknown, so collect no age data; answer required before real onboarding. Blocks `39`.
- **GAP-09** The docs have no consent notice, withdrawal or erasure feature, but `02-STANDARDS.md §S3` requires technical hooks. Default: build the minimal hooks in `39` after owner approval; wording is drafted for counsel.
- **GAP-10** Language/locale and device/browser targets are not stated (the request mentions Indian meal plans). Default: English UI, current evergreen browsers, mobile-first for low-end Android.
- **GAP-11** Settings listed as env vars in `DEPLOYMENT.md` (`PLAN_WEEK_START`, `CALORIE_ROUNDING_MODE`, …) may belong per workspace. Default: env-validated config for the pilot, one coach workspace.
- **GAP-12** `SCOPE.md` M1 evidence says "provider sandbox success" but no provider exists. Default: M1 evidence = sample fixtures + access/permissions demo; owner confirms.
- **GAP-13** `HANDOVER.md` says evidence lives in `TESTING_STRATEGY.md`; this suite records it in `docs/engineering/TEST_EVIDENCE.md` and proposes text for the doc instead of editing it.
- **GAP-14** Meal types per slot (`MealSlot.mealType`) are not listed. Default: breakfast, lunch, snack, dinner. Blocks `14`, `21`.
- **GAP-15** Stack details not in the ADRs: language (TypeScript assumed), ORM (Prisma proposed), auth library, unit/e2e runners, git/CI host (GitHub Actions assumed). Default recorded in `_state/PLAN.md` by `11`, approved by the owner. Blocks `12`.
- **GAP-16** Food delete vs deactivate when a saved plan references it. Default: deactivate; hard delete only when unreferenced.
- **GAP-17** No calorie upper bound and no "unsafe restriction" rule beyond the go/no-go note. Default: sanity upper bound only (e.g. 10,000 kcal per serving) to catch typos; no warnings, no advice.

## Process
1. **Explore (read-only):** read every attached doc fully. List contradictions and gaps you find beyond the ones above.
2. **Plan:** reply with the questions (max 7): (1) CP-01+GAP-01/02, (2) CP-02, (3) CP-03+GAP-06/17, (4) CP-04+GAP-14, (5) CP-05+GAP-03/04, (6) CP-06+GAP-05, (7) CP-07+GAP-07/08/09/10. Ask them; stop until the human replies. Do not write the file before replies.
3. **Tests first:** not applicable (no code).
4. **Implement:** write `_state/SPEC-LOCK.md`. Mark each answered decision `CLOSED`, each approved default `ASSUMED-APPROVED`, anything unanswered `OPEN`.
5. **Verify:** every CP-01…CP-08 and GAP row is present; no value is invented beyond the defaults above; each blocked prompt lists the exact IDs.
6. **Self-review:** confirm no other file was created or changed.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: facts only, short sentences, cite doc paths.
- Standards for this stage: `02-STANDARDS.md §S3` (minors and consent stay owner decisions), §S6 (time and number rules shape CP-02/CP-03).
- Do not build: anything. Do not widen scope (WhatsApp, photo estimates, public links, multi-coach).
- Do not choose an answer for the owner. A default is an assumption until approved.
- Treat the docs as binding; do not edit them. Report contradictions in the verification report.
- Do not change protected files; only `_state/SPEC-LOCK.md` is written.

## Acceptance (done means)
- [ ] `_state/SPEC-LOCK.md` has the decision ledger, owner questions, risk-flag confirmation and settings table
- [ ] Every status is `OPEN`, `CLOSED` or `ASSUMED-APPROVED`, with the owner's wording for closed ones
- [ ] Each of `11`–`39` that depends on a decision appears in its "blocks" column
- [ ] Diff contains only `_state/SPEC-LOCK.md`
- [ ] `_state/PROGRESS.md` row for `10` updated

## Failure budget
If the owner cannot answer a blocker after one round, record it `OPEN` and stop. Do not proceed on a guess.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands run (none expected), (3) case IDs covered (none), (4) new dependencies (none), (5) assumptions made, (6) open questions, (7) human review focus: the settings table and every `ASSUMED-APPROVED` row. Then propose one Conventional Commit message (e.g. `docs: record CoachPlan spec lock`) and a PR description.

## Stop and ask if
The owner contradicts a doc, a default would require WhatsApp/email/SMS or any provider, minors are possible, export or weekly totals are requested (that is a change request: use `91-change-request.md`), or someone asks to load real client data.
