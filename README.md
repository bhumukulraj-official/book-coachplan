# CoachPlan - Coach Meal and Workout Planner

- Provisional development budget: **₹32,500** (bounded pilot MVP); within the ₹25,000–₹35,000 project range. Tax treatment is unconfirmed.
- Intended buyer: Fitness Influencer. This describes a target persona, not a verified customer.
- Build concept: A coach builds a week from a food library and a workout list. Calories are sums of numbers the coach entered.
- Client preview: seeded screens cover the pilot. No model API and no live provider account.
- This pack narrows the original promise to an affordable pilot. Original stack suggestions are not mandatory architecture decisions.

## Read in order

1. [product/PILOT_SPEC.md](docs/product/PILOT_SPEC.md) — BRD, per-feature FRD behavior and owned open decisions.
2. [product/PRD.md](docs/product/PRD.md) — Users, pilot features, journey and success evidence.
3. [product/SCOPE.md](docs/product/SCOPE.md) — Included/excluded work, budget, milestones and change control.
4. [architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) and the ADR records in [architecture/](docs/architecture/) — Modules, data, state, security and accepted decisions.
5. [engineering/TESTING_STRATEGY.md](docs/engineering/TESTING_STRATEGY.md) — Pass/fail acceptance cases and release gate.
6. [operations/DEPLOYMENT.md](docs/operations/DEPLOYMENT.md) — Environment, integration onboarding, deployment, backups and incident response.
7. [handover/HANDOVER.md](docs/handover/HANDOVER.md) — Delivery evidence, ownership transfer and unresolved decisions.

## Run locally (synthetic data only)

Requires Node 22 and a disposable PostgreSQL database. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `APP_ORIGIN` and a long random `SESSION_SECRET`. The examples are placeholders and are not production credentials.

```sh
cp .env.example .env.local
npm ci
# Supply DATABASE_URL in your shell for the scripts below.
npm run db:migrate
ALLOW_SYNTHETIC_SEED=yes DEMO_PASSWORD='CoachPlanDemo123!' npm run db:seed
npm run dev
```

The seed only runs outside production with explicit confirmation. It creates synthetic accounts `coach@example.test` and `client@example.test` with the chosen `DEMO_PASSWORD`, plus sample foods and a shared week. It is not for real client data. The preview database in this environment is temporary and may be reset when the session ends.

Checks: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `npm audit`. To run the synthetic integration tests, set `ALLOW_SYNTHETIC_TESTS=yes` and `TEST_DATABASE_URL` to a disposable loopback PostgreSQL database; run `npm run test:database`. With the app running, also set `TEST_APP_ORIGIN=http://127.0.0.1:3000` and run `npm run test:integration` and `npm run test:password`. The auth rate limiter remains enabled: if running the HTTP suites back-to-back hits a limit, isolate each suite with a fresh test server as CI does. These are not browser tests.

Migrations are ordered, transactional per file, serialized with a PostgreSQL advisory lock, and tracked by checksum. Applied SQL files must not be edited or removed; add a new migration instead. A changed or missing migration stops the migration command. For the earlier **pre-ledger disposable local prototype containing only migrations 001–005**, `ADOPT_SYNTHETIC_SCHEMA=yes npm run db:migrate` reapplies those idempotent bootstrap steps and records them before applying newer migrations. Other untracked schemas must be investigated or recreated; adoption is not a general schema reconciliation tool and must not be used for production or real data. Migrations do not automatically prevent an already-running application from writing after a migration failure; stop the app during migration and investigate failures before restarting. Rollback and restore still require an operator-reviewed procedure.

## Pilot limitations and release blockers

This is a reviewable prototype, **not ready for real client data**. Before deployment, complete and independently review privacy/consent and minor-onboarding procedures, erasure and retention tooling, operational security, rollback and restore, and acceptance evidence. Snapshot shape, totals, scoped log references, immutability, and references to foods now have database protections; these require further migration and concurrency review. Idempotency keys cover client/food/plan creation, sharing and meal logging, but are not a complete cross-application resilience solution and stored entries have no retention cleanup. The password-change form forces newly created clients to replace their setup password and revokes sessions, but its current-password verification needs its own abuse protection and independent security review. Existing synthetic seeded users are not forced to change their passwords. Comprehensive denial auditing, browser/accessibility, security, concurrency and staging checks remain incomplete. Liveness and database readiness are available at `/api/health/live` and `/api/health/ready`. GitHub branch protection and required reviewers must be configured by a repository administrator. ESLint 9 is deprecated and its Next.js plugin compatibility requires follow-up.

The user approved parameterized PostgreSQL through `pg` in place of Prisma because the Prisma engine download host is unavailable in this environment. All example identities and passwords are synthetic. Calories are sums of coach-entered values, not medical advice.
