# Issue tracker: Central repository (local markdown)

Issues and specs (you may know a spec as a PRD) for this repo live as markdown files in the central `backlog` repo, not inside this repo — at `~/repos/backlog/projects/dulces-petalos/`.

## Conventions

- One feature per directory: `~/repos/backlog/projects/dulces-petalos/<feature-slug>/`
- The spec is `~/repos/backlog/projects/dulces-petalos/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `~/repos/backlog/projects/dulces-petalos/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` — never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## Pull requests

This tracker closes work through pull requests whenever this repo has a GitHub remote. The ticket files live in `~/repos/backlog`, apart from this repo, so GitHub can't close them on merge; instead:

- A ticket whose work is in an open PR carries a `PR: <url>` line right below its `Status:` line, and `Status: in-review` once nothing in it is left for an agent. An `in-review` ticket is neither open nor resolved: it stays out of the frontier, and the tickets it blocks stay blocked.
- When a skill says "resolve the ticket" or "close the ticket" and its work is in a PR, add the `PR:` line and set `Status: in-review`. Never set `done` on a ticket with a `PR:` line.
- When one PR closes a whole spec, list every ticket file's absolute path in the PR body as `Ticket: <path>` lines, and add the `PR:` line to the spec and to each ticket as soon as the PR exists. Set them to `in-review` when the PR is marked ready for review.
- `omni-dash` reads each PR's state every minute: a merged PR sets its tickets and its spec to `Status: done`; a PR closed without merge sets them to `Status: needs-triage`, renames the line to `Closed PR:` and appends a comment.
- A closed ticket, spec or map stays in its folder: only its `Status:` (`done`, `resolved` or `wontfix`) says that it is closed. `history/` only holds the ones archived before that rule; never move files there.

## When a skill says "publish to the issue tracker"

Create a new file under `~/repos/backlog/projects/dulces-petalos/<feature-slug>/` (creating the directory — and `~/repos/backlog/projects/dulces-petalos/` itself, if it doesn't exist yet — as needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `~/repos/backlog/projects/dulces-petalos/<effort>/map.md` — the Notes / Decisions-so-far / Fog body.
- **Child ticket**: `~/repos/backlog/projects/dulces-petalos/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every ticket it lists has `Status: resolved` or `Status: done`. Look each one up in `~/repos/backlog/projects/dulces-petalos/<effort>/issues/` first and, when it isn't there, in `~/repos/backlog/projects/dulces-petalos/history/<effort>/issues/`, which holds the old closed ones. A blocker with `Status: wontfix` doesn't unblock: ask the user whether the blocked ticket still applies. A blocker found in neither directory: stop and ask.
- **Frontier**: scan `~/repos/backlog/projects/dulces-petalos/<effort>/issues/` for files that are open, unblocked, unclaimed, and not `in-review`; first by number wins.
- **Claim**: run `omni-dash claim <ticket path>` before any work; it is the only writer of `Status: claimed`. With exit code 3 another chat has the ticket: stop, and take another one or tell the user. With exit code 4 the server is down: go on, tell the user and repeat the command before every commit. `omni-dash release <ticket path>` gives the ticket back.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.
