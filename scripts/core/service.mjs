import {validateCasePackage,encodeCasePackage} from "./portability.mjs";
import {collectArtworkReferences,checkArtwork} from "./artwork-diagnostic.mjs";
import {encodeBackup,validateBackup,isBackup,privatePreparation,playerRecordHTML} from "./backup.mjs";
import {MODULE_ID,FLAG,KINDS,LEVEL,PLACE} from "../constants.mjs";
import {caseData,draftData,snapshotData,journalData,getRecord,byCase,matchingSnapshots} from "./records.mjs";
import {requireGM,requireWriter,isPrivate,isPublished,revoke} from "./permissions.mjs";
import {clearEvidencePlacements} from "../board/placement.mjs";
import {ROOT} from "../constants.mjs";
import {safeImage} from "./records.mjs";
import {templateImage,themeFor,layoutForTheme} from "./catalog.mjs";
import {getLayout} from "../board/layouts.mjs";
import {BOARD,boardSceneName,makeBoardData,resolveBoard,syncSceneTheme,clearRegion,renderEvidence,renderSubject} from "../board/scene.mjs";
let busy=false;
const entries=()=>game.journal.contents;
const players=()=>game.users.contents.filter(u=>!u.isGM);
const gms=()=>game.users.contents.filter(u=>u.isGM);
const isSafePrivate=entry=>!!entry&&isPrivate(entry,players(),gms());
const newId=()=>foundry.utils.randomID(24);
async function exclusive(fn){
  requireWriter();
  if(busy)throw Error("Another investigation operation is running.");
  busy=true;try{return await fn();}finally{busy=false;}
}
function privateDocument(entry){
  if(!isSafePrivate(entry))throw Error("Private record unavailable or ownership has changed. Restore private permissions first.");
  return entry;
}
function one(docs,label){
  if(docs.length!==1)throw Error(label+" not found or duplicate records exist.");
  return docs[0];
}
function caseDoc(id){return privateDocument(one(byCase(entries(),id,KINDS.case),"Investigation"));}
function draftDoc(caseId,evidenceId){caseDoc(caseId);return privateDocument(one(byCase(entries(),caseId,KINDS.draft).filter(d=>getRecord(d).evidenceId===evidenceId),"Evidence draft"));}
async function folder(name){
  return game.folders.find(f=>f.type==="JournalEntry"&&!f.folder&&f.getFlag(MODULE_ID,"folderRole")===name) ??
    await foundry.documents.Folder.create({name:"Investigation Board — "+name,type:"JournalEntry",flags:{[MODULE_ID]:{folderRole:name}}});
}
async function create(record,role){
  const f=await folder(role);
  const entry=await foundry.documents.JournalEntry.create(journalData(record,f.id));
  if(!entry)throw Error("Could not create journal.");
  return entry;
}
async function updatePrivate(entry,record){
  // Flags are authoritative; synchronize managed journal pages without deleting user-added pages.
  const data=journalData(record,entry.folder?.id??null);
  const pages=entry.pages.contents;
  const updates=[],missing=[];
  for(const p of data.pages){
    const old=pages.find(q=>q.name===p.name&&q.type===p.type);
    if(old)updates.push({...p,_id:old.id});else missing.push(p);
  }
  if(updates.length)await entry.updateEmbeddedDocuments("JournalEntryPage",updates);
  if(missing.length)await entry.createEmbeddedDocuments("JournalEntryPage",missing);
  await entry.update({name:data.name,["flags."+MODULE_ID+"."+FLAG]:record});
  return entry;
}
function checkRevision(record,expected){
  if(record.revision!==expected)throw Error("This record has changed. Refresh before saving.");
}
export function listInvestigations({includeArchived=false}={}){
  requireGM();
  return entries().filter(d=>getRecord(d)?.kind===KINDS.case&&isSafePrivate(d)).map(d=>getRecord(d)).filter(c=>includeArchived||c.archived!==true).sort((a,b)=>a.name.localeCompare(b.name));
}
export async function setInvestigationArchived(id,archived,expected){return exclusive(async()=>{
  const entry=caseDoc(id),record=getRecord(entry);checkRevision(record,expected);
  if(typeof archived!=="boolean")throw Error("Archive state must be true or false.");
  if((record.archived===true)===archived)return record;
  await entry.update({["flags."+MODULE_ID+"."+FLAG]:{...record,archived,revision:record.revision+1}});
  return getRecord(entry);
});}
// Never expose or modify blocked records; let the GM open the remaining manager.
export function blockedPrivateRecords(){
  requireGM();
  return entries().filter(d=>[KINDS.case,KINDS.draft].includes(getRecord(d)?.kind)&&!isSafePrivate(d)).map(d=>({id:d.id,name:d.name}));
}
export function getInvestigation(id){requireGM();return getRecord(caseDoc(id));}
export function listEvidence(caseId){
  requireGM();caseDoc(caseId);
  return byCase(entries(),caseId,KINDS.draft).filter(isSafePrivate).map(d=>{
    const record=getRecord(privateDocument(d)), snapshots=matchingSnapshots(entries(),caseId,record.evidenceId);
    const snapshot=snapshots[0];
    const visible=snapshots.length===1&&isPublished(snapshot,players());
    return {...record,published:visible,hasSnapshot:!!snapshot,publicationIssue:!!snapshot&&!visible,stale:visible&&getRecord(snapshot).sourceRevision!==record.revision};
  }).sort((a,b)=>a.title.localeCompare(b.title));
}
export async function createInvestigation(raw){return exclusive(async()=>getRecord(await create(caseData(newId(),raw),"Private records")));}
export async function saveInvestigation(id,raw,expected){return exclusive(async()=>{
  const entry=caseDoc(id), old=getRecord(entry);checkRevision(old,expected);
  const record=getRecord(await updatePrivate(entry,caseData(id,raw,old)));
  try{const scene=boardScene(id);if(scene)await syncBoardName(scene,record);}catch(e){console.warn(MODULE_ID,"Case saved; board name could not be synchronized.",e);return {...record,boardNameWarning:true};}
  return record;
});}
export async function saveEvidence(caseId,evidenceId,raw,expected){return exclusive(async()=>{
  caseDoc(caseId);
  if(!evidenceId)return getRecord(await create(draftData(caseId,newId(),raw),"Private records"));
  const entry=draftDoc(caseId,evidenceId),old=getRecord(entry);checkRevision(old,expected);
  return getRecord(await updatePrivate(entry,draftData(caseId,evidenceId,raw,old.revision+1)));
});}
async function publishCore(caseId,evidenceId,expected){
  const draft=getRecord(draftDoc(caseId,evidenceId));
  checkRevision(draft,expected);
  if(matchingSnapshots(entries(),caseId,evidenceId).length)throw Error("A snapshot already exists. Withdraw it first.");
  const entry=await create(snapshotData(draft),"Discovered evidence");
  // Create all pages while private; grant player access only to the whitelisted snapshot.
  if(matchingSnapshots(entries(),caseId,evidenceId).length!==1)throw Error("Conflicting publications. Withdraw before retrying.");
  await entry.update({"ownership.default":LEVEL.observer});
  return entry;
}
export async function publishEvidence(caseId,evidenceId,expected){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c),scene=boardScene(caseId);
  const plans=(state.board.plannedPlacements??[]).filter(p=>p.evidenceId===evidenceId);
  if(scene)for(const p of plans)validatePlan(state.board,p.slot,evidenceId);
  const entry=await publishCore(caseId,evidenceId,expected);
  if(scene&&plans.length){
    try{await projectPlans(c,scene,plans,entry);}catch(e){throw Error("Evidence published; planned placement incomplete. Repair Board to retry. "+e.message);}
  }
  return entry;
});}
export async function withdrawEvidence(caseId,evidenceId){return exclusive(async()=>{
  draftDoc(caseId,evidenceId);
  const snapshots=matchingSnapshots(entries(),caseId,evidenceId);
  for(const entry of snapshots){
    await revoke(entry);
    if(!isSafePrivate(entry))throw Error("Evidence access could not be fully revoked. Check ownership of the published journal and its pages, then retry withdrawal.");
  }
  const c=caseDoc(caseId), state=getRecord(c);
  const placements=(state.board.placements??[]).filter(p=>p.evidenceId!==evidenceId);
  if(placements.length!==(state.board.placements??[]).length)await saveBoard(c,{...state.board,placements});
  await clearEvidencePlacements(game.scenes.contents,caseId,evidenceId);
  for(const entry of snapshots)await entry.delete();
});}
export async function openPublished(caseId,evidenceId){
  requireGM();draftDoc(caseId,evidenceId);
  const entry=one(matchingSnapshots(entries(),caseId,evidenceId),"Published journal");
  if(!isPublished(entry,players()))throw Error("Publication is incomplete or permissions were changed.");
  return entry.sheet.render({force:true});
}

