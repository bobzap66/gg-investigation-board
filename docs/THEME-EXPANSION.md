# Theme expansion: Fantasy and Sci-Fi
Proposed per-case theme selector, independent of Foundry system. Existing cases default to fantasy. New cases select a theme before board creation. Explicit switch on existing boards must preserve records, public snapshots, artwork overrides, subject and reservations, with a preview and no silent data loss. Use theme-specific layouts; for an occupied fantasy slot 12 when switching to eleven-slot Sci-Fi, require reassignment or an explicit clear (journal remains). Do not silently delete or withdraw evidence.
## Source inventory
Source: bobzap66/gg-murder-in-metal-city @ c27e9dd099db4905160797b32f17d6abc116c1c5.
- assets/investigation/evidence-board.webp: 1672 × 941; 11 measured slots, central subject portrait and name area.
- assets/investigation/{recovered-datapad,drone-scan,query-log,storage-cache,memory-log,recovered-communications,witness-transaction,dispatch-anomaly,security-footage,access-authorization,archive-analysis,forensic-analysis}.webp
- features/investigation/catalog.json: geometry and 12 template definitions; map legacy notes field to field3 on new templates, not GM notes.
Source README identifies these as generic original AI-generated images, but source repository distribution is pending rights review. Obtain explicit permission to relicense this generic subset under standalone module terms before copying. Do not copy campaign content, characters or logos. No changes to source repository.
## Integration decisions
- Add theme registry and theme-specific layouts, preserving stable slot IDs for portable assignments. Use source coordinates, verify fit live.
- Offer all compatible templates in both themes; use genre-specific defaults and filter options. Preserve existing template IDs and published snapshots.
- Include theme/layout in portability schema validation; old fantasy JSON remains compatible.
- For Sci-Fi subject, use source board's built-in portrait/name regions and legible dark/light contrast appropriate to the panel, not parchment overlays.
- Test switching with no board, occupied board, overflow slot, shared board, unpublished reservations, custom art, import/export, and repair. Keep original 0.1.19 published until explicitly approved.
