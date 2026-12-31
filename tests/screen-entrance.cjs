const {test}=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_TEST_MODULE||'playwright');

test('the first visit opens the episode gallery and keeps the soundtrack independent',async t=>{
  const root=path.resolve(__dirname,'..');
  const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.mp4':'video/mp4','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2'};
  const server=http.createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    if(!url.pathname.startsWith('/abdulrhman/'))return res.writeHead(404).end();
    const suffix=url.pathname.endsWith('/')?'index.html':'';
    const file=path.resolve(root,url.pathname.slice('/abdulrhman/'.length)+suffix);
    if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
    try{const contents=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(contents);}
    catch{res.writeHead(404).end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));t.after(()=>server.close());
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});t.after(()=>browser.close());
  for(const [lang,width] of [['ar',320],['en',390]]){
    const ctx=await browser.newContext({viewport:{width,height:760},hasTouch:true,reducedMotion:'reduce'});
    try{
      const page=await ctx.newPage();
      await page.route('https://**/*',r=>r.abort());
      if (width === 320) {
        await page.route(/\/raven-wings-tall\.(webp|jpg)$/, request => request.abort());
      }
      await page.goto(origin+'/abdulrhman/raven/?lang='+lang,{waitUntil:'domcontentloaded'});
      const entry=page.locator('dialog[open] #archive-episodes');
      await entry.waitFor();
      assert.equal(await page.locator('#archive-entry-gate').getAttribute('dir'),lang==='ar'?'rtl':'ltr');
      assert.equal(await entry.getAttribute('href'),origin+'/abdulrhman/raven/episodes/?lang='+lang);
      assert.equal(await page.locator('#archive-case').getAttribute('href'),origin+'/abdulrhman/raven/deleted-name/?lang='+lang);
      assert.equal(await page.locator('.archive-intro').getAttribute('src'),null);
      assert.equal(await page.locator('#archive-enter').evaluate(a=>a===document.activeElement),true);
      await page.locator('.archive-jump').tap();
      assert.equal(await entry.evaluate(a=>a===document.activeElement),true);
      const destinations = page.locator('dialog[open] nav a');
      if (width === 320) {
        await page.locator('dialog.art-unavailable').waitFor();
        assert.equal(await page.locator('.archive-screen').isVisible(), false);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        assert.equal(await page.locator('#archive-entry-gate').evaluate(d => d.scrollWidth === d.clientWidth), true);
        assert.equal(await destinations.evaluateAll(links => links.every(link => link.getClientRects().length)), true);
        await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
      }
      const visibleTargets = await destinations.evaluateAll(links => links.map(link => {
        const box = link.getBoundingClientRect();
        return { id:link.id, height:box.height, left:box.left, right:box.right };
      }));
      assert.deepEqual(visibleTargets.map(link=>link.id), [
        'archive-episodes','archive-library','archive-case','archive-entry-copy',
        'archive-play-edit','archive-after-show','archive-night-hub','archive-ink',
        'archive-night-short','archive-night-evening','archive-studio','archive-behind'
      ]);
      for (const target of visibleTargets) {
        assert.ok(target.height >= 44 && target.left >= 0 && target.right <= width, target.id);
      }
      const introHandle = await page.locator('.archive-intro').elementHandle();
      const gateLanguage = page.locator('#archive-language');
      for (const next of [lang === 'ar' ? 'en' : 'ar', lang]) {
        await gateLanguage.focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(next => document.documentElement.lang === next &&
          document.querySelector('#site-content').contentDocument.documentElement.lang === next, next);
        assert.equal(await gateLanguage.evaluate(button => button === document.activeElement), true);
        assert.equal(await page.locator('dialog[open]').getAttribute('lang'), next);
        assert.equal(await destinations.evaluateAll((links,next) =>
          links.every(link => new URL(link.href).searchParams.get('lang') === next), next), true);
        assert.equal(await introHandle.evaluate(video => video === document.querySelector('.archive-intro') && video.muted), true);
      }
      await entry.tap();await page.waitForURL('**/episodes/?lang='+lang);
      await page.frameLocator('#site-content').locator('main h1').first().waitFor();
      assert.equal(await page.locator('#site-soundtrack').evaluate(a=>a.paused),true);
      assert.equal(await page.locator('#music-track-picker option').count(),18);
      const dock=await page.locator('.site-player').boundingBox();assert.ok(dock.height<=46);
      await page.locator('#music-settings-label').focus();await page.keyboard.press('Enter');
      await page.locator('#music-volume').focus();await page.keyboard.press('Escape');
      assert.equal(await page.locator('#music-settings').evaluate(e=>e.open),false);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'music-settings-label');
      await page.goBack();await page.waitForURL('**/raven/?lang='+lang);
      assert.equal(await page.locator('dialog[open]').count(),0);
    }finally{await ctx.close();}
  }
});
