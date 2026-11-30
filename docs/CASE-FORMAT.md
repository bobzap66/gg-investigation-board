# Portable investigations (format v1, development)
This is an adventure-preparation format, not a complete campaign backup. All imports create a new private case with fresh IDs and private drafts; no scene, public journals, or access grants are created. Placement and subject plans are stored privately. Publishing reserved evidence projects it onto an existing scene; creating or repairing a board applies pending published reservations. Subject plans require explicit Apply public subject. Clearing a visible slot clears its reservation; withdrawal preserves the reservation.
JSON is UTF-8; max 8 MiB, 500 evidence entries. Only the documented keys are accepted. Images are paths or HTTP(S) URLs, not embedded files; custom images must already be available in the target world. No artwork is uploaded or fetched during import. Do not distribute files with copyrighted assets or private GM notes unintentionally.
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
Use template IDs from assets/evidence/catalog.json. Image blank selects the bundled template default. Slots are slot-1 through slot-12; evidence keys must be unique. Case names and evidence titles max 160 chars, subject name 80, descriptions 12000, GM notes 24000, each template field 6000, image path 2048. No Foundry document IDs or publication flags are accepted. Optional text fields default to empty strings.
