# 72 — Handover documents · CoachPlan

**Stage:** Ship
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `63`, `70`, `71`
**Attach / @-reference:** `docs/handover/HANDOVER.md`, `docs/operations/DEPLOYMENT.md`, `docs/architecture/ARCHITECTURE.md`, `docs/handover/DEPENDENCIES.md`, `docs/operations/RUNBOOK.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S3, §S13, §S8), the final code
**Anchor:** none
**Gate:** CP-07 (retention, acceptance signatory), CP-08 (IP, warranty, support) — record `OPEN` items as open; do not fill them
**Human inputs needed:** the owner confirms retention owner and signatory; the studio lead supplies CP-08 terms; contacts and URLs
**Produces:** new `docs/handover/AS_BUILT.md`, `CHANGELOG.md` (root), env/secret table, data inventory section. Existing `HANDOVER.md` is not edited. Protected: none.

## Role
You are a technical writer-engineer documenting what CoachPlan actually is at handover, from the final code, facts only.

## Context
- `HANDOVER.md` requires: source repository and lockfile, proposed commands, redacted `.env.example`, migrations, plan/rule versions, synthetic fixtures, plan/log samples and known limitations; invite the client to its own hosting/database rather than emailing passwords; rotate temporary secrets and remove developer access only after the client verifies plans, sharing, logs and restore; confirm plan/log export, retention and deletion obligations.
- Product-specific artifacts to document: food library precision/rounding as built; seven-day plan with how sums are computed; plan sharing/version/re-share/revoke behaviour; client meal-log create/edit/undo and audit; cross-coach and cross-client access boundaries; fixtures.
- Truthful description until accepted: "proposed CoachPlan pilot for one coach/client group" — do not call it built, clinically validated or delivered without evidence and client acceptance.
- Data inventory and processors come from `02-STANDARDS.md §S3`: coach/client identity, foods, plans, workouts, meal logs, share grants, audit entries; processors are the client's hosting provider and database host.
- Versioning: SemVer, `0.x` before acceptance; `1.0.0` only when the named signatory accepts at M3 (a human decision). Changelog format: Keep a Changelog 1.1.0.
- Do not copy price, quote or payment details; those stay with the studio.

## Task
- `docs/handover/AS_BUILT.md`: architecture as built (modules, data model, state machine and version rules, week/rounding settings and their values); setting and environment table (names, purpose, where set, how to rotate, no values); secrets list and rotation steps; data inventory and processors; retention and deletion behaviour as implemented (scripts from `39` if built); health, logging and alerts; known limitations and open items (CP items still open, GAP items accepted); how to run, test, migrate, back up and restore (commands taken from `AGENTS.md` and `RUNBOOK.md`).
- Root `CHANGELOG.md` for the actual releases, in Keep a Changelog 1.1.0 format.
- Link to `docs/handover/DEPENDENCIES.md` for the licence list.
- Propose (do not apply) edits to `HANDOVER.md` as a list in the report.

## Process
1. **Explore (read-only):** read the final code, config and docs; list differences between docs and code.
2. **Plan:** at most 6 bullets (sections, source for each fact, doubts).
3. **Tests first:** not applicable; verify every command in the document by running it.
4. **Implement:** write the documents from the code, not from intentions.
5. **Verify:** each command works; each setting name exists in `.env.example`; every claim cites a file.
6. **Self-review the diff:** only the new documents and `CHANGELOG.md`.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: facts only, short sentences, no marketing language.
- Standards for this stage: `02-STANDARDS.md §S13` (as-built documentation, handover pack contents), §S3 (data inventory, processors, limitations), §S8 (SemVer, changelog).
- Do not build: code changes, new features, legal text, claims of compliance, security or clinical validation.
- No new dependencies. No real credentials, production URLs unless supplied, or client data in documents.
- Never edit `docs/handover/HANDOVER.md` or other existing docs; never mark anything accepted, delivered or paid.
- Protected files: none changed.

## Acceptance (done means)
- [ ] `AS_BUILT.md` matches the code (spot-checked against ten random claims)
- [ ] Environment and secret table complete with rotation steps
- [ ] Data inventory and processors listed; limitations and open items listed
- [ ] `CHANGELOG.md` present in the required format
- [ ] Every documented command runs successfully
- [ ] Proposed `HANDOVER.md` edits listed, not applied
- [ ] Diff contains only new docs; no secrets
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands run and results, (3) case IDs referenced, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: limitations list, secret rotation steps, data inventory. Then propose one Conventional Commit message (`docs: add as-built handover and changelog`) and a PR description.

## Stop and ask if
Code and docs disagree on a rule, a CP or CP-08 item is needed to complete a section, a real URL or contact is required, or someone asks you to describe the product as delivered, compliant or secure.
