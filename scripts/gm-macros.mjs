import {MODULE_ID} from "./constants.mjs";
import {requireWriter} from "./core/permissions.mjs";
export async function installGMMacro(){
  requireWriter();
  const existing=game.macros.contents.find(m=>m.getFlag(MODULE_ID,"shortcut")==="manager");
  if(existing)return existing;
  return foundry.documents.Macro.create({name:"Investigation Board",type:"script",img:"modules/gg-investigation-board/assets/themes/fantasy/module-icon.webp",command:'if (game.user.isGM) await game.modules.get("gg-investigation-board").api.openManager();',ownership:{default:0,[game.user.id]:3},flags:{[MODULE_ID]:{shortcut:"manager"}}});
}
