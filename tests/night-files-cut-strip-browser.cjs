// Optionally set RAVEN_NIGHT_FILES_BASE to an already served /abdulrhman/raven/.
// Set RAVEN_NIGHT_FILES_EVIDENCE to save the actual mobile game frames.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium,expect} = require('playwright/test');

async function base(t) {
  if (process.env.RAVEN_NIGHT_FILES_BASE) return process.env.RAVEN_NIGHT_FILES_BASE;
  const dir = path.resolve(__dirname,'..');
  const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json'};
  const server = http.createServer(async (req,res) => {
    const url=new URL(req.url,'http://localhost');
    if (!url.pathname.startsWith('/abdulrhman/')) return res.writeHead(404).end();
    const file=path.resolve(dir,url.pathname.slice('/abdulrhman/'.length)+(url.pathname.endsWith('/')?'index.html':''));
    if (!file.startsWith(dir+path.sep)) return res.writeHead(404).end();
    try {
      const content=await fs.readFile(file);
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(content);
    } catch {res.writeHead(404).end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  t.after(()=>server.close());
  return 'http://127.0.0.1:'+server.address().port+'/abdulrhman/raven/';
}

test('Cut Strip stops at three picks, edits a weak cut, plays its three real images and reopens the saved result',async t=>{
  const url=await base(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  await page.route('https://**/*',request=>request.abort());
  await page.goto(url+'?lang=ar',{waitUntil:'domcontentloaded'});
  await page.locator('#archive-after-show').tap();
  const frame=page.frameLocator('#site-content');
  await frame.locator('#night-files #as-tile-cut-strip').tap();
  await expect(frame.locator('.strip-shot')).toHaveCount(8);
  const shot=id=>frame.locator('#strip-shot-'+id);
  const key=id=>frame.locator('#strip-'+id);
  for(const id of ['wide','lamp','close','open']) await shot(id).tap();
  await expect(frame.locator('.strip-shot[aria-pressed=true]')).toHaveCount(3);
  await expect(shot('open')).toHaveAttribute('aria-pressed','false');
  await key('play').tap();
  await expect(key('result')).toHaveText('راجع تسلسل اللقطات',{timeout:15000});
  await key('edit').tap();
  for(const id of ['lamp','close','open','close']) await shot(id).tap();
  await key('play').tap();
  await expect(frame.locator('.strip-screen img')).toHaveAttribute('src',/echo-last-seat/);
  await expect(frame.locator('.strip-screen img')).toHaveAttribute('src',/curtain-party/);
  await key('pause').tap();
  await frame.locator('#as-language').click();
  await expect(key('pause')).toHaveText('Resume');
  await expect(frame.locator('.strip-screen img')).toHaveAttribute('src',/curtain-party/);
  await key('pause').focus();await page.keyboard.press('Enter');
  await expect(frame.locator('.strip-screen img')).toHaveAttribute('src',/curtain-closed/);
  await expect(key('result')).toHaveText('The cut contradicts the report');
  assert.equal(await key('result').evaluate(el=>el===el.ownerDocument.activeElement),true);
  await frame.locator('#as-language').click();
  await expect(key('result')).toHaveText('اللقطات تناقض التقرير');
  if(process.env.RAVEN_NIGHT_FILES_EVIDENCE) {
    await fs.mkdir(process.env.RAVEN_NIGHT_FILES_EVIDENCE,{recursive:true});
    await key('result').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(process.env.RAVEN_NIGHT_FILES_EVIDENCE,'cut-strip-result-ar-390.png')});
  }
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(key('result')).toBeVisible();
  await expect(frame.locator('.strip-outcome li')).toHaveCount(3);
  await key('retry').tap();
  await expect(frame.locator('.strip-shot[aria-pressed=true]')).toHaveCount(0);
  await page.clock.install();
  await key('timed').tap();
  await shot('wide').tap();
  await page.clock.fastForward(14000);
  await frame.locator('#as-language').click();
  await expect(frame.locator('[data-cut-clock]')).toContainText(/(?:1[0-6]) s/);
  await page.clock.fastForward(18000);
  await expect(key('deadline')).toHaveText('Thirty seconds are up');
  await expect(shot('wide')).toBeDisabled();
  await key('practice').click();
  await expect(shot('wide')).toHaveAttribute('aria-pressed','true');
  await expect(shot('open')).toBeEnabled();
});

test('lost stills and rejected storage leave the textual edit usable at 320px',async t=>{
  const url=await base(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});
  await page.addInitScript(()=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if (String(key).startsWith('raven.after-show.v1.')) throw new DOMException('Unavailable','QuotaExceededError');
      return write.call(this,key,value);
    };
  });
  await page.route('**/curtain-party.webp',r=>r.abort());
  await page.goto(url+'after-show/?activity=cut-strip&lang=en',{waitUntil:'domcontentloaded'});
  const frame=page.frameLocator('#site-content');
  await frame.locator('#strip-shot-open').click();
  await expect(frame.locator('#strip-shot-open img')).toBeHidden();
  await expect(frame.locator('#strip-shot-open')).toContainText('the wooden stage is exposed');
  await expect(frame.locator('#as-status')).toContainText('Saving could not be confirmed');
  await frame.locator('#as-language').click();
  await expect(frame.locator('#strip-shot-open')).toHaveAttribute('aria-pressed','true');
  assert.equal(await frame.locator('html').evaluate(el=>el.scrollWidth===el.clientWidth),true);
});
