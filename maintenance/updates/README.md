# Updates

Renovate opens the update PRs. [`.github/workflows/renovate.yml`](../../.github/workflows/renovate.yml) runs it every Monday at 03:17 UTC, and **Run workflow** on the workflow's page in the Actions tab starts a run at any time. A tick of the checkbox "If you want to rebase/retry this PR, check this box" in an update PR starts a run too. It runs as a GitHub App, from the repository variable `RENOVATE_CLIENT_ID` and the repository secret `RENOVATE_PRIVATE_KEY`: a PR opened with `GITHUB_TOKEN` starts no workflow, so its checks would never run. Nothing merges unattended.

The workflow starts Renovate through `run-renovate.mjs`, because Renovate itself ends green when it could not update a PR. The script reads Renovate's report and ends red when a branch in it has the result `error`, or when Renovate stopped before any PR, such as on an invalid `renovate.json` (`exitCodeForErrors`). Renovate's warnings do not turn a run red, because most good runs have some. To read a failed run at Renovate's debug level, use **Re-run jobs** → **Enable debug logging** on the run's page.

[`renovate.json`](../../renovate.json) holds the rules:

- Every dependency stays at an exact version, and every `uses:` keeps its full commit SHA with the version in a comment.
- Every update, majors included, arrives in one PR a week (`group:all`), because separate PRs all change `package.json` and `bun.lock` and put each other in conflict.
- Renovate proposes a version only once it is 5 days old (`minimumReleaseAge`), so malware scanners get time to flag a bad release. A `[SECURITY]` update skips the wait.
- Every update PR runs `update-intermediate-packages.mjs`, which resolves `bun.lock` and `.github/bun.lock` again, so every intermediate package (one no `package.json` lists) moves to the newest version its parents' ranges allow, with the same 5-day wait, except for a security fix: `bun audit fix` then moves each package with a hole to the lowest version without it that every parent's range allows, also a version younger than the wait, and the log names it. An exact version in a `package.json` stays, because a `[SECURITY]` update brings it. The run fails when the npm registry gives no list of advisories. A package that every `package.json` lists at an exact version skips that wait, because Renovate already applied it. A listed range keeps the wait, because bun picks its version. Without the script a security fix for an intermediate package never arrives.
- Every update PR that bumps `@biomejs/biome` also runs `bun install`, then `bunx biome check --write --linter-enabled=false .` with the new Biome, and Renovate commits each file it changes. A Biome release can format or sort the same code another way, and no code passes `lint` under both versions, so the new form has to come in the PR that bumps Biome. A new lint rule that reports an error or a warning still fails the PR, because its fix is a code decision; it gets a commit by hand ("An update PR with hand commits" below).
- An update PR's description holds the table of updates, Renovate's warnings and notes, the rebase/retry checkbox, and the release notes, in that order (`prBodyTemplate`). The checkbox comes before the release notes, because Renovate cuts a description at 50,000 characters, and a cut inside a code block of the release notes leaves the box unreachable. Renovate's configuration section and footer are left out, because they say the same in every PR.
- Renovate runs only the commands that `RENOVATE_ALLOWED_COMMANDS` in `renovate.yml` matches, so a new task command adds its pattern there.
- Command-line tools in `tools.toml` ([maintenance/tools/README.md](../tools/README.md)): one regex rule reads `repo` and `version` from every table, with the `github-releases` datasource.

Renovate itself sits in `.github/package.json` with its own lock file, because it runs only in a workflow.

## A version another package does not allow

A package can name the versions of another package it works with (`peerDependencies`), and `bun install` puts a version outside that range beside it with exit code 0 and no warning. So after Renovate made its PRs, `run-renovate.mjs` compares each listed package in a PR's `bun.lock` with the ranges the other listed packages allow, and runs Renovate again for each pair that does not fit:

- The next run allows only the versions in that range (`allowedVersions` in `RENOVATE_PACKAGE_RULES`), so the PR takes the newest version that fits. When no version fits, the package that asks for the range stays on its version of the base branch.
- `RENOVATE_CHECKED_BRANCHES` makes Renovate build the PR again. Without it, an update that drops out of Renovate's list stays in the open PR.
- One comment on the PR names each held package, its version, the version it did not take, and the package that does not allow it. Every run tries the update again and changes that comment, or deletes it when nothing is held back.
- After three more runs the job ends red, and the comment names the pair that is left.
- A PR with commits by hand and a `[SECURITY]` PR get only the comment. A new build would throw away the commits, and a security fix that does not fit is a person's decision.
- A pair that does not fit on the base branch already stays as it is, and the comment names it.

