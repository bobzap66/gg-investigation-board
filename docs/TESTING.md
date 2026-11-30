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
