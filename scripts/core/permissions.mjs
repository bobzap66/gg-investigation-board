import {LEVEL} from "../constants.mjs";
export function requireGM(){if(!globalThis.game?.user?.isGM)throw Error("GM permission is required.");}
export function requireWriter(){
  requireGM();
  const active=game.users?.activeGM;
  if(active&&active.id!==game.user.id)throw Error("Use the active GM client for investigation changes.");
}
export function isPrivate(entry,players=[],gms=[]){
  // Foundry grants the creator OWNER. Accept only explicit grants to currently known GM accounts.
  const gmIds=new Set(Array.from(gms).filter(u=>u.isGM).map(u=>u.id));
  const allowed=ownership=>Object.entries(ownership??{}).every(([id,n])=>n<=LEVEL.none||(id!=="default"&&gmIds.has(id)));
  const pages=entry.pages?.contents??[];
  return entry.ownership?.default===LEVEL.none &&
    allowed(entry.ownership) &&
    pages.every(p=>allowed(p.ownership)) &&
    Array.from(players).every(p=>!entry.testUserPermission(p,LEVEL.limited)&&pages.every(q=>!q.testUserPermission(p,LEVEL.limited)));
}
export function isPublished(entry,players=[]){
  return entry.ownership?.default>=LEVEL.observer &&
    Array.from(players).every(p=>entry.testUserPermission(p,LEVEL.observer)&&(entry.pages?.contents??[]).every(q=>q.testUserPermission(p,LEVEL.observer)));
}
// Remove individual grants, including grants to accounts not currently connected.
export function revokePatch(ownership={}){
  const patch={"ownership.default":LEVEL.none};
  for(const id of Object.keys(ownership))if(id!=="default")patch["ownership.-="+id]=null;
  return patch;
}
export async function revoke(entry){
  // Revoke entry first, then any explicit page grants.
  await entry.update(revokePatch(entry.ownership));
  const pages=entry.pages?.contents??[];
  if(pages.length)await entry.updateEmbeddedDocuments("JournalEntryPage",pages.map(p=>({_id:p.id,...revokePatch(p.ownership)})));
}
