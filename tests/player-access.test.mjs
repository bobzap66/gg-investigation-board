import {test} from "node:test";
import assert from "node:assert/strict";
import {MODULE_ID,FLAG,PLACE} from "../scripts/constants.mjs";
import {BOARD} from "../scripts/board/scene.mjs";
import {readableSnapshot,accessibleBoards,playerEvidence,matchEvidence} from "../scripts/core/player-access.mjs";
const user={id:"p",isGM:false};
const entry=(id,kind,caseId,allowed=true,pageAllowed=true)=>({id,ownership:{default:kind==="snapshot"?2:0},getFlag:(ns,k)=>ns===MODULE_ID&&k===FLAG?{kind,investigationId:caseId,title:id,description:"Visible",templateId:"generic",values:{field1:"letter"},gmNotes:"NEVER"}:undefined,testUserPermission:()=>allowed,pages:{contents:[{testUserPermission:()=>pageAllowed}]}});
const scene=(id,caseId,nav,permission,active=false,notes=[])=>({id,navigation:nav,active,testUserPermission:()=>permission,getFlag:(ns,k)=>ns===MODULE_ID&&k===BOARD?caseId:undefined,notes:{contents:notes}});
test("player evidence browser excludes drafts, restricted journals and restricted pages",()=>{
  const yes=entry("yes","snapshot","a"),no=entry("no","snapshot","a",false),page=entry("page","snapshot","a",true,false),draft=entry("draft","draft","a"),other=entry("other","snapshot","b");
  assert.equal(readableSnapshot(draft,user),false);
  const result=playerEvidence([yes,no,page,draft,other],[],user,"a");
  assert.deepEqual(result.map(r=>r.id),["yes"]);assert.ok(!JSON.stringify(result).includes("NEVER"));
  assert.ok(matchEvidence(result[0],"letter"));assert.ok(!matchEvidence(result[0],"letter","placed"));
});
test("scene navigation only exposes accessible or active boards",()=>{
  const a=scene("a","a",true,true),b=scene("b","b",false,true),c=scene("c","c",true,false),d=scene("d","d",false,false,true);
  assert.deepEqual(accessibleBoards([a,b,c,d],user).map(s=>s.id),["a","d"]);
});
test("board placement status derives only from accessible scene notes",()=>{
  const n={entryId:"yes",getFlag:()=>({investigationId:"a",journalId:"yes"})},yes=entry("yes","snapshot","a");
  assert.equal(playerEvidence([yes],[scene("a","a",true,true,false,[n])],user)[0].placed,true);
  assert.equal(playerEvidence([yes],[scene("a","a",false,false,false,[n])],user)[0].placed,false);
});
