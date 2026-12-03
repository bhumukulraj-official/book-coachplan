# Product requirements — CoachPlan

Status: proposed for client confirmation. Budget envelope: ₹32,500. BRD, per-feature behavior and open decisions: `PILOT_SPEC.md`.

## Business need and payer

Coaches assemble weekly food and workout plans in spreadsheets and chat, and clients lose the current version. The buyer is one fitness coach or small coaching practice; the buyer pays the studio **₹32,500** and pays hosting directly. Today the coach manually adds calories, sends screenshots and asks whether meals were completed. The job is to keep a coach-entered food library, build a 7-day meal plan with calorie sums, add daily workouts and let the client mark meals done. The buyer can show a current shared week and adherence without claiming automated nutrition advice.

## Users and intended result

- **Coach/operator:** manages foods, plans, workouts, sharing and client access.
- **Client:** views the shared current week and marks own meals done/undone; cannot edit foods, plan structure or workouts.
- **Worker/service:** computes daily sums/current-week projections; cannot author plans or change logs without an allowed action.
- **Anonymous/public:** no access. See `PILOT_SPEC.md` for the permission matrix.

## Pilot functional requirements

1. **F1:** Let the coach keep a food library: name, serving and coach-entered calories.
2. **F2:** Build a 7-day meal plan by adding those foods; daily calories are the approved sum.
3. **F3:** Add a workout list per day: exercise, sets and reps.
4. **F4:** Share the current week and let the client mark own meals done/undone with attributable logs.

## Main user journey

The coach creates foods, builds a seven-day plan and adds workouts. The coach shares the current week. The client views only that plan and marks meals done or undoes them. Plan edits create a version and follow the approved re-share rule. Calories remain sums of coach-entered values, not automated nutrition advice.

Domain lifecycle proposal: `library_ready → plan_built → shared → logged`.

## Acceptance and success evidence

- Demonstrate F1–F4 using the pass/fail cases in `../engineering/TESTING_STRATEGY.md`; retain sanitized evidence in the handover checklist.
- Prove hand-calculated daily totals, rounding, zero-food days, week rollover, share/revoke, client log permissions and plan-version behavior.
- Prove one client cannot read another client's plan/log and a client cannot edit foods, plans or workouts.
- No meal-photo estimates, clinical diet, diagnosis or autonomous coaching claim. Agree numeric targets using representative coach/client fixtures before acceptance.

## Dependencies and launch constraints

- The client supplies coach/client access, week start/time zone, serving/calorie precision and rounding, workout units, plan sharing and log-edit permissions (`PILOT_SPEC.md` §3).
- One coach workspace, coach-entered foods, one 7-day plan per client/week and one production environment.
- No meal-photo calorie estimates, clinical diet plans, diagnosis or autonomous medical coaching.

## Non-functional baseline

Use HTTPS, server-side secrets, least-privileged coach/client access, input limits and audit trails for important writes. UI must expose empty/loading/error states, keyboard-accessible controls and mobile-readable client week screens. Baseline workload is one coach workspace, not a multi-tenant fitness platform. Availability, response-time and recovery SLAs are not sold at this price.

## Decisions required before build

See `PILOT_SPEC.md` §3. CP-01 through CP-07 are unresolved build/acceptance blockers; CP-08 is a commercial gate.
