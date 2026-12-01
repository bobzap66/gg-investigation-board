import {subjectFontSize} from "./subject-label.mjs";
import {MODULE_ID,ROOT,PLACE} from "../constants.mjs";
import {themeFor} from "../core/catalog.mjs";
import {getLayout} from "./layouts.mjs";
import {fitImage,rectPixels,topLeftTexture} from "./geometry.mjs";
export const BOARD="boardInvestigation";
const flag=(caseId,slot,extra={})=>({[MODULE_ID]:{[PLACE]:{investigationId:caseId,slot,...extra}}});
const themePath=(name,id="fantasy")=>ROOT+"assets/themes/"+id+"/"+name;
const backgroundColor=id=>id==="scifi"?"#101b26":"#50331d";
export async function syncSceneTheme(scene,id="fantasy"){
  const theme=themeFor(id),src=ROOT+theme.background;
  if(scene.width!==theme.width||scene.height!==theme.height)throw Error("Board dimensions were modified. Restore the original dimensions before switching themes.");
  const level=scene.initialLevel??scene.firstLevel;
  if(!level?.id)throw Error("Board has no initial level.");
  if(level.background?.src!==src)await scene.updateEmbeddedDocuments("Level",[{_id:level.id,"background.src":src}]);
  if(String(scene.backgroundColor)!==backgroundColor(id))await scene.update({backgroundColor:backgroundColor(id)});
}
export function boardSceneName(name){
  const label=String(name??"").trim().replace(/^Investigation Board — /,"").slice(0,100);
  return label&&label!=="Investigation Board"?"Investigation Board — "+label:"Investigation Board";
}
export function makeBoardData(caseId,caseName="",themeId="fantasy"){
  const theme=themeFor(themeId);
  return {name:boardSceneName(caseName),navName:"Investigation Board",navigation:false,ownership:{default:0},active:false,width:theme.width,height:theme.height,padding:0,tokenVision:false,grid:{type:0,size:100,distance:5,units:"ft"},backgroundColor:backgroundColor(themeId),levels:[{name:"Main",elevation:{bottom:0,top:100},background:{src:ROOT+theme.background}}],flags:{[MODULE_ID]:{[BOARD]:caseId}}};
}
export function resolveBoard(scenes,caseId){
  const matches=Array.from(scenes).filter(s=>s.getFlag?.(MODULE_ID,BOARD)===caseId);
  if(matches.length>1)throw Error("Duplicate boards found. Resolve them manually before proceeding.");
  return matches[0]??null;
}
function sceneLevel(scene){const l=scene.initialLevel??scene.firstLevel;if(!l?.id)throw Error("Board has no initial level.");return {levels:[l.id],elevation:Number.isFinite(l.elevation.bottom)?l.elevation.bottom:0};}
async function imageSize(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve({width:image.naturalWidth,height:image.naturalHeight});image.onerror=()=>reject(Error("Artwork failed to load. Check the asset path."));image.src=src;});}
export async function clearRegion(scene,caseId,slot){
  if(scene.getFlag(MODULE_ID,BOARD)!==caseId)throw Error("Wrong investigation board.");
  for(const [type,col] of [["Note",scene.notes],["Tile",scene.tiles],["Drawing",scene.drawings]]){
    const ids=(col?.contents??[]).filter(d=>{const p=d.getFlag(MODULE_ID,PLACE);return p?.investigationId===caseId&&p.slot===slot;}).map(d=>d.id);
    if(ids.length)await scene.deleteEmbeddedDocuments(type,ids);
  }
}
export async function renderEvidence(scene,caseId,slotId,journal,record,layoutId){
  if(scene.getFlag(MODULE_ID,BOARD)!==caseId||record.investigationId!==caseId)throw Error("Wrong investigation.");
  const layout=getLayout(layoutId),genre=layout.themeId??"fantasy",sci=genre==="scifi";
  const slot=layout.slots.find(s=>s.id===slotId);
  if(!slot)throw Error("Invalid evidence position.");
  const src=record.image,size=await imageSize(src),box=rectPixels(slot,scene.getDimensions()),level=sceneLevel(scene);
  const labelH=Math.max(sci?12:16,Math.round(box.height*(sci?.22:.16))),pin=Math.max(sci?16:20,Math.round(box.height*.20));
  const rect=fitImage({x:box.x+4,y:box.y+4,width:box.width-8,height:box.height-labelH-8},size.width,size.height);
  const flags=flag(caseId,slotId,{evidenceId:record.evidenceId,journalId:journal.id});
  await clearRegion(scene,caseId,slotId);
  await scene.createEmbeddedDocuments("Tile",[{name:record.title,...rect,...level,texture:topLeftTexture(src),locked:true,hidden:false,flags}]);
  const labelWidth=Math.max(20,box.width-pin-6),text=record.title.length>44?record.title.slice(0,41)+"…":record.title;
  await scene.createEmbeddedDocuments("Drawing",[{name:"Evidence label",x:box.x+2,y:box.y+box.height-labelH,...level,shape:{type:"r",width:labelWidth,height:labelH},text,fontSize:Math.max(10,Math.min(16,Math.floor(labelWidth/Math.max(12,text.length)*1.6))),textColor:sci?"#d8f9ff":"#fff1d5",textAlpha:1,strokeWidth:0,strokeAlpha:0,fillType:1,fillColor:sci?"#101d29":"#342014",fillAlpha:.85,locked:true,hidden:false,interface:true,flags}]);
  await scene.createEmbeddedDocuments("Note",[{x:box.x+box.width-pin/2,y:box.y+box.height-pin/2,...level,entryId:journal.id,texture:{src:themePath("journal-pin.webp",genre)},text:record.title,textColor:sci?"#d8f9ff":"#fff1d5",iconSize:pin,global:true,locked:true,flags}]);
}
export async function renderSubject(scene,caseId,subject,layoutId){
  if(scene.getFlag(MODULE_ID,BOARD)!==caseId)throw Error("Wrong investigation board.");
  const layout=getLayout(layoutId),slot="subject",box=rectPixels(layout.subject,scene.getDimensions()),level=sceneLevel(scene);
  const flags=flag(caseId,slot);
  if(layout.themeId==="scifi"){
    let portrait=null;
    if(subject?.image){const size=await imageSize(subject.image);portrait=fitImage(box,size.width,size.height);}
    await clearRegion(scene,caseId,slot);
    if(portrait)await scene.createEmbeddedDocuments("Tile",[{name:"Subject portrait",...portrait,...level,texture:topLeftTexture(subject.image),locked:true,hidden:false,flags}]);
    if(subject?.name){
      const plate=rectPixels(layout.subjectName,scene.getDimensions());
      await scene.createEmbeddedDocuments("Drawing",[{name:"Subject name",x:plate.x,y:plate.y,...level,shape:{type:"r",width:plate.width,height:plate.height},text:subject.name,fontSize:subjectFontSize(plate.width,plate.height,subject.name),textColor:"#d8f9ff",textAlpha:1,strokeWidth:0,strokeAlpha:0,fillType:0,locked:true,hidden:false,interface:true,flags}]);
    }
    return;
  }
  let portrait=null;
  if(subject?.image){const size=await imageSize(subject.image);portrait=fitImage({x:box.x+Math.round(box.width*.18),y:box.y+Math.round(box.height*.15),width:Math.round(box.width*.64),height:Math.round(box.height*.62)},size.width,size.height);}
  await clearRegion(scene,caseId,slot);
  if(!subject?.name&&!portrait)return;
  const frame=fitImage({x:box.x,y:box.y,width:box.width,height:Math.round(box.height*.83)},750,1000);
  if(portrait){
    const inner={x:frame.x+Math.round(frame.width*.18),y:frame.y+Math.round(frame.height*.18),width:Math.round(frame.width*.64),height:Math.round(frame.height*.64)};
    const r=fitImage(inner,portrait.width,portrait.height);
    await scene.createEmbeddedDocuments("Tile",[{name:"Subject portrait",...r,...level,sort:10,texture:topLeftTexture(subject.image),locked:true,hidden:false,flags}]);
  }
  await scene.createEmbeddedDocuments("Tile",[{name:"Subject frame",...frame,...level,sort:20,texture:topLeftTexture(themePath("subject-frame.webp")),locked:true,hidden:false,flags}]);
  if(subject.name){
    const plate=fitImage({x:box.x,y:box.y+Math.round(box.height*.84),width:box.width,height:Math.round(box.height*.16)},1000,176);
    await scene.createEmbeddedDocuments("Tile",[{name:"Subject nameplate",...plate,...level,sort:20,texture:topLeftTexture(themePath("nameplate-simple.webp")),locked:true,hidden:false,flags}]);
    await scene.createEmbeddedDocuments("Drawing",[{name:"Subject name",x:plate.x,y:plate.y,...level,shape:{type:"r",width:plate.width,height:plate.height},text:subject.name,fontSize:subjectFontSize(plate.width,plate.height,subject.name),textColor:"#24180e",textAlpha:1,strokeWidth:0,strokeAlpha:0,fillType:0,locked:true,hidden:false,interface:true,flags}]);
  }
}
