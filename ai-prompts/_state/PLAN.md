# CoachPlan implementation plan

Status: user approved the stack and the implementation sequence in conversation. The user subsequently approved `pg` with parameterized SQL in place of Prisma because the Prisma engine download host is inaccessible; see `docs/architecture/adr/ADR-004-persistence.md`. Stable versions and package compatibility are checked at installation; no staging, acceptance or legal sign-off is implied. See `SPEC-LOCK.md` for decisions and remaining gates.

## Stack

| Area | Choice | Reason |
|---|---|---|
| Language / framework | TypeScript, Next.js, React | Typed full-stack application as specified by ADR-001 |
| Database | PostgreSQL and parameterized `pg` queries (user-approved change) | Relational transactions without an inaccessible Prisma engine |
| Authentication | Better Auth and Argon2id | Maintained auth, secure server-side sessions; verify Argon2id integration before use |
| Validation | Zod | Server-side validation |
| Unit / integration | Vitest | Fast domain tests and PostgreSQL integration tests |
| Browser / accessibility | Playwright and axe-core | Journey and accessibility checks |
| CI / formatting | GitHub Actions, ESLint, Prettier | Automated checks and consistent formatting |

The user approved this stack and supporting packages in conversation. Look up stable releases and pin a compatible set at scaffold time. If auth cannot meet the session, CSRF and hashing requirements, stop rather than substituting insecure auth.

## Direct dependency plan

Registry names are linked below; all were found on the npm registry on 2026-12-06. Dates are package creation dates. Licences are registry metadata, not legal conclusions. Direct supporting packages may be omitted when not required by the selected compatible versions. CI actions require their own verification and full-SHA pins.

