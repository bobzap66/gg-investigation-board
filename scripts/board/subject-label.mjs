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
    if(!style||this.document?.getFlag?.(MODULE_ID,PLACE)?.slot!=="subject")return style;
    try{
      const major=Number(String(globalThis.PIXI?.VERSION??"7").split(".")[0])||7;
      // PIXI v7 requires a valid stroke color, even when its thickness is zero.
      // Do not assign null: the color parser may throw and prevent text drawing.
      if(major>=8)style.stroke={color:"#24180e",width:0};
      else style.strokeThickness=0;
      style.dropShadow=false;
      // Keep the native fill, weight and remaining text style intact.
      return style;
    }catch(error){
      console.warn(MODULE_ID,"Subject text styling unavailable; using native text style.",error);
      return base.apply(this,args);
    }
  }
  wrapped.ggibSubjectStyle=true;proto._getTextStyle=wrapped;return true;
}
export function subjectFontSize(width,height,name){
  return Math.max(8,Math.min(24,Math.floor(height*.55),Math.floor(width*.84/(Math.max(1,Array.from(name).length)*.62))));
}
