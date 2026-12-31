// CHROMIUM_PATH=/usr/bin/chromium node --test tests/patrol.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const {resolve,sep}=require('node:path');
const {readFile}=require('node:fs/promises');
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

test('Last Shift • real Pages shell, bilingual controls, resume, both endings and collectible',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:344,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)});
  await page.route('**/*',fixture);
  const game=page.frameLocator('#site-content').locator('.pt-game');
  const get=cls=>game.locator('.pt-'+cls);
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('raven.patrol.v1')));
  const open=async(en=false)=>{
    await page.goto(base+'raven/dispatch/'+(en?'?lang=en':'')+'#patrol');
    await expect(game).toHaveAttribute('lang',en?'en':'ar');
  };
  const fit=async name=>{
    assert.ok(await game.evaluate(s=>s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1),'overflow in '+name);
    if(process.env.PATROL_SHOTS)await page.screenshot({path:resolve(process.env.PATROL_SHOTS,'patrol-'+name+'.jpg')});
  };
  const play=async en=>{
    const use=locator=>en?locator.press('Enter'):locator.tap();
    await fit(en?'en':'ar');
    await expect(get('match')).toBeHidden();
    await use(get('pin').first());
    if(!en){
      await page.reload();
      await expect(get('slip').first()).toContainText('1 · 3 · 2');
    }
    await use(get('pin').nth(1));
    await use(get('slip').nth(2));
    await fit('pump');
    const choices=get('match').getByRole('button');
    await use(choices.first());
    assert.equal((await state()).step,0);
    await use(choices.last());
    await fit('clock');
    const event=get('event');
    for(const i of [0,1,2,3])await use(event.nth(i));
    await use(get('main:visible'));
    assert.equal((await state()).step,1);
    await use(game.getByRole('button',{name:en?'Clear order':'أعد الترتيب'}));
    await use(event.nth(2));
    if(!en){
      await page.reload();
      await expect(event.nth(2)).toHaveAttribute('aria-pressed','true');
    }
    for(const i of [0,3,1])await use(event.nth(i));
    await use(get('main:visible'));
    assert.equal((await state()).step,2);
    await fit('dial');
    await use(get('receiver').locator('.pt-main'));
    await expect(get('replay')).toBeHidden();
    await get('slider').fill('975');
    await get('slider').press('ArrowRight');
    await use(get('receiver').locator('.pt-main'));
    await expect.poll(()=>game.locator('audio').evaluate(a=>a.currentTime)).toBeGreaterThan(0);
    await expect(get('script')).toContainText(en?'never took':'الصّندوق');
    await fit('call');
    if(!en){
      await page.reload();
      await expect(get('replay')).toBeVisible();
      assert.ok(await game.locator('audio').evaluate(a=>a.paused));
    }
    const proof=get('verdict').first().getByRole('button');
    await use(proof.first());
    assert.equal((await state()).proof,false);
    await expect(get('message')).toContainText(en ? 'a signature' : 'وجود توقيع');
    await use(proof.nth(2));
    await expect(get('message')).toContainText(en ? 'heard the knock' : 'سمع الطَّرق');
    assert.equal((await state()).proof,false);
    await use(proof.nth(1));
    await use(get('verdict').last().getByRole('button').nth(en?1:0));
    // The optional 1000 × 1250 collectible is encoded asynchronously.
    await expect(get('final')).toBeVisible();
    await expect(get('main:visible')).toBeEnabled({timeout:15000});
    assert.equal((await state()).step,3);
    assert.equal((await state()).ending,en?2:1);
    await expect(get('inference')).toContainText(en ? 'open box' : 'العتبة');
    await fit(en?'out-b':'out-a');
    const [download]=await Promise.all([page.waitForEvent('download'),use(get('main:visible'))]);
    assert.equal(download.suggestedFilename(),'RAVEN-Last-Shift-'+(en?'B':'A')+'.png');
    const png=await readFile(await download.path());
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1000,1250]);
    assert.ok(png.length>100000);
  };
  await open();
  await play(false);
  await open(true);
  await expect(get('final')).toContainText('Behind the door');
  await get('sub').tap();
  await get('confirm').getByRole('button',{name:'Cancel'}).tap();
  assert.equal((await state()).step,3);
  await get('sub').tap();
  await get('confirm').getByRole('button',{name:'Clear progress'}).tap();
  assert.equal((await state()).step,0);
  await page.setViewportSize({width:1240,height:900});
  await play(true);
  assert.deepEqual(errors,[]);
});

test('The menu and the on-demand voice message lead to the same investigation', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const context = await browser.newContext({viewport:{width:390, height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce'});
  const page = await context.newPage();
  await page.route('**/*', fixture);
  const hall = page.frameLocator('#site-content');
  const opened = [];
  page.on('request', req => {
    if (/soundlab\/(cues[.]js|waves[.]js|audio\/)/.test(req.url())) opened.push(req.url().split('/').pop());
  });
  await page.goto(base+'raven/');
  assert.equal(await page.locator('#archive-entry-gate').count(), 0);
  const listen = hall.locator('#shift-listen');
  await expect(listen).toBeVisible();
  assert.deepEqual(opened, []);
  await listen.tap();
  const voice = hall.locator('#shift-voice');
  await expect.poll(() => voice.evaluate(element => element.currentTime)).toBeGreaterThan(.95);
  await expect(hall.locator('#shift-wave .past').first()).toBeVisible();
  await expect(hall.locator('#shift-sub')).toContainText('أنا');
  await listen.tap();
  assert.equal(await voice.evaluate(element => element.paused), true);
  await hall.locator('#shift-open').tap();
  // The case opens in a window over the homepage.
  const inside = hall.frameLocator('#file-view iframe');
  await expect(inside.locator('.pt-game')).toHaveAttribute('lang', 'ar');
  await inside.locator('.pt-pin').first().tap();
  // A fresh tab shares the saved investigation through the menu.
  const next = await page.context().newPage();
  await next.route('**/*', fixture);
  await next.goto(base+'raven/?lang=en');
  const desk = next.frameLocator('#site-content');
  await desk.locator('#ravenMenuToggle').tap();
  await desk.locator('#shift-menu').tap();
  const resumed = desk.frameLocator('#file-view iframe');
  await expect(resumed.locator('.pt-game')).toHaveAttribute('lang', 'en');
  await expect(resumed.locator('.pt-slip').first()).toContainText('1 · 3 · 2');
});
