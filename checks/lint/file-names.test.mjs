import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, test } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const BIOME = join(ROOT, "node_modules/.bin/biome");

const PASS = [
  "vitest.config.ts",
  "checks/tests/unit-tests.ts",
  "checks/tests/full-coverage.test.mjs",
  ".claude/hooks/block-pr-until-title-passes-commitlint.mjs",
];

// No two paths may differ only in case: a Mac ignores case, so the second file would overwrite the first.
const FAIL = [
  "checks/tests/fullCoverage.mjs",
  "maintenance/updates/BunLock.ts",
  "maintenance/updates/run_renovate.mjs",
];

// Each path is an empty file in a scratch directory, linted under the repo's `linter` and `overrides`, because the rule reads only a file's name and its directory, and a real misnamed file would fail `bun run lint`.
function flagged(paths) {
  const { linter, overrides } = JSON.parse(readFileSync(join(ROOT, "biome.json"), "utf8"));
  const dir = mkdtempSync(join(tmpdir(), "file-names-"));
  writeFileSync(join(dir, "biome.json"), JSON.stringify({ linter, overrides }));
  for (const path of paths) {
    mkdirSync(join(dir, dirname(path)), { recursive: true });
    writeFileSync(join(dir, path), "");
  }
  const { stdout } = spawnSync(
    BIOME,
    ["lint", "--reporter=json", "--max-diagnostics=none", ...paths],
    { cwd: dir, encoding: "utf8" },
  );
  return JSON.parse(stdout)
    .diagnostics.filter(({ category }) => category === "lint/style/useFilenamingConvention")
    .map(({ location }) => location.path)
    .sort();
}

describe("file names", () => {
  test("lint flags each file whose name breaks the form of its directory", () => {
    expect(flagged([...PASS, ...FAIL])).toEqual([...FAIL].sort());
  });
});
