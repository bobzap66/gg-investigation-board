# Investigation Board 0.2.0 — candidate acceptance checklist
Candidate only. Do not install over a working campaign before backing up the world and testing in a disposable world. Run on local Foundry v14 and Forge with an ordinary player client and preferably a second player. Record exact Foundry build, system, module build, browser, host, and evidence for failures. Use invented secrets.
## A. Upgrade and navigation
- [ ] A01 Update a copy of a 0.1.19 world; original cases, drafts, snapshots and boards remain intact.
- [ ] A02 Open manager via settings, token controls and macro. Player cannot open GM manager.
- [ ] A03 Case, Evidence, Board and Portability tabs display correctly at normal and narrow widths.
- [ ] A04 Switch tabs with unsaved input; it remains until save/discard. Cancel case change.
- [ ] A05 New case from another tab opens Case; selection/refresh and archive filter work.
## B. Privacy and publication
- [ ] B01 Two cases with identical names remain independent; private notes cannot be read by player.
- [ ] B02 Draft and artwork default save; GM notes are excluded from published snapshot.
- [ ] B03 Publish, player browser search, artwork popout and native journal pin.
- [ ] B04 Edit private draft; public findings and image unchanged; stale indicator.
- [ ] B05 Withdraw, verify player journal and all managed placements removed; republish.
- [ ] B06 Share board using safe public name; private renaming does not leak name.
- [ ] B07 Clear placement without withdrawing; other case and manual objects intact.
- [ ] B08 Player reload, navigation, fit, second player independence, GM-only mutations.
## C. Planning and themes
- [ ] C01 Reserve before scene creation; no hidden objects or player-visible draft information.
- [ ] C02 Publish reserved draft before/after scene creation; repair applies eligible plans.
- [ ] C03 Withdraw retains reservation; clear removes it; removing reservation leaves visible clue.
- [ ] C04 Save private subject, apply public subject, clear public subject.
- [ ] C05 New Fantasy case, 12 positions, legible dark subject text.
- [ ] C06 New Sci-Fi case, all 12 positions including short bottom slots, cyan subject text.
- [ ] C07 Switch populated board Fantasy → Sci-Fi → Fantasy; same scene, journal IDs and permissions.
- [ ] C08 All 25 templates and 43 images; Fantasy/Sci-Fi/All filtering; cross-genre and custom artwork.
- [ ] C09 Publish & place from Evidence tab chooses intended position.
## D. Management
- [ ] D01 Archive and restore; existing player access unchanged.
- [ ] D02 Duplicate case privately; fresh IDs, no scene/publications, plans preserved.
- [ ] D03 Cancel delete previews; stale confirmation rejected.
- [ ] D04 Delete unpublished reserved clue, published clue, empty case and inactive populated case.
- [ ] D05 Active board, manually added objects and non-case journal links block destructive deletion.
- [ ] D06 Permission-blocked private records are excluded; fix ownership and retry.
## E. Portability
- [ ] E01 Export/import Fantasy and Sci-Fi preparation JSON; no public journals/scene.
- [ ] E02 ZIP with subject and clue custom images, repeated path deduplication, bundled references.
- [ ] E03 Import into a second world, verify new asset paths and rendering; repeat import independently.
- [ ] E04 Bad ZIP CRC, unsafe name, unreferenced file, missing image, oversized image and wrong format rejected.
- [ ] E05 Cancel import and simulate upload failure; no case created; orphan file warning where applicable.
- [ ] E06 Backup stale published snapshot, newer private draft, visible and planned subjects, separate placements.
- [ ] E07 Import backup privately; no publication. Explicit restore creates new board and exact public snapshots.
- [ ] E08 Restored board is not active; expected sharing, permissions, archive state and theme.
- [ ] E09 Player-safe HTML contains published text only; source search confirms no planted secrets or paths.
- [ ] E10 Artwork check identifies unavailable paths and usage labels; shared paths deduplicated; no document writes.
- [ ] E11 Replace private artwork via editor, rerun diagnostic; old public image remains until explicit republish.
## F. Release gate
- [ ] F01 Local and Forge asset upload, import and background switching validated.
- [ ] F02 Regression test with PF2e plus a different Foundry system.
- [ ] F03 Confirm no known privacy or destructive-data bugs; document remaining visual/usability issues.
- [ ] F04 Review license/attribution, installation instructions, changelog, versioned manifest and ZIP.
- [ ] F05 GM approves release; only then merge/publish. Do not treat automated tests as live acceptance.
Report failed test IDs, exact error text, steps, expected/actual result, and screenshot if relevant.
