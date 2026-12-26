# Lint

The root `lint` script in [`package.json`](../../package.json) runs Biome on the repo.

A warning fails lint too (`--error-on-warnings`), because a warning that passes is read by no one. Fix the code, or mute the line with `// biome-ignore lint/<group>/<rule>: <reason>`. An info does not fail it: Biome has no flag for that.

## Imports

- `noImportCycles` fails when files import each other in a loop. A type-only import does not count. The order in which a loop is fixed is in [`CLAUDE.md`](../../CLAUDE.md), "Code layout".
- `noRestrictedImports` fails an import past a directory's `index.ts`, once `biome.json` names the directory. A directory that gets an `index.ts` as its entry gets its pattern in the same change. `../reports/index.ts` then passes, `../reports/totals.ts` fails, and `./totals.ts` inside the directory passes:

```json
"noRestrictedImports": {
  "level": "error",
  "options": {
    "patterns": [
      {
        "group": ["**/reports/**", "!**/reports/index.ts"],
        "message": "Import a directory module through its index.ts, not a file inside it."
      }
    ]
  }
}
```

An `overrides` entry replaces the root's options of `noRestrictedImports` and does not merge with them.

## File names

`useFilenamingConvention` checks the "File names" section of [`CLAUDE.md`](../../CLAUDE.md): kebab-case for every file. The rule reads the names of TypeScript, JavaScript, HTML and SVG files, not of CSS, JSON or Markdown files, and never the name of a directory. A directory with another form gets an `overrides` entry in `biome.json`, and so does a file whose name another program fixes.

`file-names.test.mjs` lints empty files with good and bad names under the repo's config, and fails when the config stops flagging a bad one.
