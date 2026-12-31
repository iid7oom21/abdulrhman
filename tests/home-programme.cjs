// HOME_QA_DIR=/tmp/home node --test tests/home-programme.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

async function serve(t) {
  if (process.env.RAVEN_QA_HOME) return process.env.RAVEN_QA_HOME;
  const prefix = '/abdulrhman/', root = path.resolve(__dirname,'..');
  const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2',
    '.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png',
    '.svg':'image/svg+xml','.mp4':'video/mp4','.mp3':'audio/mpeg'};
  const server = http.createServer(async (request,response)=>{
    const route = new URL(request.url,'http://localhost').pathname;
    if (!route.startsWith(prefix)) return response.writeHead(404).end();
    const file = path.resolve(root,route.slice(prefix.length),route.endsWith('/')?'index.html':'');
    if (!file.startsWith(root+path.sep)) return response.writeHead(404).end();
    try {response.setHeader('Content-Type',types[path.extname(file)] || 'application/octet-stream');response.end(await fs.readFile(file));}
    catch {response.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  return 'http://127.0.0.1:'+server.address().port+prefix+'raven/';
}

const worlds = [
  {id:'films',source:'.rvnHeroWatch',target:'/raven/episodes/',framed:true,ready:'[data-visual-episode="1"]',name:['تصفّح الحلقات','Browse episodes']},
  {id:'case',source:'#rvnHeroEnterDeletedName',target:'/raven/deleted-name/',framed:true,ready:'#task-message-preview',name:['العب افتتاح القضية','Play the case opening']},
  {id:'after-show',source:'#after-show-title a', target:'/raven/after-show/', framed:true, ready:'#as-view .as-tile', name:['بعد العرض','After the Show']},
  {id:'late-night',source:'#late-night-title a',target:'/raven/late-night/',framed:true,ready:'[data-ink-program]',name:['آخر الليل','Late Night']},
  {id:'ink',source:'#ink-title a',target:'/raven/late-night/ink-studio.html',framed:true,ready:'[data-ink-route=courier]',name:['ليالي الحبر','Ink Nights']},
  {id:'lab',source:'#lab-title a',target:'/raven/lab/',framed:true,ready:'.grid a[href="warp/"]',name:['مختبر رايفن','RAVEN Lab']}
];
const links = [
  ...worlds,
  {id:'arcade',source:'.arcadeDoor',target:'/raven/',framed:true,ready:'#games #home-arcade #home-shelf a.game img'},
  {id:'edit',source:'[data-after-show-play]',target:'/raven/after-show/',framed:true,ready:'[data-shot=exterior]',name:['العب آخر إرسال','Play Last Transmission']},
  {id:'studio',source:'[data-home-studio]',target:'/studio/',framed:true,ready:'#root button'},
  {id:'backstage',source:'[data-home-backstage]',target:'/raven/',framed:true,ready:'#behind-paper-phone [data-atmosphere-play]'}
];

async function stillImage(image) {
  await image.decode();
  return {url:image.currentSrc, size:[image.naturalWidth,image.naturalHeight], fit:getComputedStyle(image).objectFit};
}

test('the bilingual homepage exposes six worlds and leads to every published destination', {timeout:360000}, async t=>{
  const home = await serve(t), out = process.env.HOME_QA_DIR, report = [];
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  if(out) await fs.mkdir(out,{recursive:true});
  for(const width of [320,390,1280]) for(const lang of ['ar','en']) await t.test(lang+' at '+width+' px',async()=>{
    const touch=width<600,height=touch?844:900;
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,locale:lang,reducedMotion:'reduce'});
    try{
      const page=await ctx.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(30000);
      await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(home).origin?r.continue():r.abort());
      await page.goto(home+'?lang='+lang,{waitUntil:'domcontentloaded'});
      const gate = page.locator('#archive-entry-gate[open]');
      await expect(gate).toBeVisible();
      const tall = width<=700 && height>=width;
      const cut = new URL('../assets/film/raven-wings-'+(tall?'tall':'wide'), home).href;
      const welcomePoster = gate.locator('img.archive-entry-art');
      await expect(welcomePoster).toBeVisible();
      const welcome = await welcomePoster.evaluate(stillImage);
      assert.equal(welcome.url,cut+'.webp');
      assert.deepEqual(welcome.size,tall?[680,720]:[1280,720]);
      assert.equal(welcome.fit,'contain','the reduced-motion arrival preserves the full RAVEN artwork');
      if(out)await page.screenshot({path:path.join(out,'arrival-'+lang+'-'+width+'.png')});
      await gate.locator('#archive-skip').click();
      const frame=page.frameLocator('#site-content'), entry=frame.locator('.rvnHeroWatch');
      await expect(entry).toBeVisible();
      await expect(frame.locator('html')).toHaveAttribute('dir',lang==='en'?'ltr':'rtl');
      await frame.locator('html').evaluate(async html=>{await html.ownerDocument.fonts.ready;
        await Promise.all([...html.querySelectorAll('.worlds img')].map(img=>img.decode()));});
      await expect(frame.locator('#ravenHeroMotion')).toHaveCount(1);
      const film = frame.locator('header#top #ravenHeroMotion');
      await expect(film).toBeInViewport({ratio:1});
      const still = frame.locator('header#top #ravenHeroStill');
      await expect(still).toBeInViewport({ratio:1});
      assert.deepEqual(await still.evaluate(stillImage),welcome,'the entrance and the hall share the same uncropped film still');
      await expect(frame.locator('.ravenNav')).toHaveClass(/is-over-film/);
      const masthead = await film.evaluate(video=>{
        const rect=video.getBoundingClientRect(), nav=video.ownerDocument.querySelector('.ravenNav');
        const cards=[...video.ownerDocument.querySelectorAll('.worlds .world')];
        const sources=[...video.querySelectorAll('source')].filter(s=>!s.media || matchMedia(s.media).matches).map(s=>s.src);
        return {sources, muted:video.muted, paused:video.paused,
          fit:getComputedStyle(video).objectFit, top:rect.top, bottom:rect.bottom, navigationBottom:nav.getBoundingClientRect().bottom,
          precedesCards:cards.length===6 && cards.every(card=>Boolean(video.compareDocumentPosition(card)&Node.DOCUMENT_POSITION_FOLLOWING)),
          firstCardTop:Math.min(...cards.map(card=>card.getBoundingClientRect().top))};
      });
      assert.deepEqual(masthead.sources.slice(0,3),['.av1.mp4','.hevc.mp4','.mp4'].map(suffix=>cut+suffix+'?v=flight-2'));
      assert.equal(masthead.fit,'contain');
      assert.ok(masthead.muted && masthead.paused,'reduced motion shows the original still without starting the loop');
      assert.ok(masthead.precedesCards && Math.abs(masthead.top)<1 && masthead.firstCardTop>=masthead.navigationBottom-1,
        'the film starts behind the transparent menu and all six doors clear the menu');
      if(touch)assert.ok(masthead.bottom<=masthead.firstCardTop+1,'all mobile cards follow the full masthead');
      assert.ok(await frame.locator('html').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'home must fit the viewport');
      const measurements=[];
      for(const world of worlds){
        const link=frame.locator(world.source);
        await expect(link).toHaveText(world.name[lang==='en'?1:0]);
        await expect(link).toBeInViewport({ratio:1});
        const rect=await frame.locator('.worlds .world:has('+world.source+')').boundingBox();
        assert.ok(rect.x>=0 && rect.x+rect.width<=width+1 && rect.y>=0 && rect.y+rect.height<=height,
          world.id+' must be fully visible without scrolling on first home entry');
        measurements.push({id:world.id,y:Math.round(rect.y),height:Math.round(rect.height)});
      }
      if(out)await page.screenshot({path:path.join(out,'home-'+lang+'-'+width+'.png')});
      const visited=[];
      for(const link of links) {
        const launch=frame.locator(link.source);
        if(link.name) await expect(launch).toHaveText(link.name[lang==='en'?1:0]);
        const href=await launch.evaluate(a=>a.href);
        if(link.id!=='backstage') assert.ok(new URL(href).pathname.endsWith(link.target),link.id);
        if(touch)await launch.tap();else await launch.press('Enter');
        const surface=link.framed?page.frameLocator('#site-content'):page;
        await expect(surface.locator(link.ready).first()).toBeVisible();
        if(link.id==='arcade'){
          assert.equal(new URL(href).hash,'#games');
          await page.waitForURL(url=>url.pathname===new URL(home).pathname && url.hash==='#games');
          await expect(surface.locator('#games #featured-games .gameIcon')).toHaveCount(4);
          await expect(surface.locator(link.ready)).toHaveCount(100);
          const query = surface.locator('#games #home-query');
          const filter = surface.locator('#games #home-filter');
          await expect(query).toBeVisible();
          await expect(filter).toBeVisible();
          await expect(query).toHaveAccessibleName(lang==='en'?'Search RAVEN':'ابحث في رايفن');
          await expect(filter).toHaveAccessibleName(lang==='en'?'Filter library':'تصفية المكتبة');
          await expect(surface.locator('#games')).toBeInViewport();
        } else if(link.id==='backstage'){
          await expect.poll(()=>new URL(page.url()).hash).toBe('#behind-paper-phone');
          const video=surface.locator('#atmosphere-paper-detail');
          assert.match(await video.getAttribute('src'),/paper-detail\.mp4/);
          assert.equal(await video.evaluate(v=>v.paused),true);
          await surface.locator(link.ready).click();
          await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
        } else {
          assert.ok(new URL(page.url()).pathname.endsWith(link.target),link.id+' opened '+page.url());
        }
        visited.push({id:link.id,route:new URL(page.url()).pathname+new URL(page.url()).search+new URL(page.url()).hash});
        await page.goto(home+'?lang='+lang,{waitUntil:'domcontentloaded'});
        await expect(entry).toBeVisible();await expect(gate).toHaveCount(0);
      }
      report.push({width,height,lang,input:touch?'tap':'keyboard',welcome,masthead,firstViewport:measurements,visited});
    }finally{await ctx.close();}
  });
  if(out)await fs.writeFile(path.join(out,'home-journeys.json'),JSON.stringify({home,checks:report},null,2)+'\n');
});

