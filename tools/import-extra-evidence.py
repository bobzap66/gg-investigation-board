"""Import only the approved supplemental evidence artwork archive."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
archive = root / "gg-investigation-board-extra-evidence-asset-pack.zip"
prefix = "assets/evidence/extras/"
names = ("empty-vial", "dagger", "scrap-paper", "coin-pouch", "witness-dwarf-male",
         "coded-message", "runed-talisman", "alchemical-reagent")
images = {prefix + n + ".webp" for n in names}
inventory_path = prefix + "inventory.json"
mapping_path = prefix + "suggested-mappings.json"
expected = images | {inventory_path, mapping_path, "assets/evidence/README.md"}
assert hashlib.sha256(archive.read_bytes()).hexdigest() == "9965d16550a74fb88d0133cc994490c048622955e1d186b1b6c72f218d5206a5", "Unexpected archive bytes"
with ZipFile(archive) as z:
    infos = z.infolist()
    assert len(infos) == len(expected) and {i.filename for i in infos} == expected
    assert all(0 < i.file_size <= 2_000_000 and not i.is_dir() for i in infos)
    assert z.testzip() is None
    data = {name: z.read(name) for name in expected}
inventory = json.loads(data[inventory_path])
mappings = json.loads(data[mapping_path])
assert inventory["schemaVersion"] == mappings["schemaVersion"] == 1
records = inventory["assets"]
assert len(records) == len(images) and {a["path"] for a in records} == images
for entry in records:
    raw = data[entry["path"]]
    assert raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    assert hashlib.sha256(raw).hexdigest() == entry["sha256"]
    assert all(isinstance(entry[k], int) and 0 < entry[k] <= 1500 for k in ("width", "height"))
for name, content in data.items():
    path = root / name
    assert not path.exists() or path.read_bytes() == content, f"Refusing to overwrite {name}"
for name, content in data.items():
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
a = root / "ATTRIBUTION.md"
line = "- `assets/evidence/extras/` — eight supplemental original OpenAI-generated illustrations for Greene Gaming, 2026-11-30; converted to transparent WebP. See inventory.json for filenames and checksums. Coded symbols and decorative marks do not encode a defined message."
s = a.read_text(encoding="utf-8")
if line not in s: a.write_text(s.rstrip() + "\n" + line + "\n", encoding="utf-8")
c = root / "CHANGELOG.md"
line = "- Added eight supplemental evidence illustrations without replacing original templates."
s = c.read_text(encoding="utf-8")
if line not in s: c.write_text(s.rstrip() + "\n" + line + "\n", encoding="utf-8")
print("Imported 8 approved WebP images and 3 documentation/metadata files.")
