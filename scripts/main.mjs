import {installSubjectTextStyle} from "./board/subject-label.mjs";
import {MODULE_ID} from "./constants.mjs";
import {InvestigationManager,openManager} from "./ui/manager.mjs";
import {installGMMacro} from "./gm-macros.mjs";
import {openEvidenceBrowser,fitBoard,installPlayerHooks} from "./ui/player.mjs";
Hooks.once("init",()=>{
  installPlayerHooks();
  installSubjectTextStyle();
  game.settings.registerMenu(MODULE_ID,"manager",{name:"Investigation Board",label:"Open Investigation Manager",hint:"Manage private investigations and evidence.",icon:"fa-solid fa-magnifying-glass",type:InvestigationManager,restricted:true});
});
Hooks.once("ready",()=>{
  game.modules.get(MODULE_ID).api=Object.freeze({openManager,installGMMacro,openEvidenceBrowser,fitBoard});
});
