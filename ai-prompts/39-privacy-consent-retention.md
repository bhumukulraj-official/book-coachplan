# 39 — Privacy: consent, withdrawal, erasure, retention · CoachPlan

**Stage:** Build
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `23`, `38`
**Attach / @-reference:** `docs/architecture/ARCHITECTURE.md` ("Security and privacy model"), `docs/operations/DEPLOYMENT.md` ("Backups, retention and recovery ownership"), `docs/engineering/TESTING_STRATEGY.md` (security and operational checks), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S3, §S1, §S5), `_state/SPEC-LOCK.md`
**Anchor:** the F4 handlers and the audit helper
**Gate:** CP-07 (retention, fixtures), GAP-08 (minors), GAP-09 (owner approval of these hooks) — `CLOSED` or `ASSUMED-APPROVED`. If GAP-08 says clients may be minors, stop: verifiable parental consent and no behavioural tracking are an owner decision first.
**Human inputs needed:** the owner's approval of the retention schedule; the grievance contact; the client's counsel to review the notice text (agent writes a labelled draft only)
**Produces:** consent record and notice screen for clients, withdrawal action, erasure script, retention script (dry-run by default), tests. Protected: none.

## Role
You are a senior engineer adding the technical privacy hooks the docs leave open for CoachPlan, without claiming legal compliance.

## Context
- CoachPlan holds coach and client identity, foods, plans, workouts, client meal logs (status, timestamp, actor, optional note), share grants and audit entries. Diet and adherence data are treated as sensitive.
- `ARCHITECTURE.md`: keep client data minimal and out of logs/exports unless approved; agree retention/backup and offboarding before live client data.
- `DEPLOYMENT.md`: the client coach owner owns backups and retention; proposed baseline is seven daily encrypted backups until CP-07 closes; deletion rules need written agreement.
- The docs contain no consent notice, withdrawal or erasure feature. `02-STANDARDS.md §S3` requires these hooks, so this prompt builds them only after the owner approves in `_state/SPEC-LOCK.md` (GAP-09). The price excludes legal compliance certification.
- Processors: the client's hosting provider and database host. No messaging, AI or payment processor exists.
- Case: `CPX-PRIV-1` (consent recorded, withdrawal stops the covered processing, erasure removes a client's data, retention dry-run lists what would be deleted).
- Audit entries must record who, what, when for erasure and withdrawal without personal contents.

## Task
- **Consent:** a plain-language notice shown to a client at first login itemising the data and purpose, with how to withdraw, exercise rights and complain; consent by clear affirmative action (no pre-ticked box); store who, purpose, notice version, timestamp, channel. Draft text marked `DRAFT — for client counsel review`.
- **Withdrawal:** as easy as giving consent; stops logging and revokes that client's share grants; coach sees status.
- **Erasure:** a one-off script (not an HTTP endpoint) that erases or anonymises one client's plans, logs, grants and note text while keeping an audit entry without personal content; run only by the owner or a developer.
- **Retention:** a script that applies the approved schedule from `_state/SPEC-LOCK.md`, dry-run by default, never scheduled by the app.
- **Minimisation checks:** tests that no extra personal fields exist and logs hold no client data.

## Process
1. **Explore (read-only):** read the attached docs, schema and F4 code. Confirm the gates.
2. **Plan:** at most 6 bullets (tables, screens, scripts, tests, risks). Stop if GAP-08 or CP-07 is open.
3. **Tests first:** failing tests: consent required before first logging; consent record fields; no pre-ticked default; withdrawal stops logging and revokes grants; erasure removes the client's data and leaves an audit entry; retention dry-run lists, real run deletes only expired data; other clients untouched. Show they fail for the right reason.
4. **Implement:** smallest change that passes; reversible migration if a table is added.
5. **Verify:** format, lint, typecheck, tests, `npm audit`; run the scripts only on the disposable database.
6. **Self-review the diff:** remove anything unneeded; list files outside *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: scripts are plain and one-off, no scheduler.
- Standards for this stage: `02-STANDARDS.md §S3` (notice, consent record, withdrawal as easy as consent, erasure, retention, breach-ready audit; children's data gate), §S1 (admin tasks are scripts, audit logging V16), §S5 (backup retention documented).
- Do not build: age or date-of-birth capture, marketing consent, analytics or tracking, cookie banners beyond what the stack needs, a self-service data portal, a retention scheduler inside the app, any statement that the product "is compliant".
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit, skip or loosen an existing test.
- Never run erasure or retention against anything but a disposable database; no real client data.
- Protected files: new migrations only.

## Acceptance (done means)
- [ ] `CPX-PRIV-1` consent, withdrawal, erasure and retention dry-run tests pass at integration level
- [ ] Notice text present and labelled as a draft for counsel
- [ ] Scripts are documented in the README and refuse to run without an explicit environment confirmation
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Standards: S3 items above verified by tests; S1 scripts not endpoints
- [ ] Diff contains only privacy work; no real data
- [ ] `_state/PROGRESS.md` updated

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies, (5) assumptions, (6) open questions, (7) human review focus: erasure script, consent table, withdrawal path, notice draft. Then propose one Conventional Commit message (`feat(privacy): add consent, erasure and retention scripts`) and a PR description.

## Stop and ask if
Minors are possible, retention is `OPEN`, the owner has not approved these hooks as in scope, legal wording beyond a draft is requested, or any script would touch a non-disposable database.
