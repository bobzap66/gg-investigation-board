import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {ROOT} from "../scripts/constants.mjs";
import {catalog,artworkChoices,supplementalArtwork,templateImage} from "../scripts/core/catalog.mjs";
import {draftData,snapshotData} from "../scripts/core/records.mjs";
test("supplemental artwork is bundled and does not replace template defaults",()=>{
  const inventory=JSON.parse(readFileSync("assets/evidence/extras/inventory.json","utf8"));
  assert.deepEqual(supplementalArtwork,inventory.assets.map(a=>({title:a.title,path:a.path})));
  assert.equal(catalog.templates.length,13);
  assert.equal(artworkChoices("fantasy").length,21);
  assert.equal(new Set(artworkChoices("fantasy").map(a=>a.path)).size,21);
  for(const a of inventory.assets){
    assert.equal(createHash("sha256").update(readFileSync(a.path)).digest("hex"),a.sha256);
  }
  const raw={title:"Clue",templateId:"physical"};
  const alternate=ROOT+supplementalArtwork[0].path;
  const d=draftData("a","b",{...raw,image:alternate});
  assert.equal(snapshotData(d).image,alternate);
  assert.equal(snapshotData(draftData("a","b",raw)).image,templateImage("physical"));
});