# Testing and acceptance — CoachPlan

Proposed plan; **no tests have been executed and no acceptance passed**.

## Feature traceability
| Test / requirement | Scenario | Expected evidence |
|---|---|---|
| AT-01 / F1 | Let the coach keep a food library: name, serving, and calories the coach entered | Approved fixture exercises the workflow; operator verifies persisted result or exported artifact, correct permission and a clear error for invalid input. |
| AT-02 / F2 | Build a 7-day meal plan by adding those foods. Daily calories are the sum | Approved fixture exercises the workflow; operator verifies persisted result or exported artifact, correct permission and a clear error for invalid input. |
| AT-03 / F3 | Add a workout list per day: exercise, sets, and reps | Approved fixture exercises the workflow; operator verifies persisted result or exported artifact, correct permission and a clear error for invalid input. |
| AT-04 / F4 | Show the client the current week and let them mark a meal done | Approved fixture exercises the workflow; operator verifies persisted result or exported artifact, correct permission and a clear error for invalid input. |

## Domain-specific review
- Verify the exact sequence `library_ready → plan_built → shared → logged` on approved fixtures, including a rejected/failed branch; record actual transition guards in implementation tests.
- Validate the entity relationships in ARCHITECTURE.md: deleting or editing one food cannot corrupt unrelated clients' logs; archived records follow the agreed retention policy.
- Review each product-specific constraint below with a named business owner, not only a developer:
- Not medical advice. Calorie numbers are the values the coach typed.
- No illness treatment or unsafe restriction.
- There is no meal photo and no diagnosis.

## Automated checks before release
- Unit: validation boundaries, state guards, deterministic totals/rules and timezone-sensitive dates. Financial units must survive save/read/export without a 100x error.
- Integration: DB constraints, provider sandbox request/response mapping, denied OAuth scope, timeout/rate limit and expired credentials. No mock-only “production ready” claim.
- Retry/concurrency: resend one input/event twice, crash after persistence and retry, then prove no duplicate irreversible action. Test concurrent requests to a scarce slot/stock/ticket when applicable.
- Access control: anonymous user denied on private routes; user A cannot read/update user B objects; operator access cannot disclose secrets. Worker-only configuration permissions tested instead of irrelevant signup tests.
- Abuse: oversize/malformed upload, injected HTML/script, invalid webhook signature and unsafe URLs where those surfaces exist.
- End-to-end: approved fixture through F1–F4 to final visible artifact/history; UI loading/empty/error/retry states and keyboard/mobile checks where UI exists.

## Operational acceptance
Deploy staging, run smoke test, restore backup into isolated storage/database and verify one representative record/artifact. Validate error notifications without posting private data. Record tested provider sandbox versus production clearly, with consent for any production test transaction.

## Release gate / evidence register
No unresolved critical/high security or data-loss defects; business owner approves F1–F4 and exclusions. Record test ID, fixture, environment, result, timestamp, sanitized screenshot/log and reviewer in the actual handover. All current results are **NOT RUN**. Numeric load/accuracy targets require agreed representative samples; no benchmark is invented here.
