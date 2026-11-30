import {MODULE_ID,FLAG,SCHEMA,KINDS,LEVEL} from "../constants.mjs";
const clean=(v,max)=>String(v??"").trim().slice(0,max);
export function title(v){const s=clean(v,160);if(!s)throw Error("A name or title is required.");return s;}
export function safeImage(v){
  const s=clean(v,2048);
  if(!s)return "";
  if(/[<>"'\\\u0000-\u001f]/.test(s)||s.startsWith("//")||/^(?!https?:)[a-z][a-z0-9+.-]*:/i.test(s)||/(^|\/)\.\.(\/|$)/.test(s))throw Error("Use a Foundry asset path or HTTP(S) image URL.");
  return s;
}
export function normalizeCase(raw){
  return {name:title(raw.name),description:clean(raw.description,12000),gmNotes:clean(raw.gmNotes,24000)};
}
export function normalizeDraft(raw){
  return {title:title(raw.title),description:clean(raw.description,12000),image:safeImage(raw.image),gmNotes:clean(raw.gmNotes,24000),templateId:"generic"};
}
export function publicRecord(raw){
  const {title,description,image,templateId}=normalizeDraft(raw);
  return {title,description,image,templateId};
}
export function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
const html=s=>"<p>"+escapeHTML(s).replace(/\n/g,"<br>")+"</p>";
const textPage=(name,content)=>({name,type:"text",ownership:{default:LEVEL.inherit},text:{format:1,content:html(content)}});
export function caseData(id,raw,previous={}){
  return {schema:SCHEMA,kind:KINDS.case,investigationId:id,revision:(previous.revision??0)+1,...normalizeCase(raw),
    subjects:previous.subjects??[],board:previous.board??{sceneId:null,themeId:"fantasy",layoutId:"standard",placements:[]}};
}
export function draftData(caseId,evidenceId,raw,revision=1){
  return {schema:SCHEMA,kind:KINDS.draft,investigationId:caseId,evidenceId,revision,...normalizeDraft(raw)};
}
export function snapshotData(draft){
  return {schema:SCHEMA,kind:KINDS.snapshot,investigationId:draft.investigationId,evidenceId:draft.evidenceId,
    sourceRevision:draft.revision,...publicRecord(draft)};
}
export function journalData(record,folder=null){
  let name,pages;
  if(record.kind===KINDS.case){
    name="Case — "+record.name;
    pages=[textPage("Case description",record.description),textPage("GM notes — private",record.gmNotes)];
  }else{
    const pub=record.kind===KINDS.snapshot;
    name=(pub?"":"Draft — ")+record.title;
    pages=[textPage("Evidence",record.description)];
    if(record.image)pages.push({name:"Evidence artwork",type:"image",src:record.image,ownership:{default:LEVEL.inherit}});
    if(!pub)pages.push(textPage("GM notes — private",record.gmNotes));
  }
  return {name,folder,ownership:{default:LEVEL.none},pages,flags:{[MODULE_ID]:{[FLAG]:record}}};
}
export function getRecord(doc){return doc?.getFlag?.(MODULE_ID,FLAG);}
export function byCase(documents,id,kind){return Array.from(documents).filter(d=>{const r=getRecord(d);return r?.investigationId===id&&(!kind||r.kind===kind);});}
export function matchingSnapshots(documents,caseId,evidenceId){
  return byCase(documents,caseId,KINDS.snapshot).filter(d=>getRecord(d).evidenceId===evidenceId);
}