| Packages | Created | Licence | Purpose |
|---|---|---|---|
| [next](https://www.npmjs.com/package/next) | 2011-07-11 | MIT | Full-stack framework |
| [react](https://www.npmjs.com/package/react), [react-dom](https://www.npmjs.com/package/react-dom) | 2011-10-26 / 2014-05-06 | MIT | UI runtime |
| [typescript](https://www.npmjs.com/package/typescript) | 2012-10-01 | Apache-2.0 | Typed application code |
| [prisma](https://www.npmjs.com/package/prisma), [@prisma/client](https://www.npmjs.com/package/@prisma/client), [@prisma/adapter-pg](https://www.npmjs.com/package/@prisma/adapter-pg) | 2016-06-03 / 2020-01-15 / 2023-09-20 | Apache-2.0 | ORM, migrations and PostgreSQL adapter |
| [pg](https://www.npmjs.com/package/pg), [@types/pg](https://www.npmjs.com/package/@types/pg) | 2010-12-19 / 2016-05-17 | MIT | PostgreSQL driver and types |
| [better-auth](https://www.npmjs.com/package/better-auth), [argon2](https://www.npmjs.com/package/argon2) | 2024-04-22 / 2015-12-19 | MIT | Sessions and password hashing |
| [zod](https://www.npmjs.com/package/zod) | 2020-03-07 | MIT | Validation |
| [vitest](https://www.npmjs.com/package/vitest) | 2021-12-03 | MIT | Unit and integration tests |
| [@playwright/test](https://www.npmjs.com/package/@playwright/test), [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright) | 2020-09-24 / 2021-06-02 | Apache-2.0 / MPL-2.0 | Browser and accessibility tests; licence for human review |
| [eslint](https://www.npmjs.com/package/eslint), [eslint-config-next](https://www.npmjs.com/package/eslint-config-next), [prettier](https://www.npmjs.com/package/prettier) | 2013-07-04 / 2015-09-21 / 2017-01-10 | MIT | Lint and format |
| [@types/node](https://www.npmjs.com/package/@types/node), [@types/react](https://www.npmjs.com/package/@types/react), [@types/react-dom](https://www.npmjs.com/package/@types/react-dom), [tsx](https://www.npmjs.com/package/tsx) | 2016-05-17 / 2016-05-17 / 2016-05-17 / 2015-08-20 | MIT | Types and one-off TypeScript scripts |

No package is installed by this planning stage. Lockfile and registry/advisory checks remain necessary. The host currently has no `psql`, `postgres` or `docker`; PostgreSQL integration and migrations require a disposable database to be provided or set up safely.

## Ordered slices and case ownership

Each build slice follows data → domain → handler → UI → tests. Acceptance IDs have one primary owner here; other stages may reinforce them.

| Stage | Expected modules / files and tests | Done check / risk |
|---|---|---|
| 12 scaffold | App skeleton, env validation, config, README run commands, test harness | Clean install, build and smoke test; Node/host compatibility |
| 13 CI | Workflows, guards, PR template and CODEOWNERS | Guard tests, SHA-pinned actions; branch protection is human-owned |
| 14 data | Prisma schema, migrations, fixtures, constraints | Apply/rollback/reapply on disposable PostgreSQL; schema review before applying |
| 15 auth | Authentication, provisioning, policy and session tests. **CPX-SEC-1, CPX-SEC-2, CPX-SEC-3** | Deny by default, scopes, CSRF, rate limits, session rotation |
| 16 foundations | Env, logger, error envelope, health, version/idempotency, audit, clock. **CPX-SEC-4** | Redaction, database readiness, atomicity |
| 20 F1 | Food validation, coach handlers and UI. **CP-F1-P, CP-F1-F** | Permissions, bounds, versioning; human reviews golden example |
| 21 F2 | Calories, week, state, plan builder and handlers. **CP-F2-P, CP-F2-F, CPX-CALC-1, CPX-CALC-2, CPX-WEEK-1** | Seven days, exact maths, hand-calculated fixture, stale writes |
| 22 F3 | Workout validation, handlers and plan UI. **CP-F3-P, CP-F3-F** | Bounds, authorization and versioning |
| 23 F4 | Share/log/adherence modules, coach and client UI. **CP-F4-P, CP-F4-F, CPX-STATE-1, CPX-VER-1, CPX-AUD-1** | Own current shared week, immutable snapshots, audited undo |
| 33 export | Not included | Skip under GAP-07; change request required otherwise |
| 38 accessibility states | Shared loading, empty, error and permission states | Labels, keyboard operation, responsive layouts |
| 39 privacy | Consent/withdrawal, erasure and retention | **CPX-PRIV-1**; minor support and extra indicator require change-control review, agreed offline verification and counsel review before real onboarding; prompt 39 stops when minors are possible |
| 50–53 test passes | Unit, integration, E2E and independently designed negative tests | Reinforce primary case owners; use synthetic fixtures and real disposable DB |
| 54 concurrency | Race, replay and transaction-failure tests. **CPX-CONC-1, CPX-CONC-2** | Ten stable runs on disposable PostgreSQL |
| 55 evidence | Evidence register | Every unrun case stays NOT RUN; reviewer is human |
| 56 accessibility | axe, keyboard, zoom and mobile checks. **CPX-A11Y-1** | Manual and device checks honestly recorded |
| 57 performance | Query plans, load and browser smoke. **CPX-PERF-1** | Staging-sized workload and measured evidence |
| 60–63 review | Self-review, security and independent review, dependency audit | Human triage; no unsupported security/compliance claims |
| 70 staging | Deploy and smoke. **CPX-OPS-1, CPX-OPS-3** | Client-owned staging and secrets needed |
| 71 restore | Backup and restore drill. **CPX-OPS-2** | Isolated restore and human-owned backup schedule |
| 72–73 handover | As-built docs, change log and release gate | Named signatory, retention, acceptance and operations evidence needed |

## Layout

Keep `calories`, `week`, `plan-state` and `policy` as framework-independent domain modules. Keep persistence and server actions/route handlers separate. Scope every access server-side; do not log client records, notes, plans or credentials.

## Milestones and risks

- M1: scope and synthetic fixtures approved, access/permissions demonstrated, no provider sandbox. Owner approval still required.
- M2: F1–F4 plus failure behavior demonstrated on staging, with client review.
- M3: acceptance tests, source, deployment instructions, backup/restore evidence and named signatory acceptance.
- Additional data for minors is outside the original inventory. User approved a synthetic prototype indicator and coach verification record, but a change-control review, actual verification procedure and counsel review remain outstanding. Do not claim legal sufficiency or allow real minor onboarding.
- No disposable PostgreSQL or staging account is currently available in the environment. No real data, secrets or production resources should be used.
- CP-08 commercial terms remain open. They do not imply that work is accepted or paid.
