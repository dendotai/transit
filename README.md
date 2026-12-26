# Transit

Drop a game folder into a window on your computer, and it shows up in your Steam Deck's library as a game: files in place, artwork set, Proton chosen, ready to play in Game Mode.

Transit is for the games you own outside Steam: old CD games, games from closed stores, DRM-free copies.

## Parts

- **Decky plugin:** runs on the Steam Deck under Decky Loader. It makes the Deck visible on the local network, receives the files, puts each game in its own folder, and adds it to the Steam library with artwork.
- **Companion app:** runs on your computer. It finds the Deck on the network and sends the game folders you drop into its window.

## Status

Not built yet. The work is planned in this repo's issues.

## Development

The repo needs [Bun](https://bun.sh) and the Node.js version in `.node-version`.

- `bun install`: installs the tools and turns on the git hooks, through the `prepare` script.
- `bun run lint`: checks formatting and lint rules with Biome, fails on a comment wrapped over several lines, and checks the workflow files for security faults with zizmor, which the first run downloads; a warning fails it too ([checks/lint/README.md](checks/lint/README.md)).
- `bun run format`: fixes the formatting, and joins each comment wrapped over several lines.
- `bun run test:root`: runs the tests of the repo's own scripts, and fails on code no test runs ([checks/tests/README.md](checks/tests/README.md)).
- `bun run githook:commit-msg <file>`, `bun run githook:pre-commit` and `bun run githook:pre-push`: what the git hooks run ([checks/githooks/README.md](checks/githooks/README.md)).

Renovate opens a weekly PR with the dependency updates, and `dependency-submission` sends every pinned version to GitHub, so a security advisory for one raises an alert ([maintenance/updates/README.md](maintenance/updates/README.md)).

## Trademarks

Transit is not made by or affiliated with Valve. Steam and Steam Deck are trademarks of Valve Corporation.
