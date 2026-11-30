// Foundry v14 tile coordinates refer to texture anchors.
export function topLeftTexture(src,extra={}){return {src,...extra,anchorX:0,anchorY:0};}
export function topLeftPatch(rect){return {...rect,"texture.anchorX":0,"texture.anchorY":0};}
export function tileTopLeft(tile){return {x:tile.x-tile.width*(tile.texture?.anchorX??0),y:tile.y-tile.height*(tile.texture?.anchorY??0)};}
export function rectPixels(rect,d){
  if(![d.sceneX,d.sceneY,d.sceneWidth,d.sceneHeight].every(Number.isFinite)||d.sceneWidth<=0||d.sceneHeight<=0)throw Error("Invalid board dimensions.");
  return {x:Math.round(d.sceneX+rect.x*d.sceneWidth),y:Math.round(d.sceneY+rect.y*d.sceneHeight),width:Math.round(rect.width*d.sceneWidth),height:Math.round(rect.height*d.sceneHeight)};
}
export function fitImage(box,w,h){
  if(![w,h,box.width,box.height].every(n=>Number.isFinite(n)&&n>0))throw Error("Invalid image dimensions.");
  const scale=Math.min(box.width/w,box.height/h),width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
  return {x:box.x+Math.round((box.width-width)/2),y:box.y+Math.round((box.height-height)/2),width,height};
}
