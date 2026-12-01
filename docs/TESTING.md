# Live foundation smoke test

Use a disposable v14 world on local Foundry and Forge, with an ordinary Player account. Do not use real spoilers until checked.
1. Enable the module and open Game Settings > Configure Settings > Module Settings > Investigation Board.
2. Create two cases with identical names and separate drafts. Confirm switching cases isolates drafts.
3. Put distinctive fictional secrets in each private case and GM notes. Check player journal list, document data and permissions, not just the interface.
4. Publish a saved draft. Verify only findings and optional artwork appear. Edit the private draft; verify the public snapshot is unchanged.
5. Withdraw. Verify access is revoked, draft remains, other case is unaffected. Repeat publication.
6. Reload both clients; verify persistence. Test unsaved-change warnings and active-GM restrictions.
7. Run the shortcut installer from a GM macro: await game.modules.get("gg-investigation-board").api.installGMMacro();
9. Test in PF2e and another system. Record exact Foundry build, hosting platform, errors and results.

8. Create a board for each case, view and manually activate one. Publish two clues, place them, inspect native pins as a player, replace a position, clear without withdrawing, repair and withdraw. Check the other case and unrelated objects remain unchanged. Test portrait and landscape artwork, public subject clearing, and FilePicker on local and Forge. Native file paths are not an access-control boundary; do not upload secret artwork to player-browsable storage.

## Permanent deletion (development)
Use disposable cases. Export any preparation you want to keep. The module has no undo.
- Cancel each deletion preview: nothing changes. Delete an empty case, then an unpublished reserved draft. Check that the reservation disappears.
- Publish a clue, place it in multiple slots, then delete it permanently. Verify the private draft, discovered journal, tiles, labels, pins and reservations disappear; other clues and the board remain. Confirm a player cannot reopen the deleted journal.
- Delete a case containing private and published clues and its inactive generated board. Confirm unrelated scenes, shared folders, other cases and image files remain.
- Add a manual tile, token or unrelated drawing to a test board; case deletion must be blocked. Activate a test board; deletion must be blocked until another scene is active. Manually link a separate map note to a target journal; deletion must be blocked until it is removed or relinked.
- Change a case or target document during preview; the confirmation must be rejected if the plan changes. Restore ownership of any blocked private records before retrying. On interruption, refresh and review the remaining documents rather than assuming rollback.

## Case management and scene naming
- Create a private board, verify case-specific scene name and neutral navigation name. Rename the case; verify private scene name updates. Share with an explicit spoiler-safe public name; verify later private renaming does not reveal the private title. Native scene names are visible once accessible, including direct activation: use a spoiler-safe case title or share with an explicit safe name before activation.
- Archive a case with published clues. It disappears from the default GM selector, but player access is unchanged. Enable Show archived investigations and restore it. Verify persistence after reload.
- Duplicate an active or archived case. Verify fresh IDs, copied draft fields, private subject and reservations, no scene or published snapshots, and unchanged original. Create the new board and publish test evidence independently.

## Dual theme testing
- Create a new Sci-Fi case using the theme selector before saving. Create a board and verify all twelve panel locations, especially the two short bottom panels. Publish both fantasy and Sci-Fi templates; test artwork filters and custom image paths.
- Switch a populated case between themes using Apply selected theme. Verify scene identity, journal IDs, permissions, subject, reservations and artwork remain unchanged. Check both clients, repair and reload. The Sci-Fi board uses its integrated frame and nameplate; standalone frame variants are bundled for later customization. Scene dimensions must match the generated board. If switching fails after saving the selected theme, Repair Board retries the projection.
- Export/import a Sci-Fi case and verify theme and layout survive. Duplicate it privately. Existing fantasy JSON and cases remain supported.

## ZIP preparation package
- Export a test case with a custom PNG/JPEG/WebP subject and evidence art, shared image references, bundled art and both themes. Import into a clean world; verify paths remap to a unique folder, images render, reservations persist, all drafts remain private and no scene is created. Repeat on Forge. Duplicate imports must not overwrite existing assets.
- Try missing image, bad checksum, unreferenced file, unsafe filename, oversized image, unsupported format and malformed ZIP; no journal or upload should occur before validation. Cancel confirmation; verify no writes. Simulate upload failure; verify no case is created and orphan-file warning is shown. Verify ZIP export fails clearly if artwork cannot be fetched; JSON remains usable.

## Progress and player-safe export
- Publish a clue, then revise the private draft without republishing. Save both a visible subject and a different private subject plan. Export backup JSON and ZIP, import privately, check zero publications or scenes; then restore explicitly to a separate case. Verify exact old public findings, newer private draft, stale flag, private reservations, current public subject, theme, restored shared board but no activation. Confirm fresh IDs and unchanged original. Check archive state and no-board publication cases.
- Export discovered evidence HTML. Search its source for planted GM secrets, private case title, unpublished clue, revised private findings and artwork paths. None should appear; old published text should appear, escaped. Verify restricted and conflicting snapshots are excluded.

## Manager and artwork diagnostic
- Switch tabs while editing a draft; unsaved text stays intact until a save/discard action. Select another case, create a new case, use archive filter, select a draft and check no stale tab or report persists. Publish-and-place from Evidence using its position selector.
- Check saved artwork with valid bundled files, a missing path, shared custom images, stale published artwork and differing private/public subject paths. Confirm deduplication, separate usage labels and no document writes. Repair a private path and rerun; published image remains unchanged until republished. Test a CORS-blocked but displayable external image; diagnostic is display-only, not ZIP eligibility or player access.