function boardScene(caseId){caseDoc(caseId);return resolveBoard(game.scenes.contents,caseId);}
// Native Scene.name is not a GM-only field. Preserve the public name for shared scenes.
function potentiallyPublic(scene){
  const gmIds=new Set(gms().map(u=>u.id));
  return !!(scene.active||scene.navigation||Object.entries(scene.ownership??{}).some(([id,n])=>n>LEVEL.none&&(id==="default"||!gmIds.has(id))));
}
function boardPublicName(scene){
  return scene?.navName|| (scene&&potentiallyPublic(scene)?scene.name:"Investigation Board") || "Investigation Board";
}
async function syncBoardName(scene,record){
  const publicName=boardPublicName(scene);
  const name=boardSceneName(potentiallyPublic(scene)?publicName:record.name);
  const patch={};
  if(scene.name!==name)patch.name=name;
  if(!scene.navName)patch.navName=publicName;
  if(Object.keys(patch).length)await scene.update(patch);
}
export function boardStatus(caseId){
  requireGM();const c=getRecord(caseDoc(caseId)),scene=boardScene(caseId),layout=getLayout(c.board.layoutId);
  const records=listEvidence(caseId);
  return {themeId:c.board.themeId??"fantasy",sceneId:scene?.id??null,shared:scene?.navigation===true&&scene?.ownership?.default>=LEVEL.observer,publicName:boardPublicName(scene),sceneName:scene?.name??"",slots:layout.slots.map((s,i)=>{
    const p=c.board.placements?.find(x=>x.slot===s.id),plan=c.board.plannedPlacements?.find(x=>x.slot===s.id),chosen=p??plan;
    return {id:s.id,occupied:!!chosen,reserved:!!plan,plannedEvidenceId:plan?.evidenceId??"",label:"Position "+(i+1)+(chosen?" — "+(p?"":"Reserved: ")+(records.find(r=>r.evidenceId===chosen.evidenceId)?.title??"missing evidence"):" — empty")+(p&&plan?" (reserved)":"")};
  }),subject:c.board.subject??{},plannedSubject:c.board.plannedSubject??c.board.subject??{}};
}
async function saveBoard(entry,board){
  const old=getRecord(entry);
  await entry.update({["flags."+MODULE_ID+"."+FLAG]:{...old,revision:old.revision+1,board}});
}
export async function createBoard(caseId){return exclusive(async()=>{
  const entry=caseDoc(caseId),state=getRecord(entry);
  let scene=boardScene(caseId);
  if(!scene)scene=await foundry.documents.Scene.create(makeBoardData(caseId,state.name,state.board.themeId));
  if(!scene)throw Error("Could not create board.");
  await syncBoardName(scene,state);
  await syncSceneTheme(scene,state.board.themeId);
  if(state.board.sceneId!==scene.id)await saveBoard(entry,{...state.board,sceneId:scene.id});
  await projectPendingPlans(entry,scene);
  return scene;
});}
export async function viewBoard(caseId){
  requireGM();const scene=boardScene(caseId);if(!scene)throw Error("Create a board first.");return scene.view();
}
function publishedEntry(caseId,evidenceId){
  const entry=one(matchingSnapshots(entries(),caseId,evidenceId),"Published evidence");
  if(!isPublished(entry,players()))throw Error("Only published evidence can be placed.");
  return entry;
}
function renderRecord(entry){const record=getRecord(entry);return {...record,image:record.image||templateImage(record.templateId??"generic")};}
function validateSlot(board,slot){if(!getLayout(board.layoutId).slots.some(s=>s.id===slot))throw Error("Invalid evidence position.");}
function validatePlan(board,slot,evidenceId){
  validateSlot(board,slot);
  const p=board.placements?.find(x=>x.slot===slot);
  if(p&&p.evidenceId!==evidenceId)throw Error("Position contains another clue. Clear the board position first.");
}
function validateManual(board,slot,evidenceId){
  validateSlot(board,slot);
  const p=board.plannedPlacements?.find(x=>x.slot===slot);
  if(p&&p.evidenceId!==evidenceId)throw Error("Position reserved for another clue. Clear the private assignment first.");
}
export async function assignPrivatePosition(caseId,slot,evidenceId){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c);
  draftDoc(caseId,evidenceId);validatePlan(state.board,slot,evidenceId);
  await saveBoard(c,{...state.board,plannedPlacements:[...(state.board.plannedPlacements??[]).filter(p=>p.slot!==slot),{slot,evidenceId}]});
});}
export async function clearPrivatePosition(caseId,slot){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c);validateSlot(state.board,slot);
  await saveBoard(c,{...state.board,plannedPlacements:(state.board.plannedPlacements??[]).filter(p=>p.slot!==slot)});
});}
async function projectPlans(c,scene,plans,pub){
  if(!isPublished(pub,players()))throw Error("Only published evidence can be placed.");
  const state=getRecord(c),evidenceId=getRecord(pub).evidenceId;
  for(const p of plans){validatePlan(state.board,p.slot,evidenceId);validateManual(state.board,p.slot,evidenceId);}
  const slots=new Set(plans.map(p=>p.slot));
  // Save all intended placements before rendering, so repair can retry any failure.
  await saveBoard(c,{...state.board,placements:[...(state.board.placements??[]).filter(p=>!slots.has(p.slot)),...plans.map(p=>({slot:p.slot,evidenceId}))]});
  for(const p of plans)await renderEvidence(scene,state.investigationId,p.slot,pub,renderRecord(pub),state.board.layoutId);
}
async function projectPendingPlans(c,scene){
  const state=getRecord(c);
  const pending=(state.board.plannedPlacements??[]).filter(p=>!state.board.placements?.some(x=>x.slot===p.slot));
  for(const evidenceId of new Set(pending.map(p=>p.evidenceId))){
    let pub;
    try{draftDoc(state.investigationId,evidenceId);pub=publishedEntry(state.investigationId,evidenceId);}catch{continue;}
    await projectPlans(c,scene,pending.filter(p=>p.evidenceId===evidenceId),pub);
  }
}
async function placeCore(c,scene,slot,evidenceId,pub){
  const state=getRecord(c);validateManual(state.board,slot,evidenceId);
  await saveBoard(c,{...state.board,placements:[...(state.board.placements??[]).filter(p=>p.slot!==slot),{slot,evidenceId}]});
  await renderEvidence(scene,state.investigationId,slot,pub,renderRecord(pub),state.board.layoutId);
}
export async function placeEvidence(caseId,slot,evidenceId){return exclusive(async()=>{
  const c=caseDoc(caseId),scene=boardScene(caseId);
  if(!scene)throw Error("Create a board first.");
  draftDoc(caseId,evidenceId);
  await placeCore(c,scene,slot,evidenceId,publishedEntry(caseId,evidenceId));
});}
export async function clearPlacement(caseId,slot){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c),scene=boardScene(caseId);
  if(!scene)throw Error("Create a board first.");
  if(!getLayout(state.board.layoutId).slots.some(s=>s.id===slot))throw Error("Invalid evidence position.");
  await saveBoard(c,{...state.board,placements:(state.board.placements??[]).filter(p=>p.slot!==slot),plannedPlacements:(state.board.plannedPlacements??[]).filter(p=>p.slot!==slot)});
  await clearRegion(scene,caseId,slot);
});}
function normalizeSubject(raw){return {name:String(raw.name??"").trim().slice(0,80),image:safeImage(raw.image)};}
export async function savePrivateSubject(caseId,raw){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c);
  await saveBoard(c,{...state.board,plannedSubject:normalizeSubject(raw)});
});}
export async function setSubject(caseId,raw){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c),scene=boardScene(caseId);
  if(!scene)throw Error("Create a board first.");
  const subject=normalizeSubject(raw);
  await saveBoard(c,{...state.board,subject,plannedSubject:subject});
  await renderSubject(scene,caseId,subject,state.board.layoutId);
});}
async function repairBoardCore(c,scene){
  const caseId=getRecord(c).investigationId;
  await syncBoardName(scene,getRecord(c));
  await syncSceneTheme(scene,getRecord(c).board.themeId);
  await projectPendingPlans(c,scene);
  const state=getRecord(c);
  let count=0,skipped=0;
  for(const slot of getLayout(state.board.layoutId).slots){
    const p=state.board.placements?.find(x=>x.slot===slot.id);
    if(!p){await clearRegion(scene,caseId,slot.id);continue;}
    let pub;
    try{pub=publishedEntry(caseId,p.evidenceId);}catch{await clearRegion(scene,caseId,slot.id);skipped++;continue;}
    await renderEvidence(scene,caseId,slot.id,pub,renderRecord(pub),state.board.layoutId);count++;
  }
  await renderSubject(scene,caseId,state.board.subject,state.board.layoutId);
  return {count,skipped};
}
export async function repairBoard(caseId){return exclusive(async()=>{
  const c=caseDoc(caseId),scene=boardScene(caseId);
  if(!scene)throw Error("Create a board first.");
  return repairBoardCore(c,scene);
});}
export async function switchTheme(caseId,themeId,expected){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c);checkRevision(state,expected);
  const target=themeFor(themeId),layoutId=layoutForTheme(themeId),scene=boardScene(caseId);
  const slots=new Set(getLayout(layoutId).slots.map(s=>s.id));
  if([...(state.board.placements??[]),...(state.board.plannedPlacements??[])].some(p=>!slots.has(p.slot)))throw Error("A board position does not exist in the destination theme.");
  if(scene&&(scene.width!==target.width||scene.height!==target.height))throw Error("Restore the original board dimensions before switching themes.");
  await saveBoard(c,{...state.board,themeId,layoutId});
  if(scene)try{await repairBoardCore(c,scene);}catch(e){throw Error("Theme saved; board refresh incomplete. Use Repair Board to retry. "+e.message);}
  return getRecord(c);
});}

