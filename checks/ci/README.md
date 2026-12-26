# CI

The workflows in [`.github/workflows/`](../../.github/workflows) run the checks in CI. The tests here hold their rules:

- `workflow-shell.test.mjs` fails when a workflow lacks `defaults: run: shell: bash`. GitHub's default shell has no `pipefail`, so a command that fails in front of a pipe would leave its step green. With `pipefail`, `printf … | grep -q` can fail on a long text although it matches, because `grep` stops reading at the first match: write `grep -q … <<<"$text"`.
- `docs-only-paths.test.mjs` holds the one list of paths that a workflow skips when a change touches docs alone, and fails when a workflow's own copy differs. A workflow that does read one of those files goes into the test's `READ_ANYWAY`, with the reason.

## A red workflow on `dev`

A workflow that runs on `dev` with no PR behind it, on a push or a schedule (`dependency-submission`, `maintenance`, `renovate`), shows a red run only in GitHub's emails. The daily job `report-red-workflows` in `maintenance.yml` runs `report-red-workflows.mjs`, which reads the workflow files of the repo, so a new workflow is covered with no change. For each one with a job that has been red for over a day, it opens the issue **Fix: `<workflow>` on dev is red**, labelled `bug`, with each red job and its first red run. It closes the issue when none of these jobs is red any more.

- Each job is judged alone, because a green run may have skipped the red job.
- A cancelled or skipped run or job counts as neither red nor green. A run that GitHub could not start counts as red.
- A run started by hand can close the issue and never opens one, because the person who started it sees its result.
