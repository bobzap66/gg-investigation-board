"""Import the explicitly approved Sci-Fi asset pack and generic MIMC art."""
import hashlib
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
archive = root / "gg-investigation-board-scifi-asset-pack.zip"
prefix = "assets/themes/scifi/"
extra = "assets/evidence/scifi/extras/"
images = {prefix + n + ".webp" for n in ("board","subject-frame","journal-pin","module-icon","nameplate-clip","nameplate-simple","nameplate-hex","nameplate-orbital","nameplate-wide")}
images |= {extra + n + ".webp" for n in ("access-card","bagged-evidence","biometric-analysis","circuit-fragment","damaged-datapad","drone-schematic","map-fragment","sample-vial","scrap-document","witness-cybernetic")}
inventory_path = prefix + "artwork-inventory.json"
theme_path = prefix + "theme.json"
expected = images | {inventory_path, theme_path, prefix + "README.md"}
assert hashlib.sha256(archive.read_bytes()).hexdigest() == "f8bd7ae3ceaee30161298259c347484b97f2b788341ba264826471b63230b289", "Unexpected archive bytes"
with ZipFile(archive) as z:
    infos = z.infolist()
    assert len(infos) == len(expected) and {i.filename for i in infos} == expected
    assert all(0 < i.file_size <= 2_000_000 and not i.is_dir() for i in infos)
    assert z.testzip() is None
    data = {name: z.read(name) for name in expected}
inventory = json.loads(data[inventory_path])
assert inventory["schemaVersion"] == 1
records = inventory["assets"]
assert len(records) == len(images) and {a["path"] for a in records} == images
for entry in records:
    raw = data[entry["path"]]
    assert raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    assert hashlib.sha256(raw).hexdigest() == entry["sha256"]
    assert all(type(entry[k]) is int and 0 < entry[k] <= 2000 for k in ("width", "height"))
theme = json.loads(data[theme_path])
assert theme["id"] == "scifi" and theme["layoutId"] == "scifi-standard"
assert (theme["width"], theme["height"]) == (1672, 941)
assert theme["sha256"] == hashlib.sha256(data[prefix+"board.webp"]).hexdigest()
assert len(theme["slots"]) == 12 and {s["id"] for s in theme["slots"]} == {"slot-"+str(i) for i in range(1,13)}
for rect in [*theme["slots"],theme["subjectPortrait"],theme["subjectName"]]:
    x,y,w,h = (rect[k] for k in ("x","y","width","height"))
    assert x >= 0 and y >= 0 and w > 0 and h > 0 and x+w <= 1 and y+h <= 1

source = root / ".mimc-source"
revision = "c27e9dd099db4905160797b32f17d6abc116c1c5"
assert subprocess.check_output(["git","-C",str(source),"rev-parse","HEAD"],text=True).strip() == revision
blobs = {
"access-authorization":"c8b7efdecfb8a90327734605ba045b95e16bef79",
"archive-analysis":"ed98b78c07271fb98086333fb307dbda1e31bec5",
"dispatch-anomaly":"3c753c4c899bc74c50eeea2f8f7a5476fc1baa61",
"drone-scan":"e604a6e4b2ee51c0f25f412da193ecebc8a8178b",
"forensic-analysis":"fe3ec2c454ce94ced2222b26a79f5c6820baa31a",
"memory-log":"89ff4292372fc9ea6bc17c210eb9e0c51c07fc53",
"query-log":"4ce7b4167b7d325d3b449ec1f5b3572793ae4a5f",
"recovered-communications":"21f6f1c1a72573f00afd1035c247349ada242b46",
"recovered-datapad":"dff9bd678237b5dfc28aa1570bb913ca4ceced09",
"security-footage":"7b2838237fd0db99d9b5976f572b1c6cb8d22cbb",
"storage-cache":"2c5f32c8069aa5e30471bb5a2a4de83aaa91954f",
"witness-transaction":"be3a02abb5cf7f9d5865f2f8be559c0536cc8265",
}
def git_blob(raw):
    return hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
raw_catalog = (source/"features/investigation/catalog.json").read_bytes()
assert git_blob(raw_catalog) == "70e1d88ccbbaddd1fc079f0f6f1fceeaaf189c12"
catalog = json.loads(raw_catalog)
assert len(catalog["templates"]) == 12 and {t["id"] for t in catalog["templates"]} == set(blobs)
legacy = []
for t in catalog["templates"]:
    name = t["id"]
    assert t["image"] == "assets/investigation/"+name+".webp"
    raw = (source/t["image"]).read_bytes()
    assert git_blob(raw) == blobs[name] and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    path = "assets/evidence/scifi/"+name+".webp"
    data[path] = raw
    legacy.append({"id":name,"title":t["title"],"image":path,"fields":[{"id":"field3" if f["id"]=="notes" else f["id"],"label":f["label"]} for f in t["fields"]],"sha256":hashlib.sha256(raw).hexdigest()})
data["assets/evidence/scifi/catalog.json"] = (json.dumps({"schemaVersion":1,"sourceRepository":"bobzap66/gg-murder-in-metal-city","sourceCommit":revision,"templates":legacy},indent=2,ensure_ascii=False)+"\n").encode()
for name, content in data.items():
    path = root/name
    assert not path.exists() or path.read_bytes() == content, f"Refusing to overwrite {name}"
for name, content in data.items():
    path = root/name
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(content)
for file,line in [
("ATTRIBUTION.md","- `assets/themes/scifi/` and `assets/evidence/scifi/extras/` — 19 original OpenAI-generated Sci-Fi assets for Greene Gaming, 2026-11-30; see artwork-inventory.json. Twelve generic evidence illustrations and template definitions in `assets/evidence/scifi/` are reused from Greene Gaming's MIMC module (commit "+revision+"), approved for reuse under the standalone artwork terms. No adventure-specific content copied."),
("CHANGELOG.md","- Imported 19 new Sci-Fi theme assets and 12 reusable MIMC evidence illustrations with template metadata. Runtime theme integration pending.")]:
    p=root/file
    text=p.read_text(encoding="utf-8")
    if line not in text:p.write_text(text.rstrip()+"\n"+line+"\n",encoding="utf-8")
print("Imported 31 verified WebP assets, theme geometry and template metadata.")
