import {test} from "node:test";
import assert from "node:assert/strict";
import {installSubjectTextStyle,subjectFontSize} from "../scripts/board/subject-label.mjs";
test("only subject labels lose outlines and shadows",()=>{
  class Drawing{_getTextStyle(){return {fill:"#fff",stroke:{color:0xffffff,width:3},dropShadow:true};}}
  assert.ok(installSubjectTextStyle(Drawing));
  const d=new Drawing();d.document={getFlag:()=>({slot:"subject"})};
  assert.equal(d._getTextStyle().stroke,null);assert.equal(d._getTextStyle().fill,"#24180e");
  assert.equal(d._getTextStyle().dropShadow,false);
  d.document={getFlag:()=>({slot:"slot-1"})};
  assert.equal(d._getTextStyle().stroke.width,3);
  assert.ok(installSubjectTextStyle(Drawing));
  assert.ok(subjectFontSize(220,40,"Bort Bargith")>subjectFontSize(220,40,"A much longer subject name"));
});
