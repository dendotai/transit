## Commits

Every commit message takes a conventional prefix (`feat:`, `fix:`, `chore:`, …). `dev` is the default branch; nothing is committed to `main` directly.

A feature PR squashes into `dev`, and its title becomes the commit, so the title takes a prefix too. A `dev` → `main` PR takes a merge commit, because a squash puts a commit on `main` that `dev` lacks.

## Names

The product name is Transit. "Steam" and "Steam Deck" appear only in descriptions ("for Steam Deck"), never in a product, plugin or app name, because Valve owns those names.

## Comments

A comment earns its place by adding something the code can't say itself — a _why_, a non-obvious constraint, a deliberate divergence. Before writing one, check whether it just restates the code or names what a type/identifier already makes clear; if so, the code reads better without it.

A _why_ still has to clear that bar: if the reason is already evident from the code, stating it adds nothing. The test is whether a careful reader would actually be unsure without the comment.

## Line breaks

In a file in this repo, write each paragraph, list item, and comment point on one line, whoever writes it, Claude included; the editor soft-wraps, and no tool in this repo rewraps text. Line breaks go between paragraphs, list items, table rows, code blocks, separate comment points, and directive lines (`biome-ignore`, `@ts-expect-error`, JSDoc `@` tags).

## Tests

Unit tests of the scripts run 100% of the code: every line, function and branch. `bun run test:root` fails on a line no test runs, and `checks/tests/README.md` says what to do then. A test states a behaviour someone relies on, because a test that only runs the code hides that nothing checks it.

## Commands

Document every `package.json` script in the nearest README: one concise line on what it does plus an example invocation (show both the with-args and no-args forms when both exist). Keep it short. Don't comment `package.json` itself: it is strict JSON.

A program a `package.json` script runs is a devDependency of the project at an exact version, never a global install, because a global one runs whatever version the machine has.

A script stays only where no agent is there to run its step: a CI job, a scheduled workflow, a git hook, a Claude Code hook, or a `package.json` lifecycle script (`prepare`) starts it. A step an agent runs in a chat is a line in the nearest README, run with commands that already exist, because a script costs upkeep, breaks on a case it never foresaw, and leads a later chat to follow the script and forget the step's goal.

A new top-level directory with JavaScript adds itself to `DIRECTORIES` in the root `vitest.config.ts`, or its tests never run.

## Version pins

A change that adds a version pin Renovate reads only through a `customManagers` rule, or moves or reshapes a line such a rule reads, updates `renovate.json` and `maintenance/updates/renovate-pins.json` in the same commit, because Renovate skips a pin it cannot find and reports no error. `maintenance/updates/check-renovate.test.mjs` fails when the two disagree. What else checks the pins is in `maintenance/updates/README.md`.

## Git hooks

In a fresh clone, run `bun install` before the first commit, because the `prepare` script turns the hooks on at install, and a commit before it is checked only in CI.

Never pass `--no-verify`: fix what the hook reports. A hook runs only a check that takes seconds. How the hook files are built and turned on, and the Claude Code hook that checks a PR title, are in `checks/githooks/README.md`.

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical labels, plus the state labels that `.github/workflows/maintenance.yml` strips on close. See `docs/agents/triage-labels.md`.

### Domain docs

Single context: `GLOSSARY.md` and `docs/adr/` at the repo root, each created with its first term or decision. See `docs/agents/domain.md`.
