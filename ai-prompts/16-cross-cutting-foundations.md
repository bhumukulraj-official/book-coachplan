# 16 — Cross-cutting foundations · CoachPlan

**Stage:** Start
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `14`, `15` — schema, auth and policy module exist. **This prompt runs before any `20+` feature prompt.**
**Attach / @-reference:** `docs/architecture/ARCHITECTURE.md` ("State flow and invariants", "Security and privacy model"), `docs/operations/DEPLOYMENT.md` ("Monitoring", env names), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S1, §S5, §S6), `_state/SPEC-LOCK.md`, `_state/PLAN.md`
**Anchor:** the auth and policy code from `15`
**Gate:** CP-02 (injectable clock/week boundary needs the approved rule), CP-03 (exact decimal helper needs the approved precision), CP-05 (version guard semantics) — `CLOSED` or `ASSUMED-APPROVED`
**Human inputs needed:** none
**Produces:** shared modules: env validation (extends `12`), structured logger with redaction, request ID, error envelope, health endpoints, security headers, validation helpers, idempotency helper, version guard, audit-append helper, clock/ID sources. Protected: none.

## Role
You are a senior engineer building the shared plumbing every CoachPlan feature will reuse, so F1–F4 do not reinvent it.

## Context
- One error envelope (`code`, `message`, optional `details`) with 400/422, 401, 403, 404, 409 stale version, 429 (`02-STANDARDS.md §S6`).
- Writes to foods, plans, workouts and logs use a version field; a stale write leaves the prior version unchanged and returns a retryable error (`PILOT_SPEC.md` F2/F3/F4 error states, `ARCHITECTURE.md`).
- Create and share/log operations accept an idempotency key; meal logs set an explicit target status.
- Audit entries are service-append for plan, share and log mutations and denied attempts (`AuditEntry(actor,action,resource,timestamp,outcome)`).
- Logs must not carry client names, notes, food or plan contents; alerts carry no client food/health payloads (`DEPLOYMENT.md` "Monitoring").
- Health path, observability destination and support contact are "not supplied" in the docs; choose liveness and readiness paths here and record them in the README.
- Determinism: clock, ID generation and randomness are injected so tests are repeatable (`02-STANDARDS.md §S7`).
- Calories use exact decimal or scaled-integer maths.

## Task
Create small, tested modules:
- Env validation completed for every variable in `.env.example`, with typed settings (`weekStart`, `timeZone`, `serving precision`, `rounding mode`, workout limits, retention) taken from `_state/SPEC-LOCK.md`.
- Structured JSON logger to stdout with level, timestamp, request ID and a redaction list (passwords, tokens, setup links, session ids, client names, notes, food and plan fields); request-ID middleware.
- Error envelope builder and a mapper from domain errors (validation, unauthorised, forbidden, not found, stale version, rate limited) to status codes.
- Liveness and readiness endpoints (readiness checks the database); graceful shutdown.
- Security headers (HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, frame restrictions) and no CORS beyond `APP_ORIGIN`.
- Validation helpers over the chosen schema library; pagination helper with a hard cap.
- Idempotency-key helper (store key + request hash + result, atomic) and a version-guard helper that raises the stale-version error.
- Audit-append helper that cannot update or delete entries.
- Clock and ID source interfaces with a fixed test implementation.

## Process
1. **Explore (read-only):** read the attached docs, `15`'s code and the scaffold. Find the closest handler to imitate.
2. **Plan:** at most 6 bullets (modules, files, tests, risks). Ask if a gate is open.
3. **Tests first:** failing tests for: env rejects bad values; logger redacts each listed field; error envelope shape per status; stale version raises 409 and does not write; same idempotency key replays the first result; health endpoints respond; headers present; audit helper cannot update. Show them fail for the right reason.
4. **Implement:** smallest change that passes.
5. **Verify:** format, lint, typecheck, tests, `npm audit`; fix without weakening tests.
6. **Self-review the diff:** remove any helper not used by a test or by F1–F4; list files outside *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: plain functions, no DI framework, short error messages matching one wording, no banner comments.
- Standards for this stage: `02-STANDARDS.md §S1` (headers, logging V16, errors fail closed, abuse limits), §S5 (env at startup, JSON logs, liveness/readiness, graceful shutdown), §S6 (envelope, idempotency, version field, pagination cap).
- Do not build: any F1–F4 behaviour, metrics SaaS, tracing vendors, a queue or worker, feature flags, caching layers, rate-limit services beyond what `15` set up.
- No new dependencies unless `_state/PLAN.md` names them.
- Never edit, skip or loosen an existing test.
- Redact by default: logging code must make it hard to log a client record whole.
- Never expose stack traces or SQL in responses.

## Acceptance (done means)
- [ ] Each helper has a unit test named for its behaviour; stale version and idempotency also have integration tests against PostgreSQL
- [ ] Supports `CPX-SEC-4` (log redaction) and groundwork for `CPX-CONC-2`
- [ ] Health endpoints documented in the README with the real paths
- [ ] Format, lint, typecheck, tests and `npm audit` pass
- [ ] Standards: S1 headers/logging, S5 env and health, S6 envelope/version/idempotency verified
- [ ] Diff contains only this stage's work
- [ ] No secrets, personal data or provider payloads in logs or fixtures
- [ ] `_state/PROGRESS.md` updated for `16`

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) exact commands and results, (3) case IDs covered, (4) new dependencies, (5) assumptions, (6) open questions, (7) human review focus: logger redaction list, CSP, idempotency store, version guard. Then propose one Conventional Commit message (`feat: add shared logging, errors and version guard`) and a PR description.

## Stop and ask if
CP-02, CP-03 or CP-05 is `OPEN`, the idempotency design needs a table not in the approved schema (propose a migration via `14`'s pattern first), a helper would need a new dependency, or the redaction list would hide data the docs say must be auditable.
