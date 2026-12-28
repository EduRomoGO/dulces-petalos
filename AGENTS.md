## Commands

`package.json` defines all the scripts.

- Run `npm run check` before you open or update a PR. CI runs the same command.
- Run `npm run check:e2e` too. It builds the application and runs the tests in `e2e/*.spec.ts`. They import `test` and `expect` from `e2e/test.ts`, which gives each test its own application and its own fake API.
- Run one test file with `npm test -- <path>`. Each test file sits next to the file it tests, as `<name>.test.ts` or `<name>.test.tsx`.
- `npm run storybook` starts Storybook on port 7105. `npm test` also opens every story in Chromium and fails when a story has an accessibility violation.
- `npm run build` rewrites `tsconfig.json` when a setting that Next.js needs is missing.

## Scope

The scope is limited, but everything that is built behaves as in production. Never lower a decision because the project is a technical test.

## Design

Figma decides every visual value. Export icons and images from it. When the export is not possible, or when accessibility needs another value, ask before you write the code.

## Workflow

- Before you open or update a PR that changes what a customer sees, verify the change with the `verify-dulces-petalos` skill. If the change makes its feature map wrong or incomplete, update the map in the same PR.
- When a PR changes what a customer or Storybook shows, start both from its branch on free ports and give their URLs with the PR. Ports 7104 and 7105 show `main`.
- Each ticket gets its own branch and its own PR.
- PRs are integrated with squash merge (`merge-pr --squash`), so `main` gets one commit per ticket. The PR title becomes that commit's subject: write it as an English Conventional Commit.

## Stories

Every component that receives its data as props has stories that show all its variants, in `<name>.stories.tsx` next to the component. Pages have no stories, because Storybook support for server components is experimental.

## Language

Write all documentation in this repo in English: README, ADRs, glossary and any other Markdown file. This overrides any global rule that sets another language for files. The text of the user interface is in Spanish.

## Agent skills

### Issue tracker

Issues and specs for this repo live in the central `backlog` repo, not here — at `~/repos/backlog/projects/dulces-petalos/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, unchanged from the standard vocabulary (plus the local-only `in-review` and `done` roles). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
