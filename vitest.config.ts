import { defineConfig } from "vitest/config";
import { unitTests } from "./checks/tests/unit-tests.ts";

// The top-level directories with scripts.
const DIRECTORIES = ["checks", "maintenance"];

export default defineConfig({
  test: {
    ...unitTests({
      source: DIRECTORIES.map((directory) => `${directory}/**/*.{mjs,ts}`),
    }),
    include: DIRECTORIES.map((directory) => `${directory}/**/*.test.mjs`),
    testTimeout: 20_000,
  },
});
