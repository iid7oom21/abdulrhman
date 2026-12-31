const {test} = require('node:test');
const assert = require('node:assert/strict');
const {expect} = require('playwright/test');
const {visit,home} = require('./support/local-pages.cjs');
const storage='raven.trophies.v1';
function init(){
  if(location.protocol!=='http:')return;
  sessionStorage.setItem('raven_prologue_v1','1');
  window.nativeWrite=Storage.prototype.setItem;
  window.notices=0;
  document.addEventListener('raven:trophy',()=>window.notices++);
}
async function submit(frame) {
  for (const b of await frame.locator('.wave-objects .ws button').all()) {
    await b.press('Enter');
    if((await frame.locator('.wave-bar bdi').textContent()).includes('✓')) break;
  }
}
test('real win earns one accessible trophy, without storage interception or stale replay',async t=>{
  const {page,frame}=await visit(t,'dispatch/#entry-149',320,init);
  const buttons=frame.locator('.wave-objects .ws button');
  const badge=frame.locator('.rvn-trophy-toast');
  await expect(buttons).toHaveCount(3);
  for(const b of await buttons.all())await b.focus();
  await expect(badge).toHaveCount(0);
  await submit(frame);
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute('role','status');
  await expect(badge).toContainText('إيصال');
  assert.equal(await badge.evaluate(e=>{
    const r=e.getBoundingClientRect();
    return r.left>=0 && r.right<=innerWidth && getComputedStyle(e).pointerEvents==='none' &&
      getComputedStyle(e,'::after').animationName==='none' && Storage.prototype.setItem===nativeWrite && notices===1;
  }),true);
  const raw=async()=>page.evaluate(k=>localStorage.getItem(k),storage);
  const first=await raw();
  assert.deepEqual(Object.keys(JSON.parse(first)),['entry-149']);
  await page.reload();
  await expect(buttons).toHaveCount(3);
  await submit(frame);
  await frame.locator('body').evaluate(()=>window.RavenTrophies?.ready);
  await expect(frame.locator('.wave-bar bdi')).toContainText('✓');
  await expect(badge).toHaveCount(0);
  assert.equal(await raw(),first);
  await page.goto(home+'dispatch/#entry-146~phone');
  await expect(frame.locator('.wave-objects button').first()).toBeVisible();
  await expect(badge).toHaveCount(0);
});

test('crossing a station earns its step once, resuming it in another tab earns nothing',async t=>{
  const {frame,ctx,page}=await visit(t,'dispatch/?lang=en#patrol',390,init);
  const game=frame.locator('.pt-game');
  for(const i of [0,1,2])await game.locator('.pt-pin').nth(i).tap();
  const choices=game.locator('.pt-match button');
  const codes=await game.locator('.pt-slip').evaluateAll(rows=>rows.map(e=>e.textContent.match(/\d · \d · \d/g)?.at(-1)));
  const match=codes.slice(1).indexOf(codes[0]);
  assert.ok(match>=0);
  await choices.nth(1-match).tap();
  await expect(frame.locator('.rvn-trophy-toast')).toHaveCount(0);
  await choices.nth(match).tap();
  await expect(frame.locator('.rvn-trophy-toast')).toContainText('Trophy');
  assert.deepEqual(await page.evaluate(k=>Object.keys(JSON.parse(localStorage.getItem(k))),storage),['patrol-1']);
  const next=await ctx.newPage();
  await next.goto(page.url(),{waitUntil:'domcontentloaded'});
  const other=next.frameLocator('#site-content');
  await expect(other.locator('.pt-event').first()).toBeVisible();
  await expect(other.locator('.rvn-trophy-toast')).toHaveCount(0);
});

test('a Taif save revision or small note is not evidence of completing a chapter',async t=>{
  const {page}=await visit(t,'deleted-name/taif/content.html',390,init);
  await page.locator('.start .primary').click();
  await expect(page.locator('.story')).toBeVisible();
  assert.equal(await page.evaluate(k=>{
    sessionStorage.setItem('raven.arcade.v1','[]');
    localStorage.setItem('raven.dispatch.wins.v1','[1,1,1,1,1]');
    window.dispatchEvent(new StorageEvent('storage',{key:'raven.taif.t1',newValue:'{"rev":50}'}));
    return Storage.prototype.setItem===nativeWrite && !localStorage.getItem(k);
  },storage),true);
  await expect(page.locator('.rvn-trophy-toast')).toHaveCount(0);
});

test('preference, concurrent stage counts, invalid saves, and optional preview stay local',async t=>{
  const {page,frame}=await visit(t,'dispatch/#entry-149',1280,init);
  await expect(frame.locator('.wo-paper')).toBeVisible();
  await page.locator('#music-settings-label').click();
  const toggle=page.locator('#trophy-notifications');
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await toggle.uncheck();
  assert.equal(await page.evaluate(()=>localStorage.getItem('raven.trophies.muted')),'1');
  const stats=await frame.locator('body').evaluate(async()=>{
    localStorage.setItem('raven.trophies.v1','{');
    const {grant}=await import('../assets/raven-trophies.js?v=2');
    const events=[];
    document.addEventListener('raven:trophy',e=>events.push(e.detail));
    await Promise.all([1,1,2,2,3,4,5,5].map(n=>grant({award:'game-'+n,title:'اختبار'})));
    const earned=Object.keys(RavenTrophies.list());
    await RavenTrophies.preview('gold');
    return [events.length,earned.length,events.at(-1).milestone,events.at(-1).tier,
      Object.keys(RavenTrophies.list()).length,RavenTrophies.isMuted(),Storage.prototype.setItem===nativeWrite];
  });
  assert.deepEqual(stats,[5,7,'arcade-5','silver',7,true,true]);
  await expect(frame.locator('.rvn-trophy-toast')).toHaveCount(1);
});
test('blocked storage and a missing notification module never block a decision',async t=>{
  const {frame,ctx}=await visit(t,'dispatch/#entry-149',390,()=>{
    if(location.protocol!=='http:')return;
    sessionStorage.setItem('raven_prologue_v1','1');
    Object.defineProperty(window,'localStorage',{get(){throw new Error('unavailable')}});
  });
  await expect(frame.locator('.wave-objects .ws button')).toHaveCount(3);
  await ctx.route('**/raven-trophies.js*',r=>r.abort());
  await submit(frame);
  await expect(frame.locator('.wave-bar bdi')).toContainText('✓');
  await expect(frame.locator('.rvn-trophy-toast')).toHaveCount(0);
});
