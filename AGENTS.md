## Commands

- `npm run dev`: development server on port 7104, the port registered in `local-apps`. Load that skill to start, stop or move it.
- `npm run build`: type check and production build. Next.js rewrites `tsconfig.json` when a setting it needs is missing.
- `npm start`: serves the last build on port 7104.

TypeScript stays below 6.1 until `typescript-eslint` supports a later version.

## Workflow

- Each ticket gets its own branch and its own PR.
- PRs are integrated with rebase merge, so every commit reaches `main`. Before merging, squash each fix-up commit into the commit it corrects.

## Agent skills

### Issue tracker

Issues and specs for this repo live in the central `backlog` repo, not here — at `~/repos/backlog/projects/dulces-petalos/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, unchanged from the standard vocabulary (plus the local-only `in-review` and `done` roles). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
