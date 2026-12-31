const {test} = require('node:test');
const assert = require('node:assert/strict');
const {expect} = require('playwright/test');
const {visit,home} = require('./support/local-pages.cjs');
const key = 'raven.investigator.v1';
const init = () => { if(location.protocol==='http:') sessionStorage.setItem('raven_prologue_v1','1'); };
async function setName(scope,value) {
  await scope.locator('[data-investigator-edit]').click();
  const input=scope.locator('[data-investigator-input]');
  await expect(input).toBeFocused();
  await input.fill(value);
  await scope.locator('[data-investigator-apply]').click();
  await expect(scope.locator('[data-investigator-name]')).toHaveText(value);
}

test('playing as a guest is immediate, renaming and clearing never reset the case', async t=>{
  const {page,frame,ctx}=await visit(t,'deleted-name/taif/',390,init);
  const paths=[]; ctx.on('request',r=>paths.push(decodeURI(r.url()).split('#')[0]));
  const stored=()=>page.evaluate(k=>localStorage.getItem(k),key);
  const save=()=>page.evaluate(()=>localStorage.getItem('raven.taif.t1'));
  await frame.locator('.start .primary').click();
  await frame.locator('.scene').waitFor();
  assert.equal(await stored(),null);
  const before=await save();
  assert.ok(before);
  await setName(frame,'صقر 17');
  assert.equal(await stored(),'صقر 17');
  assert.equal(await save(),before);
  await page.reload();
  await expect(frame.locator('[data-investigator-name]')).toHaveText('صقر 17');
  await frame.locator('.start .primary').tap();
  await expect(frame.locator('.scene [data-investigator-name]')).toHaveText('صقر 17');
  await expect(frame.locator('.saved')).toContainText('المتصفح');
  await page.goto(home+'dispatch/#patrol');
  await expect(frame.locator('[data-investigator-name]')).toHaveText('صقر 17');
  const other=await ctx.newPage();
  await other.goto(home+'late-night/lying-detective.html');
  await setName(other,'نور');
  await expect(frame.locator('[data-investigator-name]')).toHaveText('نور');
  await frame.locator('[data-investigator-edit]').click();
  await frame.locator('[data-investigator-remove]').click();
  await expect(other.locator('[data-investigator-name]')).toHaveText('');
  assert.equal(await stored(),null);
  assert.ok(await save());
  assert.ok(paths.every(s=>!s.includes('صقر')&&!s.includes('نور')));
});

test('aliases are inert, local and optional with corrupt, forbidden and temporary storage', async t=>{
  const {page}=await visit(t,'deleted-name/taif/content.html',320,()=>{
    if(location.protocol!=='http:')return;
    localStorage.setItem('raven.investigator.v1','<img src=x>');
    const old=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k==='raven.investigator.v1') throw new DOMException('','QuotaExceededError');
      return old.call(this,k,v);
    };
  });
  const edit=page.locator('[data-investigator-edit]');
  await edit.click();
  const field=page.locator('[data-investigator-input]');
  await expect(field).toHaveValue('');
  await field.fill('<img src=x>');
  await field.press('Enter');
  await expect(page.locator('[data-investigator-error]')).toBeVisible();
  await field.press('Escape');
  await expect(edit).toBeFocused();
  await setName(page,'عابر');
  await expect(page.locator('[data-investigator-note]')).toContainText('مؤقت');
  await page.locator('.start .primary').click();
  await expect(page.locator('.scene [data-investigator-name]')).toHaveText('عابر');
  assert.equal(await page.locator('img[src=x]').count(),0);
  await page.reload();
  await expect(page.locator('[data-investigator-name]')).toHaveText('');
});

test('investigation categories opt in, unrelated activities stay unchanged',async t=>{
  const {page,frame}=await visit(t,'dispatch/#bell',1280,init);
  await setName(frame,'RAVEN');
  for(const [path,framed] of [
    ['deleted-name/',true],['deleted-name/play/',true],['investigation-lab/',true],['dialogue/',false],
    ['dispatch/#entry-101',true],['dispatch/#entry-152',true],['dispatch/#case-17',true],['dispatch/#entry-201',true],['dispatch/#entry-220',true],
    ['late-night/floor-13.html',false],['late-night/instant-camera.html',false],
    ['late-night/lying-detective.html',false],['late-night/torn-confession.html',false],['late-night/ink-room03.html',false],
    ['late-night/ink-recordings.html',false],['arcade/#51',false]
  ]){
    await page.goto(home+path,{waitUntil:'domcontentloaded'});
    const view=framed?frame:page;
    await expect(view.locator('[data-investigator-name]'),path).toHaveText('RAVEN');
    await expect(view.locator('[data-investigator-edit]'),path).toBeVisible();
  }
  await page.goto(home+'arcade/#1');
  await expect(page.locator('#gameTitle')).toBeVisible();
  await expect(page.locator('[data-investigator-edit]')).toHaveCount(0);
  await page.goto(home+'dispatch/#case-1');
  await expect(frame.locator('#desk-main')).toBeVisible();
  await expect(frame.locator('[data-investigator-edit]')).toHaveCount(0);
});
