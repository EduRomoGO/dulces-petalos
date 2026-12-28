# Dulces Pétalos

Web application for the plant catalog of the Dulces Pétalos flower shop, built with Next.js and TypeScript.

## Getting started

You need Node 26, the version that `.nvmrc` pins. If you use [nvm](https://github.com/nvm-sh/nvm), run `nvm install` at the root of the repository to install and activate it.

1. Install the dependencies:

   ```bash
   npm ci
   ```

2. Create the file with the environment variables. `.env.example` explains each one:

   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open <http://localhost:7104>. The page shows the products of the catalog.

## Storybook

Storybook shows each component on its own, without the application or the API.

1. Start Storybook:

   ```bash
   npm run storybook
   ```

2. Open <http://localhost:7105>. The **Design tokens** stories show the colors and the text styles.

## Scripts

`package.json` defines all the scripts. To know whether a change can be merged, run `npm run check`. GitHub Actions runs the same command on every pull request and on every push to `main`.

The tests open every story in Chromium and fail when a story has an accessibility violation. Before you run them for the first time, install the browser:

```bash
npx playwright install --only-shell chromium
```

`npm run check:e2e` builds the application and tests it in Chromium against a fake API, so it needs neither `.env.local` nor the real API. GitHub Actions runs it too. When a test fails, `npx playwright show-report` opens the report, which includes the log of the application. On GitHub, download the report from the `playwright-report` artifact of the run.

## Structure

The E2E tests and their fake API are in `e2e/`. The application is in `src/`.

The code is split into layers, and each layer has its own folder. A folder appears with its first file.

```text
src/
  app/                 # pages and design tokens (globals.css)
  api/                 # api object, one folder per resource
  features/
    products/
      model/           # Product type, filter, formatting, and URLs
      ui/              # product components
  shared/
    ui/                # base components with the brand styles
```

`npm run lint` fails when a file imports from a layer that its own layer cannot use. [The decision about layers](docs/adr/0002-layers-with-one-way-imports.md) lists the allowed imports and explains why.

## Documentation

- [Glossary](GLOSSARY.md)
- [Architecture decisions](docs/adr/)
