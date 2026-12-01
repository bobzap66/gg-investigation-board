import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {catalog,theme,templateImage} from "../scripts/core/catalog.mjs";
import {getLayout,gridLayout} from "../scripts/board/layouts.mjs";
import {makeBoardData,resolveBoard,clearRegion} from "../scripts/board/scene.mjs";
import {draftData,snapshotData,journalData} from "../scripts/core/records.mjs";
test("runtime catalog and theme match imported metadata",()=>{
  assert.deepEqual(catalog,JSON.parse(readFileSync("assets/evidence/catalog.json","utf8")));
  assert.deepEqual(theme,JSON.parse(readFileSync("assets/themes/fantasy/theme.json","utf8")));
  for(const t of catalog.templates)assert.ok(readFileSync(t.image).length>0);
});
test("layout capacity is independent from case data",()=>{
  assert.equal(getLayout().slots.length,12);
  assert.equal(gridLayout(theme.safeArea,5,4).length,20);
  for(const s of getLayout().slots){assert.ok(s.x+s.width<=1&&s.y+s.height<=1);}
});
test("board creation excludes private case data and does not activate",()=>{
  const s=makeBoardData("opaque");
  assert.equal(s.name,"Investigation Board");assert.equal(s.active,false);
  assert.equal(makeBoardData("opaque","Example").name,"Investigation Board — Example");
  assert.equal(makeBoardData("opaque","Example").navName,"Investigation Board");
  assert.equal(s.width,theme.width);assert.equal(s.height,theme.height);
  assert.ok(!JSON.stringify(s).includes("SECRET"));
  const a={getFlag:()=> "a"},b={getFlag:()=> "b"};
  assert.equal(resolveBoard([a,b],"b"),b);
  assert.throws(()=>resolveBoard([a,a],"a"));
});
test("template fields are explicitly whitelisted and snapshot default image is frozen",()=>{
  const d=draftData("a","e",{title:"Letter",templateId:"correspondence",values:{field1:"Sender",field2:"<tag>",secret:"SECRET"},gmNotes:"SECRET"});
  const p=snapshotData(d);
  assert.equal(p.image,templateImage("correspondence"));
  assert.equal(p.values.secret,undefined);
  assert.ok(journalData(p).pages[0].text.content.includes("&lt;tag&gt;"));
  assert.ok(!JSON.stringify(p).includes("SECRET"));
});
test("clear position only deletes scoped documents, not journals",async()=>{
  const doc=(id,investigationId,slot)=>({id,getFlag:()=>({investigationId,slot})});
  const a=doc("a","a","slot-1"),b=doc("b","b","slot-1"),c=doc("c","a","slot-2");
  const calls=[],scene={getFlag:()=>"a",tiles:{contents:[a,b,c]},notes:{contents:[a,b]},drawings:{contents:[]},deleteEmbeddedDocuments:async(type,ids)=>calls.push([type,ids])};
  await clearRegion(scene,"a","slot-1");
  assert.deepEqual(calls,[["Note",["a"]],["Tile",["a"]]]);
});
