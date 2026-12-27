// Check the published homepage and studio at the real GitHub Pages path prefix.
// RAVEN_VISUAL_URL=http://127.0.0.1:3120/abdulrhman/ node tests/visual-scenes.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_TEST_MODULE || 'playwright');
const base=(process.env.RAVEN_VISUAL_URL || 'http://127.0.0.1:3120/abdulrhman/').replace(/\/?$/,'/');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1100},reducedMotion:'reduce'});
await context.addInitScript(()=>{sessionStorage.setItem('raven_studio_ident_v1','1');sessionStorage.setItem('raven_music_enabled_v2','off');});
const page=await context.newPage(),errors=[],missing=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400 && /visual-lab|raven-visual-scenes|\/studio\/assets\//.test(r.url())) missing.push(`${r.status()} ${r.url()}`);});
// External legacy providers are unrelated to these local assets and can be offline.
await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
try {
 await page.goto(base+'raven/#studio',{waitUntil:'domcontentloaded'});
 const skip=page.locator('#archive-skip');
 if(await skip.count())await skip.click();
 const frame=page.frameLocator('#site-content');
 await frame.locator('[data-home-studio]').waitFor();
 assert.equal(await frame.locator('[data-home-episode]').count(),3);
 await frame.locator('[data-raven-language="en"]').click();
 await frame.locator('[data-home-studio]').click();
 await page.waitForURL(url=>url.pathname.endsWith('/studio/') && url.searchParams.get('lang')==='en');
 const study=frame.locator('#project-preview');
 await study.waitFor();
 assert.equal(await frame.locator('html').getAttribute('lang'),'en');
 const thumbnails=study.locator('img');
 await thumbnails.evaluateAll(async imgs=>{for(const img of imgs)img.loading='eager';await Promise.all(imgs.map(img=>img.decode()));});
 assert.equal(await thumbnails.count(),4);
 const ratios=await thumbnails.evaluateAll(imgs=>imgs.map(img=>img.naturalWidth/img.naturalHeight));
 assert.ok(ratios.every(ratio=>Math.abs(ratio-16/9)<0.01),'Studio thumbnails keep their landscape aspect ratio.');
 const film=study.locator('video');
 assert.match(await film.evaluate(v=>v.src),/\/abdulrhman\/studio\/visual-lab\/media\/raven-landscape\.mp4$/);
 assert.equal(await film.evaluate(v=>v.paused),true);
 const playback=fn=>page.waitForFunction(fn,undefined,{timeout:7000});
 for(const [name,time] of [['Manor',1],['Archive',6.75],['Desk',12.5],['Corridor',18.25]]){
   const shot=study.getByRole('button',{name:new RegExp('The '+name)});
   await shot.click();
   await page.waitForFunction(time=>{
     const v=document.querySelector('#site-content').contentDocument.querySelector('video');
     return Math.abs(v.currentTime-time)<0.1 && !v.seeking;
   },time,{timeout:6000});
   assert.equal(await shot.getAttribute('aria-pressed'),'true');
 }
 await film.evaluate(v=>v.play());
 await playback(()=>document.querySelector('#site-content').contentDocument.querySelector('video').currentTime>18.5);
 await study.getByRole('button',{name:/Portrait/}).click();
 await playback(()=>{const v=document.querySelector('#site-content').contentDocument.querySelector('video');return v.videoWidth===1080 && v.currentTime>18.5 && !v.paused;});
 await film.evaluate(v=>v.pause());
 const sound=study.locator('button[aria-label]');
 await sound.click();
 assert.equal(await film.evaluate(v=>v.muted),false);
 await sound.click();
 assert.equal(await film.evaluate(v=>v.muted),true);
 await study.getByRole('button',{name:/Landscape/}).click();
 await study.getByRole('button',{name:/The Archive/}).click();
 await playback(()=>{const v=document.querySelector('#site-content').contentDocument.querySelector('video');return v.videoWidth===1920 && Math.abs(v.currentTime-6.75)<0.1 && !v.seeking;});
 for(const width of [390,320,1440]){
   await page.setViewportSize({width,height:width>1000?1100:844});
   assert.equal(await frame.locator('html').evaluate(el=>el.scrollWidth===el.clientWidth),true);
   await study.scrollIntoViewIfNeeded();
   if(process.env.RAVEN_VISUAL_SCREENSHOTS)await page.screenshot({path:process.env.RAVEN_VISUAL_SCREENSHOTS+`/studio-${width}.png`});
 }
 await frame.getByRole('button',{name:'Scene library',exact:true}).click();
 assert.equal(await frame.locator('article').count(),4);
 await frame.locator('article').nth(2).getByRole('button').click();
 await playback(()=>Math.abs(document.querySelector('#site-content').contentDocument.querySelector('video').currentTime-12.5)<0.1);
 const home=frame.getByRole('link',{name:'Open RAVEN Archive'});
 assert.equal(await home.getAttribute('href'),'/abdulrhman/raven/index.html?lang=en');
 await home.click();
 await page.waitForURL(url=>url.pathname.endsWith('/raven/') && url.searchParams.get('lang')==='en');
 await frame.locator('[data-home-studio]').waitFor();
 assert.deepEqual(errors,[]);
 assert.deepEqual(missing,[]);
 console.log('Passed Studio film playback, scenes, sound, mobile layouts and return to RAVEN.');
}finally{await browser.close();}
