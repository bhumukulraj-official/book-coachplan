# Test evidence — synthetic prototype

This is partial engineering evidence, not an acceptance or release sign-off. All full acceptance cases in `ai-prompts/_state/PROGRESS.md` remain NOT RUN until their complete required checks and human review are recorded.

| Date (UTC) | Environment and fixture | Command | Result | Reviewer |
|---|---|---|---|---|
| 2026-12-06 17:47 | Local Node 22.22.3; synthetic configuration | `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm audit` | Passed; 7 unit tests; audit reported 0 vulnerabilities. `npm ci` warned that ESLint 9.39.5 is no longer supported. | Not yet assigned |
| 2026-12-06 17:49 | Local disposable PostgreSQL 17.12 and Next.js dev server; generated synthetic coach and two clients | `ALLOW_SYNTHETIC_TESTS=yes TEST_DATABASE_URL=<loopback disposable database> TEST_APP_ORIGIN=http://127.0.0.1:3000 npm run test:integration` | Passed. Exercises food creation and rejection, scoped access, a seven-day plan, meal/workout, share, done/undo, version isolation, stale save, concurrent save, CSRF rejection and revoke. | Not yet assigned |

The integration test is an HTTP/server-action journey, not browser E2E or a complete security matrix. One rapid repeat earlier returned HTTP 429 from the login rate limit; after restarting the development server the same test passed. Ten consecutive concurrency runs have not been demonstrated. Expected calorie evidence: 101 kcal × 1.25 servings = 126.25 kcal, rounded half-up once to 126 kcal.

Not yet run: browser E2E, axe and manual accessibility passes, comprehensive authorization/privacy and redaction tests, ten-run concurrency suite, staging, independent security review, backup/restore drill, retention/erasure tests and client acceptance. No reviewer, signatory or counsel approval is implied.

## Additional synthetic checks — 2026-12-06

- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `npm audit`: passed; 9 unit tests and zero audit vulnerabilities.
- `npm run test:database` with explicit synthetic/loopback guards: passed fresh-schema migration, no-op re-run, checksum drift rejection, concurrent helper replay, key conflict and rollback, snapshot immutability, incorrect-total rejection, food-reference deletion rejection, and cross-client/missing-slot log rejection.
- `npm run test:password` against a disposable fixture and running local server: passed setup redirect, change, session deletion, rejection of old password and new-password login.
- `npm run test:integration`: passed after restarting the local dev server. A prior immediate repeat hit HTTP 429 on login; auth rate limiting was not disabled. CI uses a fresh server for each HTTP suite, but the CI workflow itself has not been run here.

These are partial checks only. The replay test exercises the database helper directly, not a complete concurrent browser workflow. Migration drift is detected by the migration command, not by an already-running application. No full acceptance case, browser/axe review, staging deployment, independent review, privacy/legal decision, or sign-off is implied.
