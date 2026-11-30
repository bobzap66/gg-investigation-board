import {test} from "node:test";
import assert from "node:assert/strict";
import {writeZip,readZip,crc32} from "../scripts/core/zip.mjs";
import {encodeCaseZip,decodeCaseZip,remapCaseArtwork} from "../scripts/core/portable-artwork.mjs";
const png=Uint8Array.from([137,80,78,71,13,10,26,10,...Array(16).fill(0)]),enc=new TextEncoder();
const opts={verify:async()=>{}};
const sample=()=>({format:"gg-investigation-board.case",version:1,case:{name:"Case",gmNotes:"SECRET"},evidence:[{key:"a",title:"Clue",templateId:"generic",image:"worlds/test/art.png"},{key:"b",title:"Other",templateId:"generic",image:"modules/gg-investigation-board/assets/evidence/generic.webp"}],board:{themeId:"scifi",subject:{name:"Subject",image:"worlds/test/art.png"},placements:[{slot:"slot-12",evidenceKey:"a"}]}});
test("ZIP stored round trip and checksum",async()=>{
 assert.equal(crc32(enc.encode("123456789")),0xcbf43926);
 const files=new Map([["case.json",enc.encode("{}")],["artwork/image.png",png]]);
 const zip=writeZip(files);assert.deepEqual(await readZip(zip),files);
 const bad=zip.slice();bad[39]^=1;await assert.rejects(readZip(bad));
 assert.throws(()=>writeZip(new Map([["../bad.png",png]])));
});
test("package embeds unique custom images and remaps without publishing",async()=>{
 let loads=0;const zip=await encodeCaseZip(sample(),{...opts,load:async()=>{loads++;return png;}});
 assert.equal(loads,1);
 const pack=await decodeCaseZip(zip,opts);
 assert.equal(pack.assets.size,1);assert.equal(pack.data.board.themeId,"scifi");assert.equal(pack.data.case.gmNotes,"SECRET");
 assert.equal(pack.data.board.subject.image,pack.data.evidence[0].image);
 let uploads=0;const data=await remapCaseArtwork(pack,async()=>{uploads++;return "new-folder/image.png";});
 assert.equal(uploads,1);assert.equal(data.evidence[0].image,"new-folder/image.png");assert.equal(data.board.subject.image,"new-folder/image.png");
 assert.equal(data.evidence[1].image,sample().evidence[1].image);
 assert.equal(data.evidence[0].published,undefined);
});
test("invalid or missing artwork rejects before uploads",async()=>{
 await assert.rejects(encodeCaseZip(sample(),{...opts,load:async()=>{throw Error("missing");}}),/Cannot embed artwork/);
 await assert.rejects(encodeCaseZip(sample(),{...opts,load:async()=>enc.encode("<svg/>")}),/Only PNG/);
 await assert.rejects(decodeCaseZip(writeZip(new Map([["case.json",enc.encode(JSON.stringify(sample()))]])),opts),/missing embedded artwork/);
 const x=sample();x.evidence[0].image=x.board.subject.image="artwork/picture.jpg";
 await assert.rejects(decodeCaseZip(writeZip(new Map([["case.json",enc.encode(JSON.stringify(x))],["artwork/picture.jpg",png]])),opts),/extension/);
});
