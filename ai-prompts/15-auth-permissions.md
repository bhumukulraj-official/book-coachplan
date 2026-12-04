# 15 — Auth and permissions · CoachPlan

**Stage:** Start
**Mode:** Plan then Agent  ·  **Fresh chat:** no (write denial tests in a separate chat if possible)
**Run after:** `14` — schema and seed exist
**Attach / @-reference:** `docs/architecture/adr/ADR-003-auth.md`, `docs/architecture/ARCHITECTURE.md` ("Security and privacy model"), `docs/product/PILOT_SPEC.md` ("Roles and permissions"), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S1, §S4, §S6), `_state/SPEC-LOCK.md`, `_state/PLAN.md`
**Anchor:** none yet
**Gate:** CP-01 (provisioning, authentication, client access), CP-06 (who may edit logs), GAP-01, GAP-02 — `CLOSED` or `ASSUMED-APPROVED`
**Human inputs needed:** confirmation that no email/SMS provider is available for invitations (default one-time setup link handed over by the coach)
**Produces:** auth integration, session handling, CSRF, login rate limit, policy module, client provisioning/deactivation, denial tests. Protected: none beyond new tests.

## Role
You are a senior security-minded engineer implementing coach/client authentication and authorization for CoachPlan's Next.js app.

## Context
- ADR-003: one maintained authentication mechanism with secure sessions; coach-workspace-scoped authorization. Coaches manage library, plans, clients. Clients get only explicit share grants, read their current plan and write their own meal logs. Worker computes projections but cannot author plans or alter logs. Anonymous is denied. Provisioning and offboarding belong to the client owner.
- No public plan links, no cross-client access, no multi-coach or public sharing (needs a new ADR and price).
- Roles and actions: Coach (foods, plans, workouts, sharing, client access; edits client logs only if CP-06 grants); Client (view shared current week, mark own meals done/undone); Worker/service (read projections, no authoring); Anonymous (nothing).
- Denied attempts must appear in `AuditEntry` with outcome `denied` (`ARCHITECTURE.md` security model).
- Case coverage: `CPX-SEC-1` (client cannot read another client's plan/log or coach functions), `CPX-SEC-2` (coach cannot read another coach's workspace), `CPX-SEC-3` (anonymous denied).
- No self-signup. The coach creates client accounts; the initial coach account is created by a one-off script.

## Task
- Integrate the maintained auth library recorded in `_state/PLAN.md` with secure cookie sessions (`HttpOnly`, `Secure`, `SameSite`), rotation at login, server-side logout invalidation, CSRF on every cookie-authenticated mutation, and a login rate limit.
- Passwords, if used, hashed with Argon2id (bcrypt only if the stack lacks it); allow paste and password managers.
- One policy module `can(actor, action, resource)`: pure, deny by default, covering Coach, Client, Worker/service, Anonymous. Every route handler and server action calls it before touching data. Scope reads and writes by `businessId` (coach) or own `clientId` plus an active `ShareGrant` (client).
- Client provisioning by the coach (one-time setup link or initial credential per `_state/SPEC-LOCK.md`) and deactivation that revokes sessions and grants.
- Denial writes an `AuditEntry` (outcome `denied`) and returns the standard error envelope (403 or 404 where existence must not leak, 401 unauthenticated).
- Matrix tests: each role against each forbidden action named in F1–F4.

## Process
1. **Explore (read-only):** read the attached docs, schema, scaffold and `_state/PLAN.md`. Find the closest existing route/handler pattern.
2. **Plan:** at most 6 bullets (library, session model, policy shape, files, tests, risks). Ask if CP-01/CP-06 are open.
3. **Tests first:** write failing tests: anonymous request denied, client A cannot read client B's plan, client cannot call a coach mutation, coach A cannot read business B's food, worker cannot author, CSRF-less mutation rejected, login rate limit trips, session invalid after logout. Show them fail for the right reason.
4. **Implement:** smallest change that passes.
5. **Verify:** format, lint, typecheck, tests, `npm audit`; fix without weakening tests.
6. **Self-review the diff:** remove helpers used once; list files changed outside *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: pure policy module, thin handlers, no custom crypto.
- Standards for this stage: `02-STANDARDS.md §S1` (deny by default, server-side checks on every request and mutation, Argon2id, session rotation, CSRF, rate limit; ASVS V6, V7, V8 at L2), §S6 (error envelope, 401/403/404/429), §S4 (login allows paste, no cognitive test).
- Do not build: self-signup, social login, SSO, email/SMS/WhatsApp delivery of invitations, multi-coach admin, public plan links, role-management UI beyond coach-creates-client, any feature (F1–F4).
- No new dependencies unless `_state/PLAN.md` names them; verify the auth library on the official registry (age, maintainer, licence).
- Never edit, skip or loosen an existing test.
- Never log passwords, tokens or setup links; setup links are single-use and short-lived.
- Do not store plaintext credentials in seed data; seed uses documented dummy passwords for the synthetic fixtures only.

## Acceptance (done means)
- [ ] `CPX-SEC-1`, `CPX-SEC-2`, `CPX-SEC-3` denial tests pass at integration level
- [ ] Tests named after case IDs exist at unit (policy module) and integration (handlers)
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Denied attempts create `AuditEntry` rows with outcome `denied`
- [ ] Standards: S1 session cookie flags, CSRF, rate limit, Argon2id verified by tests or config review
- [ ] Diff contains only this stage's work
- [ ] No secrets, tokens or personal data in logs or fixtures
- [ ] `_state/PROGRESS.md` updated for `15`

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) exact commands and results, (3) case IDs covered, (4) new dependencies, (5) assumptions, (6) open questions, (7) human review focus: policy module, session/CSRF config, password hashing, setup-link flow, denial tests. Then propose one Conventional Commit message (`feat(auth): add sessions and policy checks`) and a PR description.

## Stop and ask if
CP-01 or CP-06 is `OPEN`, the owner wants invitation by email/SMS/WhatsApp (needs a provider and a change request), the auth library cannot meet Argon2id or session rotation, or a handler cannot be covered by the policy module.