export async function shareBoard(caseId,rawName){return exclusive(async()=>{
  const scene=boardScene(caseId);
  if(!scene)throw Error("Create a board first.");
  const name=String(rawName??"").trim().slice(0,100);
  if(!name)throw Error("Enter a player-facing board name.");
  await scene.update({name:boardSceneName(name),navName:name,navigation:true,"ownership.default":LEVEL.observer});
});}
export async function publishAndPlace(caseId,slot,evidenceId,expected){return exclusive(async()=>{
  const c=caseDoc(caseId),state=getRecord(c),scene=boardScene(caseId);
  if(!scene)throw Error("Create a board first.");
  if(state.board.plannedPlacements?.some(p=>p.evidenceId===evidenceId))throw Error("This clue has private assignments. Use Publish saved draft or clear the assignments first.");
  validateManual(state.board,slot,evidenceId);
  const entry=await publishCore(caseId,evidenceId,expected);
  try{await placeCore(c,scene,slot,evidenceId,entry);}catch(e){throw Error("Evidence published; placement incomplete. Refresh and repair or place manually. "+e.message);}
});}

export async function diagnoseArtwork(caseId,options={}){
  requireGM();
  const c=getRecord(caseDoc(caseId));
  const allDrafts=byCase(entries(),caseId,KINDS.draft),drafts=allDrafts.filter(isSafePrivate).map(getRecord);
  const allSnapshots=byCase(entries(),caseId,KINDS.snapshot),snapshots=allSnapshots.filter(d=>isPublished(d,players())).map(getRecord);
  const result=await checkArtwork(collectArtworkReferences(c,drafts,snapshots),options);
  return {...result,excluded:allDrafts.length-drafts.length+allSnapshots.length-snapshots.length};
}
export function exportCasePackage(caseId){
  requireGM();const c=getRecord(caseDoc(caseId));
  const drafts=byCase(entries(),caseId,KINDS.draft).map(d=>getRecord(privateDocument(d)));
  if(new Set(drafts.map(d=>d.evidenceId)).size!==drafts.length)throw Error("Duplicate evidence records; repair before exporting.");
  return encodeCasePackage(c,drafts);
}
export function exportInvestigationBackup(caseId){
  requireGM();
  const c=getRecord(caseDoc(caseId)),drafts=byCase(entries(),caseId,KINDS.draft).map(d=>getRecord(privateDocument(d)));
  if(new Set(drafts.map(d=>d.evidenceId)).size!==drafts.length)throw Error("Duplicate drafts; repair before backup.");
  const snapshots=byCase(entries(),caseId,KINDS.snapshot);
  if(snapshots.some(d=>!isPublished(d,players())))throw Error("Incomplete publication; withdraw or repair before backup.");
  const scene=boardScene(caseId);
  return encodeBackup(c,drafts,snapshots.map(getRecord),scene?{shared:scene.navigation===true&&scene.ownership?.default>=LEVEL.observer,publicName:boardPublicName(scene).slice(0,100)}:null);
}
export function exportPlayerRecord(caseId){
  requireGM();caseDoc(caseId);
  const snapshots=byCase(entries(),caseId,KINDS.snapshot).filter(d=>isPublished(d,players()));
  // Fail closed for conflicting publications, even if only one of them is readable.
  const records=snapshots.filter(d=>matchingSnapshots(entries(),caseId,getRecord(d).evidenceId).length===1).map(getRecord).sort((a,b)=>a.title.localeCompare(b.title));
  return playerRecordHTML(records);
}
async function importCaseCore(raw,{restoreProgress=false}={}){
  const backup=isBackup(raw)?validateBackup(raw):null;
  if(restoreProgress&&!backup)throw Error("Progress restoration requires a backup package.");
  const progress=restoreProgress?backup.progress:null;
  const data=backup?(progress?backup.preparation:privatePreparation(backup)):validateCasePackage(raw),caseId=newId(),ids=new Map(),created=[];
  let scene=null;
  try{
    for(const e of data.evidence)ids.set(e.key,newId());
    const record=caseData(caseId,data.case);
    record.archived=progress?.archived===true;
    record.board={...record.board,themeId:data.board.themeId,layoutId:data.board.layoutId,plannedSubject:data.board.subject,
      plannedPlacements:data.board.placements.map(p=>({slot:p.slot,evidenceId:ids.get(p.evidenceKey)})),
      ...(progress?{subject:progress.subject,placements:progress.placements.map(p=>({slot:p.slot,evidenceId:ids.get(p.evidenceKey)}))}:{})};
    const caseEntry=await create(record,"Private records");created.push(caseEntry);privateDocument(caseEntry);
    for(const e of data.evidence){
      const revision=progress?.snapshots.find(p=>p.key===e.key)?.stale?2:1;
      const doc=await create(draftData(caseId,ids.get(e.key),e,revision),"Private records");created.push(doc);privateDocument(doc);
    }
    if(progress){
      // Prepare all snapshots privately first; use exact old published contents, never the revised draft.
      const pubs=[];
      for(const p of progress.snapshots){
        const snapshot=snapshotData(draftData(caseId,ids.get(p.key),p,1));
        const doc=await create(snapshot,"Discovered evidence");created.push(doc);privateDocument(doc);pubs.push(doc);
      }
      if(progress.boardCreated){
        scene=await foundry.documents.Scene.create(makeBoardData(caseId,record.name,record.board.themeId));
        if(!scene)throw Error("Could not restore board.");
        await saveBoard(caseEntry,{...getRecord(caseEntry).board,sceneId:scene.id});
      }
      if(scene){
        // Stage the exact projection while the new scene and journals are still private.
        // Do not project any pending reservations or private subject plans.
        const state=getRecord(caseEntry);
        for(const p of state.board.placements){
          const pub=one(pubs.filter(d=>getRecord(d).evidenceId===p.evidenceId),"Restored snapshot");
          await renderEvidence(scene,caseId,p.slot,pub,renderRecord(pub),state.board.layoutId);
        }
        await renderSubject(scene,caseId,state.board.subject,state.board.layoutId);
      }
      // Explicit progress restore grants standard observer access, not source-world user IDs.
      for(const doc of pubs){
        await doc.update({"ownership.default":LEVEL.observer});
        if(!isPublished(doc,players()))throw Error("Could not restore publication permissions.");
      }
      if(scene){
        if(progress.shared)await scene.update({name:boardSceneName(progress.publicName),navName:progress.publicName,navigation:true,"ownership.default":LEVEL.observer});
        else if(progress.publicName)await scene.update({navName:progress.publicName});
      }
    }
    return getRecord(caseEntry);
  }catch(error){
    const failures=[];
    for(const doc of created.filter(d=>getRecord(d)?.kind===KINDS.snapshot))try{await revoke(doc);if(!isSafePrivate(doc))throw Error("access remains");}catch{failures.push("revoke "+doc.id);}
    if(scene)try{await scene.delete();}catch{failures.push("scene "+scene.id);}
    for(const doc of created.reverse())try{await doc.delete();}catch(e){failures.push(doc.id);}
    if(failures.length)throw Error("Import failed; rollback incomplete: "+failures.join(", ")+". "+error.message);
    throw error;
  }
}
export async function importCasePackage(raw,options={}){return exclusive(()=>importCaseCore(raw,options));}
export async function duplicateInvestigation(caseId,expected){return exclusive(async()=>{
  const source=getRecord(caseDoc(caseId));checkRevision(source,expected);
  const data=exportCasePackage(caseId);
  const suffix=" (Copy)";
  data.case.name=source.name.slice(0,160-suffix.length)+suffix;
  return importCaseCore(data);
});}

