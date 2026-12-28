---
name: verify-dulces-petalos
description: Drives the real Dulces Pétalos web application (Next.js plant catalog) in a private browser session and saves evidence. Use to prove that a change works for the customer, to reproduce a bug in the product list, the search, or the product detail, or to take screenshots of the application.
---

# Verify Dulces Pétalos

`npm run -s verify -- <command>` drives one **session**: the production build, a fake API with the recorded catalog, and a headless Chromium page that stays open between commands. Run it without a command to list all the commands. Run everything from the repo root.

The session reuses `e2e/app.ts` and `e2e/fake-api/`, so it needs neither `.env.local` nor the real API. The fake API is the only mock, and it sits at the production boundary.

## Launch

```bash
npm run -s verify -- launch
```

It builds the code, starts the session on free ports with an empty cache, and returns when the session accepts commands. It prints the address of the application and the evidence directory. The build takes most of the time.

- `launch --reuse-build` skips the build. It fails when the source code is newer than the build.
- After a change in the code, run `stop` and then `launch`.
- If the build cannot find a module, `node_modules` is behind `package-lock.json`. Run `npm install`.
- If Chromium is missing, run `npx playwright install --only-shell chromium`.

Sessions can run side by side. Set `VERIFY_SESSION=<name>` on every command of the second one, and launch it with `--reuse-build`: a build replaces the files that the live sessions serve, so `launch` refuses to build while one is running.

Port 7104 is the development server of the user, with the real API. Leave it alone and drive only the sessions that you launched.

## Doctor

```bash
npm run -s verify -- doctor
```

It exits with 0 when the application answers and serves the current build of the current code. It calls no API route, so the cache stays as it was. Run it after `launch` and whenever a result looks wrong.

## Drive

Read [the feature map](features/README.md), then follow the file of each feature that the change touches. A typical sequence:

```bash
npm run -s verify -- goto /
npm run -s verify -- fill searchbox "Busca en nuestra tienda" rosa
npm run -s verify -- expect-text status "3 productos para «rosa»"
npm run -s verify -- click link "Rosa de damasco"
npm run -s verify -- expect-visible heading "Rosa de damasco"
```

- Elements are found by ARIA role and exact accessible name. Run `snapshot` to see the ones on the page.
- Commands exit with 1 when they fail. The `expect-*` commands wait up to 5 seconds, so use them instead of a sleep.
- `click`, `fill`, and `press` print the URL at that instant, before the navigation ends. Check the new URL with `expect-url`.
- `api fail` makes the API answer every request with a 500 until `api recover`. `api invalid-product` sends the first product of the list without its name, also until `api recover`. `api requests` lists what the application asked for.

## Evidence

```bash
npm run -s verify -- proof product-search/results
```

It saves `<feature>/<state>.png` and `<feature>/<state>.aria.txt` in the evidence directory, `ignore/verify/evidence/<date>-<session>/`, which git ignores. The session adds two files there:

- `commands.log`: every command with its result and its time. It is the record of the actions.
- `app.log`: the output of the application, written by `stop`.

A proof is complete when it has:

- The customer's path: `goto` an entry point, then `click`, `fill`, and `press`. `http` proves only what the server sends.
- The state before and after the action, not only the last screen.
- The side effect. This application stores nothing, so the side effects are the URL (`expect-url`) and the calls to the API (`api requests`).
- A look at each screenshot. The ARIA snapshot does not show layout, colors, or broken photos.

The final report names the evidence directory and each entry point that was not driven.

## Cleanup

```bash
npm run -s verify -- stop
```

It stops the browser, the application, and the fake API of that session, and keeps the evidence. Run it after a failed attempt too. If the session hangs, `stop` kills its process group after 10 seconds. In that case `app.log` is missing, and a directory of symbolic links named `dulces-petalos-e2e-*` stays in `$TMPDIR`.

## Helpers

- `scripts/verify.mjs` is the command line. It starts and stops the sessions.
- `scripts/session.ts` runs inside Playwright and holds the page. To add a command, add it to `createCommands` and to `USAGE` in `verify.mjs`.
