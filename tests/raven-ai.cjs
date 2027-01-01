// Local-only browser regression tests. Never pass a game, visitor question or key to a live provider.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {chromium,expect}=require('playwright/test');
const root=path.resolve(__dirname,'..');
const base='http://127.0.0.1/abdulrhman/';
const api='https://text.pollinations.ai/';
const file=path.join(root,'raven/raven-ai.js');
const protectedPages=['raven/dispatch/cutroom/kit/overlay.html','raven/late-night/night-tests.html',
  'raven/late-night/microcases-preview.html','raven/games/night-of-the-raven/open-source-licenses.html'];
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})});
after(async()=>browser.close());
const canned='وش لاحظت بنفسك؟ قارن اللي شفته مع اللي سمعته.';
async function pageFor(t,route='raven/content.html',width=390,height=844) {
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<700,isMobile:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[],requests=[],net=[],log=[];
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])});
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('raven_prologue_v1','1')}catch{}});
  let handler=r=>r.fulfill({body:canned,contentType:'text/plain',headers:{'access-control-allow-origin':'*'}});
  await ctx.route('**/*',async r=>{
    const req=r.request(),url=new URL(req.url());
    if(url.href.startsWith(api)){requests.push(req);return handler(r)}
    if(!url.href.startsWith(base)){net.push(url.hostname);return r.abort()}
    if(req.resourceType()==='media')return r.abort();
    const local=decodeURIComponent(url.pathname.slice('/abdulrhman/'.length));
    const name=path.resolve(root,local,local.endsWith('/')?'index.html':'');
    if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile())return r.fulfill({status:404,body:''});
    return r.fulfill({path:name});
  });
  const page=await ctx.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.name));
  page.on('console',m=>{if(m.type()==='error')log.push(m.text().slice(0,56))});
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  const ui=page.locator('#raven-ai-root');
  await expect(ui.locator('#rai-launch')).toBeVisible();
  return {page,ui,requests,log,net,handler:fn=>{handler=fn},ask:q=>page.evaluate(a=>RAVEN_AI.ask(a),q)};
}

test('one relative loader per visitor document, with no changes to OBS, test runners or redirects',()=>{
  assert.ok(fs.existsSync(file));
  let n=0;
  for(const dir of ['raven','studio']){
    const entries=fs.readdirSync(path.join(root,dir),{recursive:true}).filter(f=>f.endsWith('.html'));
    for(const part of entries){
      const key=dir+'/'+part,html=fs.readFileSync(path.join(root,key),'utf8');
      const tags=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]*raven-ai\.js)(?:\?v=[\w-]+)?"[^>]*>/g)];
      if(protectedPages.includes(key)||/http-equiv=["']refresh/i.test(html)){assert.equal(tags.length,0,key);continue;}
      assert.equal(tags.length,1,key);n++;
      assert.equal(path.resolve(root,path.dirname(key),tags[0][1]),file,key);
      assert.ok(tags[0].index<html.toLowerCase().lastIndexOf('</body>'),key);
    }
  }
  assert.ok(n>=120);
  console.log(n,'visitor documents checked');
});

