import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile as readAsset} from 'node:fs/promises';
import {clips} from '../raven/late-night/recordings/clips.js';
import {fresh,validDraft,visit,search,pin,checked,audioFile} from '../raven/late-night/recordings/rules.js';
import {pack,readFile,makeZip} from '../raven/late-night/recordings/files.js';
const open=(s,query,id)=>visit({...s,query},id);
test('spoken cues, identifiers, durations and visualizations exist in both editions',()=>{
  const ids=new Set();
  for(const c of clips){
    assert(!ids.has(c.id));ids.add(c.id);
    for(const lang of ['ar','en']){const e=c.editions[lang];assert.equal(e.marks.length,c.lines.length);
      assert.equal(e.waveform.length,48);assert(e.waveform.some(x=>x>70));let last=0;
      for(const [a,b] of e.marks){assert(a>=last&&b>a&&b<=e.seconds);last=b;}
      assert.match(audioFile(c.id,lang),/^r0[1-6](-ar)?\.mp3$/);}
  }
  assert.equal(ids.size,6);
});
test('search follows viewed language-normalized transcripts and intersections; pin removal widens the page',()=>{
  const s=fresh();assert(validDraft(s));
  assert.deepEqual(search({...s,query:'وَالْقُمَاش'}).ids,['r01','r02','r06']);
  assert.equal(search({...s,query:'arcade'}).status,'unheard');
  assert.deepEqual(visit(s,'r05'),s);
  const next=open(s,'canvas','r02');const pinned=pin({...next,query:'canvas'});
  assert.deepEqual(search({...pinned,query:'lantern'}).ids,['r02']);
  assert.deepEqual(search({...pinned,pins:[],query:'lantern'}).ids,['r02','r05']);
  assert(validDraft(pinned));assert.equal(search({...s,query:'curtain'}).ids.length,0);
});
test('every combination of two independent qualifying sources can close, with no implied venue from a bell alone',()=>{
  const s=open(open(open(open(open(fresh(),'canvas','r02'),'lantern','r05'),'bell','r03'),'stairs','r04'),'canvas','r06');
  assert.equal(s.trail.length,5);assert(validDraft(s));
  for(const place of ['r04/1','r05/0'])for(const reason of ['r02/0','r06/0']){
    const done=checked({...s,choices:{place,reason}});assert(done.closed);assert(validDraft(done));}
  const claim=checked({...s,choices:{place:'r03/1',reason:'r02/0'}});
  assert(!claim.closed);assert.equal(claim.attempts,1);
});
test('invalid discovery trails, forged claims or completion and oversized notes cannot be resumed',async()=>{
  const s=fresh();
  for(const broken of [{trail:[{id:'r05',terms:['lantern']}]},{notes:'x'.repeat(1201)},{closed:true},
    {pins:['never-heard']},{choices:{place:'r06/0',reason:null}},{current:'r08'},{version:2},{html:'<script>'}]){
    assert(!validDraft({...s,...broken}));await assert.rejects(readFile(new Blob([JSON.stringify(pack({...s,...broken}))])));
  }
});
test('export ZIP contains real shipped media and bounded import restores only the plain session',async t=>{
  const original=globalThis.fetch;t.after(()=>globalThis.fetch=original);
  globalThis.fetch=async url=>new Response(await readAsset(url));
  const s=open(fresh(),'canvas','r02');s.notes='<plain journal>';
  const zip=await makeZip(s);
  assert.deepEqual(await readFile(zip),s);assert.deepEqual(await readFile(new Blob([JSON.stringify(pack(s))])),s);
  const damaged=new Uint8Array(await zip.arrayBuffer());damaged[60]^=1;
  await assert.rejects(readFile(new Blob([damaged])));
  await assert.rejects(readFile(new Blob([new Uint8Array(2*1024*1024+1)])));
  globalThis.fetch=async()=>new Response('',{status:404});
  await assert.rejects(makeZip(s));
});
