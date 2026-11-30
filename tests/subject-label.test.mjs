import {test} from "node:test";
import assert from "node:assert/strict";
import {installSubjectTextStyle,subjectFontSize} from "../scripts/board/subject-label.mjs";
test("PIXI v7 retains valid stroke color while subject outline is disabled",()=>{
  class TextStyle{
    #stroke="#ffffff";
    get stroke(){return this.#stroke;}
    set stroke(v){if(typeof v!=="string")throw Error("Invalid color");this.#stroke=v;}
    strokeThickness=3;dropShadow=true;fill="#24180e";
  }
  class Drawing{_getTextStyle(){return new TextStyle();}}
  assert.ok(installSubjectTextStyle(Drawing));
  const d=new Drawing();d.document={getFlag:()=>({slot:"subject"})};
  const style=d._getTextStyle();
  assert.equal(style.stroke,"#ffffff");assert.equal(style.strokeThickness,0);
  assert.equal(style.fill,"#24180e");assert.equal(style.dropShadow,false);
  d.document={getFlag:()=>({slot:"slot-1"})};
  assert.equal(d._getTextStyle().strokeThickness,3);
  assert.ok(installSubjectTextStyle(Drawing));
});
test("PIXI v8 uses a valid zero-width stroke object",()=>{
  globalThis.PIXI={VERSION:"8.0.0"};
  try{
    class Drawing{_getTextStyle(){return {stroke:{color:"#ffffff",width:3},dropShadow:true,fill:"#24180e"};}}
    installSubjectTextStyle(Drawing);
    const d=new Drawing();d.document={getFlag:()=>({slot:"subject"})};
    assert.deepEqual(d._getTextStyle().stroke,{color:"#24180e",width:0});
  }finally{delete globalThis.PIXI;}
});
test("incompatible text styles fall back to a fresh native style",()=>{
  class Drawing{_getTextStyle(){return Object.freeze({stroke:"#fff",strokeThickness:3,dropShadow:true});}}
  installSubjectTextStyle(Drawing);
  const d=new Drawing();d.document={getFlag:()=>({slot:"subject"})};
  assert.equal(d._getTextStyle().strokeThickness,3);
});
test("subject names fit available label width",()=>{
  assert.ok(subjectFontSize(220,40,"Bort Bargith")>subjectFontSize(220,40,"A much longer subject name"));
});
