import {MODULE_ID,KINDS,LEVEL,PLACE} from "../constants.mjs";
import {getRecord} from "./records.mjs";
import {BOARD} from "../board/scene.mjs";
import {isPublished} from "./permissions.mjs";
export function readableSnapshot(entry,user){
  if(!user||!entry?.testUserPermission?.(user,LEVEL.observer))return false;
  return isPublished(entry,[user])&&getRecord(entry)?.kind===KINDS.snapshot;
}
export function accessibleBoards(scenes,user){
  if(!user)return [];
  return Array.from(scenes).filter(s=>{
    if(!s.getFlag?.(MODULE_ID,BOARD))return false;
    return user.isGM||s.active===true||(s.navigation===true&&s.testUserPermission?.(user,LEVEL.limited)===true);
  });
}
export function playerEvidence(entries,scenes,user,caseId=""){
  const visible=accessibleBoards(scenes,user);
  const placed=new Set();
  for(const scene of visible)for(const note of scene.notes?.contents??[]){
    const p=note.getFlag?.(MODULE_ID,PLACE);
    if(p?.investigationId===scene.getFlag(MODULE_ID,BOARD)&&p.journalId===note.entryId)placed.add(p.journalId);
  }
  return Array.from(entries).filter(j=>readableSnapshot(j,user)).map(j=>{
    const r=getRecord(j);
    return {id:j.id,caseId:r.investigationId,title:r.title,image:r.image??"",description:r.description??"",values:r.values??{},templateId:r.templateId??"generic",placed:placed.has(j.id)};
  }).filter(r=>!caseId||r.caseId===caseId).sort((a,b)=>a.title.localeCompare(b.title));
}
export function matchEvidence(record,query,filter="all"){
  const q=String(query??"").trim().toLocaleLowerCase();
  return (filter==="all"||(filter==="placed"?record.placed:!record.placed))&&[record.title,record.description,record.templateId,...Object.values(record.values??{})].join(" ").toLocaleLowerCase().includes(q);
}
