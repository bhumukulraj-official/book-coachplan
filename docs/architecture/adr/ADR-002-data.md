# ADR-002 — PostgreSQL with versioned plans and logs

- **Status:** Accepted
- **Context:** Daily calories must be reproducible from coach-entered food values, shared plans must not change silently, and client logs must remain attributable.
- **Decision:** Use PostgreSQL for `Food`, `MealPlan`, `PlanDay`, `MealSlot`, `Workout`, `MealLog`, `ShareGrant` and `AuditEntry`. Store food source values and plan version, calculate totals from the saved slots, and tie logs to the plan version. Enforce coach/client scope and one current log per client + plan meal slot.
- **Consequences:** Totals and adherence are auditable and old logs are not rewritten by plan edits. The client must approve retention and edit rules. Exact constraints/indexes are set after CP-01 to CP-06 close.
