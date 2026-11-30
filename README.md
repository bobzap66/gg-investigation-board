# Greene Gaming — Investigation Board

System-agnostic investigation management for Foundry VTT v14. Private GM preparation, explicitly published journal snapshots, independent investigations, and Fantasy/Sci-Fi evidence boards.

**Development status:** The 0.2.0 candidate is in development; the published development channel may lag behind this branch. Not a public beta. Do not use with actual spoilers until ordinary-player permission checks have passed in a disposable world.

No Murder in Metal City dependency. No adventure content or proprietary artwork is bundled. See the changelog and development documentation as implementation progresses.

## License

Original software and documentation are licensed under the [MIT License](LICENSE). See [ATTRIBUTION.md](ATTRIBUTION.md) for artwork provenance and distribution scope. User-created investigations and third-party assets are not covered by this grant.

## Quick start for a live session

Install the [development manifest](https://raw.githubusercontent.com/bobzap66/gg-investigation-board/dev-release/module.json). Test in a disposable v14 world first.

Open the GM manager from token controls (magnifying glass) or module settings. Create a case, create its board, enter a safe public board name and Share board with players. Create and save drafts. Select a position and use Publish & place, or publish and place separately. Clear only removes board artwork; withdraw removes publication access. Use Repair board for interrupted placement operations. Players use the book icon in token controls to browse published clues and available boards, and can inspect art or fit the board. Never share private drafts or place secret art in player-browsable storage.

## Candidate features (0.2.0)
The GM manager is organized into Case, Evidence, Board and Portability & tools. Use the last tab for private JSON/ZIP preparation packages, progress backups, player-safe HTML and the read-only artwork diagnostic. Existing drafts and snapshots remain independent when switching themes. Archive hides cases from the GM list without revoking player access; duplication is private. See [case formats](docs/CASE-FORMAT.md) and [candidate test checklist](docs/RELEASE-0.2.0-TEST.md).
The earlier 0.1.19 gameplay build received live testing; the 0.2.0 candidate requires separate live Foundry and Forge validation. Configurable capacity, connections, multiple subjects and player annotations remain planned.
