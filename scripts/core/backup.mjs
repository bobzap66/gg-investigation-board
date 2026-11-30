import {validateCasePackage,encodeCasePackage} from "./portability.mjs";
import {publicRecord,escapeHTML} from "./records.mjs";
import {templateFor} from "./catalog.mjs";
export const BACKUP_FORMAT="gg-investigation-board.backup";
export const isBackup=v=>v?.format===BACKUP_FORMAT;
function shape(v,keys,label){
 if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))throw Error("Invalid "+label+".");
 return v;
}
function bool(v){if(typeof v!=="boolean")throw Error("Invalid backup boolean.");return v;}
function str(v,max){if(typeof v!=="string"||v.length>max)throw Error("Invalid backup text.");return v;}
export function validateBackup(raw){
 shape(raw,["format","version","preparation","progress"],"backup");
 if(!isBackup(raw)||raw.version!==1)throw Error("Unsupported backup version.");
 const preparation=validateCasePackage(raw.preparation),b=preparation.board;
 const p=shape(raw.progress,["archived","boardCreated","shared","publicName","subject","placements","snapshots"],"backup progress");
 const archived=bool(p.archived),boardCreated=bool(p.boardCreated),shared=bool(p.shared),publicName=str(p.publicName,100);
 if(shared&&(!boardCreated||!publicName.trim()))throw Error("Shared backup needs a board and public name.");
 const keys=new Set(preparation.evidence.map(e=>e.key));
 if(!Array.isArray(p.snapshots)||p.snapshots.length>keys.size)throw Error("Invalid backup snapshots.");
 const seen=new Set(),snapshots=p.snapshots.map(s=>{
   shape(s,["key","stale","title","description","image","templateId","values"],"published snapshot");
   if(!keys.has(s.key)||seen.has(s.key))throw Error("Missing or duplicate snapshot key.");
   seen.add(s.key);
   const stale=bool(s.stale);
   const {stale:ignored,...data}=s;
   const validated=validateCasePackage({...preparation,evidence:[data],board:{themeId:b.themeId,layoutId:b.layoutId}}).evidence[0];
   return {key:s.key,stale,...publicRecord(validated)};
 });
 const projected=validateCasePackage({...preparation,board:{themeId:b.themeId,layoutId:b.layoutId,subject:p.subject,placements:p.placements}}).board;
 if(projected.placements.some(q=>!seen.has(q.evidenceKey)))throw Error("Visible placement requires a published snapshot.");
 if(!boardCreated&&(projected.placements.length||projected.subject.name||projected.subject.image))throw Error("Backup has visible board content but no board.");
 for(const q of projected.placements){const plan=b.placements.find(x=>x.slot===q.slot);if(plan&&plan.evidenceKey!==q.evidenceKey)throw Error("Conflicting private and visible positions.");}
 return {format:BACKUP_FORMAT,version:1,preparation,progress:{archived,boardCreated,shared,publicName,subject:projected.subject,placements:projected.placements,snapshots}};
}
export function validatePortable(raw){return isBackup(raw)?validateBackup(raw):validateCasePackage(raw);}
export function parsePortable(text){
 if(typeof text!=="string"||new TextEncoder().encode(text).length>8*1024*1024)throw Error("Investigation JSON exceeds 8 MiB.");
 return validatePortable(JSON.parse(text));
}
export function encodeBackup(record,drafts,snapshots,scene){
 const board=record.board??{},keys=new Map(drafts.map((d,i)=>[d.evidenceId,"evidence-"+(i+1)]));
 // Preserve reservations exactly; visible placements are a separate projection.
 const preparation=encodeCasePackage({...record,board:{...board,placements:[]}},drafts);
 const published=snapshots.map(s=>{
   const draft=drafts.find(d=>d.evidenceId===s.evidenceId);
   if(!draft)throw Error("Published snapshot has no matching draft.");
   return {key:keys.get(s.evidenceId),stale:s.sourceRevision!==draft.revision,...publicRecord(s)};
 });
 return validateBackup({format:BACKUP_FORMAT,version:1,preparation,progress:{
   archived:record.archived===true,boardCreated:!!scene,shared:scene?.shared===true,publicName:scene?.publicName??"",
   subject:board.subject??{name:"",image:""},placements:(board.placements??[]).map(p=>({slot:p.slot,evidenceKey:keys.get(p.evidenceId)})),snapshots:published}});
}
export function privatePreparation(backup){
 const b=validateBackup(backup),p=b.preparation;
 const slots=new Map([...p.board.placements,...b.progress.placements].map(x=>[x.slot,x]));
 return validateCasePackage({...p,board:{...p.board,placements:[...slots.values()]}});
}
// Explicit whitelist only. No case data, IDs, GM notes, unpublished fields or image URLs.
export function playerRecordHTML(snapshots){
 const esc=escapeHTML;
 const sections=snapshots.map(s=>{
   const r=publicRecord(s),template=templateFor(r.templateId);
   return "<article><h2>"+esc(r.title)+"</h2><p class=type>"+esc(template.title)+"</p><p>"+esc(r.description)+"</p>"+
     template.fields.filter(f=>r.values[f.id]).map(f=>"<h3>"+esc(f.label)+"</h3><p>"+esc(r.values[f.id])+"</p>").join("")+"</article>";
 }).join("");
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>Discovered evidence</title><style>body{font:16px system-ui,sans-serif;max-width:850px;margin:2rem auto;padding:0 1rem;color:#242424;background:#fff}article{border-top:1px solid #ccc;padding:1rem 0;break-inside:avoid}p{white-space:pre-wrap;overflow-wrap:anywhere}h2{margin-bottom:.2rem}.type{color:#555}h3{font-size:1rem;margin-bottom:0}h3+p{margin-top:.3rem}@media print{body{margin:0;padding:0}}</style><body><h1>Discovered evidence</h1><p>'+snapshots.length+' published entries. Artwork is not included.</p>'+sections+'</body></html>';
}
