# 12 — Scaffold · CoachPlan

**Stage:** Start
**Mode:** Plan then Agent  ·  **Fresh chat:** no
**Run after:** `11` — `_state/PLAN.md` approved
**Attach / @-reference:** `docs/architecture/adr/ADR-001-stack.md`, `docs/operations/DEPLOYMENT.md` (env names, commands), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S2, §S5, §S13), `_state/PLAN.md`
**Anchor:** none yet
**Gate:** GAP-15 (stack choices) approved in `_state/PLAN.md`; CP-02/CP-03/CP-04 values recorded in `_state/SPEC-LOCK.md` (they shape the env schema defaults)
**Human inputs needed:** a Git repository to commit to; confirmation of Node.js LTS target and the host class from the client (`DEPLOYMENT.md` "Client-owned prerequisites")
**Produces:** project skeleton, tooling config, `.env.example`, env schema, `.cursorignore`, `AGENTS.md` (copy of `01-AGENT-RULES.md` with commands filled), `README.md` run section, first commit. Protected files created here: lint/format/TS config, `package.json` scripts, lockfile, `.cursorignore`, `AGENTS.md`.

## Role
You are a senior engineer setting up a strict, minimal Next.js + PostgreSQL project for CoachPlan.

## Context
- One Next.js full-stack app with server-side domain modules (`ADR-001`); no second backend, no worker, no native app.
- `DEPLOYMENT.md` proposes `npm ci`, `npm test`, `npm run build`, `npm run start`, and these env names: `APP_ORIGIN`, `DATABASE_URL`, `SESSION_SECRET`, `PLAN_WEEK_START`, `PLAN_TIME_ZONE`, `PLAN_ROLLOVER_RULE`, `SERVING_PRECISION`, `CALORIE_ROUNDING_MODE`, `WORKOUT_LIMITS_JSON`, `PLAN_SHARE_TTL_DAYS`, `CLIENT_LOG_EDIT_POLICY`, `BACKUP_RETENTION_DAYS`, `LOG_LEVEL`. Names may change; the final list goes in `.env.example`.
- The existing `.gitignore` already ignores `.env`, `.env.*` (except `.env.example`), `node_modules/`, `coverage/`; keep those lines.
- Synthetic development, staging and production databases are separate (`DEPLOYMENT.md` "Environment separation").
- Values in `_state/SPEC-LOCK.md` settings table become the schema defaults.
- There is no client-exposed secret: browser-exposed env prefixes hold non-secrets only.

## Task
Create the project skeleton using the stack in `_state/PLAN.md`:
- Look up the current stable/LTS versions of Node.js, Next.js and every tool at scaffold time, and pin them (engines/`.nvmrc`/lockfile). Do not use versions from memory.
- Formatter, linter, strict TypeScript (if approved), unit/integration runner, e2e runner placeholder, `npm audit` script, and scripts named so the README lists only real commands.
- An env schema that fails fast at startup with a clear message, matching `.env.example` (fake values only).
- `.cursorignore` covering `.env*`, key files and credential dumps.
- A minimal home page and a placeholder test proving the harness runs. No feature code, no migrations, no auth.
- `AGENTS.md` = `01-AGENT-RULES.md` with every `[FILL AFTER 12-scaffold]` line replaced by the real commands.
- `README.md`: the existing file is a planning index and stays as it is; append one "Run, test, lint" section with the real commands and nothing else.
- One initial commit.

## Process
1. **Explore (read-only):** read the attached docs and the repo tree; note the existing `README.md` and `.gitignore`. Check whether any code exists; if it does, record its conventions and stop to ask.
2. **Plan:** at most 6 bullets (tool choices, versions found, files, tests, risks). Ask if a gate is open.
3. **Tests first:** add one failing smoke test (env schema rejects a missing `DATABASE_URL`), show it fails for the right reason.
4. **Implement:** the smallest scaffold that passes. Keep to the plan's stack.
5. **Verify:** run format, lint, typecheck, tests, `npm run build` and `npm audit`; fix until green without weakening anything.
6. **Self-review the diff:** remove unneeded files; list every changed file not in *Produces*.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: idiomatic, minimal, no config nobody asked for, no banner comments.
- Standards for this stage: `02-STANDARDS.md §S2` (pin versions, lockfile committed, only packages named in `_state/PLAN.md`), §S5 (env validated at startup, config only from env), §S13 (README with real commands only).
- Do not build: any F1–F4 feature, auth, schema, CI (that is `13`), Docker unless the plan names it, analytics, error-tracking SaaS.
- No new dependencies beyond `_state/PLAN.md`. Anything else: stop and ask with name, registry link, age, licence, reason.
- Never edit existing docs, `.gitignore` entries or tests; do not overwrite the existing `README.md`.
- Never write a real secret; `SESSION_SECRET` in `.env.example` is an obvious placeholder.
- No `postinstall`/`prepare` scripts that download or run remote code.

## Acceptance (done means)
- [ ] `npm ci` (or the plan's install) works from a clean clone; build succeeds
- [ ] Env schema test passes and a missing `DATABASE_URL` stops startup with a readable message
- [ ] Format, lint, strict typecheck, tests and `npm audit` pass (commands from `package.json`)
- [ ] `.env.example` lists every variable with fake values; `.cursorignore` present
- [ ] `AGENTS.md` has real commands, no `[FILL…]` left
- [ ] Standards: S2 pinned versions and lockfile, S5 env validation, S13 README commands
- [ ] Diff contains only scaffold work; no secrets
- [ ] `_state/PROGRESS.md` updated for `12`

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not keep looping, weaken a test, widen scope or add a workaround.

## Output contract
Finish with a **verification report**: (1) files changed, (2) exact commands and results, (3) case IDs covered (none), (4) new dependencies with versions, (5) assumptions, (6) open questions, (7) human review focus: `package.json` scripts, lockfile, lint/TS config, `AGENTS.md`, `.cursorignore`. Then propose one Conventional Commit message (`build: scaffold coachplan app`) and a PR description.

## Stop and ask if
A version cannot be verified, a CP value needed by the env defaults is `OPEN`, a package is not in the approved list, the repo already has source code, or any step would use real credentials.
