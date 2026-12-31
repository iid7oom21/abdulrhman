const {test}=require('node:test');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium,expect}=require('playwright/test');
const root=path.resolve(__dirname,'..'),prefix='/abdulrhman/';
async function serve(t){
 const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix))return res.writeHead(404).end();
  const name=path.resolve(root,'.'+url.pathname.slice(prefix.length-1)+(url.pathname.endsWith('/')?'index.html':''));
  if(!name.startsWith(root+path.sep))return res.writeHead(404).end();
  try{const bytes=await fs.readFile(name);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'})[path.extname(name)]||'application/octet-stream'}).end(bytes);}catch{res.writeHead(404).end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>server.close());
 return 'http://127.0.0.1:'+server.address().port+prefix+'raven/';
}
test('old title workshop, three windows, portfolio, two-person planner and quick entry',async t=>{
 const host=await serve(t),base=host+'late-night/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true});t.after(()=>ctx.close());
 const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
 const titleFrame=p.frameLocator('#site-content'),q=id=>titleFrame.locator('[data-sc="'+id+'"]');
 // A page opened by its address stands alone; one reached from the player stays inside it.
 let room=p;
 const visit=slug=>{room=p;return p.goto(base+slug+'.html?lang=en');};
 const heading=()=>room.locator('.night-chapter h2').first().innerText();
 const win=id=>room.locator('[data-scene="'+id+'"]'),items=()=>room.locator('.night-item');
 // The coastal still is a single wide image, unlike the adjacent three-shot montage.
 // Since the compact home cards (c35cd04) the frame crops it, so it must fill the frame without stretching.
 for (const [width, lang] of [[320,'en'],[390,'ar'],[1280,'en']]) {
   await p.setViewportSize({width,height:844});
   await p.goto(host+'?lang='+lang+'#late-night');
   const feature = titleFrame.locator('#late-night');
   await feature.scrollIntoViewIfNeeded();
   assert.match(await feature.locator('img').getAttribute('src'), /late-night\/assets\/photo\/harbour-cinema\.webp$/);
   const loaded = await feature.locator('img').evaluate(async image => {await image.decode(); return new URL(image.currentSrc).pathname;});
   assert.equal(loaded.split('/').pop(),width <= 640 ? 'harbour-cinema-mobile.webp' : 'harbour-cinema.webp');
   const fits = await feature.locator('img').evaluate(async image => {
     await image.decode();
     const fit = getComputedStyle(image).objectFit;
     const fills = Math.abs(image.clientWidth - image.parentElement.clientWidth) <= 1 && image.clientHeight > 0;
     const undistorted = fit === 'cover' || fit === 'contain'
       || Math.abs(image.clientWidth / image.clientHeight - image.naturalWidth / image.naturalHeight) < 0.02;
     return fills && undistorted;
   });
   assert.ok(fits, width+'px: the coastal artwork fills its frame without stretching');
   await feature.locator('.afterShowPlay').click();
   // The card's games link opens the Late Night catalogue section (c35cd04).
   await p.waitForURL(base+'?lang='+lang+'#catalog');
   await titleFrame.locator('.night-grid a').first().waitFor();
 }
 await p.setViewportSize({width:390,height:844});
 await p.goto(host+'?lang=en');await titleFrame.locator('[data-rvn-visual=twoMinutes]').click();await p.waitForURL('**/station-shadow.html?lang=en');
 await titleFrame.locator('[data-game="record"]').click();assert.equal(await titleFrame.locator('.night-bench canvas[data-phase="record"]').count(),1);
 await visit('time-door');assert.equal(await p.locator('.night-bench a').count(),2);await p.locator('a[href*="festival-chair"]').click();
 await p.getByLabel('Visitors').selectOption('two');await p.getByLabel('Sound').selectOption('off');const old=p.locator('.night-chapter').nth(0),fresh=p.locator('.night-chapter').nth(1);
 assert.ok((await old.locator('h3').innerText()).includes('Director'));assert.ok((await fresh.locator('h3').innerText()).includes('Echo')||(await fresh.locator('a').getAttribute('href')).includes('echo-two'));
 const oldActivity=()=>old.locator('a').evaluate(a=>new URL(a.href).searchParams.get('activity'));
 const prev=await fresh.locator('h3').innerText(),oldID=await oldActivity();
 await fresh.getByRole('button',{name:'Swap activity'}).click();assert.notEqual(await fresh.locator('h3').innerText(),prev);assert.equal(await oldActivity(),oldID);
 await p.reload();assert.equal(await p.getByLabel('Visitors').inputValue(),'two');assert.equal(await p.getByLabel('Sound').inputValue(),'off');
 await p.getByRole('link',{name:'A three-chapter evening',exact:true}).click();await p.getByRole('link',{name:'Open the title workshop'}).click();
 await q('first').fill('Midnight');await q('second').fill('Glass');await titleFrame.locator('#as-language').click();await q('night-title').waitFor();assert.equal(await q('first').inputValue(),'Midnight');
 await titleFrame.locator('#as-language').click();await q('night-title').click();
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('raven.late-night.v1.piece.')).length),0);
 await q('night-title-confirm').click();await titleFrame.getByRole('link',{name:'Continue to the windows chapter'}).click();room=titleFrame;
 assert.match(await heading(),/2 \/ 3/);assert.match(await room.locator('.night-chapter').innerText(),/Midnight Glass/);
 await room.getByRole('link',{name:'Choose a window shot'}).click();for(const i of [2,1,5])await win('window-'+i).click();await win('screen').click();await win('play').click();
 await win('feature-1').click({timeout:13000});await win('save').click();await room.getByRole('link',{name:'Review transfer to chapter three'}).click();
 assert.match(await heading(),/3 \/ 3/);const png=room.getByRole('button',{name:'Download card PNG'});
 const transfer=p.waitForEvent('download');await png.click();const bytes=await fs.readFile(await (await transfer).path());
 assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(bytes.readUInt32BE(16),700);assert.equal(bytes.readUInt32BE(20),860);
 // Open the exported PNG and compare its framed image to the selected window still.
 const frame=await room.locator('html').evaluate(async (page,pngBytes)=>{
   const {pieces,loadDraft}=await import('./night-store.js');
   const selected=pieces().find(piece=>piece.id===loadDraft('three-evening').shotId);
   const shot=new Image();shot.src=selected.thumbnail;await shot.decode();
   const poster=await createImageBitmap(new Blob([new Uint8Array(pngBytes)],{type:'image/png'}));
   const sample=document.createElement('canvas');sample.width=628;sample.height=400;
   const c=sample.getContext('2d',{willReadFrequently:true});
   c.drawImage(poster,-36,-38);poster.close();
   const actual=c.getImageData(0,0,628,400).data;
   const ratio=shot.naturalWidth/shot.naturalHeight,w=Math.min(628,400*ratio),h=w/ratio;
   c.fillStyle='#17262b';c.fillRect(0,0,628,400);
   c.drawImage(shot,(628-w)/2,(400-h)/2,w,h);
   const expected=c.getImageData(0,0,628,400).data;
   let difference=0;
   for(let i=0;i<actual.length;i+=4)difference+=Math.abs(actual[i]-expected[i])+Math.abs(actual[i+1]-expected[i+1])+Math.abs(actual[i+2]-expected[i+2]);
   return {width:w,height:h,meanDifference:difference/(628*400*3)};
 },[...bytes]);
 assert.ok((frame.width<628 || frame.height<400) && frame.meanDifference<1,'The exported card preserves the complete selected shot and its original proportions: '+JSON.stringify(frame));
 await room.getByRole('button',{name:'Keep in my portfolio'}).click();await room.locator('.night-wing').click();await visit('three-evening');assert.match(await heading(),/3 \/ 3/);
 await visit('my-notebook');assert.equal(await items().count(),3);
 await p.evaluate(()=>localStorage.setItem('raven.case.sentinel-evening','untouched'));
 const book=await p.evaluate(async()=>{const {pieces}=await import('./night-store.js');return pieces();});
 const title=book.find(p=>p.activity==='titles'),shot=book.find(p=>p.activity==='seven-windows');assert.equal(shot.data.titlePiece,title.id);assert.deepEqual(shot.data.windows,[3,2,6]);assert.equal(shot.data.feature,1);
 const titleCard=items().filter({has:room.locator('a[href*="nightPiece"]')});await titleCard.getByRole('link',{name:'Open to edit'}).click();
 assert.equal(await q('first').inputValue(),'Midnight');await q('second').fill('Water');await titleFrame.locator('#as-language').click();assert.equal(await q('second').inputValue(),'Water');
 await q('night-title').click();await q('night-title-confirm').click();await titleFrame.locator('a[href*="my-notebook.html"]').click();room=titleFrame;await expect(items()).toHaveCount(4);
 const edited=()=>items().filter({hasText:'Midnight Water'});assert.equal(await edited().count(),1);
 const copy=await p.evaluate(async()=>{const {pieces}=await import('./night-store.js');return pieces().find(r=>r.title==='Midnight Water');});
 room=p;await p.goto(base+'three-evening.html?lang=en&titlePiece='+copy.id+'&shotPiece='+shot.id);assert.match(await heading(),/2 \/ 3/);
 await p.reload();assert.match(await heading(),/2 \/ 3/);assert.equal(await p.locator('canvas.night-poster').count(),0);
 await visit('my-notebook');await edited().getByRole('button',{name:'Delete piece',exact:true}).click();await edited().getByRole('button',{name:'Delete',exact:true}).click();
 assert.equal(await items().count(),3);assert.equal(await p.evaluate(()=>localStorage.getItem('raven.case.sentinel-evening')),'untouched');
 const remain=await p.evaluate(async()=>{const {pieces}=await import('./night-store.js');return pieces().map(p=>p.id).sort();});assert.deepEqual(remain,book.map(p=>p.id).sort());
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
});

