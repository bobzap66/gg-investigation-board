import {ROOT} from "../constants.mjs";
import {safeImage} from "./records.mjs";
import {templateImage,themeFor} from "./catalog.mjs";
// Keep public and private subject/draft/snapshot references separate, even when the paths match.
export function collectArtworkReferences(record,drafts,snapshots){
  const result=new Map(),board=record.board??{},theme=themeFor(board.themeId??"fantasy");
  function add(raw,label){
    if(!raw)return;
    const path=safeImage(raw);
    if(!path)return;
    if(!result.has(path))result.set(path,{path,uses:[]});
    result.get(path).uses.push(label);
  }
  add(ROOT+theme.background,"Board background");
  add(ROOT+"assets/themes/"+theme.id+"/journal-pin.webp","Journal pin");
  if(theme.id==="fantasy"){
    add(ROOT+"assets/themes/fantasy/subject-frame.webp","Subject frame");
    add(ROOT+"assets/themes/fantasy/nameplate-simple.webp","Subject nameplate");
  }
  add(board.plannedSubject?.image,"Private subject");
  add(board.subject?.image,"Public subject");
  for(const d of drafts)add(d.image||templateImage(d.templateId??"generic"),"Private draft: "+d.title);
  for(const p of snapshots)add(p.image||templateImage(p.templateId??"generic"),"Published snapshot: "+p.title);
  return [...result.values()];
}
export function probeArtwork(path,{timeout=8000,ImageClass=globalThis.Image}={}){
  return new Promise(resolve=>{
    if(typeof ImageClass!=="function"){resolve({ok:false,detail:"Image loading unavailable."});return;}
    const image=new ImageClass();let done=false;
    const finish=(ok,detail)=>{
      if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;resolve({ok,detail});
    };
    const timer=setTimeout(()=>finish(false,"Timed out; may be inaccessible."),timeout);
    image.onload=()=>finish(!!(image.naturalWidth&&image.naturalHeight),image.naturalWidth&&image.naturalHeight?image.naturalWidth+" × "+image.naturalHeight:"Image has no dimensions.");
    image.onerror=()=>finish(false,"Could not load or decode image.");
    try{image.src=path;}catch{finish(false,"Invalid image source.");}
  });
}
export async function checkArtwork(references,{probe=probeArtwork,concurrency=4}={}){
  const results=new Array(references.length);let next=0;
  async function worker(){
    while(next<references.length){
      const i=next++,ref=references[i];let state;
      try{state=await probe(ref.path);}catch{state={ok:false,detail:"Image check failed."};}
      results[i]={...ref,ok:state.ok===true,detail:String(state.detail??"")};
    }
  }
  await Promise.all(Array.from({length:Math.min(references.length,Math.max(1,Math.min(8,Math.floor(concurrency)||1)))},worker));
  return {total:results.length,failed:results.filter(r=>!r.ok).length,results};
}
