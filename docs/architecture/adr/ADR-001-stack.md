# ADR-001 — Next.js full-stack application

- **Status:** Accepted
- **Context:** CoachPlan needs a coach authoring UI and a restricted client week/logging view for one coaching practice. No external provider is required for F1–F4.
- **Decision:** Use one maintained Next.js full-stack application with server-side domain modules for food, plan, workout and logging. Compute sums server-side from coach-entered values. Do not add WhatsApp, meal-photo AI or a separate mobile backend.
- **Consequences:** One deployment fits ₹32,500. The client must approve hosting and client access. A native app, WhatsApp or automated nutrition feature requires a new ADR and scope/price review.
