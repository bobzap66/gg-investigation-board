"""Import only the approved generated evidence artwork archive."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
archive = root / "gg-investigation-board-evidence-artwork.zip"
evidence = "assets/evidence/"
theme = "assets/themes/fantasy/"
ids = ("correspondence", "diary", "map", "portrait", "analysis", "symbol",
       "wanted", "official", "ledger", "physical", "witness", "artifact", "generic")
overlays = ("subject-frame", "journal-pin", "module-icon", "nameplate-simple",
            "nameplate-scroll", "nameplate-sealed", "nameplate-ornate")
images = {evidence + k + ".webp" for k in ids} | {theme + k + ".webp" for k in overlays}
catalog_path = evidence + "catalog.json"
inventory_path = theme + "artwork-inventory.json"
expected = images | {catalog_path, inventory_path}
assert hashlib.sha256(archive.read_bytes()).hexdigest() == "c824ad897a6995ecb392aac6ee7fe8ef6330ba403ccb4df0fbbeb969b59bf3ca", "Unexpected archive bytes"
with ZipFile(archive) as z:
    infos = z.infolist()
    assert len(infos) == len(expected) and {i.filename for i in infos} == expected
    assert all(0 < i.file_size <= 2_000_000 and not i.is_dir() for i in infos)
    assert z.testzip() is None
    data = {name: z.read(name) for name in expected}
inventory = json.loads(data[inventory_path])
catalog = json.loads(data[catalog_path])
assert inventory["schemaVersion"] == catalog["schemaVersion"] == 1
records = inventory["assets"]
assert len(records) == len(images) and {a["path"] for a in records} == images
for entry in records:
    raw = data[entry["path"]]
    assert raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    assert hashlib.sha256(raw).hexdigest() == entry["sha256"]
    assert all(isinstance(entry[k], int) and 0 < entry[k] <= 1500 for k in ("width", "height"))
templates = catalog["templates"]
assert len(templates) == len(ids) and {t["id"] for t in templates} == set(ids)
for t in templates:
    assert t["image"] == evidence + t["id"] + ".webp"
    assert [f["id"] for f in t["fields"]] == ["field1", "field2", "field3"]
    assert all(isinstance(f["label"], str) and f["label"] for f in t["fields"])
for name, content in data.items():
    path = root / name
    assert not path.exists() or path.read_bytes() == content, f"Refusing to overwrite {name}"
for name, content in data.items():
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
a = root / "ATTRIBUTION.md"
line = "- `assets/evidence/` and `assets/themes/fantasy/` — thirteen evidence illustrations and seven interface assets generated with OpenAI image generation for Greene Gaming; cropped, optimized to WebP and alpha-preserved where applicable. See `assets/themes/fantasy/artwork-inventory.json` for generation IDs, dimensions, processing and per-file checksums."
s = a.read_text(encoding="utf-8")
if line not in s: a.write_text(s.rstrip() + "\n" + line + "\n", encoding="utf-8")
c = root / "CHANGELOG.md"
line = "- Added thirteen original fantasy evidence illustrations, preliminary template catalog, portrait frame, four nameplates, journal pin and module icon. Runtime integration pending."
s = c.read_text(encoding="utf-8")
if line not in s: c.write_text(s.rstrip() + "\n" + line + "\n", encoding="utf-8")
print("Imported 20 approved images and two metadata files.")
