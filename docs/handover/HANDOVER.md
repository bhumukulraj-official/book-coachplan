# Handover — CoachPlan

**Handover checklist. No delivery, payment, source transfer or client acceptance has occurred.** Budget: ₹32,500 provisional, not proof of paid work.

## Deliverable register

| Item | Current status | Evidence required |
|---|---|---|
| Approved request/quote/agreement | Not supplied | Signed scope, price/tax, revisions, support and schedule |
| Source repository and license/IP terms | Not built / not agreed | Real repository/archive, version/commit, dependency notices |
| F1–F4 workflow | Not implemented | Sanitized demonstration and pass/fail evidence for food library, 7-day plan, workouts and client logging |
| Live/staging application | Not deployed | HTTPS URL, coach/client access owner and smoke result |
| Database/schema and migrations | Proposed only | Migration files, export and tested isolated restore |
| Providers and credentials | Not configured | Client-owned hosting billing and rotated secrets; no live external provider |
| Operational transfer | Not performed | Commands, backup owner, monitoring and incident runbook |
| Final client acceptance | Not recorded | Named coach/owner signatory and approval date |

## Product-specific artifacts to verify

- Food library with serving/quantity precision, calorie values and approved rounding.
- Seven-day meal plan with hand-checked daily/weekly calorie sums and workout units/sets/reps.
- Plan sharing/version/re-share/revoke evidence and current-week rollover in the approved time zone.
- Client meal-log create/edit/undo evidence with actor/audit and coach/client permission boundaries.
- Cross-coach and cross-client access denial and representative synthetic coach/client fixtures.

## Open integration/compliance gates

- CP-01: coach/client provisioning, authentication and client access — Client coach owner — **Open — blocker**.
- CP-02: week start, time zone and current-week rollover — Client coach owner — **Open — blocker**.
- CP-03: serving/quantity precision, calorie rounding and zero-calorie display — Client coach owner — **Open — blocker**.
- CP-04: workout units/sets/reps bounds and optional notes — Client coach owner — **Open — blocker**.
- CP-05: plan sharing/version/re-share and revoke behavior — Client coach owner — **Open — blocker**.
- CP-06: client log edit/undo rights and audit visibility — Client coach owner — **Open — blocker**.
- CP-07: representative coach/client fixtures, acceptance signatory and retention — Client owner — **Open — blocker**.
- CP-08: tax, revisions, warranty/support/cancellation and IP terms — Studio lead + Client owner — **Open — commercial gate**.

## Source and access transfer procedure

Transfer the actual source, lockfile, proposed commands, redacted `.env.example`, migrations, plan/rule versions, synthetic fixtures, plan/log samples and known limitations. Invite the client to its own hosting/database rather than emailing passwords. Rotate temporary secrets and remove developer access only after the client verifies plans, sharing, logs and restore. Confirm plan/log export, retention and deletion obligations.

## Acceptance evidence and publication

Retain sanitized F1–F4 pass/fail records, fixture IDs, plan/rule versions, hand-check results, environment and reviewer/timestamp in `../engineering/TESTING_STRATEGY.md`. Current truthful description: **proposed CoachPlan pilot for one coach/client group**. Do not call it built, clinically validated or delivered until real evidence and client acceptance exist. A public case study needs explicit consent, scrubbed client data, licensed assets and real links; publish a curated draft, not this private handover bundle.

## Required decisions before contract

Name the acceptance owner; confirm coach/client access, week/calorie/workout rules, sharing/log rights, retention, supported environment, exclusions and tax; agree warranty/support/revision count, final IP/license terms and payment release criteria. Document unresolved limitations before acceptance instead of treating unchecked tasks as delivered.
