import {validDraft,opened,audioFile,byId} from './rules.js';
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
export const LIMIT=2*1024*1024;
const format='raven-harbour-recordings';
export const pack=s=>({format,version:1,data:s});
function readJSON(bytes) {
  if(bytes.length>16000)throw Error('size');
  const f=JSON.parse(decoder.decode(bytes));
  if(!f||f.format!==format||f.version!==1||Object.keys(f).length!==3||!validDraft(f.data))throw Error('format');
  return f.data;
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{
  let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;
  return c>>>0;
});
function crc(bytes) {
  let value=0xffffffff;for(const n of bytes)value=crcTable[(value^n)&255]^(value>>>8);
  return (value^0xffffffff)>>>0;
}
async function genuine(bytes,id,lang) {
  const info=byId.get(id)?.editions[lang];
  if(!info||bytes.length!==info.bytes||crc(bytes)!==info.crc32)return false;
  if(!globalThis.crypto?.subtle)return true;
  const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')===info.sha256;
}
function header(length,signature) {
  const v=new DataView(new ArrayBuffer(length));v.setUint32(0,signature,true);return v;
}
function archive(files) {
  const bodies=[],directory=[];
  let offset=0,centralSize=0;
  for(const [path,bytes] of files) {
    const name=encoder.encode(path),sum=crc(bytes);
    const local=header(30,0x04034b50),central=header(46,0x02014b50);
    local.setUint16(4,20,true);local.setUint16(12,33,true);local.setUint32(14,sum,true);
    local.setUint32(18,bytes.length,true);local.setUint32(22,bytes.length,true);local.setUint16(26,name.length,true);
    central.setUint16(4,20,true);central.setUint16(6,20,true);central.setUint16(14,33,true);
    central.setUint32(16,sum,true);central.setUint32(20,bytes.length,true);central.setUint32(24,bytes.length,true);
    central.setUint16(28,name.length,true);central.setUint32(42,offset,true);
    bodies.push(local.buffer,name,bytes);directory.push(central.buffer,name);
    offset+=30+name.length+bytes.length;centralSize+=46+name.length;
  }
  const end=header(22,0x06054b50);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
  end.setUint32(12,centralSize,true);end.setUint32(16,offset,true);
  return new Blob([...bodies,...directory,end.buffer],{type:'application/zip'});
}
function transcript(s) {
  return opened(s).map(id=>{
    const c=byId.get(id);
    return [c.time+' · '+c.role.join(' / '),...c.lines.map((v,i)=>['ar','en'].map((lng,k)=>{
      const [a,b]=c.editions[lng].marks[i];return lng+' '+a.toFixed(2)+'–'+b.toFixed(2)+' s  '+v[k];
    }).join('\n'))].join('\n');
  }).join('\n\n');
}
export async function makeZip(s) {
  if(!validDraft(s))throw Error('format');
  const files=[['session.json',encoder.encode(JSON.stringify(pack(s)))],['transcripts.txt',encoder.encode(transcript(s))]];
  for(const id of opened(s))for(const lang of ['ar','en']) {
    const name=audioFile(id,lang);
    const response=await fetch(new URL('./audio/'+name,import.meta.url));
    if(!response.ok)throw Error('audio');
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(!await genuine(bytes,id,lang))throw Error('audio');
    files.push(['audio/'+name,bytes]);
  }
  return archive(files);
}
export async function readFile(file) {
  if(file.size>LIMIT)throw Error('size');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(bytes[0]!==80 || bytes[1]!==75)return readJSON(bytes);
  const v=new DataView(bytes.buffer);
  const tail=bytes.length-22;
  if(tail<0||v.getUint32(tail,true)!==0x06054b50||v.getUint16(tail+20,true)!==0||
      v.getUint32(tail+4,true)!==0)throw Error('zip');
  const count=v.getUint16(tail+10,true),start=v.getUint32(tail+16,true);
  if(count<4||count>14||v.getUint16(tail+8,true)!==count||start+v.getUint32(tail+12,true)!==tail)throw Error('zip');
  // Only our bounded, stored entries are accepted. Media never executes or
  // replaces the locally shipped recordings when a journal is reopened.
  const names=new Set();let central=start,local=0,state,printed;
  for(let i=0;i<count;i++) {
    if(central+46>tail||local+30>start||v.getUint32(central,true)!==0x02014b50||v.getUint32(local,true)!==0x04034b50||
      v.getUint32(central+42,true)!==local||v.getUint32(central+8,true)||v.getUint32(local+6,true)||
      v.getUint32(central+30,true)||v.getUint16(local+28,true))throw Error('zip');
    const length=v.getUint16(central+28,true),size=v.getUint32(central+24,true),sum=v.getUint32(central+16,true);
    if(size!==v.getUint32(central+20,true)||size!==v.getUint32(local+22,true)||size!==v.getUint32(local+18,true)||
      sum!==v.getUint32(local+14,true)||length!==v.getUint16(local+26,true)||!length||length>40||
      local+30+length+size>start||central+46+length>tail)throw Error('zip');
    const name=decoder.decode(bytes.subarray(central+46,central+46+length));
    if(name!==decoder.decode(bytes.subarray(local+30,local+30+length))||names.has(name)||
       !/^(session\.json|transcripts\.txt|audio\/r0[1-6](-ar)?\.mp3)$/.test(name))throw Error('path');
    const content=bytes.subarray(local+30+length,local+30+length+size);
    if(crc(content)!==sum)throw Error('crc');
    if(name==='session.json')state=readJSON(content);
    else if(name==='transcripts.txt')printed=decoder.decode(content);
    else {
      const id=name.slice(6,9),lang=name.endsWith('-ar.mp3')?'ar':'en';
      if(!await genuine(content,id,lang))throw Error('audio');
    }
    names.add(name);central+=46+length;local+=30+length+size;
  }
  if(local!==start||central!==tail||!state||printed!==transcript(state)||names.size!==2+opened(state).length*2||
     opened(state).some(id=>['ar','en'].some(lng=>!names.has('audio/'+audioFile(id,lng)))))throw Error('zip');
  return state;
}
