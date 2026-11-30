import {MODULE_ID,PLACE} from "../constants.mjs";
export function managedPlacements(scene,caseId,evidenceId){
  const match=d=>{const p=d.getFlag(MODULE_ID,PLACE);return p?.investigationId===caseId&&p.evidenceId===evidenceId;};
  return {Tile:(scene.tiles?.contents??[]).filter(match),Note:(scene.notes?.contents??[]).filter(match),...(scene.drawings?{Drawing:scene.drawings.contents.filter(match)}:{})};
}
export async function clearEvidencePlacements(scenes,caseId,evidenceId){
  for(const scene of scenes){
    for(const [type,docs] of Object.entries(managedPlacements(scene,caseId,evidenceId))){
      if(docs.length)await scene.deleteEmbeddedDocuments(type,docs.map(d=>d.id));
    }
  }
}
