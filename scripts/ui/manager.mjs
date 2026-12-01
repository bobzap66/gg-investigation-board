import {parsePortable,isBackup} from "../core/backup.mjs";
import {encodeCaseZip,decodeCaseZip,externalArtwork,uploadCaseArtwork} from "../core/portable-artwork.mjs";
import {MAX_ZIP,MAX_JSON} from "../core/zip.mjs";
import {escapeHTML} from "../core/records.mjs";
import {ROOT,MODULE_ID} from "../constants.mjs";
import {templatesFor,themeFor,templateFor,templateImage,artworkChoices} from "../core/catalog.mjs";
import * as service from "../core/service.mjs";
import {safeImage} from "../core/records.mjs";
import {requireGM} from "../core/permissions.mjs";
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
let app;
export class InvestigationManager extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={id:"gg-investigation-board-manager",classes:["ggib-manager"],window:{title:"Greene Gaming — Investigation Board",resizable:true},position:{width:850,height:730},actions:{
    selectTab:InvestigationManager.selectTab,diagnoseArtwork:InvestigationManager.diagnoseArtwork,switchTheme:InvestigationManager.switchTheme,archiveCase:InvestigationManager.archiveCase,duplicateCase:InvestigationManager.duplicateCase,deleteCase:InvestigationManager.deleteCase,deleteEvidence:InvestigationManager.deleteEvidence,assignPosition:InvestigationManager.assignPosition,clearPositionPlan:InvestigationManager.clearPositionPlan,saveSubjectPlan:InvestigationManager.saveSubjectPlan,importCase:InvestigationManager.importCase,exportCase:InvestigationManager.exportCase,exportZip:InvestigationManager.exportZip,exportBackup:InvestigationManager.exportBackup,exportBackupZip:InvestigationManager.exportBackupZip,exportPlayer:InvestigationManager.exportPlayer,restoreBackup:InvestigationManager.restoreBackup,newCase:InvestigationManager.newCase,saveCase:InvestigationManager.saveCase,newEvidence:InvestigationManager.newEvidence,selectEvidence:InvestigationManager.selectEvidence,saveEvidence:InvestigationManager.saveEvidence,publish:InvestigationManager.publish,withdraw:InvestigationManager.withdraw,openJournal:InvestigationManager.openJournal,refresh:InvestigationManager.refresh,createBoard:InvestigationManager.createBoard,viewBoard:InvestigationManager.viewBoard,place:InvestigationManager.place,clearPlacement:InvestigationManager.clearPlacement,repairBoard:InvestigationManager.repairBoard,setSubject:InvestigationManager.setSubject,pickImage:InvestigationManager.pickImage,shareBoard:InvestigationManager.shareBoard,publishAndPlace:InvestigationManager.publishAndPlace,installMacro:InvestigationManager.installMacro
  }};
  static PARTS={body:{template:ROOT+"templates/manager.hbs"}};
  caseId=null;evidenceId=null;caseRevision=null;evidenceRevision=null;dirty=false;busy=false;creating=false;showArchived=false;tab="case";artworkReport=null;
  _canRender(options){return game.user?.isGM&&super._canRender(options);}
  async _prepareContext(options){
    requireGM();
    const allCases=service.listInvestigations({includeArchived:true});
    const cases=this.showArchived?allCases:allCases.filter(c=>!c.archived);
    const blocked=service.blockedPrivateRecords();
    if(!this.creating&&!cases.some(c=>c.investigationId===this.caseId))this.caseId=cases[0]?.investigationId??null;
    const current=this.caseId?service.getInvestigation(this.caseId):null;
    if(!current&&["evidence","board"].includes(this.tab))this.tab="case";
    const tabs=[{id:"case",name:"Case"},{id:"evidence",name:"Evidence"},{id:"board",name:"Board"},{id:"portability",name:"Portability & tools"}].map(t=>({...t,selected:t.id===this.tab,disabled:!current&&["evidence","board"].includes(t.id)}));
    const records=current?service.listEvidence(this.caseId):[];
    if(!records.some(e=>e.evidenceId===this.evidenceId))this.evidenceId=null;
    const evidence=records.find(e=>e.evidenceId===this.evidenceId);
    const genre=current?.board?.themeId??"fantasy";
    const template=templateFor(evidence?.templateId??(genre==="scifi"?"forensic-analysis":"generic"));
    const templates=templatesFor(genre).map(t=>({...t,selected:t.id===template.id}));
    const themeChoices=[{id:"fantasy",name:"Fantasy"},{id:"scifi",name:"Sci-Fi"}].map(t=>({...t,selected:t.id===genre}));
    const fields=template.fields.map(f=>({...f,value:evidence?.values?.[f.id]??""}));
    const board=current?service.boardStatus(this.caseId):null;
    if(board?.slots?.length){const first=board.slots.find(s=>!s.occupied);if(first)first.selected=true;}
    const publicEvidence=records.filter(e=>e.published);
    const plannedEvidence=records.map(e=>({...e,selected:e.evidenceId===this.evidenceId}));
    const selectedPlanCount=(current?.board?.plannedPlacements??[]).filter(p=>p.evidenceId===this.evidenceId).length;
    this.caseRevision=current?.revision??null;this.evidenceRevision=evidence?.revision??null;
    return {...await super._prepareContext(options),tabs,caseTab:this.tab==="case",evidenceTab:this.tab==="evidence",boardTab:this.tab==="board",portabilityTab:this.tab==="portability",artworkReport:this.artworkReport?.caseId===this.caseId?this.artworkReport:null,evidenceCount:records.length,publishedCount:publicEvidence.length,cases:cases.map(c=>({...c,label:c.name+(c.archived?" (Archived)":""),selected:c.investigationId===this.caseId})),showArchived:this.showArchived,archivedCount:allCases.filter(c=>c.archived).length,current,records:records.map(e=>({...e,selected:e.evidenceId===this.evidenceId})),evidence,templates,fields,blocked,artworkChoices:artworkChoices("all",genre),themeChoices,genre,themeLabel:genre==="scifi"?"Sci-Fi":"Fantasy",board,publicEvidence,plannedEvidence,selectedPlanCount,hasCase:!!current,hasEvidence:!!evidence};
  }
  async _onRender(context,options){
    await super._onRender(context,options);
    this.element.querySelectorAll("input:not([name=gmSearch]):not([name=casePackage]):not([name=showArchived]),textarea,[name=templateId]").forEach(el=>el.addEventListener("input",()=>{this.dirty=true;}));
    const search=this.element.querySelector("[name=gmSearch]");
    search?.addEventListener("input",()=>{const q=search.value.trim().toLowerCase();for(const el of this.element.querySelectorAll(".ggib-item"))el.hidden=!el.textContent.toLowerCase().includes(q);});
    const templateSelect=this.element.querySelector("[name=templateId]");
    const artSelect=this.element.querySelector("[name=bundledArtwork]"),artPath=this.element.querySelector("[name=evidenceImage]"),artFilter=this.element.querySelector("[name=artworkFilter]");
    const allArt=context.artworkChoices??artworkChoices();
    const filterArt=()=>{
      if(!artSelect)return;
      const selected=artPath?.value?.trim()??"";
      for(const opt of artSelect.options){
        const item=allArt.find(a=>a.path===opt.value);
        opt.hidden=!!item&&artFilter?.value!=="all"&&item.genre!==artFilter?.value&&item.path!==selected;
      }
    };
    const updateArtwork=()=>{
      const value=artPath?.value?.trim()??"";
      if(artSelect)artSelect.value=!value?"":allArt.some(a=>a.path===value)?value:"__custom__";
      filterArt();
      const img=this.element.querySelector("[data-template-preview]");
      if(img){try{img.src=safeImage(value)||templateImage(templateSelect.value);}catch{img.removeAttribute("src");}}
    };
    const updateTemplate=()=>{const t=templateFor(templateSelect.value);for(const f of t.fields){const label=this.element.querySelector('[data-field-label="'+f.id+'"]');if(label)label.textContent=f.label;}updateArtwork();};
    artSelect?.addEventListener("change",()=>{if(!artPath||artSelect.value==="__custom__")return;artPath.value=artSelect.value;this.dirty=true;updateArtwork();});
    artPath?.addEventListener("change",updateArtwork);
    artFilter?.addEventListener("change",filterArt);
    templateSelect?.addEventListener("change",()=>{this.dirty=true;updateTemplate();});
    if(templateSelect)updateTemplate();
    const archiveFilter=this.element.querySelector("[name=showArchived]");
    archiveFilter?.addEventListener("change",async()=>{
      const next=archiveFilter.checked;
      if(!await this.discard()){archiveFilter.checked=this.showArchived;return;}
      await this.run(async()=>{this.showArchived=next;});
    });
    const select=this.element.querySelector("[name=caseSelect]");
    select?.addEventListener("change",async()=>{const next=select.value;if(!next){select.value=this.caseId??"";return;}if(!await this.discard()){select.value=this.caseId??"";return;}await this.run(async()=>{this.creating=false;this.caseId=next;this.evidenceId=null;this.artworkReport=null;});});
  }
  // Tab navigation changes visibility only; existing input values remain in the DOM.
  static async selectTab(event,target){
    if(this.busy)return;
    const tab=target.dataset.tab;
    if(!["case","evidence","board","portability"].includes(tab)||(!this.caseId&&["evidence","board"].includes(tab)))return;
    this.tab=tab;
    for(const panel of this.element.querySelectorAll("[data-ggib-panel]"))panel.hidden=panel.dataset.ggibPanel!==tab;
    for(const button of this.element.querySelectorAll("[data-action=selectTab]")){
      const selected=button.dataset.tab===tab;button.setAttribute("aria-pressed",String(selected));button.classList.toggle("selected",selected);
    }
  }
  static async diagnoseArtwork(){
    if(this.busy||!this.caseId)return;
    if(this.dirty){ui.notifications.warn("Save or discard changes before checking artwork.");return;}
    await this.run(async()=>{
      this.artworkReport=null;
      const report=await service.diagnoseArtwork(this.caseId);
      this.artworkReport={...report,caseId:this.caseId,results:report.results.map(r=>({...r,usesText:r.uses.join("; ")}))};
      this.tab="portability";
    });
  }
  value(name){return this.element.querySelector('[name="'+name+'"]')?.value??"";}
  async discard(){return !this.dirty||await foundry.applications.api.DialogV2.confirm({window:{title:"Unsaved changes"},content:"<p>Discard unsaved changes?</p>",rejectClose:false});}
  async run(fn,{keepOnError=true}={}){
    requireGM();if(this.busy)return;
    this.busy=true;
    const controls=[...this.element.querySelectorAll("button,input,textarea,select")].filter(e=>!e.disabled);
    controls.forEach(e=>e.disabled=true);
    let success=false;
    try{await fn();this.dirty=false;success=true;if(this.tab!=="portability")this.artworkReport=null;}catch(e){console.error(MODULE_ID,e);ui.notifications.error(e.message??String(e));}
    finally{this.busy=false;controls.forEach(e=>e.disabled=false);if(this.rendered&&(success||!keepOnError)){try{await this.render();}catch(e){console.error(MODULE_ID,e);ui.notifications.error("Manager refresh failed: "+(e.message??String(e)));}}}
  }
  static async importCase(){await this.importPortable(false);}
  static async restoreBackup(){await this.importPortable(true);}
  async importPortable(restoreProgress){
    if(this.busy||!await this.discard())return;
    const file=this.element.querySelector("[name=casePackage]")?.files?.[0];
    if(!file){ui.notifications.warn("Choose an investigation JSON or ZIP file first.");return;}
    const zip=/\.zip$/i.test(file.name);
    if(file.size>(zip?MAX_ZIP:MAX_JSON)){ui.notifications.error("Package exceeds the allowed size.");return;}
    await this.run(async()=>{
      const pack=zip?await decodeCaseZip(await file.arrayBuffer()):null;
      const data=pack?.data??parsePortable(await file.text()),backup=isBackup(data),prep=backup?data.preparation:data;
      if(restoreProgress&&!backup)throw Error("Choose a full investigation backup, not a preparation package.");
      const detail=zip?pack.assets.size+" embedded images will be uploaded to a new asset folder.":"JSON references "+externalArtwork(data).length+" custom image paths; those files must already exist.";
      const warning=restoreProgress?"<p><strong>This will publish "+data.progress.snapshots.length+" saved evidence snapshots to players"+(data.progress.shared?" and share the restored board in navigation":"")+".</strong> The scene will never be activated automatically. Source user-specific permissions are not copied.</p>":"<p>A new private case will be created. Nothing is published.</p>";
      if(!await foundry.applications.api.DialogV2.confirm({window:{title:restoreProgress?"Restore and publish saved progress":"Import private investigation"},content:"<p><strong>"+escapeHTML(prep.case.name)+"</strong></p><p>"+prep.evidence.length+" private drafts. "+detail+"</p>"+warning+"<p>Uploaded artwork is not protected by journal permissions; do not upload secret images to player-browsable storage.</p>",rejectClose:false}))return;
      const ready=pack?await uploadCaseArtwork(pack):data;
      let c;try{c=await service.importCasePackage(ready,{restoreProgress});}catch(e){throw Error((zip&&pack.assets.size?"Case import failed; uploaded artwork may remain in the new asset folder. ":"")+e.message);}
      this.caseId=c.investigationId;this.evidenceId=null;this.creating=false;this.tab="case";this.artworkReport=null;if(c.archived)this.showArchived=true;ui.notifications.info(restoreProgress?"Investigation progress restored.":"Private investigation imported.");
    },{keepOnError:false});
  }
  static async exportCase(){await this.exportPortable(false,false);}
  static async exportZip(){await this.exportPortable(true,false);}
  static async exportBackup(){await this.exportPortable(false,true);}
  static async exportBackupZip(){await this.exportPortable(true,true);}
  static async exportPlayer(){
    if(this.busy||!await this.discard())return;
    await this.run(async()=>{
      const html=service.exportPlayerRecord(this.caseId);
      this.downloadFile(new Blob([html],{type:"text/html;charset=utf-8"}),"discovered-evidence.html");
    });
  }
  downloadFile(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async exportPortable(zip,backup){
    if(this.dirty){ui.notifications.warn("Save or discard changes before exporting.");return;}
    if(this.busy)return;
    await this.run(async()=>{
      const data=backup?service.exportInvestigationBackup(this.caseId):service.exportCasePackage(this.caseId);
      const name=(backup?data.preparation:data).case.name;
      if(!await foundry.applications.api.DialogV2.confirm({window:{title:backup?"Export full investigation backup":"Export private investigation"},content:"<p>This package contains ALL private evidence and GM notes. Keep it away from players. "+(backup?"Saved publication progress and the managed board are included.":"Published progress is not preserved.")+"</p><p>"+(zip?"Custom artwork will be fetched and embedded (PNG, JPEG, WebP). Missing, inaccessible or unsupported artwork stops the export. Bundled illustrations remain references.":"JSON contains references, not image files.")+"</p>",rejectClose:false}))return;
      const blob=new Blob([zip?await encodeCaseZip(data):JSON.stringify(data,null,2)],{type:zip?"application/zip":"application/json"});
      if(blob.size>(zip?MAX_ZIP:MAX_JSON))throw Error("Package exceeds the allowed size.");
      this.downloadFile(blob,(name.replace(/[^a-z0-9_-]+/gi,"-").replace(/^-|-$/g,"")||"investigation")+(backup?"-backup":"")+(zip?".zip":".json"));
    });
  }
  async confirmDeletion(evidenceId=null){
    if(this.busy||!await this.discard())return;
    const caseId=this.caseId;
    let plan;
    try{plan=service.previewDeletion(caseId,evidenceId);}catch(e){ui.notifications.error(e.message);return;}
    const esc=escapeHTML;
    const list=items=>items.length?"<ul>"+items.map(v=>"<li>"+esc(v)+"</li>").join("")+"</ul>":"<p>None</p>";
    if(plan.blockers.length){
      await foundry.applications.api.DialogV2.confirm({window:{title:"Deletion blocked"},content:"<p>No documents have been changed.</p>"+list(plan.blockers),rejectClose:false});
      return;
    }
    const details="<p><strong>Permanently delete "+esc(plan.title)+"?</strong> This cannot be undone by the module.</p>"+
      "<div style='max-height:360px;overflow:auto'><h3>Journals ("+plan.journals.length+")</h3>"+list(plan.journals.map(j=>j.name+" — "+j.pages.length+" pages"))+
      "<h3>Board scenes ("+plan.scenes.length+")</h3>"+list(plan.scenes.map(s=>s.name))+
      "<h3>Managed board objects</h3>"+list(plan.objects.map(o=>o.sceneName+" — "+o.ids.length+" "+o.type))+
      "<p>"+plan.placements.length+" visible placement records; "+plan.reservations.length+" private reservations.</p></div>"+
      "<p>All pages of the listed journals will be deleted. Artwork files, unrelated journals, scenes and shared folders will be preserved. Export the case first if you may need it again.</p>";
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:evidenceId===null?"Delete investigation permanently":"Delete evidence permanently"},content:details,rejectClose:false}))return;
    if(this.caseId!==caseId||(evidenceId!==null&&this.evidenceId!==evidenceId)){ui.notifications.warn("Selection changed. Review deletion again.");return;}
    await this.run(async()=>{
      if(evidenceId===null){await service.deleteInvestigation(caseId,plan.confirmation);this.caseId=null;this.evidenceId=null;this.creating=false;}
      else{await service.deleteEvidence(caseId,evidenceId,plan.confirmation);this.evidenceId=null;}
      ui.notifications.info(evidenceId===null?"Investigation deleted.":"Evidence permanently deleted.");
    },{keepOnError:false});
  }
  static async deleteCase(){await this.confirmDeletion();}
  static async deleteEvidence(){if(this.evidenceId)await this.confirmDeletion(this.evidenceId);}
  static async switchTheme(){
    if(this.busy||!await this.discard())return;
    const id=this.caseId,record=service.getInvestigation(id),target=this.value("caseTheme");
    try{themeFor(target);}catch(e){ui.notifications.error(e.message);return;}
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Switch board theme"},content:"<p>Apply "+escapeHTML(target==="scifi"?"Sci-Fi":"Fantasy")+" to this case? The scene and managed objects will be refreshed in their corresponding positions. Existing journals, artwork selections, publication and private reservations are preserved.</p>",rejectClose:false}))return;
    if(this.caseId!==id)return;
    await this.run(()=>service.switchTheme(id,target,record.revision),{keepOnError:false});
  }
  static async archiveCase(){
    if(this.busy||!await this.discard())return;
    const id=this.caseId,record=service.getInvestigation(id),archived=!record.archived;
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:archived?"Archive investigation":"Restore investigation"},content:"<p>"+(archived?"Hide this case from the default GM list? Published journals and player board access remain unchanged.":"Return this case to the active GM list?")+"</p>",rejectClose:false}))return;
    if(this.caseId!==id)return;
    await this.run(async()=>{await service.setInvestigationArchived(id,archived,record.revision);if(archived&&!this.showArchived){this.caseId=null;this.evidenceId=null;}ui.notifications.info(archived?"Investigation archived.":"Investigation restored.");});
  }
  static async duplicateCase(){
    if(this.busy||!await this.discard())return;
    const id=this.caseId,record=service.getInvestigation(id);
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Duplicate investigation"},content:"<p>Create a fresh private copy of "+escapeHTML(record.name)+"? All saved drafts, GM notes, artwork references and board plans are copied. No published journals or scene objects are copied. The original is unchanged.</p>",rejectClose:false}))return;
    if(this.caseId!==id)return;
    await this.run(async()=>{const copy=await service.duplicateInvestigation(id,record.revision);this.caseId=copy.investigationId;this.evidenceId=null;this.creating=false;ui.notifications.info("Private investigation copy created.");});
  }
  static async newCase(){if(!await this.discard())return;await this.run(async()=>{this.creating=true;this.caseId=null;this.evidenceId=null;this.tab="case";this.artworkReport=null;});}
  static async saveCase(){
    if(this.dirty&&this.caseId&&!await foundry.applications.api.DialogV2.confirm({window:{title:"Save case"},content:"<p>Save case fields? Unsaved evidence edits will be discarded.</p>",rejectClose:false}))return;
    await this.run(async()=>{const raw={name:this.value("caseName"),description:this.value("caseDescription"),gmNotes:this.value("caseNotes"),themeId:this.value("caseTheme")||"fantasy"};
      const record=this.caseId?await service.saveInvestigation(this.caseId,raw,this.caseRevision):await service.createInvestigation(raw);
      this.caseId=record.investigationId;this.creating=false;if(record.boardNameWarning)ui.notifications.warn("Case saved, but scene name synchronization failed. Repair Board to retry.");else ui.notifications.info("Investigation saved.");});
  }
  static async newEvidence(){if(!await this.discard())return;await this.run(async()=>{this.evidenceId=null;});}
  static async selectEvidence(event,target){if(!await this.discard())return;await this.run(async()=>{this.evidenceId=target.dataset.id;});}
  static async saveEvidence(){
    if(this.dirty&&!await foundry.applications.api.DialogV2.confirm({window:{title:"Save evidence"},content:"<p>Save evidence fields? Unsaved case edits will be discarded.</p>",rejectClose:false}))return;
    await this.run(async()=>{const record=await service.saveEvidence(this.caseId,this.evidenceId,{title:this.value("evidenceTitle"),description:this.value("evidenceDescription"),image:this.value("evidenceImage"),gmNotes:this.value("evidenceNotes"),templateId:this.value("templateId"),values:Object.fromEntries(templateFor(this.value("templateId")).fields.map(f=>[f.id,this.value(f.id)]))},this.evidenceRevision);this.evidenceId=record.evidenceId;ui.notifications.info("Private draft saved.");});
  }
  static async publish(){
    if(this.dirty){ui.notifications.warn("Save or discard edits before publication.");return;}
    await this.run(async()=>{await service.publishEvidence(this.caseId,this.evidenceId,this.evidenceRevision);ui.notifications.info("Evidence published; reserved positions applied if a board exists.");},{keepOnError:false});
  }
  static async withdraw(){
    if(!await this.discard())return;
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Withdraw evidence"},content:"<p>Revoke player journal access and remove managed placements? The private draft remains.</p>",rejectClose:false}))return;
    await this.run(async()=>{await service.withdrawEvidence(this.caseId,this.evidenceId);ui.notifications.info("Evidence withdrawn.");});
  }
  static async openJournal(){if(this.dirty){ui.notifications.warn("Save or discard changes first.");return;}await this.run(()=>service.openPublished(this.caseId,this.evidenceId));}
  static async assignPosition(){if(!await this.discard())return;await this.run(async()=>{
    await service.assignPrivatePosition(this.caseId,this.value("planSlot"),this.value("planEvidence"));
    ui.notifications.info("Private position reserved. No scene objects created.");
  });}
  static async clearPositionPlan(){if(!await this.discard())return;await this.run(()=>service.clearPrivatePosition(this.caseId,this.value("planSlot")));}
  static async saveSubjectPlan(){if(!await this.discard())return;await this.run(async()=>{
    await service.savePrivateSubject(this.caseId,{name:this.value("subjectName"),image:this.value("subjectImage")});
    ui.notifications.info("Subject saved privately.");
  });}
  static async createBoard(){if(!await this.discard())return;await this.run(async()=>{await service.createBoard(this.caseId);ui.notifications.info("Investigation board created. Activate manually for players.");});}
  static async viewBoard(){if(this.dirty){ui.notifications.warn("Save or discard edits first.");return;}await this.run(()=>service.viewBoard(this.caseId));}
  static async place(){if(!await this.discard())return;await this.run(()=>service.placeEvidence(this.caseId,this.value("boardSlot"),this.value("boardEvidence")));}
  static async clearPlacement(){if(!await this.discard())return;await this.run(()=>service.clearPlacement(this.caseId,this.value("boardSlot")));}
  static async repairBoard(){if(!await this.discard())return;await this.run(async()=>{const result=await service.repairBoard(this.caseId);ui.notifications.info("Repaired "+result.count+" placements; "+result.skipped+" unavailable.");});}
  static async setSubject(){if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Reveal subject"},content:"<p>Apply this name and artwork to the player-visible board? Other unsaved changes will be discarded.</p>",rejectClose:false}))return;await this.run(()=>service.setSubject(this.caseId,{name:this.value("subjectName"),image:this.value("subjectImage")}));}
  static async pickImage(event,target){
    const field=this.element.querySelector('[name="'+target.dataset.field+'"]');
    if(!field)return;
    const Picker=foundry.applications.apps.FilePicker.implementation??foundry.applications.apps.FilePicker;
    new Picker({type:"image",current:field.value,callback:path=>{field.value=path;this.dirty=true;field.dispatchEvent(new Event("change"));}}).browse();
  }
  static async shareBoard(){
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Share investigation board"},content:"<p>Make this board available in player scene navigation with the supplied public name? This does not publish private evidence or activate the scene. Other unsaved changes will be discarded.</p>",rejectClose:false}))return;
    await this.run(async()=>{await service.shareBoard(this.caseId,this.value("publicBoardName"));ui.notifications.info("Board shared in scene navigation.");});
  }
  static async publishAndPlace(){
    if(this.dirty){ui.notifications.warn("Save or discard edits before publication.");return;}
    await this.run(async()=>{await service.publishAndPlace(this.caseId,this.value("publishSlot"),this.evidenceId,this.evidenceRevision);ui.notifications.info("Evidence published and placed.");},{keepOnError:false});
  }
  static async installMacro(){if(this.dirty){ui.notifications.warn("Save changes first.");return;}await this.run(async()=>{await game.modules.get(MODULE_ID).api.installGMMacro();ui.notifications.info("GM shortcut available in Macros.");});}
  static async refresh(){if(!await this.discard())return;await this.run(async()=>{});}
  async close(options={}){if(this.busy)return this;if(!await this.discard())return this;return super.close(options);}
}
export async function openManager(){requireGM();app??=new InvestigationManager();if(app.rendered){app.bringToFront();return app;}const caseId=globalThis.canvas?.scene?.getFlag(MODULE_ID,"boardInvestigation");if(caseId&&service.listInvestigations({includeArchived:true}).some(c=>c.investigationId===caseId)){app.showArchived=service.getInvestigation(caseId).archived===true||app.showArchived;app.caseId=caseId;app.creating=false;app.evidenceId=null;app.tab="board";app.artworkReport=null;}return app.render({force:true});}
