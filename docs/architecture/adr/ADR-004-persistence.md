# ADR-004 — PostgreSQL access for the prototype

- **Status:** Accepted for the synthetic prototype; production review pending.
- **Context:** The approved implementation plan originally chose Prisma. Its schema engine must be downloaded from a host unavailable in the build environment. The user approved using PostgreSQL directly instead.
- **Decision:** Use the maintained `pg` driver with parameterized SQL, transactional writes and SQL bootstrap migrations. Continue to use PostgreSQL and preserve the versioned-plan and access-control intent of ADR-002 and ADR-003.
- **Consequences:** There is no Prisma schema or Prisma migration runner. The current seven-day version is stored as a JSON snapshot. Application code validates and scopes food references; the database checks the seven-day array length and constrains plan/client workspace references but does not enforce every nested reference or snapshot immutability. Audit entries are not yet protected by an append-only database role. The bootstrap scripts do not provide automatic rollback. These are release blockers requiring further design and independent review, not claims of production readiness.
