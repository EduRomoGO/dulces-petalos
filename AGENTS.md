## Commands

- `npm run dev`: development server on port 7104.
- `npm run build`: type check and production build. Next.js rewrites `tsconfig.json` when a setting it needs is missing.
- `npm start`: serves the last build on port 7104.
- `npm run lint`: checks the format with Prettier, then the code with ESLint. It changes no files, and warnings fail it.
- `npm run lint:fix`: formats the files and applies ESLint's automatic fixes. It fails if any problem needs a manual fix.
- `npm run typecheck`: generates the Next.js route types, then checks the types.
- `npm test`: runs the tests once with Vitest. To run one file, use `npm test -- <path>`. Each test file sits next to the file it tests, as `<name>.test.tsx` or `<name>.test.ts`.
- `npm run check`: runs `lint`, `typecheck`, `test`, and `build` in that order, and stops at the first failure. CI runs the same command, so run it before you open or update a PR.

## Workflow

- Each ticket gets its own branch and its own PR.
- PRs are integrated with squash merge (`merge-pr --squash`), so `main` gets one commit per ticket. The PR title becomes that commit's subject: write it as an English Conventional Commit.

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
