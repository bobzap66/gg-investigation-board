import {normalizeCase,normalizeDraft,safeImage} from "./records.mjs";
import {getLayout} from "../board/layouts.mjs";
import {layoutForTheme} from "./catalog.mjs";
export const FORMAT="gg-investigation-board.case";
export const FORMAT_VERSION=1;
function shape(v,allowed,label){
  if(!v||typeof v!=="object"||Array.isArray(v))throw Error(label+" must be an object.");
  for(const k of Object.keys(v))if(!allowed.includes(k))throw Error(label+": unsupported property "+k);
  return v;
}
function str(v,max,label,required=false){
  if(v===undefined&&!required)return "";
  if(typeof v!=="string"||v.length>max||(required&&!v.trim()))throw Error(label+" must be a "+(required?"nonempty ":"")+"string (max "+max+" characters).");
  return v;
}
function key(v){if(typeof v!=="string"||!/^[A-Za-z0-9_-]{1,80}$/.test(v))throw Error("Invalid portable evidence key.");return v;}
function array(v,max,label){if(!Array.isArray(v)||v.length>max)throw Error(label+" must be an array of at most "+max+" entries.");return v;}
export function validateCasePackage(raw){
  shape(raw,["format","version","case","evidence","board"],"Package");
  if(raw.format!==FORMAT||raw.version!==FORMAT_VERSION)throw Error("Unsupported investigation format or version.");
  const c=shape(raw.case,["name","description","gmNotes"],"Case");
  const record=normalizeCase({name:str(c.name,160,"Case name",true),description:str(c.description,12000,"Case description"),gmNotes:str(c.gmNotes,24000,"Case notes")});
  const seen=new Set();
  const evidence=array(raw.evidence,500,"Evidence").map(e=>{
    shape(e,["key","title","description","image","gmNotes","templateId","values"],"Evidence");
    const k=key(e.key);if(seen.has(k))throw Error("Duplicate evidence key: "+k);seen.add(k);
    const v=shape(e.values??{},["field1","field2","field3"],"Evidence values");
    return {key:k,...normalizeDraft({title:str(e.title,160,"Evidence title",true),description:str(e.description,12000,"Evidence description"),gmNotes:str(e.gmNotes,24000,"Evidence notes"),image:str(e.image,2048,"Evidence image"),templateId:str(e.templateId,80,"Template ID",true),values:Object.fromEntries(Object.entries(v).map(([f,s])=>[f,str(s,6000,f)]))})};
  });
  const b=shape(raw.board??{},["themeId","layoutId","subject","placements"],"Board");
  const themeId=b.themeId??"fantasy",layoutId=b.layoutId??layoutForTheme(themeId);
  if(layoutId!==layoutForTheme(themeId))throw Error("Unsupported board theme or layout.");
  const slots=new Set(getLayout(layoutId).slots.map(s=>s.id)),used=new Set();
  const s=shape(b.subject??{},["name","image"],"Subject");
  const subject={name:str(s.name,80,"Subject name").trim(),image:safeImage(str(s.image,2048,"Subject image"))};
  const placements=array(b.placements??[],slots.size,"Board placements").map(p=>{
    shape(p,["slot","evidenceKey"],"Placement");
    if(!slots.has(p.slot)||used.has(p.slot))throw Error("Invalid or duplicate board position.");
    if(!seen.has(key(p.evidenceKey)))throw Error("Placement refers to missing evidence.");
    used.add(p.slot);return {slot:p.slot,evidenceKey:p.evidenceKey};
  });
  return {format:FORMAT,version:FORMAT_VERSION,case:record,evidence,board:{themeId,layoutId,subject,placements}};
}
export function parseCasePackage(text){
  if(typeof text!=="string"||new TextEncoder().encode(text).length>8*1024*1024)throw Error("Investigation JSON exceeds 8 MiB.");
  return validateCasePackage(JSON.parse(text));
}
export function encodeCasePackage(record,drafts){
  const keys=new Map();
  const evidence=drafts.map((d,i)=>{const k="evidence-"+(i+1);keys.set(d.evidenceId,k);return {key:k,...normalizeDraft(d)};});
  const b=record.board??{},bySlot=new Map();
  for(const p of [...(b.plannedPlacements??[]),...(b.placements??[])]){
    if(!keys.has(p.evidenceId))throw Error("Board references unavailable evidence.");
    bySlot.set(p.slot,{slot:p.slot,evidenceKey:keys.get(p.evidenceId)});
  }
  const subject=b.plannedSubject??b.subject??{};
  return validateCasePackage({format:FORMAT,version:FORMAT_VERSION,case:normalizeCase(record),evidence,board:{themeId:b.themeId??"fantasy",layoutId:b.layoutId??layoutForTheme(b.themeId??"fantasy"),subject:{name:subject.name??"",image:subject.image??""},placements:[...bySlot.values()]}});
}
