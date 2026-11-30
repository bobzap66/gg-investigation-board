"""Import the exact approved artwork archive; never extract arbitrary ZIP paths."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
archive = root / "gg-investigation-board-fantasy-artwork.zip"
prefix = "assets/themes/fantasy/"
expected = {prefix + n for n in ("board.webp", "theme.json", "README.md")}
assert hashlib.sha256(archive.read_bytes()).hexdigest() == "bb4d885b5d05dfb3fd69c4aa9ab894ff2fca41c9bd9126bda0a555ffd2a9712b", "Unexpected archive bytes"
with ZipFile(archive) as z:
    infos = z.infolist()
    assert len(infos) == len(expected) and {i.filename for i in infos} == expected
    assert all(i.file_size <= 2_000_000 and not i.is_dir() for i in infos)
    assert z.testzip() is None
    data = {name: z.read(name) for name in expected}
theme = json.loads(data[prefix + "theme.json"])
art = data[prefix + "board.webp"]
assert art[:4] == b"RIFF" and art[8:12] == b"WEBP"
assert hashlib.sha256(art).hexdigest() == theme["sha256"] == "aef433ca27ee959caa425fe99673c55e30df42a55e35a52e52b4b5e4050b67b7"
assert theme["background"] == prefix + "board.webp"
assert (theme["width"], theme["height"]) == (1672, 941)
assert theme["id"] == "fantasy"
area = theme["safeArea"]
assert all(isinstance(area[k], (int, float)) and 0 < area[k] < 1 for k in ("x","y","width","height"))
assert area["x"] + area["width"] <= 1 and area["y"] + area["height"] <= 1
for name, content in data.items():
    path = root / name
    assert not path.exists() or path.read_bytes() == content, f"Refusing to overwrite {name}"
for name, content in data.items():
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
a = root / "ATTRIBUTION.md"
old = "No artwork is bundled yet. Record each asset's path, origin, and processing here when added. Use original, generic fantasy imagery without adventure-specific characters, names, logos, or clue text."
new = "- `assets/themes/fantasy/board.webp` — The Investigator’s Study; original OpenAI-generated artwork for Greene Gaming (2026-11-30), converted to WebP at 1672 × 941. No fixed clues or slots; see the theme README and JSON for provenance and preliminary placement area."
s = a.read_text(encoding="utf-8")
assert old in s or new in s
a.write_text(s.replace(old,new),encoding="utf-8")
c = root / "CHANGELOG.md"
s = c.read_text(encoding="utf-8")
s = s.replace("No final artwork, board scene creation, full template library, or import/export yet.","Board scene creation, full template library, and import/export not yet implemented.")
line = "- Added the original Investigator’s Study fantasy board background and preliminary theme geometry."
if line not in s: s += line + "\n"
c.write_text(s,encoding="utf-8")
print("Imported 3 approved theme files; image checksum and metadata verified.")
