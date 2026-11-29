import {clips} from './clips.js';

export const byId = new Map(clips.map(clip=>[clip.id,clip]));
export const VERSION = 1;
export const NOTE_LIMIT = 1200;
const proof = {place:new Set(['r04/1','r05/0']),reason:new Set(['r02/0','r06/0'])};

export function words(value) {
  if(typeof value!=='string')return [];
  const clean=value.normalize('NFKC').toLowerCase().replace(/ًا|اً/gu,'').replace(/[\u064b-\u065f\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
  return (clean.match(/[\p{L}\p{N}]+/gu)||[]).map(token=>{
    if(/^[وفب]ال.{2}/u.test(token))token=token.slice(1);
    if(/^ال.{2}/u.test(token))token=token.slice(2);
    if(/^[a-z]{4,}s$/.test(token)&&!token.endsWith('ss'))token=token.slice(0,-1);
    return token;
  });
}
const indexes=new Map(clips.map(clip=>[clip.id,new Set(clip.lines.flat().flatMap(words))]));
const fixedKeys=(obj,keys)=>!!obj && typeof obj==='object' && !Array.isArray(obj) &&
  Object.keys(obj).length===keys.length && keys.every(k=>Object.hasOwn(obj,k));
const term=t=>typeof t==='string'&&t.trim()===t&&t.length>=1&&t.length<=48&&words(t).length>=1&&words(t).length<=6;
function learned(terms,seen) {
  return terms.length>0 && terms.every(t=>term(t)&&words(t).every(word=>seen.some(id=>indexes.get(id)?.has(word))));
}
function hit(id,terms) {
  return terms.every(t=>words(t).every(word=>indexes.get(id)?.has(word)));
}
export function fresh() {
  return {version:VERSION,trail:[],current:'r01',query:'',pins:[],choices:{place:null,reason:null},notes:'',attempts:0,closed:false};
}
export const opened=s=>['r01',...s.trail.map(step=>step.id)];
export const searchTerms=s=>[...new Set([s.query.trim(),...s.pins].filter(Boolean))];
export function search(s) {
  const terms=searchTerms(s);
  if(!terms.length)return {status:'empty',ids:[]};
  if(!learned(terms,opened(s)))return {status:'unheard',ids:[]};
  return {status:'matched',ids:clips.filter(c=>hit(c.id,terms)).map(c=>c.id)};
}
export function visit(s,id) {
  if(opened(s).includes(id))return {...s,current:id};
  if(!search(s).ids.includes(id))return s;
  return {...s,current:id,trail:[...s.trail,{id,terms:searchTerms(s)}]};
}
export function pin(s) {
  const value=s.query.trim();
  if(!learned([value],opened(s))||s.pins.includes(value)||s.pins.length>=3)return s;
  return {...s,query:'',pins:[...s.pins,value]};
}
export function conclusion(s) {
  const roles=['place','reason'];
  const missing=roles.filter(key=>!s.choices[key]);
  const unsupported=roles.filter(key=>s.choices[key]&&!proof[key].has(s.choices[key]));
  return {missing,unsupported,accepted:!missing.length&&!unsupported.length};
}
export function checked(s) {
  const result=conclusion(s);
  return result.missing.length?s:{...s,attempts:Math.min(999,s.attempts+1),closed:result.accepted};
}
export function validDraft(s) {
  if(!fixedKeys(s,Object.keys(fresh()))||s.version!==VERSION||typeof s.notes!=='string'||s.notes.length>NOTE_LIMIT||
     typeof s.query!=='string'||s.query.length>48||!Array.isArray(s.trail)||s.trail.length>=clips.length||
     !fixedKeys(s.choices,['place','reason'])||!Number.isInteger(s.attempts)||s.attempts<0||s.attempts>999||typeof s.closed!=='boolean')return false;
  const seen=['r01'];
  for(const step of s.trail) {
    if(!fixedKeys(step,['id','terms'])||!byId.has(step.id)||seen.includes(step.id)||!Array.isArray(step.terms)||
       step.terms.length>4||!learned(step.terms,seen)||!hit(step.id,step.terms))return false;
    seen.push(step.id);
  }
  if(!seen.includes(s.current)||!Array.isArray(s.pins)||s.pins.length>3||new Set(s.pins).size!==s.pins.length||
     s.pins.some(t=>!learned([t],seen)))return false;
  for(const ref of Object.values(s.choices)) {
    if(ref===null)continue;
    if(typeof ref!=='string'||!/^r0[1-6]\/[01]$/.test(ref)||!seen.includes(ref.split('/')[0]))return false;
  }
  return !s.closed||(s.attempts>0&&conclusion(s).accepted);
}
export function quote(ref) {
  const [id,line]=ref.split('/');return byId.get(id).lines[Number(line)];
}
export function audioFile(id,lang) {
  if(!byId.has(id)||!['ar','en'].includes(lang))throw Error('asset');
  return id+(lang==='ar'?'-ar':'')+'.mp3';
}
