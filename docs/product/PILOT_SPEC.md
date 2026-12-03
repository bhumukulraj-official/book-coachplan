# Pilot specification — CoachPlan

Status: **Proposed for client confirmation**. Price: **₹32,500**. Buyer: fitness coach / small coaching practice. This file supplies the BRD, FRD-level behavior and open-decision register. `PRD.md` remains the feature source; `SCOPE.md` remains the commercial boundary.

## 1. Business requirements (BRD)

### Business need, payer and current workflow

Coaches assemble weekly food and workout plans in spreadsheets and chat, and clients lose the current version. The buyer is one fitness coach or small coaching practice; the buyer pays the studio **₹32,500** and pays hosting directly. Today the coach reuses a spreadsheet, manually adds calories and sends screenshots, then asks clients whether meals were completed. The job is to keep a coach-entered food library, build a 7-day meal plan with calorie sums, add daily workouts and let the client mark meals done. The buyer can show a current shared week and adherence without claiming automated nutrition advice. Success means F1–F4 pass, sums match source entries, clients see only their plan and edits are controlled.

Current cost baseline to confirm before M1: active clients per week, coach planning/admin minutes, plan revision frequency and current spreadsheet/coaching-tool spend. No numeric time or client-outcome improvement is claimed.

### Constraints and assumptions

One coach workspace, coach-entered foods, one 7-day plan per client/week and one production environment. No meal-photo estimates, clinical diets, diagnosis or autonomous medical coaching. Calories are sums of coach-entered values, not validated nutritional truth. The client supplies coach/client access, week start/time zone, serving/calorie precision and rounding, workout units, plan sharing and log-edit permissions.

## 2. FRD-level behavior

### Roles and permissions

- **Coach/operator:** manages foods, plans, workouts, sharing and client access; may edit client logs only if CP-06 grants it.
- **Client:** views the shared current week and marks own meals done/undone; cannot edit foods, plan structure, workouts or another client's data.
- **Worker/service:** computes daily sums and current-week projections; cannot author plans or change logs without an allowed action.
- **Anonymous/public:** no access to plans, foods or logs.

### F1 — Maintain coach-entered food library

- **Actor:** Coach.
- **Input:** food name, serving description and calories entered by the coach; optional active/inactive flag.
- **Output:** `Food` in the coach library with source values and version/updated timestamp.
- **Validation:** required name/serving, bounded lengths, non-negative calorie value and approved precision; no photo/AI estimation.
- **Empty state:** no foods shows an empty library and an add-food action.
- **Error state:** invalid serving/calorie leaves the food unsaved and shows field errors.
- **Permission failure:** client/anonymous cannot create/edit/delete foods or read another coach's library.

### F2 — Build a 7-day meal plan with calorie sums

- **Actor:** Coach; worker computes sums.
- **Input:** client, week start/time zone, day/meal slots and food + quantity/serving selections.
- **Output:** `MealPlan` with seven days and daily calorie totals derived from coach-entered food values.
- **Validation:** exactly the approved week structure, valid food references/quantities and rounding; totals recalculate after edits.
- **Empty state:** no plan shows a create-week action; an empty day has a true zero only when no foods are assigned, labelled as such.
- **Error state:** invalid food/quantity or stale plan version leaves the prior saved plan unchanged and shows a retryable error.
- **Permission failure:** client cannot edit plan structure or another client's plan; anonymous access is denied.

### F3 — Add daily workouts

- **Actor:** Coach.
- **Input:** day, exercise name, sets, reps and optional approved notes/units.
- **Output:** workout list attached to the correct plan day.
- **Validation:** required exercise, bounded sets/reps and approved units; no automated personalized advice.
- **Empty state:** no workouts shows an empty day and an add-exercise action.
- **Error state:** invalid sets/reps or stale version leaves the prior workout list unchanged.
- **Permission failure:** client cannot create/edit/delete workouts; cross-client access is denied.

### F4 — Share current week and client meal logging

- **Actor:** Coach shares; client views/logs; worker computes adherence projection.
- **Input:** plan share action, client identity, meal slot, done/undone action and optional client note.
- **Output:** client current-week view and `MealLog` with meal, status, timestamp and actor.
- **Validation:** only the shared current week is visible; log actions apply to the client's own assigned meal; coach edits follow CP-06 and are audited.
- **Empty state:** no shared plan shows a true empty client state, not another client's data.
- **Error state:** stale/unshared plan or invalid meal leaves the prior log unchanged and shows a refresh/retry message.
- **Permission failure:** client cannot view another client's plan/log or edit plan/workout; anonymous access is denied.

### State and action rules

`library_ready → plan_built → shared → logged`

- First valid food: `library_ready` for the coach; food edits update the library and require plan totals to recalculate on next save.
- Valid seven-day plan: `plan_built`; edits create a new plan version and require re-share under CP-05.
- Coach shares: `plan_built → shared`; unshare/revoke removes client access without deleting the coach's plan.
- Client marks an assigned meal: creates/updates `MealLog` and `shared → logged`; undo returns the meal to not done with audit.
- Current week is resolved using CP-02 week start/time zone. Historical logs remain tied to the plan version and are not silently rewritten.

## 3. Open decisions

| ID | Decision | Owner | Status | Due gate / build impact |
|---|---|---|---|---|
| CP-01 | Coach/client provisioning, authentication and client access | Client coach owner | **Open — blocker** | M1; blocks F1/F4 |
| CP-02 | Week start, time zone and current-week rollover | Client coach owner | **Open — blocker** | M1; blocks F2/F4 |
| CP-03 | Serving/quantity precision, calorie rounding and zero-calorie display | Client coach owner | **Open — blocker** | M1; blocks F1/F2 |
| CP-04 | Workout units/sets/reps bounds and optional notes | Client coach owner | **Open — blocker** | M1; blocks F3 |
| CP-05 | Plan sharing/version/re-share and revoke behavior | Client coach owner | **Open — blocker** | M2; blocks F2/F4 |
| CP-06 | Who may edit/undo client logs and audit visibility | Client coach owner | **Open — blocker** | M2; blocks F4 |
| CP-07 | Representative coach/client fixtures, acceptance signatory and retention | Client owner | **Open — blocker** | M2/M3; blocks acceptance |
| CP-08 | Tax treatment, revisions, warranty/support/cancellation/IP | Studio lead + Client owner | **Open — commercial gate** | Blocks quote/contract |

Unresolved access, week, rounding, workout, sharing, log-edit and acceptance-owner items must be closed before a development prompt is treated as build-ready.
