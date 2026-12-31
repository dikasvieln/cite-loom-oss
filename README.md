<h1 align="center">Cite Loom OSS</h1>

<p align="center">
  <a href="https://github.com/dikasvieln/cite-loom-oss/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/dikasvieln/cite-loom-oss/ci.yml?label=CI" alt="CI status">
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="MIT License">
  </a>
  <a href="https://github.com/dikasvieln/cite-loom-oss">
    <img src="https://img.shields.io/badge/open%20source-yes-brightgreen" alt="Open source">
  </a>
</p>

<p align="justify">
  Cite Loom OSS is an open-source Nx monorepo with a Vue portfolio, an Angular shop, and an Express API. The apps can be started independently, and the shop starts the API it depends on. Shared packages and libraries keep the projects organized in one workspace.
</p>

## Requirements

- Node.js and npm

## Get started

```bash
git clone https://github.com/dikasvieln/cite-loom-oss.git
cd cite-loom-oss
npm install
```

## Run the apps

Run commands from the repository root. Start long-running apps in separate
terminals so you can see each app's logs.

### Start everything locally

The shop starts the API as a task dependency. Start the portfolio and shop in
separate terminals:

```bash
# Terminal 1: Vue portfolio
npm exec nx serve my-portfolio
```

```bash
# Terminal 2: Angular shop (also starts the Express API)
npm exec nx serve shop
```

The portfolio includes the [About page](apps/my-portfolio/src/views/AboutView.vue)
at `/about` and a starter blog layout at `/blog`. The blog currently uses local
sample entries; it is ready to be connected to an API, and links to the
[Substack publication](https://auliadika.substack.com/).

### Start an app individually

Use the API command below when working on the API on its own. When running the
shop, Nx starts the API for it, so do not start a second API process at the
same time.

| App | Command | Notes |
| --- | --- | --- |
| API | `npm exec nx serve api` | Starts the Express API. |
| Portfolio | `npm exec nx serve my-portfolio` | Starts the Vue portfolio. |
| Shop | `npm exec nx serve shop` | Starts the Angular shop and its API dependency. |

### Run Vue UI Storybook

Start Storybook for the shared `ui-vue` library from the repository root:

```bash
npm exec nx storybook ui-vue
```

Storybook discovers the library's component and section stories, including
`TagList`, and generates component documentation automatically.

### Workspace tasks

Run Nx tasks for the whole workspace:
### 1. ⚡ Vite and Esbuild

Fast builds and dev servers using Vite for Vue and Vite/Esbuild for Angular.

### 2. 🎭 Playwright E2E Testing

End-to-end testing with Playwright is pre-configured and can be used across any application in the workspace.

### 3. 🧪 Vitest for Unit Testing

Fast unit testing with Vitest for both Angular and Vue libraries.

```bash
npm exec nx run-many -t build
npm exec nx run-many -t test
npm exec nx run-many -t lint
```

Build or lint an individual app by replacing `<app>` with `api`, `my-portfolio`, or `shop`:

```bash
npm exec nx run <app>:build
npm exec nx run <app>:lint
```

Nx Cloud can provide [remote caching and distributed CI](https://nx.dev/nx-cloud).
The GitHub Actions workflow currently runs locally and does not require the
workspace to be connected to Nx Cloud. Nx Cloud features include:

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

API and shop also have unit tests:

```bash
npm exec nx run api:test
npm exec nx run shop:test
```

## License

This project is available under the [MIT License](./LICENSE).
