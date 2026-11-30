import {test} from "node:test";
import assert from "node:assert/strict";
import * as svc from "../scripts/core/service.mjs";
import {getRecord} from "../scripts/core/records.mjs";
import {MODULE_ID,PLACE} from "../scripts/constants.mjs";
test("independent cases, explicit publication, stale edit protection and scoped withdrawal",async()=>{
  let seq=0;
  const docs=[],folders=[],events=[];
  const apply=(doc,patch)=>{
    for(const [key,value] of Object.entries(patch)){
      if(key==="ownership.default")doc.ownership.default=value;
      else if(key==="ownership"){
        assert.ok(Object.values(value).every(v=>Number.isInteger(v)&&v>=-1&&v<=3),"ownership must map IDs to numeric permission levels");
        doc.ownership={...doc.ownership,...structuredClone(value)};
      }
      else if(key.startsWith("ownership.-="))throw Error("v14 ownership schema rejects deletion operators");
      else if(key==="flags."+MODULE_ID+".record")doc.flags[MODULE_ID].record=structuredClone(value);
      else doc[key]=structuredClone(value);
    }
  };
  const mkPage=(data,entry)=>({...structuredClone(data),id:String(++seq),testUserPermission(u,n){
    const level=this.ownership[u.id]??this.ownership.default??-1;
    return (level===-1?(entry.ownership[u.id]??entry.ownership.default):level)>=n;
  }});
  const create=async data=>{
    const entry={...structuredClone(data),id:String(++seq),getFlag(ns,k){return this.flags?.[ns]?.[k];},testUserPermission(u,n){return (this.ownership[u.id]??this.ownership.default)>=n;},
      async update(p){apply(this,p);events.push(["update",this.id,this.ownership.default]);return this;},
      async updateEmbeddedDocuments(type,patches){for(const p of patches){const page=this.pages.contents.find(q=>q.id===p._id);const {_id,...rest}=p;apply(page,rest);}return [];},
      async createEmbeddedDocuments(type,items){for(const p of items)this.pages.contents.push(mkPage(p,this));},
      async deleteEmbeddedDocuments(type,ids){this.pages.contents=this.pages.contents.filter(p=>!ids.includes(p.id));},
      async delete(){events.push(["delete",this.id,this.ownership.default]);docs.splice(docs.indexOf(this),1);}
    };
    entry.ownership.gm=3; // Foundry assigns creator ownership
    entry.pages={contents:data.pages.map(p=>mkPage(p,entry))};docs.push(entry);return entry;
  };
  globalThis.foundry={utils:{randomID:()=>String(++seq)},documents:{JournalEntry:{create},Folder:{create:async data=>{const f={...data,id:String(++seq),getFlag(ns,k){return this.flags?.[ns]?.[k];}};folders.push(f);return f;}}}};
  const gm={id:"gm",isGM:true},player={id:"p",isGM:false};
  const scene={tiles:{contents:[]},notes:{contents:[]},async deleteEmbeddedDocuments(type,ids){events.push(["clear",type,ids]);const collection=type==="Tile"?this.tiles:this.notes;collection.contents=collection.contents.filter(d=>!ids.includes(d.id));}};
  globalThis.game={user:gm,users:{activeGM:gm,contents:[gm,player]},journal:{contents:docs},folders,scenes:{contents:[scene]}};
  const a=await svc.createInvestigation({name:"Same",gmNotes:"CASE SECRET"});
  const b=await svc.createInvestigation({name:"Same"});
  assert.equal(svc.listInvestigations().length,2);
  assert.equal(svc.getInvestigation(a.investigationId).name,"Same");
  const updated=await svc.saveInvestigation(a.investigationId,{name:"Renamed",gmNotes:"CASE SECRET"},a.revision);
  assert.equal(updated.revision,2);
  assert.equal(svc.getInvestigation(a.investigationId).name,"Renamed");
  const blocked=docs.find(j=>getRecord(j)?.investigationId===b.investigationId);
  blocked.ownership.p=2;
  assert.deepEqual(svc.listInvestigations().map(c=>c.investigationId),[a.investigationId]);
  assert.equal(svc.blockedPrivateRecords()[0].id,blocked.id);
  assert.throws(()=>svc.getInvestigation(b.investigationId));
  delete blocked.ownership.p;
  assert.equal(svc.listInvestigations().length,2);
  const d=await svc.saveEvidence(a.investigationId,null,{title:"Clue",description:"Original",gmNotes:"DRAFT SECRET"});
  const other=await svc.saveEvidence(b.investigationId,null,{title:"Clue",description:"Other"});
  assert.equal(svc.listEvidence(a.investigationId).length,1);
  await assert.rejects(svc.publishEvidence(b.investigationId,d.evidenceId,d.revision));
  const pub=await svc.publishEvidence(a.investigationId,d.evidenceId,d.revision);
  const pubB=await svc.publishEvidence(b.investigationId,other.evidenceId,other.revision);
  assert.equal(pub.ownership.default,2);
  assert.ok(!JSON.stringify(getRecord(pub)).includes("SECRET"));
  await assert.rejects(svc.publishEvidence(a.investigationId,d.evidenceId,d.revision));
  await svc.saveEvidence(a.investigationId,d.evidenceId,{...d,description:"New"},d.revision);
  assert.equal(getRecord(pub).description,"Original");
  await assert.rejects(svc.saveEvidence(a.investigationId,d.evidenceId,d,d.revision));
  const tile=(id,investigationId,evidenceId)=>({id,getFlag:(ns,k)=>ns===MODULE_ID&&k===PLACE?{investigationId,evidenceId}:null});
  scene.tiles.contents=[tile("a",a.investigationId,d.evidenceId),tile("b",b.investigationId,other.evidenceId),{id:"manual",getFlag:()=>undefined}];
  pub.ownership.p=2;
  pub.ownership.offline=3;
  pub.pages.contents[0].ownership.offline=2;
  pub.pages.contents[0].ownership.p=2;
  await svc.withdrawEvidence(a.investigationId,d.evidenceId);
  assert.equal(pub.ownership.default,0);assert.equal(pub.ownership.p,0);assert.equal(pub.pages.contents[0].ownership.p,0);assert.equal(pub.ownership.offline,0);
  assert.equal(pub.pages.contents[0].ownership.offline,0);
  assert.deepEqual(scene.tiles.contents.map(x=>x.id),["b","manual"]);
  assert.equal(pubB.ownership.default,2);assert.equal(svc.listEvidence(a.investigationId)[0].hasSnapshot,false);
  assert.equal(svc.listEvidence(a.investigationId)[0].description,"New");
  assert.ok(events.findIndex(e=>e[0]==="update"&&e[1]===pub.id&&e[2]===0)<events.findIndex(e=>e[0]==="clear"));
  const revised=svc.listEvidence(a.investigationId)[0];
  const republished=await svc.publishEvidence(a.investigationId,d.evidenceId,revised.revision);
  assert.notEqual(republished.id,pub.id);
  await svc.withdrawEvidence(a.investigationId,d.evidenceId);
  assert.equal(svc.listEvidence(a.investigationId)[0].hasSnapshot,false);
  const exported=svc.exportCasePackage(b.investigationId);
  assert.equal(exported.evidence.length,1);
  const imported=await svc.importCasePackage(exported);
  assert.notEqual(imported.investigationId,b.investigationId);
  assert.equal(svc.listEvidence(imported.investigationId)[0].published,false);
  assert.equal(svc.listEvidence(imported.investigationId)[0].description,"Other");
  assert.notEqual(svc.listEvidence(imported.investigationId)[0].evidenceId,other.evidenceId);
  assert.equal(pubB.ownership.default,2);
  // Test private plans with no scene, then create a simulated Foundry board.
  const planned=await svc.createInvestigation({name:"Planned case",gmNotes:"secret case"});
  const pc=planned.investigationId,clue=await svc.saveEvidence(pc,null,{title:"Reserved clue",gmNotes:"secret clue"});
  const later=await svc.saveEvidence(pc,null,{title:"Later clue"});
  await svc.assignPrivatePosition(pc,"slot-1",clue.evidenceId);
  await svc.assignPrivatePosition(pc,"slot-2",later.evidenceId);
  await svc.savePrivateSubject(pc,{name:"Secret subject"});
  assert.equal(svc.boardStatus(pc).slots[0].reserved,true);
  assert.equal(svc.boardStatus(pc).sceneId,null);
  assert.equal(svc.getInvestigation(pc).board.subject,undefined);
  assert.equal(svc.listEvidence(pc).every(e=>!e.published),true);
  await assert.rejects(svc.assignPrivatePosition(pc,"slot-99",clue.evidenceId));
  await assert.rejects(svc.assignPrivatePosition(pc,"slot-3",other.evidenceId));
  const prepared=svc.exportCasePackage(pc);
  assert.equal(prepared.board.placements.length,2);
  assert.equal(prepared.board.subject.name,"Secret subject");
  const importedPlan=await svc.importCasePackage(prepared);
  assert.equal(svc.boardStatus(importedPlan.investigationId).slots[0].reserved,true);
  assert.notEqual(svc.boardStatus(importedPlan.investigationId).slots[0].plannedEvidenceId,clue.evidenceId);
  const publishedBeforeScene=await svc.publishEvidence(pc,clue.evidenceId,clue.revision);
  assert.equal(publishedBeforeScene.ownership.default,2);
  assert.ok(!JSON.stringify(getRecord(publishedBeforeScene)).includes("secret"));
  globalThis.Image=class{set src(value){this.naturalWidth=100;this.naturalHeight=100;queueMicrotask(()=>this.onload());}};
  foundry.documents.Scene={create:async data=>{
    const sc={...data,id:"board-test",initialLevel:{id:"level",elevation:{bottom:0}},tiles:{contents:[]},notes:{contents:[]},drawings:{contents:[]},
      getFlag(ns,k){return this.flags?.[ns]?.[k];},
      getDimensions(){return {sceneX:0,sceneY:0,sceneWidth:1672,sceneHeight:941};},
      async createEmbeddedDocuments(type,items){const col={Tile:this.tiles,Note:this.notes,Drawing:this.drawings}[type];for(const item of items)col.contents.push({...structuredClone(item),id:String(++seq),getFlag(ns,k){return this.flags?.[ns]?.[k];}});},
      async deleteEmbeddedDocuments(type,ids){const col={Tile:this.tiles,Note:this.notes,Drawing:this.drawings}[type];col.contents=col.contents.filter(x=>!ids.includes(x.id));}
    };game.scenes.contents.push(sc);return sc;
  }};
  const sc=await svc.createBoard(pc);
  const placed=()=>sc.tiles.contents.map(x=>x.getFlag(MODULE_ID,PLACE)?.evidenceId).filter(Boolean);
  assert.deepEqual(placed(),[clue.evidenceId]);
  assert.ok(!JSON.stringify(sc).includes("Secret subject"));
  await svc.repairBoard(pc);
  assert.deepEqual(placed(),[clue.evidenceId]);
  await assert.rejects(svc.assignPrivatePosition(pc,"slot-1",later.evidenceId));
  await assert.rejects(svc.placeEvidence(pc,"slot-2",clue.evidenceId));
  await svc.publishEvidence(pc,later.evidenceId,later.revision);
  assert.deepEqual(new Set(placed()),new Set([clue.evidenceId,later.evidenceId]));
  await svc.withdrawEvidence(pc,later.evidenceId);
  assert.deepEqual(placed(),[clue.evidenceId]);
  assert.equal(svc.boardStatus(pc).slots[1].reserved,true);
  await svc.publishEvidence(pc,later.evidenceId,later.revision);
  assert.ok(placed().includes(later.evidenceId));
  await svc.clearPlacement(pc,"slot-2");
  await svc.repairBoard(pc);
  assert.deepEqual(placed(),[clue.evidenceId]);
  assert.equal(svc.boardStatus(pc).slots[1].reserved,false);
  assert.equal(svc.listEvidence(pc).find(e=>e.evidenceId===later.evidenceId).published,true);
  await svc.clearPrivatePosition(pc,"slot-1");
  assert.deepEqual(placed(),[clue.evidenceId]);
  await svc.setSubject(pc,{name:"Public subject"});
  assert.ok(sc.drawings.contents.some(x=>x.text==="Public subject"));
  game.user=player;
  await assert.rejects(svc.assignPrivatePosition(pc,"slot-3",clue.evidenceId));
  assert.throws(()=>svc.listInvestigations());
  await assert.rejects(svc.createInvestigation({name:"Unauthorized"}));
});
