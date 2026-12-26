## Commits

Every commit message takes a conventional prefix (`feat:`, `fix:`, `chore:`, …). `dev` is the default branch; nothing is committed to `main` directly.

A feature PR squashes into `dev`, and its title becomes the commit, so the title takes a prefix too. A `dev` → `main` PR takes a merge commit, because a squash puts a commit on `main` that `dev` lacks.

## Names

The product name is Transit. "Steam" and "Steam Deck" appear only in descriptions ("for Steam Deck"), never in a product, plugin or app name, because Valve owns those names.

## Code layout

These rules decide how code is grouped into modules and what guards a module's inside; implement, review and an architecture review judge code by them, so their judgements match. See [ADR 0002](docs/adr/0002-code-layout-and-file-names.md).

- A module that fits in one file stays a file; what it does not export is its inside.
- A module that spans several files is a directory whose `index.ts` is its interface. Outside the directory, a file imports only the directory's `index.ts`, never another file inside it.
- A directory with no `index.ts` only groups files, and its files are imported one by one (`checks/tests/`, `maintenance/updates/`).
- An import cycle is fixed at its misplaced edge, in this order: a function that sits in the wrong module moves to the module whose job it does; otherwise the caller that imports both passes it into the lower-level module; otherwise the module splits along its two concerns.
- A test outside a module imports only its `index.ts`; a test of an inner part lives in the module's directory. A test that a test at the interface already covers is deleted.
- An export added to an `index.ts` only so a test can reach it is a fault: the test moves into the directory.

Lint fails on an import cycle, and on an import past the `index.ts` of a directory that `biome.json` names. A new directory with an `index.ts` gets its name there in the same change (`checks/lint/README.md`, "Imports").

## File names

Every file is kebab-case, `run-renovate.mjs`, and lint fails on another form ([ADR 0002](docs/adr/0002-code-layout-and-file-names.md)). Lint does not see a file in the wrong directory, or the name of a directory.

- A helper stands in the file of its only user, and in a file of its own when several files use it.
- A rename that changes only capitals is a `git mv`, because a Mac does not see it as a change.

## Comments

A comment earns its place by adding something the code can't say itself — a _why_, a non-obvious constraint, a deliberate divergence. Before writing one, check whether it just restates the code or names what a type/identifier already makes clear; if so, the code reads better without it.

A _why_ still has to clear that bar: if the reason is already evident from the code, stating it adds nothing. The test is whether a careful reader would actually be unsure without the comment.

## Line breaks

In a file in this repo, write each paragraph, list item, and comment point on one line, whoever writes it, Claude included; the editor soft-wraps, and no tool in this repo wraps text. Line breaks go between paragraphs, list items, table rows, code blocks, separate comment points, and directive lines (`biome-ignore`, `@ts-expect-error`, JSDoc `@` tags). For comments in TypeScript, JavaScript and CSS, lint fails on a wrapped point and `bun run format` joins it (`checks/lint/README.md`, "Wrapped comments").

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

The five canonical labels, plus the state labels that `.github/workflows/maintenance.yml` strips on close, and `blocks-release`, which holds back a release. See `docs/agents/triage-labels.md`.

### Domain docs

Single context: `GLOSSARY.md` and `docs/adr/` at the repo root, each created with its first term or decision. See `docs/agents/domain.md`.