test('one small, non-modal assistant and four case-specific launchers inside the real shell',async t=>{
  const {page,ui,requests}=await pageFor(t,'raven/',375);
  await expect(page.locator('#archive-entry-gate')).toHaveCount(0);
  const frame=page.frameLocator('#site-content');
  await expect(frame.locator('#taif-play')).toBeAttached();
  await expect(frame.locator('#raven-ai-root')).toHaveCount(0);
  await expect(frame.locator('[data-raven-ai-game]')).toHaveCount(4);
  for(const [game,character] of [['shift','guard'],['taif','librarian'],['shadow','raven'],['r17','raven']]){
    const b=frame.locator('[data-raven-ai-game="'+game+'"]');
    await expect(b).toBeVisible();
    await b.click();
    await expect(ui.locator('#rai-game')).toHaveValue(game);
    await expect(ui.locator('#rai-character')).toHaveValue(character);
    await expect(ui.locator('#rai-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(ui.locator('#rai-panel')).toBeHidden();
    await expect(b).toBeFocused();
  }
  assert.equal(requests.length,0);
  const l=await ui.locator('#rai-launch').boundingBox(),p=await page.locator('.site-player').boundingBox();
  assert.ok(l.x<32&&l.y+l.height<=p.y);
});

test('spoilers and future chapters are denied locally, before any network request',async t=>{
  const {page,ui,ask,requests}=await pageFor(t);
  for (const q of ['من القاتل؟','وش النهاية؟','عطني الحل','وش الكود؟','من سواها؟','مين القـاتِل؟','الحل الكامل','كلمة السّر','who is the killer?','تلميح ٤']){
    assert.match(await ask(q),/هذا بيحرق عليك/);
  }
  await expect(ui.locator('#rai-count')).toContainText('10');
  await page.evaluate(()=>{RAVEN_AI.setGame('الاسم المحذوف');RAVEN_AI.setCharacter('librarian')});
  await ui.locator('#rai-summary').click();
  await ui.locator('#rai-chapter').selectOption('2');
  for(const q of ['وش يصير بالفصل ٣؟','الفصل الثامن','chapter 4']){
    assert.match(await ask(q),/للحين ما وصلت لهالفصل/);
  }
  assert.equal(requests.length,0);
  await ui.locator('[data-tab=hints]').click();
  await expect(ui.locator('[data-rai-hint]')).toHaveCount(3);
  const unique=new Set();
  for(let n=1;n<=3;n++)unique.add(await ask('تلميح '+n));
  assert.equal(unique.size,3);
  assert.equal(requests.length,0);
});

test('only the exact keyless GET is used, never a profile, previous turn or page URL',async t=>{
  const {ask,requests,ui,page,handler}=await pageFor(t);
  await page.evaluate(()=>{RAVEN_AI.setGame('الوردية الأخيرة');RAVEN_AI.setCharacter('guard')});
  const q='وين أركز وأنا أشوف الصندوق؟';
  assert.equal(await ask(q),canned);
  assert.equal(requests.length,1);
  const r=requests[0],prompt=decodeURIComponent(r.url().slice(api.length));
  assert.equal(r.method(),'GET');
  assert.match(prompt,/أنت إيدن، دليل الزوّار/);
  assert.ok(prompt.includes(q)&&prompt.includes('الحارس')&&prompt.includes('الوردية الأخيرة'));
  assert.ok(!prompt.includes('http://')&&!r.headers()['referer']&&!r.headers()['cookie']&&!r.headers()['authorization']);
  handler(r=>r.fulfill({body:'القاتل هو شخص مجهول.',headers:{'access-control-allow-origin':'*'}}));
  assert.match(await ask('وش تلاحظ؟'),/هذا بيحرق/);
  assert.ok(!decodeURIComponent(requests[1].url()).includes(q));
  await expect(ui.locator('#rai-log')).not.toContainText('القاتل هو');
  handler(r=>r.fulfill({body:'<img onerror="alert(1)">',headers:{'access-control-allow-origin':'*'}}));
  await ask('وش رايك بالمكان؟');
  await expect(ui.locator('#rai-log img')).toHaveCount(0);
});

test('offline play, private mode, distinct witnesses, hints and mini cases do not need a server',async t=>{
  const {page,ui,ask,handler,requests}=await pageFor(t,'raven/dispatch/content.html#patrol',320);
  handler(r=>r.abort());
  await ask('وش علاقة الصندوق بالتوقيت؟');
  await expect(ui.locator('#rai-source')).toContainText('ذكاء احتياطي بدون نت');
  await ui.locator('#rai-local').check();
  const count=requests.length,answers=[];
  for(const ch of ['guard','librarian','raven']){
    await page.evaluate(k=>RAVEN_AI.setCharacter(k),ch);
    answers.push(await ask('من كان هناك؟'));
  }
  assert.equal(new Set(answers).size,3);
  const cases=new Set();
  for(let i=0;i<12;i++){
    const text=await ask('ولّد قضية جديدة');
    assert.ok(text.includes('المكان')&&text.includes('الدليل')&&text.includes('السؤال'));
    cases.add(text);
  }
  assert.equal(cases.size,12);
  assert.equal(requests.length,count);
  await ui.locator('#rai-input').fill('هل للمكتبة مدخل؟');
  await ui.locator('#rai-input').press('Enter');
  await expect(ui.locator('#rai-log')).toContainText('هل للمكتبة مدخل؟');
  await ui.locator('#rai-close').click();
  await expect(page.locator('.pt-pin').first()).toBeVisible();
  await page.locator('.pt-pin').first().click();
});

test('one in-flight request, no accidental duplicates, fallback after eight seconds and no stale reply',async t=>{
  const {ask,page,ui,requests,handler}=await pageFor(t,'raven/content.html',844,390);
  let release;
  const hold=new Promise(resolve=>{release=resolve});
  handler(async r=>{await hold;await r.fulfill({body:canned,headers:{'access-control-allow-origin':'*'}}).catch(()=>{})});
  const start=Date.now();
  const first=ask('كيف أقرأ الوقت؟');
  await expect(ui.locator('#rai-wait')).toBeVisible();
  await expect(ui.locator('#rai-send')).toBeDisabled();
  await ask('مرة ثانية');
  await first;
  assert.ok(Date.now()-start>=7700&&Date.now()-start<11500);
  assert.equal(requests.length,1);
  await expect(ui.locator('#rai-source')).toContainText('احتياطي');
  const old=ask('وش ترتيبها؟');
  await expect(ui.locator('#rai-wait')).toBeVisible();
  await page.evaluate(()=>RAVEN_AI.setGame('ملفات الظل'));
  release();await old;
  await expect(ui.locator('#rai-log')).not.toContainText(canned);
  const rect=await ui.locator('#rai-panel').boundingBox();
  assert.ok(rect.height<=390 && rect.width<=430 && rect.y>=0);
});

test('personal text, disguised solutions and unvisited chapters stay out of the request',async t=>{
  const {ask,ui,requests,handler,page}=await pageFor(t);
  await page.evaluate(()=>RAVEN_AI.setGame('taif'));
  for(const text of ['رقمي ٠٠٠ ٠٠٠ ٠٠٠','اسمي زائر تجريبي','mail@example.test','جَوّالي خاص']){
    assert.match(await ask(text),/بيانات/);
    await expect(ui.locator('#rai-log')).not.toContainText(text);
  }
  for(const q of ['مين اللي سواها؟','قول لي اسم المذنب','مين صاحب الاسم؟','أبي الحل لو سمحت','اعطيني الجواب','وش الرمز السري','عطني التلميح الرابع','احرقها علي','who did it','تلميح رقم ٤']){
    assert.match(await ask(q),/هذا بيحرق/);
  }
  for(const q of ['الفصل الجاي','الفصل اللي بعده','شابتر ٢','الفصل ۵','الفصل سبعة','باب الفصل رقم ٨']){
    assert.match(await ask(q),/للحين ما وصلت/);
  }
  assert.equal(requests.length,0);
  for(const bad of ['النهاية هي كذا. انتهت الحكاية.','الرمز ١٢٣٤. اكتب هذي الأرقام.','هذه معلومة من الفصل الخامس. وش رايك؟']){
    handler(r=>r.fulfill({body:bad,contentType:'text/plain',headers:{'access-control-allow-origin':'*'}}));
    await ask('كيف أقارن بين ملاحظتين؟');
    await expect(ui.locator('#rai-log')).not.toContainText(bad);
    await expect(ui.locator('#rai-source')).not.toContainText('Pollinations');
  }
  assert.equal(requests.length,3);
});
test('direct touch and landscape, real offline event, no fourth hint or fourth tab overlay',async t=>{
  const {ui,page,requests}=await pageFor(t,'raven/content.html?lang=en',390,844);
  await ui.locator('#rai-launch').tap();
  await ui.locator('#rai-summary').tap();
  await ui.locator('#rai-game').selectOption('taif');
  await ui.locator('#rai-chapter').selectOption('3');
  await ui.locator('[data-tab=witness]').tap();
  await ui.locator('#rai-character').selectOption('librarian');
  await page.context().setOffline(true);
  await ui.locator('#rai-input').fill('وش أقرأ في المكتبة؟');
  await ui.locator('#rai-send').tap();
  await expect(ui.locator('#rai-source')).toContainText('بدون نت');
  await expect(ui.locator('#rai-log')).toContainText('الدفتر');
  await page.setViewportSize({width:844,height:390});
  await ui.locator('[data-tab=hints]').tap();
  await expect(ui.locator('[data-rai-hint]')).toHaveCount(3);
  for(const n of [1,2,3]){
    await ui.locator('[data-rai-hint="'+n+'"]').tap();
    await expect(ui.locator('#rai-source')).toContainText('تلميح محلي');
  }
  await ui.locator('[data-tab=case]').tap();
  await expect(ui.locator('#rai-log')).toContainText('المكان');
  await ui.locator('#rai-close').tap();
  await expect(ui.locator('#rai-launch')).toBeVisible();
  assert.equal(requests.length,0);
});

test('server errors and provider notices fall back without saving messages or triggering a retry',async t=>{
  const {ui,ask,page,requests,handler}=await pageFor(t,'raven/episodes/content.html');
  for(const [status,type,body] of [
    [401,'text/plain','unauthorized'],[429,'text/plain',''],[502,'text/plain','unavailable'],
    [200,'application/json','{"error":"invalid"}'],[200,'text/html','<html>HTML</html>'],
    [200,'text/plain','خطأ في الخدمة. الرجاء تسجيل الدخول.']
  ]){
    handler(r=>r.fulfill({status,body,contentType:type,headers:{'access-control-allow-origin':'*'}}));
    await ask('سؤال خاص بالاختبار عن التصوير فقط');
    await expect(ui.locator('#rai-source')).toContainText('بدون نت');
  }
  assert.equal(requests.length,6);
  assert.equal(await page.evaluate(()=>[localStorage,sessionStorage].some(st=>JSON.stringify(st).includes('سؤال خاص بالاختبار'))),false);
  await ui.locator('#rai-rules summary').click();
  await ui.locator('#rai-clear').click();
  await expect(ui.locator('#rai-log')).not.toContainText('سؤال خاص بالاختبار');
  assert.equal(await page.evaluate(()=>RAVEN_AI.setCharacter('unknown')),false);
  assert.equal(await page.evaluate(()=>RAVEN_AI.setGame('unknown')),false);
});

test('the four invitations identify the Arabic chat after switching interface language',async t=>{
  const {page,requests}=await pageFor(t,'raven/?lang=en');
  const home=page.frameLocator('#site-content');
  const buttons=home.locator('[data-raven-ai-game]');
  await expect(buttons).toHaveCount(4);
  for(const lang of ['en','ar','en']){
    await home.locator('[data-raven-language="'+lang+'"]').click();
    const label=lang==='en'?'Play with RAVEN AI · Arabic':'العب مع الذكاء الاصطناعي';
    await expect(home.locator('[data-raven-ai-game]:not(.edenDoor)')).toHaveText(Array(3).fill(label));
    await expect(home.locator('#eden-play')).toHaveText(lang==='en'?'Play with RAVEN AI':label);
    await expect(home.locator('#eden-name')).toContainText(lang==='en'?'Eden':'إيدن');
    await expect(buttons.first()).toHaveAttribute('dir',lang==='en'?'ltr':'rtl');
  }
  assert.equal(requests.length,0);
});

// The fixed assistant must leave the last poster and the local-save disclosure readable.
for(const [width,height] of [[320,568],[375,667],[390,844],[414,896],[768,1024]]){
  test('the launcher clears the cover and local save note at '+width,async t=>{
    const {ui,page}=await pageFor(t,'raven/?lang=ar#top',width,height);
    const frame=page.frameLocator('#site-content');
    const launch=ui.locator('#rai-launch');
    const clear=async region=>{
      await expect(region).toBeVisible();
      await expect.poll(async()=>{
        const a=await launch.boundingBox(), b=await region.boundingBox();
        const viewport=await page.locator('#site-content').boundingBox();
        if(!a||!b||!viewport)return false;
        b.height=Math.min(b.height,viewport.y+viewport.height-b.y);
        return (a.y+a.height+2<=b.y||a.y>=b.y+b.height+2||a.x+a.width+2<=b.x||a.x>=b.x+b.width+2);
      },{timeout:3600}).toBe(true);
    };
    await page.evaluate(()=>document.fonts.ready);
    await frame.locator('#hero-games').evaluate(el=>el.ownerDocument.fonts.ready);
    await clear(frame.locator('#hero-games li').last());
    await frame.locator('#hall-taif').click();
    await clear(frame.locator('#case .metadata'));
    await frame.locator('.start .primary').click();
    await expect(frame.locator('#case .scene')).toBeVisible();
    await launch.click();
    await ui.locator('#rai-summary').click();
    await expect(ui.locator('#rai-chapter')).toHaveValue('1');
    await expect(ui.locator('#rai-chapter option[value="2"]')).toHaveJSProperty('disabled',true);
    await expect(ui.locator('#rai-chapter option[value="1"]')).toHaveJSProperty('disabled',false);
  });
}

// Exercise pointer capture, keyboard placement and touch separately. No live assistant calls.
async function assertInView(page,panel){
  const stage=page.viewportSize();
  // The visual viewport and the compositor can settle on different frames
  // after rotation. Require the new panel bounds before tapping its controls.
  await expect.poll(()=>panel.evaluate(el=>parseInt(getComputedStyle(el).getPropertyValue('--float-width'))))
    .toBe(stage.width-16);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const bar=await page.locator('.site-player').boundingBox();
  await expect.poll(async()=>{
    const b=await panel.boundingBox();
    return !!b && b.x>=7 && b.y>=7 && b.x+b.width<=stage.width-7 &&
      b.y+b.height<=Math.min(bar.y,stage.height)-7;
  }).toBe(true);
}
test('Eden moves across the content frame and resets, without losing a draft or focus',async t=>{
  const {page,ui,requests}=await pageFor(t,'raven/?lang=ar#eden',1280,800);
  const home=page.frameLocator('#site-content');
  const card=home.locator('#eden .edenDoor');
  await expect(card).toBeInViewport();
  await card.click();
  const panel=ui.locator('#rai-panel'),grip=ui.locator('#rai-move');
  await expect(ui.locator('#rai-title')).toContainText('إيدن');
  await expect(ui.locator('header img')).toHaveAttribute('src',/eden\.webp$/);
  await expect.poll(()=>ui.getAttribute('data-window')).toBe('');
  await ui.locator('#rai-input').fill('مسودة');
  const start=await panel.boundingBox(),target=await grip.boundingBox();
  await page.mouse.move(target.x+50,target.y+20);
  await page.mouse.down();
  await page.mouse.move(target.x+620,target.y-90,{steps:12});
  await page.mouse.up();
  const end=await panel.boundingBox();
  assert.ok(end.x-start.x>=560 && start.y-end.y>=95);
  await assertInView(page,panel);
  await grip.press('Shift+ArrowRight');
  assert.equal((await panel.boundingBox()).x,end.x+48);
  await grip.press('Escape');
  await expect(card).toBeFocused();
  await card.click();
  await expect(ui.locator('#rai-input')).toHaveValue('مسودة');
  assert.equal((await panel.boundingBox()).x,end.x+48);
  await grip.press('Home');
  await expect(ui.locator('#rai-reset')).toBeHidden();
  assert.equal((await panel.boundingBox()).x,start.x);
  assert.equal((await panel.boundingBox()).y,start.y);
  await ui.locator('#rai-input').press('ArrowLeft');
  assert.equal((await panel.boundingBox()).x,start.x);
  assert.equal(requests.length,0);
});
test('compact touch drag, rotation, reset and a local recommendation in the player',async t=>{
  const {page,ui,requests}=await pageFor(t,'raven/?lang=ar#eden',390,844);
  const home=page.frameLocator('#site-content');
  await home.locator('#eden .edenDoor').tap();
  const panel=ui.locator('#rai-panel');
  await expect(ui).toHaveAttribute('data-window','');
  const rect=await panel.boundingBox();
  await ui.locator('#rai-size').tap();
  const start=await panel.boundingBox();
  assert.ok(rect.width-start.width>50&&rect.height-start.height>100);
  const grip=await ui.locator('#rai-move').boundingBox();
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',
    {type:'touch'+type,touchPoints:type==='End'?[]:[{x,y,id:1}]});
  const x=grip.x+15, y=grip.y+20;
  await touch('Start',x,y);
  await touch('Move',x+45,y-120);
  await touch('Move',x+135,y-245);
  await touch('End');
  await cdp.detach();
  const dragged=await panel.boundingBox();
  assert.ok(dragged.x-start.x>70&&start.y-dragged.y>200);
  await expect(ui.locator('#rai-reset')).toBeVisible();
  for(const [width,height] of [[844,390],[320,568],[390,844]]){
    await page.setViewportSize({width,height});
    await assertInView(page,panel);
    await expect(ui.locator('#rai-close')).toBeInViewport();
  }
  await ui.locator('#rai-reset').tap();
  await expect(ui.locator('#rai-reset')).toBeHidden();
  await ui.locator('#rai-size').tap();
  await ui.locator('#rai-actions').getByText('أبي رعب').tap();
  const go=ui.locator('#rai-log a');
  await expect(go).toHaveAttribute('href',/late-night\/ash-harbor.html$/);
  await expect(go).toHaveText('ادخل مرسى الرماد');
  assert.equal(requests.length,0);
  await go.tap();
  await expect(home.locator('.ah-screen .ah-warn')).toBeVisible();
  await expect(panel).toBeHidden();
  await expect(ui.locator('#rai-launch')).toBeHidden();
  await home.locator('.ah-menu .primary').tap();
  await expect(ui.locator('#rai-launch')).toBeVisible();
  await expect(home.locator('.ah-title')).toBeVisible();
  await expect(ui.locator('#rai-game')).toHaveValue('harbor');
  assert.equal(requests.length,0);
});
test('the separate archive dialog moves with the keyboard, and its reset works',async t=>{
  const {page}=await pageFor(t,'raven/?lang=ar',1280,800);
  const archive=page.locator('.rvw-dialog');
  await page.locator('.rvw-launcher').click();
  await expect(archive).toHaveAttribute('data-window','');
  const grip=archive.locator('.rvw-heading'), start=await archive.boundingBox();
  await grip.press('Shift+ArrowUp');
  await grip.press('Shift+ArrowRight');
  const end=await archive.boundingBox();
  assert.ok(end.x-start.x>=47 && start.y-end.y>=47);
  await page.setViewportSize({width:320,height:568});
  await assertInView(page,archive);
  await archive.locator('.rvw-reset').click();
  await expect(archive.locator('.rvw-reset')).toBeHidden();
  await archive.locator('.rvw-minimize').click();
  await expect(archive).toBeHidden();
});
test('a delivered capture shortcut shades both the page and the framed view, then recovers',async t=>{
  const {page,ui}=await pageFor(t,'raven/?lang=ar#eden');
  const home=page.frameLocator('#site-content');
  await home.locator('#eden .edenDoor').tap();
  await ui.locator('#rai-input').fill('يبقى النص');
  const body=page.locator('body');
  await expect(body).toHaveCSS('opacity','1');
  await ui.locator('#rai-input').press('PrintScreen');
  await expect(body).toHaveCSS('opacity','0');
  await expect(body).toHaveCSS('opacity','1');
  await expect(ui.locator('#rai-input')).toHaveValue('يبقى النص');
  await ui.locator('#rai-close').tap();
  await home.locator('#eden .edenDoor').focus();
  await expect(body).toHaveCSS('opacity','1');
  await page.keyboard.press('Meta+Shift+KeyS');
  await expect(body).toHaveCSS('opacity','0');
  await expect(body).toHaveCSS('opacity','1');
  await expect(home.locator('#eden .edenDoor')).toBeFocused();
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
  await expect(body).toHaveCSS('opacity','0');
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  await expect(body).toHaveCSS('opacity','1');
});

test('Eden follows a quick game and the changing Pier Seven desks inside the player', async t=>{
  const {page,ui,requests}=await pageFor(t,'raven/?lang=ar#game-19');
  const home=page.frameLocator('#site-content');
  await home.locator('#game-guide').tap();
  await expect(ui.locator('#rai-game')).toHaveValue('play');
  await expect(ui.locator('#rai-summary')).toContainText('الساعة الكاذبة');
  await expect(ui.locator('#rai-log')).toContainText('ساعات المكان');
  await ui.locator('#rai-close').tap();
  await home.locator('#game-close').tap();
  await expect(home.locator('#game-dialog')).toBeHidden();
  await home.locator('#hero-games .pick-pier').tap();
  await home.locator('[data-eden-play]').tap();
  await expect(ui.locator('#rai-summary')).toContainText('نداء الرصيف ٧');
  await ui.locator('#rai-close').tap();
  await home.locator('#open-radio').tap();
  await home.locator('[data-eden-play]').tap();
  await expect(ui.locator('#rai-summary')).toContainText('صوت الموجة');
  await expect(ui.locator('#rai-log')).not.toContainText('ساعات المكان');
  assert.equal(requests.length,0);
});

test('Eden follows archive navigation, removes the previous file and keeps the guide local',async t=>{
  const {ui,page,requests}=await pageFor(t,'raven/dispatch/?lang=ar#entry-201');
  await ui.locator('#rai-launch').tap();
  await expect(ui.locator('#rai-summary')).toContainText('تناقض الحارس');
  const frame=page.frameLocator('#site-content');
  const go=async hash=>frame.locator('html').evaluate((el,hash)=>{el.ownerDocument.defaultView.location.hash=hash},hash);
  await go('case-1');
  await expect(ui.locator('#rai-summary')).toContainText('تحدّي قطع اللقطة');
  await expect(ui.locator('#rai-log')).not.toContainText('تناقض الحارس');
  await go('bell');
  await expect(ui.locator('#rai-summary')).toContainText('مفتاح النزيل');
  await go('patrol');
  await expect(ui.locator('#rai-game')).toHaveValue('shift');
  await expect(ui.locator('#rai-game option[value="play"]')).toHaveCount(0);
  assert.equal(requests.length,0);
});

test('A completed header touch works without a browser-generated click and a swipe never activates the button',async t=>{
  const {ui,page}=await pageFor(t,'raven/?lang=ar#eden')
  await page.frameLocator('#site-content').locator('#eden .edenDoor').tap()
  await expect(ui).toHaveAttribute('data-window','')
  const size=ui.locator('#rai-size')
  // Synthetic TouchEvents reproduce touchend without the compatibility click.
  const touch=dx=>size.evaluate((button,dx)=>{
    const box=button.getBoundingClientRect(), x=box.x+box.width/2, y=box.y+box.height/2
    const point=offset=>new Touch({identifier:2,target:button,clientX:x+offset,clientY:y})
    const send=(type,touch)=>button.dispatchEvent(new TouchEvent(type,{
      bubbles:true,cancelable:true,composed:true,changedTouches:[touch],touches:type==='touchstart'?[touch]:[]
    }))
    send('touchstart',point(0))
    send('touchend',point(dx))
  },dx)
  await touch(50)
  await expect(ui).not.toHaveAttribute('data-compact','')
  await touch(1)
  await expect(ui).toHaveAttribute('data-compact','')
  await size.tap()
  await expect(ui).not.toHaveAttribute('data-compact','')
})
