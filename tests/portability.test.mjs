import {test} from "node:test";
import assert from "node:assert/strict";
import {FORMAT,validateCasePackage,parseCasePackage,encodeCasePackage} from "../scripts/core/portability.mjs";
const sample=()=>({format:FORMAT,version:1,case:{name:"Missing parcel",gmNotes:"private"},evidence:[{key:"parcel",title:"Receipt",templateId:"ledger",values:{field1:"Merchant"},gmNotes:"secret",image:"modules/gg-investigation-board/assets/evidence/ledger.webp"}],board:{subject:{name:"Parcel"},placements:[{slot:"slot-1",evidenceKey:"parcel"}]}});
test("normalizes portable cases",()=>{
 const x=parseCasePackage(JSON.stringify(sample()));
 assert.equal(x.evidence[0].values.field1,"Merchant");
 assert.equal(x.board.placements[0].evidenceKey,"parcel");
 assert.equal(x.case.gmNotes,"private");
});
test("rejects invalid references, permissions, versions and unsafe artwork",()=>{
 for(const mutate of [x=>x.version=2,x=>x.evidence.push(x.evidence[0]),x=>x.board.placements[0].evidenceKey="missing",x=>x.board.placements.push(x.board.placements[0]),x=>x.board.placements[0].slot="slot-99",x=>x.evidence[0].published=true,x=>x.case.ownership={default:3},x=>x.evidence[0].image="javascript:alert(1)",x=>x.evidence[0].templateId="unknown",x=>x.evidence[0].title="x".repeat(161)]){
  const x=sample();mutate(x);assert.throws(()=>validateCasePackage(x));
 }
});
test("exports drafts and remaps placement references without world IDs or access state",()=>{
 const x=encodeCasePackage({name:"Case",investigationId:"world-id",board:{sceneId:"scene-id",placements:[{slot:"slot-1",evidenceId:"draft-id"}]}},[{...sample().evidence[0],evidenceId:"draft-id",published:true}]);
 assert.equal(x.board.placements[0].evidenceKey,x.evidence[0].key);
 assert.ok(!/world-id|scene-id|draft-id|published/.test(JSON.stringify(x)));
 assert.equal(x.evidence[0].gmNotes,"secret");
});
