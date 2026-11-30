import {test} from "node:test";
import assert from "node:assert/strict";
import {caseData,draftData,snapshotData,journalData,byCase,matchingSnapshots,safeImage} from "../scripts/core/records.mjs";
import {MODULE_ID,FLAG} from "../scripts/constants.mjs";
import {isPrivate,isPublished,revokePatch} from "../scripts/core/permissions.mjs";
import {fitImage,rectPixels,topLeftTexture,tileTopLeft} from "../scripts/board/geometry.mjs";
import {managedPlacements} from "../scripts/board/placement.mjs";
const wrap=r=>({getFlag:()=>r});
test("case metadata is private and independent of its display name",()=>{
  const a=caseData("a",{name:"Same",gmNotes:"PRIVATE"}),b=caseData("b",{name:"Same"});
  assert.equal(byCase([wrap(a),wrap(b)],"a").length,1);
  assert.equal(journalData(a).ownership.default,0);
  const renamed=caseData("a",{name:"New"},a);
  assert.equal(renamed.investigationId,"a");assert.equal(renamed.revision,2);
  assert.deepEqual(renamed.board,a.board);
});
test("public snapshot is a whitelist, never a private draft or journal ID",()=>{
  const d=draftData("a","e",{title:"<Test>",description:"<script>Visible",image:"art.webp",gmNotes:"SECRET",extra:"LEAK"});
  const p=snapshotData({...d,privateJournalId:"HIDDEN",secret:"LEAK"});
  const data=journalData(p);
  assert.deepEqual(Object.keys(p).sort(),["schema","kind","investigationId","evidenceId","sourceRevision","title","description","image","templateId","values"].sort());
  assert.equal(data.ownership.default,0);
  assert.equal(data.pages.length,2);
  assert.ok(data.pages[0].text.content.includes("&lt;script&gt;"));
  assert.ok(!JSON.stringify(data).match(/SECRET|LEAK|HIDDEN/));
  assert.ok(JSON.stringify(journalData(d)).includes("SECRET"));
  const changed=draftData("a","e",{...d,description:"New"},2);
  assert.notEqual(snapshotData(changed).description,p.description);
  assert.equal(matchingSnapshots([wrap(p),wrap({...p,investigationId:"b"})],"a","e").length,1);
});
test("private checks reject explicit grants even for absent players",()=>{
  const base={ownership:{default:0},pages:{contents:[{ownership:{default:-1},testUserPermission:()=>false}]},testUserPermission:()=>false};
  assert.ok(isPrivate(base,[{}]));
  assert.ok(!isPrivate({...base,ownership:{default:0,offline:1}}));
  assert.ok(!isPrivate({...base,pages:{contents:[{ownership:{default:-1,offline:2}}]}}));
  assert.deepEqual(revokePatch({default:2,offline:3}),{"ownership.default":0,"ownership.-=offline":null});
  assert.ok(!isPublished({...base,ownership:{default:2}},[{}]));
});
test("invalid images are rejected",()=>{
  for(const path of ["javascript:alert(1)","data:text/html,a","//evil.example/a","../secret.webp","a/../b.png","bad\"path"])assert.throws(()=>safeImage(path));
  assert.equal(safeImage("https://example.org/a.webp"),"https://example.org/a.webp");
});
test("geometry preserves aspect ratio and explicit v14 anchors",()=>{
  const box=rectPixels({x:.1,y:.2,width:.4,height:.2},{sceneX:10,sceneY:20,sceneWidth:1000,sceneHeight:500});
  assert.deepEqual(fitImage(box,200,200),{x:260,y:120,width:100,height:100});
  assert.deepEqual(topLeftTexture("a",{anchorX:.5}),{src:"a",anchorX:0,anchorY:0});
  assert.deepEqual(tileTopLeft({x:100,y:100,width:40,height:20,texture:{anchorX:.5,anchorY:.5}}),{x:80,y:90});
});
test("placement cleanup uses both investigation and evidence IDs",()=>{
  const a=wrap({investigationId:"a",evidenceId:"e"}),b=wrap({investigationId:"b",evidenceId:"e"}),c=wrap({investigationId:"a",evidenceId:"other"});
  assert.deepEqual(managedPlacements({tiles:{contents:[a,b,c]},notes:{contents:[b,a]}}, "a","e"),{Tile:[a],Note:[a]});
});

test("private journals accept creator GM ownership but never player or unknown grants",()=>{
  const gm={id:"gm",isGM:true},p={id:"p",isGM:false};
  const base={ownership:{default:0,gm:3},pages:{contents:[{ownership:{default:-1,gm:3},testUserPermission:()=>false}]},testUserPermission:()=>false};
  assert.ok(isPrivate(base,[p],[gm]));
  assert.ok(!isPrivate({...base,ownership:{...base.ownership,p:1}},[p],[gm]));
  assert.ok(!isPrivate({...base,ownership:{...base.ownership,unknown:3}},[p],[gm]));
  assert.ok(!isPrivate({...base,ownership:{default:2,gm:3}},[p],[gm]));
  assert.ok(!isPrivate({...base,pages:{contents:[{ownership:{default:-1,p:2},testUserPermission:()=>false}]}},[p],[gm]));
  assert.ok(!isPrivate({...base,testUserPermission:()=>true},[p],[gm]));
  assert.ok(!isPrivate(base,[p],[{id:"gm",isGM:false}]));
});
