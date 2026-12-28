# Dulces Pétalos

Web application for the plant catalog of the Dulces Pétalos flower shop, built with Next.js and TypeScript.

## Getting started

1. Prepare the repository:

   ```bash
   ./scripts/setup.sh
   ```

   The script needs [nvm](https://github.com/nvm-sh/nvm) or Node 26, the version that `.nvmrc` pins. It does the following:
   - Installs Node 26 with nvm when the terminal uses another version. In that case, run `nvm use` when the script ends.
   - Installs the dependencies.
   - Creates `.env.local` from `.env.example`, which explains each variable. If `.env.local` exists, the script does not change it.
   - Downloads the Chromium version that the tests use.

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open <http://localhost:7104>. The page shows the products of the catalog.

After you pull changes, run `npm run setup` to update the dependencies and Chromium.

## Storybook

Storybook shows each component on its own, without the application or the API.

1. Start Storybook:

   ```bash
   npm run storybook
   ```

2. Open <http://localhost:7105>. The **Design tokens** stories show the colors and the text styles.

## Scripts

`package.json` defines all the scripts. To know whether a change can be merged, run `npm run check`. GitHub Actions runs the same command on every pull request and on every push to `main`.

The tests open every story in Chromium and fail when a story has an accessibility violation.

`npm run check:e2e` builds the application and tests it in Chromium against a fake API, so it needs neither `.env.local` nor the real API. These tests also check the accessibility of the complete pages. GitHub Actions runs them too. When a test fails, `npx playwright show-report` opens the report, which includes the log of the application. On GitHub, download the report from the `playwright-report` artifact of the run.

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