async function phoneVisit(t, lang) {
  const home = await serve(t);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport:{width:320,height:640}, isMobile:true, hasTouch:true, locale:lang, reducedMotion:'reduce'
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.route('**/*', route => new URL(route.request().url()).origin === new URL(home).origin
    ? route.continue() : route.abort());
  await page.goto(home+'?lang='+lang, {waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#archive-entry-gate').count(), 0);
  await page.locator('#music-settings-label').tap();
  await page.locator('#music-mute').tap();
  await expect(page.locator('#site-soundtrack')).toHaveJSProperty('muted', true);
  await page.locator('#music-settings-label').tap();
  return {home, page, frame:page.frameLocator('#site-content')};
}

test('two-minute visit includes instructions before recording, a crossing result and a way out', async t => {
  const {home, page, frame} = await phoneVisit(t, 'en');
  const game = key => frame.locator('[data-game="'+key+'"]');
  const status = frame.locator('.game-readout');
  const start = performance.now();
  await frame.getByRole('link', {name:'I have two minutes', exact:true}).tap();
  await expect(page).toHaveURL(home+'late-night/station-shadow.html?lang=en');
  await expect(status).toContainText('up once and right twice');
  await expect(frame.locator('.night-intro')).toContainText('about two minutes for the instructions and your first attempt');
  const instructions = await frame.locator('#night-app').innerText();
  await game('record').tap();
  for (const key of ['up','right','right']) await game(key).tap();
  await expect(status).toContainText('Stay here');
  await game('cross').waitFor({timeout:15000});
  await expect(status).toContainText('recording is ready');
  await game('cross').tap();
  await expect(game('station-view')).toHaveAttribute('data-door','open');
  for (let i=0; i<6; i++) await game('right').tap();
  await expect(status).toHaveText(/The mailbag crossed in [\d.]+ s\./);
  await expect(status).toBeInViewport();
  const playSeconds = (performance.now()-start)/1000;
  const readSeconds = instructions.trim().split(/\s+/).length*60/150;
  t.diagnostic('Station entry to first result '+playSeconds.toFixed(1)+' s plus '+readSeconds.toFixed(1)+' s reading allowance at 150 words/min.');
  assert.ok(playSeconds+readSeconds < 120);
  await frame.getByRole('button', {name:'العربية'}).tap();
  await expect(frame.locator('html')).toHaveAttribute('dir','rtl');
  await expect(status).toContainText('وصلت الحقيبة');
  await expect(frame.locator('.night-intro')).toContainText('نحو دقيقتين للتعليمات والمحاولة الأولى');

  // A fresh recording that misses the pedal explains why crossing would fail.
  await page.clock.install();
  await game('record').tap();
  await page.clock.fastForward(10001);
  await expect(status).toContainText('لم يصل ظلك إلى الدواسة');
  await game('cross').tap();
  await page.clock.fastForward(10001);
  await expect(status).toContainText('بقي الباب مغلقًا');
  await game('record').press('Enter');
  for (const key of ['ArrowUp','ArrowRight','ArrowRight']) await page.keyboard.press(key);
  await page.clock.fastForward(10001);
  await game('cross').press('Enter');
  await expect(game('station-view')).toHaveAttribute('data-door','open');
  for (let i=0; i<6; i++) await page.keyboard.press('ArrowRight');
  await expect(status).toContainText('وصلت الحقيبة');
  await frame.getByRole('link', {name:'العودة إلى RAVEN'}).press('Enter');
  await expect(page).toHaveURL(home+'?lang=ar');
  await expect(page.locator('#site-soundtrack')).toHaveJSProperty('muted',true);
});

test('a muted festival visit keeps the chosen pair through both results and programme returns', async t => {
  const {home, page, frame} = await phoneVisit(t, 'ar');
  const cards = frame.locator('.night-chapter');
  const visitRoute = path => actual => {
    const url = new URL(actual);
    if(!url.searchParams.get('festivalPlan'))return false;
    url.searchParams.delete('festivalPlan');
    return url.href === home+path;
  };
  await frame.getByRole('link', {name:'أبي أمسية كاملة',exact:true}).tap();
  await expect(page).toHaveURL(home+'late-night/festival-chair.html?lang=ar');
  await frame.getByLabel('الجو').selectOption('play');
  const second = cards.nth(1);
  for(let i=0;i<2;i++) await second.getByRole('button',{name:'استبدل الفقرة'}).tap();
  await expect(second.locator('h3')).toHaveText('القبة ذات السماء الناقصة');
  await expect(cards.locator('small')).toHaveText(['الفقرة الأولى · نحو 3 دقائق','الفقرة الثانية · نحو 3 دقائق']);
  await expect(frame.locator('#programme + p')).toContainText('نحو 6 دقائق');
  await cards.first().getByRole('link',{name:'افتح الفقرة'}).tap();
  await expect(page.locator('#site-soundtrack')).toHaveJSProperty('muted',true);
  await expect(frame.locator('html')).toHaveAttribute('dir','rtl');
  await frame.getByRole('link',{name:'العودة إلى برنامجي'}).tap();
  await expect(page).toHaveURL(visitRoute('late-night/festival-chair.html?lang=ar#programme'));
  await expect(cards.first().locator('h3')).toHaveText('فنجان بحجم عمارة');
  await expect(second.locator('h3')).toHaveText('القبة ذات السماء الناقصة');

  await cards.first().getByRole('link',{name:'افتح الفقرة'}).tap();
  const tool = id => frame.locator('[data-illusion="'+id+'"]');
  await tool('cup').fill('80');
  await tool('tower').fill('480');
  await tool('capture').tap();
  await expect(frame.locator('.il-result strong')).toHaveText('تلامس السقف والحافة');
  await frame.locator('#as-language').tap();
  await expect(frame.locator('.il-result strong')).toHaveText('Rim and roof align');
  await expect(frame.locator('html')).toHaveAttribute('dir','ltr');
  await page.reload();
  const next = frame.getByRole('link',{name:'Second activity · The incomplete sky'});
  await expect(frame.locator('.il-result strong')).toHaveText('Rim and roof align');
  await next.tap();
  const sky = id => frame.locator('[data-game="'+id+'"]');
  await expect(page).toHaveURL(visitRoute('late-night/dome-sky.html?from=festival-chair&lang=en'));
  for(const id of ['A-plus','B-plus','B-plus','check']) await sky(id).tap();
  await expect(frame.locator('.game-readout')).toHaveText('The illuminated cells match the constellation card.');
  await sky('keep').tap();
  await expect(frame.locator('.night-notice')).toContainText('Saved on this device');
  await frame.getByRole('link',{name:'Return to my programme'}).tap();
  await expect(page).toHaveURL(visitRoute('late-night/festival-chair.html?lang=en#programme'));
  await expect(frame.getByLabel('Mood')).toHaveValue('play');
  await expect(frame.getByLabel('Sound')).toHaveValue('off');
  await expect(cards.first().locator('h3')).toHaveText('A building-sized cup');
  await expect(second.locator('h3')).toHaveText('The incomplete sky');
  await expect(cards.locator('small')).toHaveText(['Part 1 · About 3 min','Part 2 · About 3 min']);
  await expect(frame.locator('#programme + p')).toContainText('about 6 minutes for both');
  assert.ok(await frame.locator('html').evaluate(html => html.scrollWidth <= innerWidth));
  await second.getByRole('link',{name:'Open activity'}).tap();
  await frame.getByRole('button',{name:'العربية'}).tap();
  await frame.getByRole('link',{name:'العودة إلى برنامجي'}).tap();
  await expect(frame.getByLabel('الجو')).toHaveValue('play');

  // A normal workshop deep link retains the existing related activities.
  await page.goto(home+'after-show/?activity=forced-scale&lang=en');
  await expect(frame.getByRole('link',{name:'All activities',exact:true})).toBeVisible();
  await expect(frame.getByRole('link',{name:'Return to my programme'})).toHaveCount(0);
});

test('each festival visit returns to its selected pair after another tab saves a new programme', async t => {
  const home = await serve(t);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const context = await browser.newContext({viewport:{width:320,height:640},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(home).origin
    ? route.continue() : route.abort());
  const a = await context.newPage(), b = await context.newPage();
  const planner = home+'late-night/festival-chair.html?lang=en';
  const cards = page => page.locator('.night-chapter h3');
  const frame = a.frameLocator('#site-content');
  // The planner starts on its own address; the workshops bring the site player, and the visit goes on inside it.
  let room = a;
  const open = index => room.locator('.night-chapter a').nth(index).tap();
  const readDraft = () => b.evaluate(() => localStorage.getItem('raven.late-night.v1.draft.festival-chair'));
  async function checkA(lang) {
    await expect(room.locator('html')).toHaveAttribute('lang',lang);
    await expect(cards(room)).toHaveText(lang === 'ar'
      ? ['الاسم يعبر الشاشة','سبع نوافذ مضاءة'] : ['A title crosses the screen','Seven lit windows']);
    assert.deepEqual(await room.locator('.night-bench select').evaluateAll(nodes=>nodes.map(n=>n.value)),['quiet','two','on']);
  }
  await a.goto(planner);
  await a.getByLabel('Visitors').selectOption('two');
  await a.getByLabel('Sound').selectOption('on');
  for (const swap of await a.getByRole('button',{name:'Swap activity'}).all()) await swap.tap();
  await checkA('en');
  await open(0);
  await expect(frame.getByRole('link',{name:'Second activity · Seven lit windows'})).toBeVisible();

  await b.goto(planner);
  await b.getByLabel('Mood').selectOption('play');
  await b.getByLabel('Visitors').selectOption('one');
  await b.getByLabel('Sound').selectOption('off');
  const pairB = ['A building-sized cup','Ten seconds at the station'];
  await expect(cards(b)).toHaveText(pairB);
  const newer = await readDraft();
  assert.ok(newer);
  await frame.locator('#as-language').tap();
  await expect(frame.locator('html')).toHaveAttribute('lang','ar');
  await a.reload();
  await frame.getByRole('link',{name:'العودة إلى برنامجي'}).tap();
  room = frame;
  await checkA('ar');
  await a.reload();
  await checkA('ar');
  await room.locator('.night-lang').tap();
  await checkA('en');

  // Both the workshop's next link and the planner's second card carry the visit.
  await open(0);
  await frame.getByRole('link',{name:'Second activity · Seven lit windows'}).tap();
  await expect(room.getByRole('heading',{name:'Seven lit windows',exact:true})).toBeVisible();
  await a.reload();
  await room.locator('.night-lang').tap();
  await room.getByRole('link',{name:'العودة إلى برنامجي'}).tap();
  await checkA('ar');
  await open(1);
  await room.getByRole('link',{name:'العودة إلى برنامجي'}).tap();
  await checkA('ar');
  assert.equal(await readDraft(),newer);

  // Editing the returned visit survives reload and leaves B's shared draft intact.
  await room.getByLabel('الصوت').selectOption('off');
  await a.reload();
  await expect(room.getByLabel('الصوت')).toHaveValue('off');
  assert.equal(await readDraft(),newer);
  await a.goto(planner);
  await expect(cards(a)).toHaveText(pairB);
  await b.reload();
  await expect(cards(b)).toHaveText(pairB);

  // Pre-snapshot workshop and activity links retain their existing destinations.
  await a.goto(home+'after-show/?activity=titles&festivalNext=dome-sky&lang=en');
  await frame.getByRole('link',{name:'Return to my programme'}).tap();
  await expect(cards(frame)).toHaveText(pairB);
  await a.goto(home+'after-show/?activity=titles&festivalNext=dome-sky&lang=en');
  await frame.getByRole('link',{name:'Second activity · The incomplete sky'}).tap();
  await expect(a).toHaveURL(home+'late-night/dome-sky.html?from=festival-chair&lang=en');
  await frame.getByRole('link',{name:'Return to my programme'}).tap();
  await expect(cards(frame)).toHaveText(pairB);
  assert.equal(await readDraft(),newer);
});
