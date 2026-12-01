import {theme,scifiTheme} from "../core/catalog.mjs";
// Regions are normalized coordinates. Capacity belongs to the layout, never the evidence library.
export function gridLayout(area,columns=4,rows=3){
  if(!Number.isInteger(columns)||!Number.isInteger(rows)||columns<1||rows<1||columns*rows>100)throw Error("Invalid layout capacity.");
  const gap=.012,w=(area.width-gap*(columns-1))/columns,h=(area.height-gap*(rows-1))/rows;
  if(w<=0||h<=0)throw Error("Invalid layout area.");
  return Array.from({length:columns*rows},(_,i)=>({id:"slot-"+(i+1),x:area.x+(i%columns)*(w+gap),y:area.y+Math.floor(i/columns)*(h+gap),width:w,height:h}));
}
const a=theme.safeArea;
export const standardLayout={id:"standard",subject:{x:a.x,y:a.y+.06,width:.19,height:.56},slots:gridLayout({x:a.x+.21,y:a.y,width:a.width-.21,height:a.height})};
export const scifiLayout={id:scifiTheme.layoutId,themeId:"scifi",subject:scifiTheme.subjectPortrait,subjectName:scifiTheme.subjectName,slots:scifiTheme.slots};
export function getLayout(id="standard"){
  if(id===standardLayout.id)return standardLayout;
  if(id===scifiLayout.id)return scifiLayout;
  throw Error("Unsupported board layout.");
}
