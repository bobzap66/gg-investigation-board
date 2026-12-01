import {test} from "node:test";
import assert from "node:assert/strict";
import {collectArtworkReferences,checkArtwork,probeArtwork} from "../scripts/core/artwork-diagnostic.mjs";
test("artwork diagnostic preserves public/private usage and deduplicates paths",async()=>{
 const refs=collectArtworkReferences({board:{themeId:"scifi",plannedSubject:{image:"secret.webp"},subject:{image:"public.webp"}}},[{title:"Draft",image:"secret.webp"},{title:"Default",templateId:"generic"}],[{title:"Old snapshot",image:"public.webp"}]);
 assert.equal(refs.filter(r=>r.path==="secret.webp").length,1);
 assert.deepEqual(refs.find(r=>r.path==="secret.webp").uses,["Private subject","Private draft: Draft"]);
 assert.deepEqual(refs.find(r=>r.path==="public.webp").uses,["Public subject","Published snapshot: Old snapshot"]);
 assert.ok(refs.some(r=>r.path.endsWith("scifi/board.webp")));
 const result=await checkArtwork(refs,{probe:async path=>({ok:path!=="secret.webp",detail:"checked"})});
 assert.equal(result.total,refs.length);assert.equal(result.failed,1);
 assert.equal(result.results.find(r=>!r.ok).path,"secret.webp");
});
test("failed and timed-out image probes report unavailable rather than throwing",async()=>{
 class Ok {set src(v){this.naturalWidth=20;this.naturalHeight=10;this.onload();}}
 class Bad {set src(v){this.onerror();}}
 class Silent {set src(v){}}
 assert.deepEqual(await probeArtwork("a",{ImageClass:Ok}),{ok:true,detail:"20 × 10"});
 assert.equal((await probeArtwork("b",{ImageClass:Bad})).ok,false);
 assert.equal((await probeArtwork("c",{ImageClass:Silent,timeout:2})).ok,false);
 const results=await checkArtwork([{path:"a",uses:[]}],{probe:async()=>{throw Error("bad");}});
 assert.equal(results.failed,1);
});
