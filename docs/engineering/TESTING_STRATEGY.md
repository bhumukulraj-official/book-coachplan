# Testing and acceptance — CoachPlan

Status: **cases defined; execution not yet recorded**. Use synthetic coach, clients, foods and plans. Every case needs fixture, environment, result, timestamp, reviewer and sanitized evidence.

## Feature acceptance cases

| ID | Feature | Pass case | Fail case |
|---|---|---|---|
| CP-F1-P / CP-F1-F | Food library | **Pass:** the coach saves a food with name, serving and coach-entered calories and sees it in the library. | **Fail:** invalid serving/calorie or overlong fields leaves the food unsaved; client/anonymous cannot create/edit or read another coach's library. |
| CP-F2-P / CP-F2-F | Seven-day plan/sums | **Pass:** the coach builds seven days from foods and daily totals match the saved food values/quantities and approved rounding. | **Fail:** invalid food/quantity or stale version preserves the prior plan; client cannot edit structure or another client's plan; an empty day is labelled honestly. |
| CP-F3-P / CP-F3-F | Daily workouts | **Pass:** the coach adds exercise/sets/reps to the correct day and the client sees them after sharing. | **Fail:** invalid sets/reps or stale version leaves the prior list unchanged; client cannot edit/delete workouts; cross-client access is denied. |
| CP-F4-P / CP-F4-F | Share/current week/log | **Pass:** the client sees only the shared current week and marks/undoes an assigned meal with actor/timestamp evidence. | **Fail:** unshared/stale plan or another client's meal cannot be read/logged; client cannot edit plan/workout; coach edits follow CP-06 and are audited; anonymous is denied. |

## Calculation, week and version checks

- Verify every transition in `PILOT_SPEC.md` §"State and action rules", including food edits, re-share, revoke and undo.
- Hand-calculate at least one day with multiple foods/quantities and verify rounding, zero-food days and current-week rollover in the approved time zone.
- Edit a shared plan and confirm the approved re-share/version behavior; historical logs remain tied to the original plan version.

## Security and operational checks

- Client cannot access another client's plan/log or coach functions; coach cannot access another coach's workspace; anonymous is denied.
- Logs/exports contain no unnecessary client data; retention and edit audit are verified.
- Staging smoke, backup restore and one representative food/plan/workout/share/log verification are recorded before M3.

## Release gate / evidence register

No unresolved critical/high security, cross-client access, calculation or data-loss defect is accepted. The coach owner approves F1–F4, rounding/week/sharing/log rules and exclusions. All current results are **NOT RUN**.

| Evidence item | Required record |
|---|---|
| Test execution | Test ID, fixture ID, environment, result, timestamp and reviewer |
| Calculation evidence | Food values/quantities, expected vs actual daily totals and rounding |
| Share/log evidence | Plan version, share grant, meal action, actor and timestamp |
| Handover | Accepted limitations, retention owner and client signatory |
