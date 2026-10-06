# NO-EXPLORE POLICY

## CRITICAL: Do NOT explore the workspace

- DO NOT run `ls`, `find`, `tree`, or speculative file reads.
- DO NOT scan the project structure "to understand the setup."
- DO NOT read config files (package.json, tsconfig, etc.) unless explicitly asked.
- Assume you already know the stack. If unsure, ASK — do not scan.
- DO NOT read `GEMINI.md` files in subdirectories unless the task explicitly targets that package.

## Cached Workspace Context (do not re-scan)

- Stack: Node 20, TypeScript, Express, Postgres
- Entry: src/index.ts
- Tests: vitest, run via `pnpm test`
- Lint: eslint, run via `pnpm lint`

## Monorepo Navigation

- Packages live in `packages/*` and `apps/*`.
- When targeting a package, navigate directly: `packages/<name>/src/...`
- Do NOT read sibling packages' context files.
