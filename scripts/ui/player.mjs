import {ROOT,MODULE_ID} from "../constants.mjs";
import {BOARD} from "../board/scene.mjs";
import {templateImage,templateFor} from "../core/catalog.mjs";
import {safeImage} from "../core/records.mjs";
import {accessibleBoards,playerEvidence,readableSnapshot,matchEvidence} from "../core/player-access.mjs";
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
let app,refreshPending=false;
const boards=()=>accessibleBoards(game.scenes.contents,game.user);
const viewed=()=>globalThis.canvas?.scene?.getFlag(MODULE_ID,BOARD)??"";
const report=error=>{console.error(MODULE_ID,error);ui.notifications.error(error.message??String(error));};
export async function fitBoard(){
  if(!viewed()||!canvas.ready)throw Error("Open an investigation board first.");
  const d=canvas.dimensions??canvas.scene.getDimensions();
  const [w,h]=canvas.screenDimensions??[window.innerWidth,window.innerHeight];
  const scale=Math.min(w*.80/d.sceneWidth,h*.84/d.sceneHeight);
  if(!Number.isFinite(scale)||scale<=0)throw Error("Canvas dimensions unavailable.");
  return canvas.animatePan({x:d.sceneX+d.sceneWidth/2,y:d.sceneY+d.sceneHeight/2,scale,duration:250});
}
export class EvidenceBrowser extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={id:"ggib-player-evidence",classes:["ggib-player"],window:{title:"Investigation — Discovered Evidence",resizable:true},position:{width:610,height:590},actions:{open:EvidenceBrowser.open,inspect:EvidenceBrowser.inspect,board:EvidenceBrowser.board,fit:EvidenceBrowser.fit,refresh:EvidenceBrowser.refresh}};
  static PARTS={body:{template:ROOT+"templates/player.hbs"}};
  caseId="";query="";filter="all";
  async _prepareContext(options){
    const available=boards();
    const choices=available.map(s=>({id:s.id,caseId:s.getFlag(MODULE_ID,BOARD),name:s.navName||s.name}));
    if(this.caseId&&!choices.some(s=>s.caseId===this.caseId))this.caseId="";
    const evidence=playerEvidence(game.journal.contents,game.scenes.contents,game.user,this.caseId).map(r=>{
      let image="";
      try{image=safeImage(r.image)||templateImage(r.templateId);}catch{}
      let category="Evidence";try{category=templateFor(r.templateId).title;}catch{}
      return {...r,image,category,hidden:!matchEvidence(r,this.query,this.filter)};
    });
    this._evidence=evidence;
    return {...await super._prepareContext(options),boards:choices.map(s=>({...s,selected:s.caseId===this.caseId})),evidence,query:this.query,filter:this.filter,onBoard:!!viewed()};
  }
  async _onRender(context,options){
    await super._onRender(context,options);
    const search=this.element.querySelector("[name=search]"),filter=this.element.querySelector("[name=filter]"),select=this.element.querySelector("[name=case]");
    filter.value=this.filter;
    const apply=()=>{this.query=search.value;this.filter=filter.value;let n=0;for(const el of this.element.querySelectorAll("[data-evidence-row]")){const r=this._evidence.find(r=>r.id===el.dataset.evidenceRow);el.hidden=!r||!matchEvidence(r,this.query,this.filter);if(!el.hidden)n++;}this.element.querySelector("[data-count]").textContent=String(n);};
    search.addEventListener("input",apply);filter.addEventListener("change",apply);apply();
    select.addEventListener("change",()=>{this.caseId=select.value;this.render();});
  }
  static entry(target){const j=game.journal.get(target.dataset.id);if(!readableSnapshot(j,game.user))throw Error("This evidence is no longer available.");return j;}
  static async open(event,target){try{await EvidenceBrowser.entry(target).sheet.render({force:true});}catch(e){report(e);}}
  static async inspect(event,target){try{const j=EvidenceBrowser.entry(target),r=j.getFlag(MODULE_ID,"record");const src=safeImage(r.image)||templateImage(r.templateId??"generic");await new foundry.applications.apps.ImagePopout({src,uuid:j.uuid,window:{title:r.title}}).render({force:true});}catch(e){report(e);}}
  static async board(event,target){try{const s=boards().find(s=>s.id===target.dataset.id);if(!s)throw Error("Board is not available.");await s.view();this.caseId=s.getFlag(MODULE_ID,BOARD);await this.render();}catch(e){report(e);}}
  static async fit(){try{await fitBoard();}catch(e){report(e);}}
  static async refresh(){await this.render();}
}
export async function openEvidenceBrowser(){
  app??=new EvidenceBrowser();
  const caseId=viewed();
  if(caseId&&boards().some(s=>s.getFlag(MODULE_ID,BOARD)===caseId))app.caseId=caseId;
  return app.render({force:true});
}
function scheduleRefresh(){if(!app?.rendered||refreshPending)return;refreshPending=true;queueMicrotask(async()=>{refreshPending=false;try{if(app.rendered)await app.render();}catch(e){report(e);}});}
export function installPlayerHooks(){
  Hooks.on("getSceneControlButtons",controls=>{
    const tools=controls.tokens?.tools;if(!tools)return;
    tools.ggibEvidence={name:"ggibEvidence",title:"Investigation: Discovered Evidence & Boards",icon:"fa-solid fa-book-open",order:Object.keys(tools).length,button:true,visible:true,onChange:()=>void openEvidenceBrowser().catch(report)};
    tools.ggibFit={name:"ggibFit",title:"Investigation: Fit Board to Screen",icon:"fa-solid fa-expand",order:Object.keys(tools).length,button:true,visible:!!viewed(),onChange:()=>void fitBoard().catch(report)};
    tools.ggibManager={name:"ggibManager",title:"Investigation Manager",icon:"fa-solid fa-magnifying-glass",order:Object.keys(tools).length,button:true,visible:!!game.user?.isGM,onChange:()=>void game.modules.get(MODULE_ID).api.openManager().catch(report)};
  });
  for(const name of ["createJournalEntry","updateJournalEntry","deleteJournalEntry","updateJournalEntryPage","createJournalEntryPage","deleteJournalEntryPage","updateScene","createScene","deleteScene","createNote","updateNote","deleteNote","canvasReady"])Hooks.on(name,scheduleRefresh);
}
