import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inventory,validateInventory} from '../scripts/workshop-inventory.mjs';
import {catalog} from '../raven/after-show/workshops.js';
import {activities,extras} from '../raven/late-night/catalog.js';
import {items} from '../raven/late-night/ink/catalog.js';

test('the adapters follow the actual bilingual indexes and all legacy entry buttons',async()=>{
  const result=await inventory(),rows=result.entries;
  const keys=space=>rows.filter(row=>row.catalog===space).map(row=>row.id.split(':')[1]).sort();
  assert.deepEqual(keys('ink'),items.map(item=>item.page).sort());
  assert.deepEqual(keys('after-show'),Object.keys(catalog).sort());
  assert.deepEqual(keys('late-night'),[...activities,...extras].map(item=>item[0]).sort());
  const html=await readFile(new URL('../raven/after-show-25/index.html',import.meta.url),'utf8');
  assert.deepEqual(keys('after-show-25'),[...html.matchAll(/href="\.\/([\w-]+)\.html"/g)].map(m=>m[1]).sort());
  const legacy=rows.find(row=>row.id==='after-show-25:01-last-send');
  assert.deepEqual(legacy.languages,['ar','en']);assert.equal(legacy.title.en,'Last Transmission');assert.equal(legacy.state,'legacy-interactive');
  assert.deepEqual(legacy.links,['raven/after-show-25/02-shift.html']);
  assert.deepEqual(rows.find(row=>row.id==='ink:ink-page').exports,['PNG']);
  const escape=rows.find(row=>row.id==='ink:ink-room03');
  assert.equal(escape.challengeMinutes,30);assert.equal(escape.estimatedMinutes,null);
  const title=rows.find(row=>row.id==='after-show:titles');
  assert.deepEqual(title.exports,[]);assert.equal(title.saveFailureExport,'JSON');
  assert.deepEqual(rows.find(row=>row.id==='after-show:free').exports,['JSON']);
  assert.equal(rows.find(row=>row.id==='after-show:edit').estimatedMinutes,catalog.edit[6]);
  assert.equal(rows.find(row=>row.id==='ink:ink-page').durationSource,'single-round editorial estimate');
  assert.deepEqual(rows.find(row=>row.id==='ink:ink-alley').exports,['PNG','JSON']);
  for(const key of ['ink-apology','ink-paint-room','ink-alley','ink-recordings','ink-stars']){
    const row=rows.find(entry=>entry.id==='ink:'+key),original=items.find(entry=>entry.page===key);
    assert.equal(row.estimatedMinutes,original.minutes);
    assert.equal(row.type,original.type);
    assert.equal(row.durationSource,'late-night/ink/catalog.js estimate');
  }
  assert.ok(rows.filter(row=>row.catalog==='after-show-25').every(row=>row.title.en && row.entryModule==='raven/after-show-25/games.js' && row.pageModules.includes('raven/after-show-25/programme.js')));
  for(const id of Object.keys(catalog).filter(id=>catalog[id][8]==='reports')){
    const row=rows.find(entry=>entry.id==='after-show:'+id);
    assert.equal(row.entryModule,'raven/after-show/reports/'+id+'.js');
    assert.equal(row.type,'game');
  }
  assert.deepEqual(result.redirects,rows.filter(row=>row.state==='redirect').map(row=>({from:row.id,to:row.redirect})));
  assert.ok(rows.every(row=>/^[a-f\d]{12}$/.test(row.version)));
  assert.ok(result.overlaps.some(x=>[x.left,x.right].includes(legacy.id)&&[x.left,x.right].includes('after-show:edit')));
  assert.deepEqual(await inventory(),result);
});
test('duplicate identities, missing files and invalid or external references fail the audit',async()=>{
  const {entries}=await inventory(),row=entries.find(r=>r.id==='ink:ink-page');
  for(const [items,why] of [
    [[row,row],/Duplicate id/],[[row,{...row,id:'ink:new'}],/Duplicate path/],
    [[{...row,art:'raven/missing-workshop-poster.webp'}],/Broken reference/],
    [[{...row,related:['ink:missing']}],/Missing related/],
    [[{...row,links:['https:\/\/example.invalid\/absent']}],/Outside site/],
    [[{...row,type:'proposal'}],/Invalid metadata/],
    [[{...row,entryModule:'raven/nonexistent-module.js'}],/Broken reference/],
    [[{...row,pageModules:['raven/nonexistent-page-module.js']}],/Broken reference/],
    [[{...row,links:['raven/after-show/?activity=unlisted']}],/Unknown activity/],
    [[{...row,links:['raven/#unlisted-anchor']}],/Missing home anchor/],
    [[{...row,links:['raven/after-show-25']}],/Not a file/],
    [[{...row,catalog:'after-show',id:'after-show:edit',path:'raven/late-night/?activity=edit'}],/does not open its activity/]
  ]) await assert.rejects(()=>validateInventory(items),why);
});
