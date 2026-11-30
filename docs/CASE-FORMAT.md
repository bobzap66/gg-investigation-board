# Portable investigations (format v1, development)
This is an adventure-preparation format, not a complete campaign backup. All imports create a new private case with fresh IDs and private drafts; no scene, public journals, or access grants are created. Placement and subject plans are stored privately. Publishing reserved evidence projects it onto an existing scene; creating or repairing a board applies pending published reservations. Subject plans require explicit Apply public subject. Clearing a visible slot clears its reservation; withdrawal preserves the reservation.
JSON is UTF-8; max 8 MiB, 500 evidence entries. Only the documented keys are accepted. Images are paths or HTTP(S) URLs, not embedded files; custom images must already be available in the target world. JSON import does not upload or fetch artwork. Do not distribute files with copyrighted assets or private GM notes unintentionally.
```json
{
  "format": "gg-investigation-board.case",
  "version": 1,
  "case": {
    "name": "Example case",
    "description": "A missing parcel",
    "gmNotes": "Private solution"
  },
  "evidence": [
    {
      "key": "receipt",
      "title": "Merchant receipt",
      "templateId": "ledger",
      "description": "Found in the shop",
      "gmNotes": "Private reveal conditions",
      "image": "",
      "values": {
        "field1": "Merchant",
        "field2": "One parcel",
        "field3": ""
      }
    }
  ],
  "board": {
    "themeId": "fantasy",
    "layoutId": "standard",
    "subject": {
      "name": "Missing parcel",
      "image": ""
    },
    "placements": [
      {
        "slot": "slot-1",
        "evidenceKey": "receipt"
      }
    ]
  }
}
```
Use template IDs from assets/evidence/catalog.json or assets/evidence/scifi/catalog.json. Image blank selects the bundled template default. Slots are slot-1 through slot-12; evidence keys must be unique. Case names and evidence titles max 160 chars, subject name 80, descriptions 12000, GM notes 24000, each template field 6000, image path 2048. No Foundry document IDs or publication flags are accepted. Optional text fields default to empty strings.

## ZIP preparation package
A standard ZIP32 archive with `case.json` at root and zero or more images in `artwork/`. The case JSON is exactly the format above, with embedded paths such as `artwork/portrait.webp` in subject.image or evidence.image. Use only ASCII filenames matching [A-Za-z0-9_-]{1,120} and lowercase .png, .jpg, .jpeg or .webp. Every embedded file must be referenced; every non-bundled image reference must resolve to an embedded file. Do not add directory entries, extra files, encrypted entries, ZIP64 or streaming descriptors. Stored and DEFLATE compression are supported. Bundled module artwork remains a reference. Maximum archive and total expanded size 64 MiB, JSON 8 MiB, individual images 10 MiB, 8192 pixels on either side and 32 million pixels. Up to 501 unique custom images. For external authors, Python zipfile with ZIP_DEFLATED or ZIP_STORED and ordinary seekable output is supported. Import validates archive integrity, image signatures and decoding before upload. It creates a new random folder under gg-investigation-board/import-* via Foundry FilePicker (Forge Assets Library if hosted there), remaps references, then creates private journals. Uploads cannot be rolled back by the module; failed imports can leave files. File access is not private journal access. Export stops on any missing or inaccessible custom artwork (including CORS-blocked remote images) rather than silently producing a broken package. JSON can still be exported without fetching art. This is not a full campaign backup and never restores publication state.

## Progress backups (version 1)
Backup uses the same ZIP container or standalone JSON, with root {format:"gg-investigation-board.backup",version:1,preparation:<case package>,progress:{archived:boolean,boardCreated:boolean,shared:boolean,publicName:string,subject:{name,image},placements:[{slot,evidenceKey}],snapshots:[{key,stale,title,description,image,templateId,values}]}}. Preparation retains private reservations; progress separately records visible placements, public subject and exact published snapshots, including stale snapshots. ZIP artwork traversal includes both draft and snapshot references. Up to 1002 images (archive and individual size limits unchanged). Duplicate snapshot keys, missing draft keys, invalid layout and non-published placement references are rejected. Incomplete/conflicting publication blocks full backup. Import as private case never publishes or creates a scene; saved visible slots become reservations. Restore saved progress is a distinct explicit action that creates fresh IDs, restores standard observer ownership and board navigation sharing, never activates a scene, and does not transfer per-user grants, user-added journal pages, unrelated scene objects, custom scene configuration, or future annotations. If a restore fails, rollback is best-effort; review warnings and uploaded files. This is a module-managed progress backup, not a Foundry world backup.
## Discovered evidence export
GM can download a standalone printable HTML report generated exclusively from consistently published snapshots readable by all non-GM users. It uses a generic title and filename, no case title, GM notes, IDs, unrevealed drafts, hidden subject or reservations. Artwork and image URLs are intentionally omitted. Text is escaped; no remote resources or executable scripts. Content already published may itself contain sensitive material, so review before sharing.
