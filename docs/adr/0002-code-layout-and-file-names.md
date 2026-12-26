---

## status: accepted

# A module is a file or a directory with an `index.ts`, and files are named in kebab-case

## Context and Problem Statement

Nothing placed or named code, so an agent could write a subject as several flat files that export to each other, and building and reviewing chats each judged the grouping and the names afresh.

TypeScript has no access level between a file and the whole project: an `export` makes a name visible to every file and every test. A module's inside is guarded only by where its files sit and which paths an import may name.

The tempting shape, one small file per function in a shared directory, keeps each file short, but a reader cannot tell which exports are the subject's interface and which are its parts, and a test that imports a part pins it, so the part cannot change without the test.

## Considered Options

- **A file, or a directory whose `index.ts` is its interface, with kebab-case file names**
- **`@package` tags checked by Biome's `noPrivateImports`**: Biome follows a re-export to its source, so a function that `index.ts` re-exports cannot carry `@package`, and it stays importable past `index.ts`.
- **A directory for every module, one of a single file included**: its `index.ts` re-exports a file that has nothing to hide.
- **An export on `index.ts` for a test**: it widens the interface every caller sees.
- **A lint pattern that fails every import into a directory**: it also fails imports into directories that only group files.

## Decision Outcome

Chosen option: "A file, or a directory whose `index.ts` is its interface, with kebab-case file names", because an import path then shows what is an interface, and every script here already has a kebab-case name.

The rules are in `CLAUDE.md`, "Code layout" and "File names". A directory with no `index.ts` only groups files.

### Consequences

- Good, because building and reviewing chats read one rule for where code goes, and a module's parts change without a change to the callers or tests outside it.
- Good, because lint fails on a wrong name, an import cycle, and an import past the `index.ts` of a directory that `biome.json` names.
- Bad, because `biome.json` names each such directory by hand, so a new one that is not named there is not checked.
- Bad, because lint does not see the name of a directory. A review does.
