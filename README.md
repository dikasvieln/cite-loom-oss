# Nx Angular & Vue Repository

<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

✨ A repository showcasing key [Nx](https://nx.dev) features for running and managing both Angular and Vue applications separately within a single monorepo. ✨

## Finish your Nx platform setup

🚀 [Finish setting up your workspace](https://cloud.nx.app/connect/jE1z4BUm2g) to get faster builds with remote caching, distributed task execution, and self-healing CI. [Learn more about Nx Cloud](https://nx.dev/ci/intro/why-nx-cloud).

## 📦 Project Overview

Based on the provided `package.json`, this repository is equipped with tools to support a multi-framework environment, including:

- **Angular Support**: Powered by `@angular/core` (v22) and `@nx/angular`.
- **Vue Support**: Powered by `vue` (v3), `vue-router`, and `@nx/vue`.
- **Backend/API Support**: Powered by `express` and `@nx/node`.
- **Testing**: Configured with `vitest` for unit tests and `@playwright/test` for end-to-end testing.
- **Build Tools**: Leveraging `vite` and `esbuild` for lightning-fast builds.

This setup allows you to run both Angular and Vue applications side-by-side or separately while sharing tooling, dependencies, and configuration.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-fork-url>
cd <your-repository-name>

# Install dependencies
npm install

# Run tasks across the workspace
npx nx run-many -t build
npx nx run-many -t test
npx nx run-many -t lint

# Run Storybook for the Vue UI library (libs/ui-vue)
npx nx storybook ui-vue

# Visualize the project graph
npx nx graph
```

## 🎯 Generating Applications & Libraries

You can easily generate applications and libraries for both frameworks using Nx generators.

### Angular Generators

```bash
# Generate a new Angular application
npx nx g @nx/angular:app my-angular-app

# Generate a new Angular library
npx nx g @nx/angular:lib my-angular-lib

# Generate a new Angular component
npx nx g @nx/angular:component my-component --project=my-angular-lib
```

### Vue Generators

```bash
# Generate a new Vue application
npx nx g @nx/vue:app my-vue-app

# Generate a new Vue library
npx nx g @nx/vue:lib my-vue-lib

# Generate a new Vue component
npx nx g @nx/vue:component my-component --project=my-vue-lib
```

### Backend Generators

```bash
# Generate a new Node/Express application
npx nx g @nx/node:app my-api

# Generate a new Node library
npx nx g @nx/node:lib my-api-lib
```

## ⭐ Featured Nx Capabilities

### 1. ⚡ Vite and Esbuild
Fast builds and dev servers using Vite for Vue and Vite/Esbuild for Angular.

### 2. 🎭 Playwright E2E Testing
End-to-end testing with Playwright is pre-configured and can be used across any application in the workspace.

### 3. 🧪 Vitest for Unit Testing
Fast unit testing with Vitest for both Angular and Vue libraries.

### 4. 🔧 Self-Healing CI
The CI pipeline includes `nx fix-ci` which automatically identifies and suggests fixes for common issues.

## Nx Cloud

Nx Cloud ensures a [fast and scalable CI](https://nx.dev/nx-cloud) pipeline. It includes features such as:
- [Remote caching](https://nx.dev/docs/features/ci-features/remote-cache)
- [Task distribution across multiple machines](https://nx.dev/docs/features/ci-features/distribute-task-execution)
- [Automated e2e test splitting](https://nx.dev/docs/features/ci-features/split-e2e-tasks)
- [Task flakiness detection and rerunning](https://nx.dev/docs/features/ci-features/flaky-tasks)

## Deploy the portfolio to Vercel

Import this repository into Vercel and set the project Root Directory to
`apps/my-portfolio`. Keep **Include files outside the Root Directory** enabled.
The app's `vercel.json` installs from the repository-root `package-lock.json`,
builds the Vite app, publishes `.vercel-output`, and rewrites client-side routes
to the Vue app.

This config deploys only the portfolio frontend; the Express API is not deployed
to Vercel. If the frontend uses an API in the target environment, configure its
production API URL in the Vercel project's environment variables and ensure the
API allows the Vercel domain.

Vercel's GitHub integration deploys branch pushes as Preview deployments by
default. The GitHub Actions CI now runs for pushes to every branch, and the
`Vercel deployment monitor` workflow reports deployment status events and marks
failed deployments as failed workflow runs.

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/docs/getting-started/editor-setup)

## 🔗 Learn More

- [Nx Documentation](https://nx.dev/docs)
- [Angular Monorepo Tutorial](https://nx.dev/docs/getting-started/tutorials/angular-monorepo-tutorial)
- [Vue Monorepo Tutorial](https://nx.dev/recipes/vue)
- [Playwright Testing](https://nx.dev/docs/technologies/test-tools/playwright)
- [Vitest Testing](https://nx.dev/docs/technologies/test-tools/vitest)
- [Nx Cloud](https://nx.dev/nx-cloud)
