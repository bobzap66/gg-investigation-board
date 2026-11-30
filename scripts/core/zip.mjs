// Bounded ZIP32 subset: stored and raw-deflate entries, no encryption, ZIP64 or paths outside the package.
export const MAX_ZIP=64*1024*1024, MAX_IMAGE=10*1024*1024, MAX_JSON=8*1024*1024;
const MAX_FILES=1003, encoder=new TextEncoder(), decoder=new TextDecoder("utf-8",{fatal:true});
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?(0xedb88320^(i>>>1)):i>>>1;return i>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
const validName=n=>n==="case.json"||/^artwork\/[A-Za-z0-9_-]{1,120}\.(png|jpg|jpeg|webp)$/.test(n);
const limit=n=>n==="case.json"?MAX_JSON:MAX_IMAGE;
function guard(ok,message="Invalid or unsupported ZIP archive."){if(!ok)throw Error(message);}
function bytes(v){return v instanceof Uint8Array?v:new Uint8Array(v);}
function block(n){const a=new Uint8Array(n);return [a,new DataView(a.buffer)];}
function join(parts){const n=parts.reduce((s,p)=>s+p.length,0);guard(n<=MAX_ZIP,"ZIP exceeds 64 MiB.");const out=new Uint8Array(n);let p=0;for(const a of parts){out.set(a,p);p+=a.length;}return out;}
export function writeZip(files){
  guard(files instanceof Map&&files.size>0&&files.size<=MAX_FILES);
  const local=[],central=[];let offset=0,total=0;
  for(const [name,value] of files){
    guard(validName(name),"Invalid ZIP filename.");const data=bytes(value),n=encoder.encode(name),crc=crc32(data);
    total+=data.length;guard(data.length>0&&data.length<=limit(name)&&total<=MAX_ZIP,"Package size limit exceeded.");
    const [l,lv]=block(30),[c,cv]=block(46);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(12,33,true);lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,n.length,true);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);
    local.push(l,n,data);central.push(c,n);offset+=l.length+n.length+data.length;
  }
  const [e,ev]=block(22);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.size,true);ev.setUint16(10,files.size,true);ev.setUint32(12,central.reduce((n,a)=>n+a.length,0),true);ev.setUint32(16,offset,true);
  return join([...local,...central,e]);
}
async function inflate(data,expected){
  guard(typeof DecompressionStream==="function","This browser cannot decompress ZIP files; use ZIP_STORED.");
  const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const out=new Uint8Array(expected);let pos=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;guard(pos+value.length<=expected,"Decompressed entry exceeds its declared size.");out.set(value,pos);pos+=value.length;}}
  finally{await reader.cancel().catch(()=>{});}
  guard(pos===expected,"Decompressed size mismatch.");return out;
}
export async function readZip(input){
  const a=bytes(input),v=new DataView(a.buffer,a.byteOffset,a.byteLength),u16=p=>v.getUint16(p,true),u32=p=>v.getUint32(p,true);
  guard(a.length>=22&&a.length<=MAX_ZIP,"ZIP must be at most 64 MiB.");
  let end=-1;
  for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===a.length){end=i;break;}
  guard(end>=0&&u16(end+4)===0&&u16(end+6)===0);
  const count=u16(end+10),size=u32(end+12),start=u32(end+16);
  guard(count>0&&count<=MAX_FILES&&u16(end+8)===count&&start+size===end);
  const names=new Set(),ranges=[],records=[];let p=start,total=0;
  for(let i=0;i<count;i++){
    guard(p+46<=end&&u32(p)===0x02014b50);
    const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),length=u32(p+24),nl=u16(p+28),xl=u16(p+30),cl=u16(p+32),off=u32(p+42);
    guard((flags&~0x806)===0&&(method===0||method===8)&&u16(p+34)===0,"ZIP encryption, streamed descriptors, multi-disk and ZIP64 are unsupported.");
    guard(p+46+nl+xl+cl<=end&&nl>0&&nl<=160);
    const name=decoder.decode(a.subarray(p+46,p+46+nl));
    guard(validName(name)&&!names.has(name),"Unsafe or duplicate ZIP filename.");names.add(name);
    total+=length;guard(length>0&&length<=limit(name)&&total<=MAX_ZIP,"Uncompressed package size limit exceeded.");
    guard(off+30<=start&&u32(off)===0x04034b50);
    const ln=u16(off+26),lx=u16(off+28),dataStart=off+30+ln+lx,dataEnd=dataStart+compressed;
    guard(dataEnd<=start&&ln===nl&&decoder.decode(a.subarray(off+30,off+30+ln))===name);
    guard(u16(off+6)===flags&&u16(off+8)===method&&u32(off+14)===crc&&u32(off+18)===compressed&&u32(off+22)===length);
    guard(method!==0||compressed===length);
    ranges.push([off,dataEnd]);records.push({name,method,crc,length,dataStart,dataEnd});p+=46+nl+xl+cl;
  }
  guard(p===end);ranges.sort((a,b)=>a[0]-b[0]);for(let i=1;i<ranges.length;i++)guard(ranges[i][0]>=ranges[i-1][1],"Overlapping ZIP entries.");
  const files=new Map();
  for(const r of records){const raw=a.subarray(r.dataStart,r.dataEnd),data=r.method===0?raw.slice():await inflate(raw,r.length);guard(crc32(data)===r.crc,"ZIP checksum mismatch: "+r.name);files.set(r.name,data);}
  return files;
}
