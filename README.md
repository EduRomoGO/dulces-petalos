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
   - Creates `.env.local` from `.env.example`, which explains each variable. If `.env.local` exists, the script does not change it and lists the variables that it lacks.
   - Downloads the Chromium version that the tests use.

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open <http://localhost:7104>. The page shows the products of the catalog.

After you pull changes, run `npm run setup` to update the dependencies and Chromium, and to see whether `.env.local` lacks a new variable.

## Storybook

Storybook shows each component on its own, without the application or the API.

1. Start Storybook:

   ```bash
   npm run storybook
   ```

2. Open <http://localhost:7105>. The **Design tokens** stories show the colors and the text styles.

## Scripts

`package.json` defines all the scripts. To know whether a change can be merged, run `npm run check`. GitHub Actions runs the same command on every pull request and on every push to `main`.

The command also fails when a file, an export, or a dependency has no use. The tests open every story in Chromium and fail when a story has an accessibility violation.

`npm run check:e2e` builds the application and tests it in Chromium against a fake API, so it needs neither `.env.local` nor the real API. These tests also check the accessibility of the complete pages. GitHub Actions runs them too. When a test fails, `npx playwright show-report` opens the report, which includes the log of the application. On GitHub, download the report from the `playwright-report` artifact of the run.

`npm run verify` starts the built application with the fake API and drives it from the terminal, one action at a time. AI agents use it to check a change as a customer would, and to save screenshots as proof. [The skill](.claude/skills/verify-dulces-petalos/SKILL.md) explains the commands.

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

## Assumptions

- The API returns the complete catalog in one response, without pages. The application therefore filters the products itself.
- The API is read-only, so the application only reads products.
- The API can add fertilizer types. The application translates the two that exist today and shows any other as the API sends it.
- Figma has no tablet design, so the list has two columns on a tablet.
- The page of a product leaves out its height, which the API sends and Figma does not show.

## Limitations

- A change in the API can take more than five minutes to appear, because the application [caches the responses](docs/adr/0006-cache-api-responses-with-fetch.md).
- The search finds only products that contain the exact search text, apart from accents and capital letters. A spelling mistake gives no results.
- The automated tests run only in Chromium.
- `npm run build` downloads the fonts from Google Fonts, so it needs an internet connection.
- The project has no deployment configuration. It runs locally.

## How the project can grow

- **A new API resource** gets a folder in `src/api/` and a property in [the `api` object](docs/adr/0005-api-object-with-errors-as-values.md). The cache, the timeouts, and the errors are already solved there.
- **A new feature** gets a folder in `src/features/` with its own `model/` and `ui/`. The lint checks the imports of every folder in `src/features/`, so a new feature needs no configuration.
- **A larger catalog** needs pages and a search in the API. The search text is already in the URL, so the page can send it to the API instead of calling `filterProducts`.
- **Content for each user** needs another cache strategy, because the current one stores responses that every customer shares. [The decision about the cache](docs/adr/0006-cache-api-responses-with-fetch.md) compares the alternative.
- **Data that changes from the browser** is the reason to review [the decision about state](docs/adr/0010-state-in-the-url-and-server-components.md), which rejects a client cache while the application only reads.
- **A second language** needs the texts of the interface outside the components, where they are now.

## Documentation

- [Glossary](GLOSSARY.md)
- [Architecture decisions](docs/adr/), with the reason for each one and the options that we rejected
- [Instructions for AI agents](AGENTS.md)
- [Feature map](.claude/skills/verify-dulces-petalos/features/README.md), with the steps that check each feature
