# Updates

Renovate opens the update PRs. [`.github/workflows/renovate.yml`](../../.github/workflows/renovate.yml) runs it every Monday at 03:17 UTC, and **Run workflow** on the workflow's page in the Actions tab starts a run at any time. A tick of the checkbox "If you want to rebase/retry this PR, check this box" in an update PR starts a run too. It runs as a GitHub App, from the repository variable `RENOVATE_CLIENT_ID` and the repository secret `RENOVATE_PRIVATE_KEY`: a PR opened with `GITHUB_TOKEN` starts no workflow, so its checks would never run. Nothing merges unattended.

[`renovate.json`](../../renovate.json) holds the rules:

- Every dependency stays at an exact version, and every `uses:` keeps its full commit SHA with the version in a comment.
- Every update, majors included, arrives in one PR a week (`group:all`), because separate PRs all change `package.json` and `bun.lock` and put each other in conflict.
- Renovate proposes a version only once it is 5 days old (`minimumReleaseAge`), so malware scanners get time to flag a bad release. A `[SECURITY]` update skips the wait.
- Every update PR runs `update-intermediate-packages.mjs`, which resolves `bun.lock` and `.github/bun.lock` again, so every intermediate package (one no `package.json` lists) moves to the newest version its parents' ranges allow, with the same 5-day wait. Without it a security fix for an intermediate package never arrives.
- Renovate runs only the commands that `RENOVATE_ALLOWED_COMMANDS` in `renovate.yml` matches, so a new task command adds its pattern there.

Renovate itself sits in `.github/package.json` with its own lock file, because it runs only in a workflow.

## An update PR with hand commits

An update that needs a code change gets the fix as commits in the PR's own branch, and Renovate then leaves the branch as it is. Never tick the checkbox on such a PR: the tick throws the hand commits away.

## Declining an update

Closing the weekly PR declines nothing: the next run opens it again. A rule in `renovate.json` that skips the version (`"matchPackageNames": ["<name>"], "allowedVersions": "!/^1\\.2\\.3$/"`) declines it; delete the rule once a newer release passes.

## `bun.lock` is never edited by hand

Deleting a line of `bun.lock` makes Bun ignore the whole file and resolve every package again, so a change meant for one package moves all of them. Bun changes the file: `bun add --exact <name>@<version>`, `bun remove <name>`, or `bun install` after an edit of a `package.json`.

## The check on each push

On each push to `dev` and every Monday, [`.github/workflows/dependency-submission.yml`](../../.github/workflows/dependency-submission.yml) runs Renovate in extract-only mode, which lists every version pin and updates nothing. `check-renovate.mjs` compares the report with the repo:

- **A `package.json` or a workflow Renovate skipped, or a pin in `renovate-pins.json` it no longer finds**, opens the `needs-human` issue "Renovate missed an expected version pin", or comments on the open one.
- **A pin `renovate-pins.json` lacks** opens a PR that adds it (`open-pins-pr.mjs`). The list holds only the pins a `customManagers` rule in `renovate.json` reads; it is empty while there is no such rule.

A script that reads another tool's output (a report, a `--json` answer) fails with its own message on any other shape, and its tests include an empty and a partial answer, because the other tool can change its shape in any release.

## Security advisories

- **GitHub's Dependabot alerts:** GitHub's own parser reads `package.json` and workflows, not `bun.lock`, and raises no alert for an action pinned to a commit SHA. So the same workflow sends every pin, plus every package in each `bun.lock`, to the dependency graph as a snapshot (`build-dependency-snapshot.mjs`). A new snapshot replaces the last one, so a bumped pin closes its alert. A pin kind the script has no package URL for fails the job, so no pin drops out unseen. The submission needs Dependabot alerts turned on in the repo's settings.
- **The signal:** the weekly Renovate run reads the alerts and opens a `[SECURITY]` update PR.

### Version pins with no advisory source

GitHub keeps no advisories for runner images (`ubuntu-26.04`) and Node (`.node-version`, `node-version`), so the snapshot leaves them out.

A Python package goes in only with an exact pin (`==1.2.3`): the Python version, a range and an entry with no version are left out, and versions only in `uv.lock` are not sent. A requirement in a SwiftPM `Package.swift` or a `project.pbxproj` is not the version in use, so it is left out too.

### Advisory lists read weekly

Each Monday, and on a run started with **Run workflow**, the workflow reads each list in `advisory-lists.json` (`check-advisory-lists.mjs`) and opens one `bug` issue per advisory that covers the pinned version, `p0` when critical and `p1` otherwise. An advisory that has an issue in any state gets no second one, so a closed issue is the decision on it. The list holds Bun (`packageManager` in `package.json`), because Bun publishes its advisories in its own repository, and GitHub's reviewed database holds none of them.
