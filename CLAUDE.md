# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks... always prefer running the task through `nx`
- Prefix nx commands with the workspace's package manager
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

# Project Context (Cached)

## CRITICAL: Do NOT explore the workspace

- DO NOT run `ls`, `find`, `tree`, `grep -r`, or read files speculatively.
- DO NOT scan the project structure "to understand the setup."
- DO NOT read config files unless explicitly asked.
- Assume you already know the stack. If unsure, ASK — do not scan.

## Stack

- Node 24, TypeScript, Express, PostgreSQL
- Tests: vitest, run via `pnpm test`
- Lint: eslint, run via `pnpm lint`

## Output Discipline

- Max 1 file read per request unless user says otherwise.
- No narration. Return only: the edit, the diff, or the answer.
