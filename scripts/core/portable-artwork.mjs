import {artworkChoices} from "./catalog.mjs";
import {safeImage} from "./records.mjs";
import {validatePortable,parsePortable,isBackup} from "./backup.mjs";
import {requireWriter} from "./permissions.mjs";
import {writeZip,readZip,MAX_IMAGE,MAX_JSON,MAX_ZIP} from "./zip.mjs";
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
const bundled=()=>new Set(artworkChoices().map(a=>a.path));
function refs(data){
  if(isBackup(data))return [...refs(data.preparation),data.progress.subject,...data.progress.snapshots];
  return [data.board.subject,...data.evidence];
}
export function externalArtwork(data){const known=bundled();return [...new Set(refs(data).map(r=>r.image).filter(p=>p&&!known.has(p)))];}
function imageType(b){
  if(b.length>=24&&[137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x))return {ext:"png",mime:"image/png"};
  if(b.length>=4&&b[0]===255&&b[1]===216&&b[2]===255)return {ext:"jpg",mime:"image/jpeg"};
  if(b.length>=16&&String.fromCharCode(...b.subarray(0,4))==="RIFF"&&String.fromCharCode(...b.subarray(8,12))==="WEBP")return {ext:"webp",mime:"image/webp"};
  throw Error("Only PNG, JPEG and WebP images can be embedded.");
}
function checkImage(b,name){
  if(!(b instanceof Uint8Array)||b.length>MAX_IMAGE)throw Error("Artwork exceeds 10 MiB: "+name);
  const type=imageType(b);
  if(name&&name.startsWith("artwork/")&&!name.endsWith("."+type.ext)&&!(type.ext==="jpg"&&name.endsWith(".jpeg")))throw Error("Artwork extension does not match its contents: "+name);
  return type;
}
async function verifyDecoded(bytes,type){
  if(typeof createImageBitmap!=="function")throw Error("Image validation is unavailable in this browser.");
  const image=await createImageBitmap(new Blob([bytes],{type:type.mime}));
  try{if(!image.width||!image.height||image.width>8192||image.height>8192||image.width*image.height>32000000)throw Error("Artwork exceeds the allowed pixel dimensions.");}
  finally{image.close();}
}
async function fetchImage(path){
  const url=new URL(safeImage(path),document.baseURI);
  if(!["http:","https:"].includes(url.protocol)||url.username||url.password)throw Error("Unsupported artwork URL.");
  const response=await fetch(url,{credentials:"same-origin",redirect:"error",signal:AbortSignal.timeout(30000)});
  if(!response.ok||!response.body)throw Error("Could not read artwork (HTTP "+response.status+").");
  const reader=response.body.getReader(),parts=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX_IMAGE)throw Error("Artwork exceeds 10 MiB.");parts.push(value);}}
  finally{await reader.cancel().catch(()=>{});}
  const result=new Uint8Array(size);let pos=0;for(const part of parts){result.set(part,pos);pos+=part.length;}return result;
}
export async function encodeCaseZip(raw,{load=fetchImage,verify=verifyDecoded}={}){
  const data=validatePortable(raw),files=new Map(),paths=new Map();let total=0;
  for(const path of externalArtwork(data)){
    try{
      const b=await load(path),type=checkImage(b);total+=b.length;if(total>MAX_ZIP)throw Error("Package exceeds 64 MiB.");
      await verify(b,type);
      const name="artwork/image-"+(paths.size+1)+"."+type.ext;
      paths.set(path,name);files.set(name,b);
    }catch(e){throw Error("Cannot embed artwork "+path+": "+e.message);}
  }
  for(const ref of refs(data))if(paths.has(ref.image))ref.image=paths.get(ref.image);
  files.set("case.json",enc.encode(JSON.stringify(data,null,2)));
  return writeZip(files);
}
export async function decodeCaseZip(input,{verify=verifyDecoded}={}){
  const files=await readZip(input);
  if(!files.has("case.json"))throw Error("ZIP is missing case.json.");
  const data=parsePortable(dec.decode(files.get("case.json"))),wanted=new Set(externalArtwork(data)),assets=new Map();
  for(const path of wanted){
    if(!path.startsWith("artwork/")||!files.has(path))throw Error("ZIP is missing embedded artwork: "+path);
    const b=files.get(path),type=checkImage(b,path);await verify(b,type);assets.set(path,{bytes:b,...type});
  }
  if(files.size!==assets.size+1)throw Error("ZIP contains unreferenced artwork.");
  return {data,assets};
}
export async function remapCaseArtwork(pack,upload){
  const data=validatePortable(pack.data),mapped=new Map();
  for(const [name,asset] of pack.assets){
    const path=safeImage(await upload(name,asset));
    if(!path||path.startsWith("artwork/"))throw Error("Upload did not return a valid destination path.");
    mapped.set(name,path);
  }
  for(const ref of refs(data))if(mapped.has(ref.image))ref.image=mapped.get(ref.image);
  return data;
}
export async function uploadCaseArtwork(pack){
  requireWriter();
  if(!pack.assets.size)return validatePortable(pack.data);
  const picker=foundry.applications.apps.FilePicker.implementation??foundry.applications.apps.FilePicker;
  const source=globalThis.ForgeVTT?.usingTheForge?"forgevtt":"data";
  const parent="gg-investigation-board",dir=parent+"/import-"+foundry.utils.randomID(24);
  const uploaded=[];
  try{
    if(source==="data"){
      try{await picker.browse(source,parent);}catch{await picker.createDirectory(source,parent);}
    }
    await picker.createDirectory(source,dir);
    const data=await remapCaseArtwork(pack,async(name,asset)=>{
      requireWriter();
      const filename=name.split("/").at(-1);
      const file=new File([asset.bytes],filename,{type:asset.mime});
      const response=await picker.upload(source,dir,file,{}, {notify:false});
      if(!response?.path)throw Error("FilePicker did not return an uploaded path for "+filename);
      uploaded.push(response.path);return response.path;
    });
    return data;
  }catch(e){throw Error("Artwork upload failed. No case was created. "+uploaded.length+" files may remain in "+dir+". "+e.message);}
}
