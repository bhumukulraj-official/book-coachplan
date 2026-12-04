# 71 — Backup, restore and incident runbook · CoachPlan

**Stage:** Ship
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `70`
**Attach / @-reference:** `docs/operations/DEPLOYMENT.md` ("Backups, retention and recovery ownership", "Minimal incident runbook"), `docs/handover/HANDOVER.md`, `docs/engineering/TESTING_STRATEGY.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S3 breach readiness, §S5), `_state/SPEC-LOCK.md`
**Anchor:** `docs/operations/STAGING_RUN.md` from `70`
**Gate:** CP-07 (retention, backup ownership, acceptance signatory) — `CLOSED` or `ASSUMED-APPROVED`
**Human inputs needed (human-only):** the client coach owner or technical contact who owns backups; the support contact and alert channel; access to a backup on staging; approval to restore into an isolated database
**Produces:** new `docs/operations/RUNBOOK.md`; restore drill record in `docs/operations/STAGING_RUN.md` and `docs/engineering/TEST_EVIDENCE.md` rows. Existing docs unchanged. Protected: none.

## Role
You are an operations engineer proving CoachPlan's data can be restored and giving the client a short, accurate runbook.

## Context
- `DEPLOYMENT.md`: the client coach owner/technical contact owns database backups and client-data retention. Proposed baseline until CP-07 closes: daily encrypted PostgreSQL backups, seven daily copies, stored separately from production credentials. Restore at least one isolated sample before M3 and after material schema changes. Plan/log/share retention and deletion require written agreement. Recovery point/time and acceptable data loss are not sold as an SLA.
- `DEPLOYMENT.md` incident scenarios: incorrect plan/calorie calculation (stop sharing, preserve plan/version evidence, obtain coach correction, identify affected clients); client/data exposure (revoke affected sessions/share grants, stop public access, preserve sanitised evidence, notify the client owner); bad deploy/migration (stop writes, compare version/migration, roll back only if schema-compatible, else forward-fix or restore with approval); database outage (keep plans/logs unshared, preserve retryable state, reconcile share/log versions afterwards).
- Not supplied yet: support contact, production URL, health path, observability destination, recovery test results.
- `02-STANDARDS.md §S3`: the runbook must let the client owner inform each affected client and the Data Protection Board without delay, with the detailed report due within 72 hours; audit entries must answer what, when, how many, which data. The sources state the core obligations commence on 13 May 2027; counsel confirms.
- Case: `CPX-OPS-2` (backup restore drill recorded before M3).
- M3 gate: acceptance tests, repository/export, deployment instructions and restore evidence.

## Task
- Document how to take, store and verify a backup, and the proposed schedule/retention (seven daily copies, encrypted, separate credentials). Mark unconfirmed values `TO CONFIRM (CP-07)`.
- Perform a restore drill on staging into an isolated database: restore the latest backup, run integrity checks (row counts per table, a hand-checked plan total, one client's log history), record duration and result.
- Write `docs/operations/RUNBOOK.md`: the four incident scenarios as numbered steps with who does what; a breach-response section listing the audit queries to answer what/when/how many/which data and the steps to notify clients and the Board (the client owner decides and sends; counsel reviews wording); rollback steps for a bad deploy; contacts as placeholders for the human to fill.
- Add `CPX-OPS-2` evidence to `TEST_EVIDENCE.md`.

## Process
1. **Explore (read-only):** read the docs, `70`'s record and the schema.
2. **Plan:** at most 6 bullets (backup tool, drill steps, runbook outline, risks). Stop if no backup or isolated target exists.
3. **Tests first:** write the integrity-check queries before restoring; show them on the source.
4. **Implement:** run the drill; write the runbook from what actually worked.
5. **Verify:** the restored database passes the checks; no production credentials were used.
6. **Self-review the diff:** only documents and evidence.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: numbered steps, exact commands that were run, no generic advice.
- Standards for this stage: `02-STANDARDS.md §S5` (backups drilled and recorded, rollback), §S3 (breach readiness, audit questions, retention), §S1 (no secrets in docs).
- Do not build: a backup service, monitoring SaaS, an SLA, legal notification wording beyond a placeholder for counsel, a hidden admin endpoint.
- No new dependencies unless `_state/PLAN.md` names them.
- Never use production data or credentials; restore only into an isolated database.
- Never edit existing docs or tests. Never claim the product "is compliant".
- Protected files: none.

## Acceptance (done means)
- [ ] `CPX-OPS-2`: restore drill recorded with timestamp, source backup id, checks and result
- [ ] `docs/operations/RUNBOOK.md` covers the four incident scenarios, rollback and breach response
- [ ] Placeholders marked for contacts, URL, health path and alert channel
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Diff contains only docs and evidence; no secrets
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) human review focus: restore checks, runbook steps, breach section for counsel. Then propose one Conventional Commit message (`docs(ops): add runbook and restore drill`) and a PR description.

## Stop and ask if
No backup exists to restore, the drill would touch production, retention (CP-07) is `OPEN` and needed for a statement, or someone asks for legal notification text beyond a draft placeholder.
