// CHROMIUM_PATH=/usr/bin/chromium node --test tests/bell.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const {resolve,sep}=require('node:path');
const {chromium,expect}=require('playwright/test');
const root=resolve(__dirname,'..');
const base='http://127.0.0.1/abdulrhman/';
async function fixture(route){
  const url=new URL(route.request().url());
  if(url.pathname==='/api/visitor/status')return route.fulfill({headers:{'access-control-allow-origin':'*'},json:{available:false}});
  if(!url.href.startsWith(base))return route.abort();
  const path=resolve(root,url.pathname.slice(new URL(base).pathname.length),url.pathname.endsWith('/')?'index.html':'');
  if(!path.startsWith(root+sep))return route.abort();
  return route.fulfill({path});
}

test('Guest Key • Arabic and English, visual chimes, keyboard, reset, ending and link',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:340,height:810},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)});
  await page.route('**/*',fixture);
  const shell=page.frameLocator('#site-content');
  const game=shell.locator('.bk-case');
  const get=name=>game.locator('.bk-'+name);
  const shot=async name=>{
    assert.ok(await game.evaluate(s=>s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1),'overflow '+name);
    if(process.env.BELL_SHOTS)await page.screenshot({path:resolve(process.env.BELL_SHOTS,'bell-'+name+'.jpg')});
  };
  const photo=get('photo'),audio=game.locator('audio');
  const room=game.locator('[name=room]'),line=game.locator('[name=line]');
  const send=async(a,b)=>{
    await room.fill(a);await line.fill(b);await line.press('Enter');
  };
  for(const en of [false,true]){
    if(en)await page.setViewportSize({width:1160,height:950});
    await page.goto(base+'raven/dispatch/'+(en?'?lang=en':'')+'#bell');
    await expect(game).toHaveAttribute('lang',en?'en':'ar');
    await photo.locator('img').first().evaluate(i=>i.decode());
    await shot(en?'en':'ar');
    await expect(photo).toHaveAttribute('aria-pressed','false');
    if(en)await photo.press('Enter');else await photo.tap();
    await expect(photo).toHaveAttribute('aria-pressed','true');
    await shot(en?'en-turn':'ar-turn');
    await get('clue').locator('summary').tap();
    await expect(get('clue').locator('p')).toBeVisible();
    if(!en){
      await audio.evaluate(a=>{a.playbackRate=3});
      await get('play').tap();
      await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeGreaterThan(2.1);
      await get('play').tap();
      assert.ok(await audio.evaluate(a=>a.paused));
      await get('replay').tap();
      assert.ok(await audio.evaluate(a=>a.currentTime<2));
      await expect.poll(()=>audio.evaluate(a=>a.ended),{timeout:7000}).toBe(true);
      assert.deepEqual(await get('scope').locator('span').evaluateAll(nodes=>nodes.map(s=>s.childElementCount)),[3,1,7]);
    }
    await get('script').locator('summary').tap();
    await expect(get('script').locator('p')).toBeVisible();
    await send('16','317');
    await expect(room).toHaveAttribute('aria-invalid','true');
    await send('168','317');
    await expect(room).toHaveAttribute('aria-invalid','true');
    await send('891','123');
    await expect(line).toHaveAttribute('aria-invalid','true');
    await expect(get('ending')).toBeHidden();
    await send(en?'891':'٨٩١',en?'317':'٣١٧');
    await expect(get('ending')).toBeVisible();
    await expect(get('ending')).toContainText(en?'own room':'بغرفتك');
    await shot(en?'en-end':'ar-end');
    await get('reset').tap();
    await expect(room).toHaveValue('');
    await expect(photo).toHaveAttribute('aria-pressed','false');
  }
  await send('۸۹۱','۳۱۷');
  await get('ending').locator('a').tap();
  await expect(shell.locator('.pt-game')).toBeVisible();
  await page.waitForURL(url=>url.hash==='#patrol');
  assert.deepEqual(errors,[]);
});
