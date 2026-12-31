// NODE_PATH=<playwright tools> CHROMIUM_PATH=<chromium> INK_QA_DIR=/tmp/ink-evidence node --test tests/ink-story-paint-browser.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const project = path.resolve(__dirname, '..');
const evidence = process.env.INK_QA_DIR;
const prefix = '/abdulrhman/';
const storagePrefix = 'raven.late-night.v1.';
const paintPath = [12, 6, 7, 8, 2, 3, 4, 5];
const routes = ['ink-apology', 'ink-paint-room'];

async function startSite(t) {
  if (process.env.INK_QA_SITE) return process.env.INK_QA_SITE;
  const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.jpg':'image/jpeg', '.woff2':'font/woff2'};
  const server = createServer(async (request, response) => {
    const route = new URL(request.url, 'http://localhost').pathname;
    if (!route.startsWith(prefix)) return response.writeHead(404).end();
    const file = path.resolve(project, route.slice(prefix.length), route.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(project + path.sep)) return response.writeHead(404).end();
    try { response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); response.end(await fs.readFile(file)); }
    catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port + prefix + 'raven/late-night/';
}

async function enterFromProgramme(page, site, lang, id, activate) {
  await page.goto(site + 'ink-studio.html?lang=' + lang);
  const card = page.locator('[data-ink-route="' + id.slice(4) + '"]');
  await expect(card).toHaveCount(1);
  await expect(card.locator('h2')).not.toBeEmpty();
  const cover = card.locator('img');
  await cover.scrollIntoViewIfNeeded();
  const size = await cover.evaluate(async image=>{await image.decode();return [image.naturalWidth,image.naturalHeight];});
  assert.ok(size[0]>0 && size[1]>0 && Math.abs(size[0]/size[1]-16/9)<0.02);
  await expect(card).toHaveAttribute('href', new RegExp(id + '\\.html\\?lang=' + lang + '$'));
  await activate(card);
  await expect.poll(() => new URL(page.url()).pathname).toBe(new URL(site+id+'.html').pathname);
  await expect(page.locator('#night-app .night-bench')).toBeVisible();
  const modules = await page.evaluate(() => performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname));
  const other = id==='ink-apology' ? 'paint-room.js' : 'apology.js';
  assert.ok(!modules.some(file=>file.endsWith('/ink/'+other)),'each activity loads its own engine');
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

async function saveAndReopen(page, selector, id, activate) {
  await activate(page.locator(selector));
  const notebook = page.locator('.night-notice a[href*="my-notebook.html"]');
  await expect(notebook).toBeVisible();
  await activate(notebook);
  const reopen = page.locator('a[href*="' + id + '.html?piece="]');
  await expect(reopen).toHaveCount(1);
  const firstCard = page.locator('article').filter({has:reopen});
  const importer = page.locator('#night-work-import');
  await expect(importer).toBeVisible();
  const backup = await readDownload(page,firstCard.getByRole('button',{name:/JSON/}),activate);
  assert.equal(backup.json.format,'raven-late-night-work');
  assert.equal(backup.json.activity,id);
  await importer.setInputFiles(backup);
  const add = page.getByRole('button',{name:/Add to my portfolio|أضف إلى دفتري/});
  await expect(add).toBeVisible();
  await expect(reopen).toHaveCount(1);
  await activate(add);
  await expect(reopen).toHaveCount(2);
  await activate(reopen.first());
  await expect.poll(()=>new URL(page.url()).searchParams.get('piece')).toBeTruthy();
}

async function readDownload(page, control, activate) {
  const pending = page.waitForEvent('download');
  await activate(control);
  const attachment = await pending;
  const bytes = await fs.readFile(await attachment.path());
  const json = JSON.parse(bytes);
  assert.match(attachment.suggestedFilename(), /\.json$/);
  return {name:attachment.suggestedFilename(), mimeType:'application/json', buffer:bytes, json};
}

async function checkFit(page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}

async function capture(page, file) {
  if (evidence) await page.screenshot({path:path.join(evidence,file)});
}

async function exerciseStory(page, activate, lang, width) {
  const ending = page.locator('#apology-result');
  const play = () => activate(page.locator('#apology-play'));
  await play();
  await expect(ending).toHaveAttribute('data-ending','wrong-unseen');
  await expect(ending).toBeFocused();
  const defaultText = await ending.innerText();
  const memory = (person, fact) => ending.locator('[data-person="'+person+'"] [data-fact="'+fact+'"]');
  await expect(ending.locator('[data-person="hala"] [data-fact]')).toHaveCount(0);
  await expect(memory('nadim','read')).toHaveAttribute('data-step','2');
  await expect(memory('nadim','saw')).toHaveAttribute('data-step','4');
  const moveRead = direction => activate(page.locator('[data-panel="read"] [data-shift="'+direction+'"]'));
  await moveRead('earlier');
  await play();
  await expect(memory('nadim','read')).toHaveCount(0);
  await moveRead('later');
  await page.locator('#apology-relay').selectOption('aloud');
  await page.locator('#apology-witness').selectOption('both');
  await play();
  await expect(ending).toHaveAttribute('data-ending','wrong-known');
  assert.notEqual(await ending.innerText(),defaultText);
  await expect(memory('hala','knows')).toHaveAttribute('data-step','3');
  await expect(memory('hala','saw')).toHaveAttribute('data-step','4');
  await expect(memory('hala','read')).toHaveCount(0);
  await expect(memory('nadim','read')).toHaveAttribute('data-step','2');
  await activate(page.locator('[data-night-language]'));
  await expect(page.locator('html')).toHaveAttribute('lang', lang === 'ar' ? 'en' : 'ar');
  await expect(page.locator('#apology-relay')).toHaveValue('aloud');
  await expect(page.locator('#apology-witness')).toHaveValue('both');
  await play();
  await expect(ending).toHaveAttribute('data-ending','wrong-known');
  await activate(page.locator('[data-night-language]'));
  for (const field of ['tray','reader','target']) await page.locator('#apology-' + field).selectOption('hala');
  await play();
  await expect(ending).toHaveAttribute('data-ending','reached');
  const panels = ending.locator('[data-story-panel]');
  await expect(panels).toHaveCount(4);
  await panels.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
  await panels.first().scrollIntoViewIfNeeded();
  await capture(page, 'apology-' + lang + '-' + width + '.png');
  const file = await readDownload(page,page.locator('#apology-download'),activate);
  assert.equal(file.json.kind,'story');
  assert.equal(file.json.activity,'ink-apology');
  await saveAndReopen(page,'#apology-save','ink-apology',activate);
  await expect(page.locator('#apology-reader')).toHaveValue('hala');
  await page.locator('#apology-reader').selectOption('nadim');
  await page.locator('#apology-import').setInputFiles(file);
  await expect(page.locator('#apology-reader')).toHaveValue('hala');
  await play();
  await expect(ending).toHaveAttribute('data-ending','reached');
  await checkFit(page);
  return {endings:['wrong-unseen','wrong-known','reached'],file:file.name};
}

async function exercisePaint(page, activate, lang, width) {
  const room = page.locator('[data-paint-room]'), result = page.locator('[data-paint-result]');
  const cell = n => page.locator('[data-paint-cell="' + n + '"]');
  const mode = name => activate(page.locator('[data-paint-mode="' + name + '"]'));
  const act = name => page.locator('[data-paint="' + name + '"]');
  for (const n of [19,13]) await activate(cell(n));
  await mode('route');
  await activate(cell(19));await activate(cell(13));
  await expect(result).toHaveAttribute('data-kind','blocked');
  await expect(room).toHaveAttribute('data-position','19');
  await activate(act('reset'));
  for (const n of paintPath) await activate(cell(n));
  await mode('route');
  await activate(cell(paintPath[0]));
  await activate(page.locator('[data-night-language]'));
  await expect(room).toHaveAttribute('data-position',String(paintPath[0]));
  await activate(page.locator('[data-night-language]'));
  for (const n of paintPath.slice(1)) await activate(cell(n));
  await expect(result).toHaveAttribute('data-kind','complete');
  await expect(room).toHaveAttribute('data-position','5');
  await room.scrollIntoViewIfNeeded();
  await capture(page, 'paint-' + lang + '-' + width + '.png');
  const file = await readDownload(page,act('download'),activate);
  assert.equal(file.json.format,'raven-late-night-work');
  assert.equal(file.json.kind,'plan');
  assert.deepEqual(file.json.data.path,[18,...paintPath]);
  await saveAndReopen(page,'[data-paint="save"]','ink-paint-room',activate);
  await expect(room).toHaveAttribute('data-position','5');
  await activate(act('new-route'));
  await expect(room).toHaveAttribute('data-position','18');
  await act('import').setInputFiles(file);
  await expect(room).toHaveAttribute('data-position','5');
  const unknown = {...file.json,data:{...file.json.data,layout:'unknown'}};
  await act('import').setInputFiles({name:'unknown.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(unknown))});
  await expect(result).toHaveAttribute('data-kind','invalid');
  await expect(room).toHaveAttribute('data-position','5');
  await checkFit(page);
  return {start:18,end:5,steps:file.json.data.path,file:file.name};
}

test('the two Ink Nights activities play, reopen and export on the Pages route', {timeout:300000}, async t => {
  const site = await startSite(t), report = [];
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  if (evidence) await fs.mkdir(evidence,{recursive:true});
  for (const width of [320,390,1280]) for (const lang of ['ar','en']) await t.test(lang + ' at ' + width, async () => {
    const touch = width < 500;
    const context = await browser.newContext({viewport:{width,height:touch ? 844 : 900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce',acceptDownloads:true});
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7000);
      const errors = [];page.on('pageerror',error => errors.push(error.message));
      const activate = el => touch ? el.tap() : el.press('Enter');
      const visit = {lang,width,input:touch ? 'touch' : 'keyboard'};
      for (const id of routes) {
        await enterFromProgramme(page,site,lang,id,activate);
        visit[id] = id === 'ink-apology' ? await exerciseStory(page,activate,lang,width) : await exercisePaint(page,activate,lang,width);
        await page.addStyleTag({content:'html {font-size: 200% !important}'});
        await checkFit(page);
      }
      assert.deepEqual(errors,[]);
      report.push(visit);
    } finally {await context.close();}
  });
  if (evidence) await fs.writeFile(path.join(evidence,'journeys.json'),JSON.stringify({site,checks:report},null,2)+'\n');
});

test('failed assets recover and unavailable storage leaves both Ink Nights tools usable', {timeout:120000}, async t => {
  const site = await startSite(t);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  for (const id of routes) {
    const isStory = id === 'ink-apology';
    const firstAction = isStory ? '#apology-play' : '[data-paint-cell="12"]';
    const save = isStory ? '#apology-save' : '[data-paint="save"]';
    const exportControl = isStory ? '#apology-download' : '[data-paint="download"]';
    await t.test(id + ' recovers the failed module explicitly', async () => {
      const context = await browser.newContext({viewport:{width:320,height:844},reducedMotion:'reduce'});
      try {
        const page = await context.newPage();
        // Discover this entry's real module from its own document.
        const response = await context.request.get(site+id+'.html');
        assert.ok(response.ok());
        const modules = (await response.text()).match(/<script\b[^>]*\btype=["']module["'][^>]*>/gi);
        const moduleTag = modules.filter(tag => !tag.includes('data-raven-visitor-loader'));
        assert.equal(moduleTag.length, 1, 'one activity entry module, independent of the optional assistant');
        const moduleSrc = moduleTag[0].match(/\bsrc=["']([^"']+)["']/i)[1];
        const moduleURL = new URL(moduleSrc,site).href;
        let fail = true;
        await page.route(moduleURL,route => fail ? route.abort() : route.continue());
        await page.goto(site+id+'.html?lang=en');
        await expect(page.locator('#night-app').getByRole('status')).toHaveText(/could not be loaded/i);
        fail = false;
        await page.getByRole('button',{name:'Retry loading'}).click();
        await expect(page.locator(firstAction)).toBeVisible();
      } finally {await context.close();}
    });
    await t.test(id + ' still plays with damaged storage and a missing illustration', async () => {
      const context = await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      try {
        await context.addInitScript(([prefix,id])=>{localStorage.setItem(prefix+'draft.'+id,'{');},[storagePrefix,id]);
        const page = await context.newPage(), blocked = [];
        let failIllustration = true;
        const assetPath = isStory ? '/assets/folio-letter-' : '/assets/folio-paint-room.svg';
        await page.route('**/*',route=>{
          if(failIllustration && route.request().resourceType()==='image' && route.request().url().includes(assetPath)) {blocked.push(route.request().url());return route.abort();}
          return route.continue();
        });
        await page.goto(site+id+'.html?lang=ar');
        await expect(page.locator(firstAction)).toBeVisible();
        await expect(page.locator('.night-notice')).toContainText(/تعذّرت قراءة|قراءة الحفظ/);
        if (isStory) {
          await page.locator('#apology-play').tap();
          await expect(page.locator('#apology-result')).toHaveAttribute('data-ending','wrong-unseen');
        } else {
          for (const n of paintPath) await page.locator('[data-paint-cell="'+n+'"]').tap();
          await page.locator('[data-paint-mode="route"]').tap();
          for (const n of paintPath) await page.locator('[data-paint-cell="'+n+'"]').tap();
          await expect(page.locator('[data-paint-result]')).toHaveAttribute('data-kind','complete');
        }
        assert.ok(blocked.length>0, 'the test must actually block the drawing used by this activity');
        failIllustration = false;
        const retry = isStory ? page.locator('#apology-result .apology-still').first().getByRole('button',{name:'أعد تحميل الصورة'})
          : page.getByRole('button',{name:'أعد تحميل رسمة الورشة'});
        await retry.tap();
        await expect(retry).toBeHidden();
        if(isStory) await expect(page.locator('#apology-result')).toHaveAttribute('data-ending','wrong-unseen');
        else await expect(page.locator('[data-paint-room]')).toHaveAttribute('data-position','5');
        await checkFit(page);
      } finally {await context.close();}
    });
    await t.test(id + ' preserves a malformed draft until its owner repairs it',async()=>{
      const context=await browser.newContext({viewport:{width:320,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      const key=storagePrefix+'draft.'+id;
      try {
        const page=await context.newPage();
        await page.goto(site+id+'.html?lang=en');
        await page.evaluate(key=>localStorage.setItem(key,'{'),key);
        await page.reload();
        const stored=()=>page.evaluate(key=>localStorage.getItem(key),key);
        if(isStory) await page.locator('#apology-reader').selectOption('hala');
        else await page.locator('[data-paint-cell="12"]').tap();
        assert.equal(await stored(),'{','a normal edit must leave the original bytes intact');
        const repair=page.locator(isStory?'#apology-recover':'[data-paint="reset"]');
        await repair.tap();
        await expect.poll(stored).not.toBe('{');
        if(isStory) await page.locator('#apology-target').selectOption('hala');
        else await page.locator('[data-paint-cell="19"]').tap();
        await page.reload();
        if(isStory) await expect(page.locator('#apology-target')).toHaveValue('hala');
        else await expect(page.locator('[data-paint-cell="19"]')).toHaveAttribute('data-painted','true');
      } finally {await context.close();}
    });
    for (const failure of ['SecurityError','QuotaExceededError']) await t.test(id + ' exports after ' + failure,async()=>{
      const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:'reduce'});
      try {
        await context.addInitScript(([prefix,error])=>{
          const setItem=Storage.prototype.setItem;
          Storage.prototype.setItem=function(key,value){
            if(key.startsWith(prefix))throw new DOMException('Unavailable',error);
            return setItem.call(this,key,value);
          };
        },[storagePrefix,failure]);
        const page=await context.newPage();await page.goto(site+id+'.html?lang=en');
        const activate=el=>el.click();
        if(isStory) await activate(page.locator(firstAction));
        else {
          for(const n of paintPath) await activate(page.locator('[data-paint-cell="'+n+'"]'));
          await activate(page.locator('[data-paint-mode="route"]'));
          for(const n of paintPath) await activate(page.locator('[data-paint-cell="'+n+'"]'));
        }
        await activate(page.locator(save));
        const message=page.locator('.night-notice');
        await expect(message).toContainText(/could not be confirmed/i);
        if(failure==='QuotaExceededError') await expect(message).toContainText(/storage is full/i);
        assert.equal(await page.evaluate(prefix=>Object.keys(localStorage).filter(k=>k.startsWith(prefix+'piece.')).length,storagePrefix),0);
        const file=await readDownload(page,page.locator(exportControl),activate);
        assert.ok(file.json.format);
      } finally {await context.close();}
    });
  }
});

test('a slow apology import cannot override the current language or a newer file', async t => {
  const site = await startSite(t);
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  for (const lang of ['ar','en']) await t.test(lang, async () => {
    const page = await browser.newPage({viewport:{width:390,height:844}, hasTouch:true, isMobile:true});
    try {
      await page.addInitScript(() => {
        const read = File.prototype.text;
        File.prototype.text = async function () {
          const value = await read.call(this);
          if (this.name === 'slow.json') await new Promise(resolve => { window.finishApologyRead = resolve; });
          return value;
        };
      });
      await page.goto(site+'ink-apology.html?lang='+lang);
      const picker = page.locator('#apology-import'), play = page.locator('#apology-play');
      const {json} = await readDownload(page,page.locator('#apology-download'),el => el.tap());
      const slow = structuredClone(json);
      slow.data.order = ['read','place','relay','apology'];
      slow.data.choices.reader = 'hala';
      async function holdRead() {
        await picker.setInputFiles({name:'slow.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(slow))});
        await page.waitForFunction(() => typeof window.finishApologyRead === 'function');
      }
      async function finishRead() {
        await page.evaluate(async () => {
          window.finishApologyRead();
          delete window.finishApologyRead;
          await new Promise(requestAnimationFrame);
        });
      }
      await holdRead();
      await page.locator('[data-night-language]').tap();
      await finishRead();
      await expect(page.locator('html')).toHaveAttribute('lang',lang==='ar'?'en':'ar');
      await expect(page.locator('#apology-reader')).toHaveValue('nadim');
      await play.tap();
      await expect(page.locator('[data-story-panel]').first()).toHaveAttribute('data-story-panel','place');
      await expect(page.locator('[data-person="nadim"] [data-fact="read"]')).toBeVisible();

      await holdRead();
      const latest = structuredClone(json);
      latest.data.choices.tray = 'hala';
      await picker.setInputFiles({name:'latest.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(latest))});
      await expect(page.locator('#apology-tray')).toHaveValue('hala');
      await finishRead();
      await expect(page.locator('#apology-tray')).toHaveValue('hala');
      await play.tap();
      const emptyTray = page.locator('[data-event="empty-tray"]');
      await expect(emptyTray).toContainText(lang==='en'?'نديم يفتح درجه':'Nadim checks the tray');
      await expect(page.locator('[data-person="nadim"] [data-fact="read"]')).toHaveCount(0);
    } finally { await page.close(); }
  });
});