// Destructive operations are planned from current document IDs, never from names or
// a caller-supplied list of documents. Confirmation is invalidated by a changed plan.
const MANAGED_TYPES={Tile:"tiles",Note:"notes",Drawing:"drawings"};
const SCENE_CONTENT={...MANAGED_TYPES,Token:"tokens",Wall:"walls",AmbientLight:"lights",AmbientSound:"sounds",MeasuredTemplate:"templates",Region:"regions"};
const contents=(scene,collection)=>scene[collection]?.contents??[];
const order=(a,b)=>String(a.id).localeCompare(String(b.id));
function deletionPlan(caseId,evidenceId=null){
  requireGM();
  const c=caseDoc(caseId),state=getRecord(c),whole=evidenceId===null;
  const draft=whole?null:draftDoc(caseId,evidenceId);
  const scoped=byCase(entries(),caseId);
  const journals=(whole?scoped:[draft,...matchingSnapshots(entries(),caseId,evidenceId)]).sort(order);
  for(const j of journals){
    const r=getRecord(j);
    if(![KINDS.case,KINDS.draft,KINDS.snapshot].includes(r.kind))throw Error("Unrecognized case record; inspect manually before deletion.");
    if(r.kind!==KINDS.snapshot)privateDocument(j);
  }
  const journalIds=new Set(journals.map(j=>j.id));
  const matches=doc=>{
    const p=doc.getFlag?.(MODULE_ID,PLACE);
    return p?.investigationId===caseId&&(whole||p.evidenceId===evidenceId);
  };
  const scenes=Array.from(game.scenes.contents).sort(order),boards=whole?scenes.filter(sc=>sc.getFlag?.(MODULE_ID,BOARD)===caseId):[];
  const boardIds=new Set(boards.map(sc=>sc.id));
  const blockers=[],objects=[];
  for(const sc of scenes){
    const removeScene=boardIds.has(sc.id);
    if(removeScene){
      if(sc.active||game.scenes.active?.id===sc.id)blockers.push("Activate another scene before deleting board: "+sc.name);
      // Include extra embedded collections declared by the Foundry document class.
      const embedded={...SCENE_CONTENT,...(sc.constructor?.metadata?.embedded??{})};
      const unmanaged=[];
      for(const [type,collection] of Object.entries(embedded)){
        // One native scene level is part of the generated board; additional levels are not.
        if(type==="SceneLevel"||collection==="levels"){
          if(contents(sc,collection).length>1)unmanaged.push("additional scene levels");
          continue;
        }
        const docs=contents(sc,collection);
        const count=docs.filter(doc=>!Object.hasOwn(MANAGED_TYPES,type)||!matches(doc)).length;
        if(count)unmanaged.push(count+" "+type);
      }
      if(unmanaged.length)blockers.push("Board "+sc.name+" contains non-case objects ("+unmanaged.join(", ")+"). Move or remove those objects first.");
    }
    for(const [type,collection] of Object.entries(MANAGED_TYPES)){
      const docs=contents(sc,collection).filter(matches).sort(order);
      if(docs.length)objects.push({scene:sc,type,docs});
    }
    // A manually created journal pin elsewhere is not ours to delete or break.
    for(const note of contents(sc,"notes")){
      if(journalIds.has(note.entryId)&&!matches(note))blockers.push("A non-case map note in "+sc.name+" links to a journal being deleted. Remove or relink it first.");
    }
  }
  const belongs=p=>whole||p.evidenceId===evidenceId;
  const placements=(state.board.placements??[]).filter(belongs);
  const reservations=(state.board.plannedPlacements??[]).filter(belongs);
  const title=whole?state.name:getRecord(draft).title;
  const summary={caseId,evidenceId,title,journals:journals.map(j=>({id:j.id,name:j.name,kind:getRecord(j).kind,pages:(j.pages?.contents??[]).map(p=>({id:p.id,name:p.name})).sort(order),revision:getRecord(j).revision??getRecord(j).sourceRevision??0,modified:j._stats?.modifiedTime??0})),scenes:boards.map(sc=>({id:sc.id,name:sc.name,modified:sc._stats?.modifiedTime??0})),objects:objects.map(o=>({sceneId:o.scene.id,sceneName:o.scene.name,type:o.type,ids:o.docs.map(doc=>doc.id)})),placements,reservations,blockers};
  return {c,draft,journals,boards,objects,summary,confirmation:JSON.stringify({revision:state.revision,...summary})};
}
export function previewDeletion(caseId,evidenceId=null){
  const {summary,confirmation}=deletionPlan(caseId,evidenceId);
  return {...summary,confirmation};
}
async function performDeletion(caseId,evidenceId,confirmation){
  const plan=deletionPlan(caseId,evidenceId);
  if(plan.confirmation!==confirmation)throw Error("Deletion preview has changed. Review the affected documents again.");
  if(plan.summary.blockers.length)throw Error(plan.summary.blockers.join(" "));
  const whole=evidenceId===null;
  const snapshots=plan.journals.filter(j=>getRecord(j).kind===KINDS.snapshot);
  const boardIds=new Set(plan.boards.map(sc=>sc.id));
  try{
    // Revoke published access before removing any public board objects.
    for(const j of snapshots){
      await revoke(j);
      if(!isSafePrivate(j))throw Error("Could not revoke access to "+j.name+".");
    }
    if(!whole){
      const state=getRecord(plan.c);
      await saveBoard(plan.c,{...state.board,placements:(state.board.placements??[]).filter(p=>p.evidenceId!==evidenceId),plannedPlacements:(state.board.plannedPlacements??[]).filter(p=>p.evidenceId!==evidenceId)});
    }
    // Only remove explicitly identified managed documents on surviving scenes.
    for(const {scene,type,docs} of plan.objects){
      if(!boardIds.has(scene.id))await scene.deleteEmbeddedDocuments(type,docs.map(d=>d.id));
    }
    // A board with unrelated content or an active board was rejected before any write.
    for(const sc of plan.boards)await sc.delete();
    for(const j of snapshots)await j.delete();
    for(const j of plan.journals.filter(j=>getRecord(j).kind===KINDS.draft))await j.delete();
    // Keep the case until all other deletion operations succeed, allowing a retry.
    if(whole)await plan.c.delete();
    return {journals:plan.journals.length,scenes:plan.boards.length,objects:plan.objects.reduce((n,o)=>n+o.docs.length,0)};
  }catch(error){
    throw Error("Deletion interrupted; some changes may already have been applied. Refresh and review the remaining documents before retrying. "+error.message);
  }
}
export async function deleteEvidence(caseId,evidenceId,confirmation){return exclusive(async()=>{
  if(!evidenceId)throw Error("Select an evidence draft.");
  return performDeletion(caseId,evidenceId,confirmation);
});}
export async function deleteInvestigation(caseId,confirmation){return exclusive(()=>performDeletion(caseId,null,confirmation));}
