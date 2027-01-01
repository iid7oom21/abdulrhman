// An actual localhost origin and CacheStorage. No remote hosts, user data or simulated SW.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFile,stat} = require('node:fs/promises');
const {resolve,sep,extname} = require('node:path');
const {createServer} = require('node:http');
const {chromium,expect} = require('playwright/test');
const root = resolve(__dirname,'..');
const prefix = '/abdulrhman/';
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
test('standalone manifest references three installable local icons under the Pages subpath',async () => {
  const m = JSON.parse(await readFile(resolve(root,'raven/manifest.json'),'utf8'));
  assert.equal(m.name,'RAVEN — قصص سينمائية أصلية');
  assert.deepEqual([m.short_name,m.start_url,m.scope,m.display,m.orientation,m.lang,m.dir],['RAVEN','./','./','standalone','portrait','ar','rtl']);
  assert.equal(m.theme_color,'#07080a');
  assert.equal(m.background_color,m.theme_color);
  assert.equal(m.icons.length,3);
  assert.deepEqual(m.icons.map(i=>[i.sizes,i.purpose]),[['192x192','any'],['512x512','any'],['512x512','maskable']]);
  for(const {src,type,sizes} of m.icons){
    assert.match(src,/^assets\/icon-(?:maskable-)?(?:192|512)\.png$/);
    const png=await readFile(resolve(root,'raven',src));
    assert.equal(type,'image/png');
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20), sizes);
  }
});
test('first load, installation, offline restart, deep links, recovery and cache isolation', {timeout:90000}, async t => {
  let online=true;
  const server=createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname;
    if(!online) { res.destroy(); return; }
    if(!path.startsWith(prefix))return res.writeHead(404).end();
    if(path.endsWith('pwa-range.mp4')){
      if(req.headers.range)return res.writeHead(206,{'Content-Range':'bytes 0-1/6','Content-Type':'video/mp4'}).end('ab');
      return res.writeHead(200,{'Content-Type':'video/mp4'}).end('abcdef');
    }
    if(path.endsWith('pwa-test-only'))return res.writeHead(200,{'Cache-Control':'no-store'}).end('test');
    const filename=resolve(root,path.slice(prefix.length),path.endsWith('/')?'index.html':'');
    try{
      if(!filename.startsWith(root+sep)||!(await stat(filename)).isFile())return res.writeHead(404).end();
      if(/\.(?:mp4|mp3|wav|ogg)$/.test(filename))return res.writeHead(404).end();
      res.writeHead(200,{'Content-Type':mime[extname(filename)]||'application/octet-stream','Cache-Control':'no-cache'}).end(await readFile(filename));
    }catch{res.writeHead(404).end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  t.after(()=>{server.closeAllConnections();server.close();});
  const host='http://127.0.0.1:'+server.address().port;
  const base=host+prefix+'raven/';
  // A temporary regular profile is required. Chromium rejects installation in private mode.
  const ctx=await chromium.launchPersistentContext('',{
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    viewport:{width:390,height:844}, isMobile:true,hasTouch:true,reducedMotion:'reduce'
  });
  t.after(()=>ctx.close());
  await ctx.route('**/*',r=>r.request().url().startsWith(host+'/')?r.continue():r.abort());
  await ctx.addInitScript(()=>{if(location.protocol==='http:')sessionStorage.setItem('raven_prologue_v1','1');});
  const p=await ctx.newPage();
  p.setDefaultTimeout(15000);
  const errors=[]; p.on('pageerror',e=>errors.push(e.name));
  await p.goto(base+'assets/favicon.svg');
  await p.evaluate(async base=>{
    await caches.open('neighbouring-app-v1');
    await caches.open('raven-pwa-v1:/other/');
    const legacy=await caches.open('raven-pwa-v1');
    await legacy.put(base+'old-chapter.bin',new Response('obsolete'));
    await legacy.put(base+'../different/keep',new Response('unrelated'));
    const v2=await caches.open('raven-pwa-v2');
    await v2.put(base+'content.html?v=moon-1',new Response('prior homepage'));
    await v2.put(base+'../different/also-keep',new Response('separate app'));
  },base);
  await p.goto(base+'?lang=ar#top');
  await expect(p.locator('link[rel="manifest"]')).toHaveAttribute('href','./manifest.json');
  await p.waitForFunction(()=>!!navigator.serviceWorker?.controller);
  const reg=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return [r.scope,r.active.scriptURL,(await navigator.serviceWorker.getRegistrations()).length]});
  assert.deepEqual(reg,[base,base+'sw.js',1]);
  const cdp=await ctx.newCDPSession(p);
  const manifest=await cdp.send('Page.getAppManifest');
  assert.equal(manifest.url,base+'manifest.json');
  assert.deepEqual(manifest.errors,[]);
  const install=await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(install.installabilityErrors,[]);
  const mask=await p.evaluate(async()=>{
    const img=new Image(); img.src='./assets/icon-maskable-512.png'; await img.decode();
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');c.drawImage(img,0,0);
    const pixels=c.getImageData(0,0,512,512).data;
    let radius=0,visible=0;
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]!==255)return 'transparent';
      if(pixels[i]>105){const n=i/4;visible++;radius=Math.max(radius,Math.hypot(n%512-255.5,Math.floor(n/512)-255.5));}
    }
    return visible>2500&&radius<=512*.4;
  });
  assert.equal(mask,true);
  assert.deepEqual(await p.evaluate(async()=>{
    const n='./pwa-range.mp4';
    const code=async r=>(await r).status;
    return [await code(fetch(n)),await code(fetch(n,{headers:{Range:'bytes=0-1'}})),await code(fetch('./pwa-test-only')),
      await code(fetch('./pwa-test-only',{method:'POST',body:'local'})),await code(fetch('./missing-for-test.js'))];
  }),[200,206,200,200,404]);
  const info=await p.evaluate(async()=>{
    const keys=await caches.keys(),urls=[];
    for(const key of keys)for(const r of await (await caches.open(key)).keys())urls.push(r.url);
    return {keys,urls};
  });
  assert.ok(info.keys.includes('neighbouring-app-v1')&&info.keys.includes('raven-pwa-v1:/other/'));
  for(const name of ['','index.html','content.html','manifest.json'])assert.ok(info.urls.includes(base+name),name);
  assert.ok(info.urls.every(u=>u.startsWith(host+prefix)&&!/(?:\.mp4|\.mp3|\.bin|\.pck|\/api\/|\/config\.json|pwa-test-only|[?&](?:lang|token|id)=)/.test(u)));
  assert.ok(info.urls.includes(new URL('../different/keep',base).href));
  assert.ok(!info.urls.includes(base+'old-chapter.bin'));
  assert.ok(!info.urls.includes(base+'content.html?v=moon-1'));
  assert.ok(info.urls.includes(new URL('../different/also-keep',base).href));
  const content=p.frameLocator('#site-content');
  const first=content.locator('#hall-taif');
  await expect(first).toBeVisible();
  online=false;
  server.closeAllConnections();
  await p.reload({waitUntil:'domcontentloaded'});
  await expect(first).toBeVisible();
  await expect(content.locator('#home-shelf a').first()).toBeAttached();
  const covers = content.locator('#hero-games .pickArt img');
  await expect(covers).toHaveCount(6);
  for (const url of await covers.evaluateAll(images => images.map(img => img.currentSrc || img.src))) {
    assert.ok(info.urls.includes(url), 'Offline entrance is missing ' + url);
  }
  await covers.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  await p.evaluate(()=>window.RAVEN_AI.open());
  await p.locator('#rai-local').check();
  await p.evaluate(()=>window.RAVEN_AI.ask('وش هو رايفن؟'));
  await expect(p.locator('#rai-source')).toContainText('بدون نت');
  await expect(p.locator('#rai-log')).toContainText('تدخلها بنفسك');
  await p.locator('#rai-close').click();
  assert.equal(await p.evaluate(async()=>{
    try { const r=await fetch('./missing-for-test.js');return (await r.text()).includes('<html'); }catch{return false;}
  }),false);
  await p.goto(base+'content.html?v=moon-1&lang=en');
  await expect(p.locator('html')).toHaveAttribute('lang','en');
  await expect(p.locator('#hall-taif')).toBeVisible();
  await p.goto(base+'episodes/?episode=1');
  await expect(p.locator('[data-raven-offline]')).toBeVisible();
  await expect(p.locator('a#offline-home')).toHaveJSProperty('href',base);
  await expect(p.locator('#rai-launch')).toBeVisible();
  online=true;
  await p.locator('#offline-retry').click();
  await expect(p.locator('[data-raven-offline]')).toHaveCount(0);
  await expect(p.locator('#site-content')).toBeAttached();
  assert.deepEqual(errors,[]);
});
