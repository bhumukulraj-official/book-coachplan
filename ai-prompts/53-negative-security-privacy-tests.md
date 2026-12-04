# 53 — Negative, security and privacy tests · CoachPlan

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes — do **not** read the implementation first; write from the docs, then run
**Run after:** `15`–`23` merged (can run any time after `23`)
**Attach / @-reference:** `docs/product/PILOT_SPEC.md` ("Roles and permissions", permission failures), `docs/architecture/ARCHITECTURE.md` ("Security and privacy model"), `adr/ADR-003-auth.md`, `docs/engineering/TESTING_STRATEGY.md` ("Security and operational checks"), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S1, §S2, §S3), `_state/SPEC-LOCK.md`
**Anchor:** the denial tests from `15`
**Gate:** CP-01, CP-06 in `_state/SPEC-LOCK.md`
**Human inputs needed:** a human reviews every test in this prompt; security-critical tests are human-reviewed (`02-STANDARDS.md §S2`)
**Produces:** negative/security/privacy tests only, plus a findings list for human review. Protected: none.

## Role
You are an adversarial tester who checks CoachPlan against what the docs forbid, without trusting the implementation.

## Context
- Roles: Coach, Client, Worker/service (computes only), Anonymous (no access). Another coach and another client exist as test actors.
- Docs say: client cannot edit foods, plan structure or workouts; client cannot read another client's plan/log; coach cannot read another coach's workspace; anonymous denied; worker cannot author plans or change logs (`PILOT_SPEC.md`, `ADR-003`).
- Test cases: `CPX-SEC-1` (client versus other client and coach functions), `CPX-SEC-2` (coach versus another coach), `CPX-SEC-3` (anonymous), `CPX-SEC-4` (logs and exports hold no unnecessary client data), `CPX-AUD-1` (denied attempts audited), plus the failure halves `CP-F1-F`, `CP-F2-F`, `CP-F3-F`, `CP-F4-F`.
- The security model: every food, plan, workout, share and log query checks coach/client ownership; parameterised database access; audit for plan, share and log mutations and denied attempts; keep client data out of logs.
- No webhooks, no outbound fetching, no uploads, no payments exist, so SSRF, webhook forgery and upload tests are N/A.
- Client note and coach free text are displayed to others, so XSS payload tests apply.

## Task
- Write a matrix: each role × each mutation and read in F1–F4 → expected status (401, 403 or 404) and no data change; assert response bodies contain no data from another coach or client.
- Cross-tenant: coach A addressing business B's food, plan, workout, share grant and log by ID; client A addressing client B's plan and log; guess/enumerate IDs (opaque IDs must not leak existence).
- Revoked and unshared plans return nothing; deactivated client sessions stop working.
- Hidden-field absence: client responses exclude other clients' fields, audit entries, internal versions not meant for the client, and coach-only notes.
- Malformed input: oversize bodies, wrong types, SQL metacharacters, HTML/script payloads in food name, serving, exercise, notes; confirm encoded output and no query change.
- Session checks: CSRF-less mutation rejected, expired/rotated session rejected, login rate limit.
- Log redaction: trigger errors and denials; assert logs contain no client names, notes, food/plan contents, passwords or tokens.
- Audit: each denial creates an `AuditEntry` with outcome `denied`.

## Process
1. **Explore (read-only):** read only the docs listed above and the route list (names, not code). Do not read handler implementations.
2. **Plan:** at most 6 bullets (matrix, fixtures, risks).
3. **Tests first:** write the tests; run them. Failures are findings: record them; do not change production code.
4. **Implement:** tests only. Production fixes go through `90-bugfix.md` after human triage.
5. **Verify:** run format, lint, typecheck, the suite; `npm audit`.
6. **Self-review the diff:** only tests; list findings.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: table-driven tests, behaviour names with case IDs.
- Standards for this stage: `02-STANDARDS.md §S1` (access control, injection, sessions, CSRF, logging), §S2 (security-critical tests written from the docs, human-reviewed), §S3 (no client data in logs).
- Anti-cheating: no hard-coded expected values lifted from the implementation, no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test, no swallowing exceptions, no deleted tests or reduced assertion counts.
- Do not build: security tooling, WAF rules, penetration-test claims or certification; do not claim the app "is secure".
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit an existing test. Never attack anything but the local disposable instance; no real data.
- Protected files: none.

## Acceptance (done means)
- [ ] Role × action matrix covers every F1–F4 permission failure in `PILOT_SPEC.md`
- [ ] `CPX-SEC-1`, `CPX-SEC-2`, `CPX-SEC-3`, `CPX-SEC-4`, `CPX-AUD-1` pass or have a recorded finding
- [ ] Failure halves `CP-F1-F`…`CP-F4-F` denial paths covered
- [ ] Format, lint, typecheck and `npm audit` pass; test failures are findings, not hidden
- [ ] Diff contains only tests
- [ ] No real data in fixtures
- [ ] `_state/PROGRESS.md` updated; output flagged for human review

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) commands and results, (3) case IDs covered, (4) new dependencies (none), (5) assumptions, (6) open questions, (7) **human review focus: every test, and a ranked findings list**. Then propose one Conventional Commit message (`test(security): add role, tenant and privacy tests`) and a PR description.

## Stop and ask if
A test reveals cross-client or cross-coach data exposure (report immediately as critical), the docs are unclear about a permission, a test would need to touch non-disposable data, or the only way to pass is to change production code.