// These begin at the welcome. The introduction before it has prologue.cjs.
const atTheWelcome = () => sessionStorage.setItem('raven_prologue_v1','1');

test('the original silent loop starts after entry and pauses outside the viewport', async t=>{
  const home = await serve(t);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
  await page.addInitScript(atTheWelcome);
  await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(home).origin?route.continue():route.abort());
  await page.goto(home,{waitUntil:'domcontentloaded'});
  const frame = page.frameLocator('#site-content'), masthead = frame.locator('#ravenHeroMotion');
  const gate = page.locator('#archive-entry-gate[open]');
  await expect(gate).toBeVisible();
  await expect(masthead).toHaveJSProperty('paused',true);
  await gate.locator('#archive-skip').tap();
  await expect.poll(()=>masthead.evaluate(video=>video.currentTime)).toBeGreaterThan(0);
  await expect(masthead).toHaveJSProperty('muted',true);
  await frame.locator('#behind-paper-phone').scrollIntoViewIfNeeded();
  await expect(masthead).toHaveJSProperty('paused',true);
  await masthead.scrollIntoViewIfNeeded();
  await expect(masthead).toHaveJSProperty('paused',false);
});

test('a failed masthead video leaves its original poster and the episode entrance available', async t=>{
  const home = await serve(t), out = process.env.HOME_QA_DIR;
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
  await page.addInitScript(atTheWelcome);
  const loop = /\/assets\/film\/raven-wings-(?:tall|wide)(?:\.(?:av1|hevc))?\.mp4\?v=flight-2$/;
  await page.route('**/*',route=>{
    const url = route.request().url();
    if(loop.test(url) || new URL(url).origin!==new URL(home).origin) return route.abort();
    return route.continue();
  });
  const failed = page.waitForEvent('requestfailed',request=>request.frame()!==page.mainFrame() && loop.test(request.url()));
  await page.goto(home,{waitUntil:'domcontentloaded'});
  await page.locator('#archive-skip').tap();
  await failed;
  const frame = page.frameLocator('#site-content'), masthead = frame.locator('#ravenHeroMotion');
  await expect(masthead).toBeInViewport({ratio:1});
  await expect(masthead).toHaveJSProperty('networkState',3);
  await expect(masthead).toHaveCSS('opacity','0');
  const still=frame.locator('#ravenHeroStill');
  await expect(still).toBeInViewport({ratio:1});
  assert.deepEqual(await still.evaluate(stillImage),{
    url:new URL('../assets/film/raven-wings-tall.webp',home).href,size:[680,720],fit:'contain'
  });
  const episodes = frame.locator('.rvnHeroWatch');
  if(out) await masthead.screenshot({path:path.join(out,'blocked-video-poster.png')});
  await episodes.tap();
  await expect(frame.locator('[data-visual-episode="1"]').first()).toBeVisible();
});

