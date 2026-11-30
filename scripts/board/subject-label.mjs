import {MODULE_ID,PLACE} from "../constants.mjs";
// Native text drawings derive a contrasting outline independently of shape stroke.
// Scope changes to our subject drawings, leaving every other drawing unchanged.
export function installSubjectTextStyle(DrawingClass=globalThis.CONFIG?.Drawing?.objectClass){
  const proto=DrawingClass?.prototype;
  if(!proto||typeof proto._getTextStyle!=="function")return false;
  const base=proto._getTextStyle;
  if(base.ggibSubjectStyle)return true;
  function wrapped(...args){
    const style=base.apply(this,args);
    if(this.document?.getFlag?.(MODULE_ID,PLACE)?.slot!=="subject")return style;
    if("strokeThickness" in style)style.strokeThickness=0;
    if("stroke" in style)style.stroke=null;
    style.dropShadow=false;
    style.fill="#24180e";
    style.fontWeight="bold";
    return style;
  }
  wrapped.ggibSubjectStyle=true;proto._getTextStyle=wrapped;return true;
}
export function subjectFontSize(width,height,name){
  return Math.max(8,Math.min(24,Math.floor(height*.55),Math.floor(width*.84/(Math.max(1,Array.from(name).length)*.62))));
}