No rule names a package or a version, so a pair that starts to fit needs no edit.

## An update PR with hand commits

An update that needs a code change gets the fix as commits in the PR's own branch, and Renovate then leaves the branch as it is. Never tick the checkbox on such a PR: the tick throws the hand commits away. A new Biome version can bring a lint rule that fails the PR: the fix goes into that same PR, as a change to the code, a line muted with a reason ([checks/lint/README.md](../../checks/lint/README.md)), or the rule turned off in `biome.json`.

## Declining an update

Closing the weekly PR declines nothing: the next run opens it again. A rule in `renovate.json` that skips the version (`"matchPackageNames": ["<name>"], "allowedVersions": "!/^1\\.2\\.3$/"`) declines it; delete the rule once a newer release passes.

## `bun.lock` is never edited by hand

Deleting a line of `bun.lock` makes Bun ignore the whole file and resolve every package again, so a change meant for one package moves all of them. Bun changes the file: `bun add --exact <name>@<version>`, `bun remove <name>`, or `bun install` after an edit of a `package.json`.

## The check on each push

On each push to `dev` and every Monday, [`.github/workflows/dependency-submission.yml`](../../.github/workflows/dependency-submission.yml) runs Renovate in extract-only mode, which lists every version pin and updates nothing. `check-renovate.mjs` compares the report with the repo:

- **A `package.json` or a workflow Renovate skipped, or a pin in `renovate-pins.json` it no longer finds**, opens the `needs-human` issue "Renovate missed an expected version pin", or comments on the open one.
- **A pin `renovate-pins.json` lacks** opens a PR that adds it (`open-pins-pr.mjs`). The list holds only the pins a `customManagers` rule in `renovate.json` reads; it is empty while there is no such rule. The check counts, so a file with two versions of one name has two lines in the list, and the loss of one of them shows.

A script that reads another tool's output (a report, a `--json` answer) fails with its own message on any other shape, and its tests include an empty and a partial answer, because the other tool can change its shape in any release.

## Security advisories

- **GitHub's Dependabot alerts:** GitHub's own parser reads `package.json` and workflows, not `bun.lock`, and raises no alert for an action pinned to a commit SHA. So the same workflow sends every pin, plus every package in each `bun.lock`, to the dependency graph as a snapshot (`build-dependency-snapshot.mjs`). Only installed versions go in: a range in a `package.json` goes in at the version that the nearest `bun.lock` installs for it, and a range that installs nothing is left out, because GitHub raises an alert for a range when any version in it has a hole. An npm package goes in as `runtime` when a path from the `dependencies`, `optionalDependencies` or `peerDependencies` of a `package.json` in this repo reaches it in `bun.lock` (an optional peer does not count), and as `development` otherwise, so an alert says whether the released code loads the package. A new snapshot replaces the last one, so a bumped pin closes its alert. A pin kind the script has no package URL for fails the job, so no pin drops out unseen. The submission needs Dependabot alerts turned on in the repo's settings.
- **The signal:** the weekly Renovate run reads the alerts and opens a `[SECURITY]` update PR.

### Version pins with no advisory source

GitHub keeps no advisories for runner images (`ubuntu-26.04`) and Node (`.node-version`, `node-version`), so the snapshot leaves them out.

A Python package goes in only with an exact pin (`==1.2.3`): the Python version, a range and an entry with no version are left out, and versions only in `uv.lock` are not sent. A requirement in a SwiftPM `Package.swift` or a `project.pbxproj` is not the version in use, so it is left out too.

### Advisory lists read weekly

Each Monday, and on a run started with **Run workflow**, the workflow reads each list in `advisory-lists.json` (`check-advisory-lists.mjs`) and opens one `bug` issue per advisory that covers the pinned version, `p0` when critical and `p1` otherwise. An advisory that has an issue in any state gets no second one, so a closed issue is the decision on it. The list holds Bun (`packageManager` in `package.json`), because Bun publishes its advisories in its own repository, and GitHub's reviewed database holds none of them.