test('closing the welcome while the homepage is still loading starts the visible masthead', async t => {
  const home = await serve(t);
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'no-preference'});
  await page.addInitScript(atTheWelcome);
  let releaseScript;
  const scriptMayLoad = new Promise(resolve => { releaseScript = resolve; });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== new URL(home).origin) return route.abort();
    if (url.pathname.endsWith('/raven-home-resume.js')) await scriptMayLoad;
    return route.continue();
  });
  const video = page.frameLocator('#site-content').locator('#ravenHeroMotion');
  try {
    await page.goto(home, {waitUntil:'domcontentloaded'});
    // The poster is already on screen, but the deferred resume script holds the
    // child's DOMContentLoaded handshake with the parent.
    const state = await video.evaluate(el => new Promise(resolve => {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        resolve({document:document.readyState, paused:el.paused, gate:parent.RavenSite.entryOpen});
      });
      observer.observe(el);
    }));
    assert.deepEqual(state, {document:'interactive', paused:true, gate:true});
    await page.locator('#archive-skip').tap();
    await expect(page.locator('#archive-entry-gate')).toHaveCount(0);
  } finally {
    releaseScript();
  }
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(0);
});

test('the entrance and homepage play the uploaded film, with a direct tap when autoplay is restricted', async t=>{
  const home = await serve(t);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  for(const mode of ['reduced','blocked','compatibility']) await t.test(mode,async()=>{
    const mobile = mode!=='compatibility';
    const page = await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:900},
      isMobile:mobile,hasTouch:true,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
    try{
      await page.addInitScript(atTheWelcome);
      await page.route('**/*',route=>{
        const url = new URL(route.request().url());
        const unsupported = mode==='compatibility' && /\.(av1|hevc)\.mp4$/.test(url.pathname);
        return unsupported || url.origin!==new URL(home).origin ? route.abort() : route.continue();
      });
      if(mode==='blocked') await page.addInitScript(()=>{
        const play = HTMLVideoElement.prototype.play;
        let tapped = false;
        addEventListener('click',event=>{if(event.isTrusted)tapped=true},true);
        HTMLVideoElement.prototype.play = function(){
          return tapped ? play.call(this) : Promise.reject(new DOMException('Tap required','NotAllowedError'));
        };
      });
      const frame = page.frameLocator('#site-content');
      const gate = page.locator('.archive-intro'), film = frame.locator('#ravenHeroMotion');
      const check = async video=>{
        await expect(video).toHaveCSS('opacity','1');
        await expect(video).toHaveJSProperty('paused',false);
        const summary = await video.evaluate(v=>[v.videoWidth,v.videoHeight,Math.round(v.duration*10),v.muted,v.loop]);
        assert.deepEqual(summary,[mobile?680:1280,720,199,true,true]);
        const position=await video.evaluate(v=>v.currentTime);
        await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(position+.12);
      };
      await page.goto(home,{waitUntil:'domcontentloaded'});
      if(mobile) await page.locator('#archive-play-film').tap();
      await check(gate);
      if(!mobile) assert.match(await gate.evaluate(v=>v.currentSrc),/raven-wings-wide\.mp4\?/);
      await page.locator('#archive-sound').tap();
      await expect(gate).toHaveJSProperty('muted',false);
      await page.locator('#archive-skip').tap();
      if(mode==='blocked') await frame.locator('#ravenPlayFilm').tap();
      await check(film);
      await expect(frame.locator('#ravenPlayFilm')).toBeHidden();
    }finally{await page.close()}
  });
});
