# Agent guidance

## Work with focus

- Start from the user's requested behavior and identify the smallest set of files and projects that can implement it.
- Do not scan the whole repository or explore unrelated folders. Inspect a relevant project configuration only when needed to understand or validate the requested change.
- Treat exploration as part of the task, not as implementation work: do not create duplicate TODOs or separate TODOs just to explore folders. If a multi-step plan is useful, track concrete deliverables such as contract changes, adapters, tests, and documentation.
- Before editing, inspect the target files and their directly related call sites, tests, and existing patterns. Expand the scope only when evidence shows it is necessary.
- Keep changes limited to the requested feature. Avoid speculative abstractions and unrelated cleanup.

## Project boundaries

- `packages/shared/models`: shared, framework-neutral types and models. Keep API-provider, Express, and Angular implementation details out of shared contracts.
- `packages/api/realworld`: RealWorld-specific API behavior and auth integration. Adapt provider-specific data at this boundary.
- `packages/api/products`: product API behavior. Depend on stable shared contracts rather than RealWorld auth internals.
- `packages/shop/*`: shop features and their Angular-facing data/UI code. Keep Angular services, HTTP behavior, and UI state in the appropriate shop packages.

Keep dependencies flowing toward stable contracts: API and shop implementations may consume shared contracts; shared contracts must not depend on API or shop implementations. Do not assume tokens from separate auth systems are interchangeable.

## Implement and verify

- Follow the target project's existing patterns, naming, formatting, and public API.
- Add or update focused tests for behavior changed by the feature.
- Run the narrowest relevant test, lint, or build command available through the workspace's package manager and Nx.
- Report the files changed and the checks run; clearly identify any check that could not be run.
