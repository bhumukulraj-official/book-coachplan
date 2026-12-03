# ADR-003 — Coach and client authorization

- **Status:** Accepted
- **Context:** Coaches author plans, while clients must only see their own shared week and log their own meals.
- **Decision:** Use one maintained authentication mechanism with secure sessions and coach-workspace-scoped authorization. Coaches manage their library/plans/clients. Clients receive only explicit share grants and may read their current plan and write their own meal logs. Worker may compute projections but cannot author plans or alter logs. Anonymous access is denied.
- **Consequences:** No public plan links or cross-client access are built. The client must own provisioning/offboarding. Multi-coach or public sharing needs a new ADR and price.
