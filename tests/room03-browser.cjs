// ROOM03_QA_DIR=/tmp/room03-evidence node --test tests/room03-browser.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const fs = require('node:fs/promises');
const {createReadStream} = require('node:fs');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const output = process.env.ROOM03_QA_DIR;
const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/';
const entry = 'raven/late-night/ink-room03.html';
const control = (page, name) => page.locator('[data-r03="' + name + '"]');
const minute = 60_000;

async function openSite(t) {
  if (process.env.ROOM03_QA_SITE) return new URL('.', process.env.ROOM03_QA_SITE).href;
  const mime = {'.js':'text/javascript', '.html':'text/html', '.css':'text/css', '.webp':'image/webp',
    '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.png':'image/png', '.mp4':'video/mp4', '.woff2':'font/woff2'};
  const server = createServer(async (req, res) => {
    const route = new URL(req.url, 'http://localhost').pathname;
    if (!route.startsWith(prefix)) return res.writeHead(404).end();
    const file = path.resolve(root, route.slice(prefix.length), route.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep)) return res.writeHead(404).end();
    try {
      const stat = await fs.stat(file);
      if (!stat.isFile()) return res.writeHead(404).end();
      res.writeHead(200, {'content-type':mime[path.extname(file)] || 'application/octet-stream','content-length':stat.size});
      const stream = createReadStream(file);
      res.on('close', () => stream.destroy());
      stream.on('error', () => res.destroy());
      stream.pipe(res);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => {server.close(resolve);server.closeAllConnections();}));
  return 'http://127.0.0.1:' + server.address().port + prefix;
}

async function environment(t) {
  const site = await openSite(t);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  if (output) await fs.mkdir(output, {recursive:true});
  return {site, browser};
}

async function playContext(browser, lang, width) {
  const mobile = width < 500;
  const context = await browser.newContext({viewport:{width,height:mobile?844:900},locale:lang,
    isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror',error => errors.push(String(error)));
  const activate = element => mobile ? element.tap() : element.press('Enter');
  return {page, context, errors, activate, press:name=>activate(control(page,name))};
}

async function enterFromHome(env, site, lang) {
  const {page, activate} = env;
  await page.goto(site+'raven/?lang='+lang);
  await activate(page.frameLocator('#site-content').locator('#late-night-title a'));
  await expect(page).toHaveURL(/\/late-night\//);
  const player = page.frameLocator('#site-content');
  const room = player.locator('a[href*="ink-room03.html"]').first();
  const programme = player.locator('[data-ink-program]');
  await expect(programme).toBeVisible();
  if (!await room.count()) await activate(programme);
  await expect(room).toBeVisible();
  await activate(room);
  await expect(page).toHaveURL(/\/abdulrhman\/raven\/late-night\/ink-room03\.html/);
  await expect(player.locator('[data-r03]').first()).toBeVisible();
  // The doors open inside the site player. The same address opened in an empty tab is the page tested below.
  const address = page.url();
  await page.goto('about:blank');
  await page.goto(address);
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
}

async function fits(page) {
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}

async function capture(page,name) {
  if (output) await page.screenshot({path:path.join(output,name+'.png')});
}

async function review(page,name) {
  if (output) await fs.writeFile(path.join(output,name+'.txt'), await page.locator('body').innerText());
}

const sessionKey = 'raven.late-night.v1.draft.ink-room03';
async function stored(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key))?.value?.state, sessionKey);
}

async function inspect(env, object) {
  await env.press('inspect-' + object);
  await expect(control(env.page,'close')).toBeVisible();
}

async function closeInspection(env) {
  await env.press('close');
  await expect(control(env.page,'close')).toBeHidden();
}

function normalDigits(text) {
  return text.replace(/[٠-٩]/g, char=>String(char.charCodeAt(0)-'٠'.charCodeAt(0)));
}

const readCells = cells => cells.allInnerTexts().then(labels=>labels.map(label=>Number(normalDigits(label))||0));
const inspectArea = page => page.locator('#room03-inspector');

async function openCabinet(env) {
  const {page,press} = env;
  await inspect(env,'tickets');
  const stubs = await inspectArea(page).locator('.r03-ticket').evaluateAll(cards =>
    cards.map(card=>({time:card.querySelector('time').textContent,mark:card.lastElementChild.textContent.trim().slice(-1)})));
  assert.equal(stubs.length,4);
  assert.equal(new Set(stubs.map(stub=>stub.time)).size,4);
  await press('zoom');
  await closeInspection(env);
  await inspect(env,'cabinet');
  const ordered = stubs.sort((a,b)=>a.time.localeCompare(b.time)).map(stub=>stub.mark).join('');
  await page.locator('#room03-code').fill(ordered);
  await press('submit');
  await press('take-drawer-key');
  await expect(control(page,'take-drawer-key')).toHaveCount(0);
  await closeInspection(env);
}

async function solveWall(env) {
  const {page,press} = env;
  await inspect(env,'wall');
  await press('use-transparency');
  const mark = await inspectArea(page).locator('.r03-paper p').first().innerText();
  const coordinates = normalDigits(mark).match(/X\s*(\d+)\s*\/\s*Y\s*(\d+)\s*·\s*(\d+)°/);
  assert.ok(coordinates,'the registered position and angle are visible');
  const [x, y, degrees] = coordinates.slice(1).map(Number);
  for (let i=1;i<x;i++) await press('pose-x-plus');
  const originalLang=await page.locator('html').getAttribute('lang');
  const preSwitch=(await stored(page)).pose;
  await env.activate(page.locator('[data-night-language]'));
  await expect(page.locator('html')).not.toHaveAttribute('lang', originalLang);
  assert.deepEqual((await stored(page)).pose,preSwitch);
  await env.activate(page.locator('[data-night-language]'));
  await expect(page.locator('html')).toHaveAttribute('lang',originalLang);
  for (let i=1;i<y;i++) await press('pose-y-plus');
  for (let i=0;i<degrees;i+=90) await press('rotate');
  const windows = await inspectArea(page).locator('[data-hole]').evaluateAll(cells=>
    cells.map(cell=>({order:Number(cell.dataset.hole),digit:cell.firstChild.textContent.trim()})));
  assert.equal(windows.length,4);
  await page.locator('#room03-code').fill(windows.sort((a,b)=>a.order-b.order).map(cell=>cell.digit).join(''));
  await press('submit');
  await press('take-projector-part');
  await closeInspection(env);
}

async function solveProjection(env) {
  const {page,press} = env;
  await inspect(env,'projector');
  await press('use-projector-part');
  await press('lower-screen');
  await press('project');
  await press('film-frame-2');
  await expect(inspectArea(page).locator('[data-film-frame]')).toHaveAttribute('data-film-frame','2');
  await press('replay-film');
  await expect(inspectArea(page).locator('[data-film-frame]')).toHaveAttribute('data-film-frame','0');
  await press('pause-film');
  const diagram = inspectArea(page).locator('.r03-paper');
  const target = normalDigits(await diagram.locator('p').last().innerText()).match(/\d+/g).map(Number);
  const printed = await diagram.locator('li').allTextContents();
  assert.equal(printed.length,4);
  await closeInspection(env);
  await inspect(env,'panel');
  const active = new Set();
  for (const line of printed) {
    const [key, refs] = line.split('→');
    const numbers = refs.match(/\d+/g).map(Number);
    const first = numbers[0];
    if (active.has(first) === target.includes(first)) continue;
    await press('switch-'+key.trim());
    for (const n of numbers) active.has(n) ? active.delete(n) : active.add(n);
  }
  const lamps = await inspectArea(page).locator('.r03-light[data-on="true"]').allTextContents();
  assert.deepEqual(lamps.map(text=>Number.parseInt(normalDigits(text))),target);
  await press('test-panel');
  await closeInspection(env);
}

async function reachDoor(env, screenshotName) {
  const {page,press} = env;
  await openCabinet(env);
  await inspect(env,'drawer');
  await press('use-drawer-key');
  await press('take-transparency');
  if (screenshotName) {
    const archive=page.locator('.room03-view');
    await expect(archive).toHaveAttribute('data-drawer-open','true');
    await expect(archive).toHaveAttribute('data-room-plate','archive-open.webp');
    await archive.locator('figure').scrollIntoViewIfNeeded();
    await capture(page,'archive-'+screenshotName);
  }
  await press('take-manual');
  await env.activate(inspectArea(page).locator('[data-r03="inspect-manual"]'));
  const target = await readCells(inspectArea(page).locator('.r03-grid > *'));
  assert.equal(target.length,9);
  if(screenshotName) {
    await expect(inspectArea(page).locator('.r03-mosaic')).toBeVisible();
    assert.ok(await inspectArea(page).locator('[data-mosaic-tile]').count()>=8);
    await inspectArea(page).locator('.r03-mosaic').scrollIntoViewIfNeeded();
    await capture(page,'manual-'+screenshotName);
  }
  await closeInspection(env);
  await solveWall(env);
  await solveProjection(env);
  await inspect(env,'box');
  const cells = inspectArea(page).locator('.r03-grid > *');
  const before = await readCells(cells);
  const landscape=page.viewportSize();
  await page.setViewportSize({width:landscape.height,height:landscape.width});
  await fits(page);
  assert.deepEqual(await readCells(cells),before);
  await page.setViewportSize(landscape);
  const {nextTile} = await import('../raven/late-night/room03/rules.js');
  let board = before;
  assert.deepEqual([...board].sort(),[0,1,2,3,4,5,6,7,8],await inspectArea(page).innerText());
  for (let moves=0;!await control(page,'take-exit-key').isVisible();moves++) {
    assert.ok(moves<32,'each legal move toward the pictured goal shortens the solution');
    await press('tile-'+nextTile(board));
    board = await readCells(cells);
  }
  assert.deepEqual((await stored(page)).tiles,target);
  await press('take-exit-key');
  await closeInspection(env);
  await inspect(env,'door');
}

test('read materials, restore the projector, open the box and leave through the actual door',{timeout:300000},async t=>{
  const {site,browser} = await environment(t);
  for (const width of [320,390,1280]) for (const lang of ['ar','en']) await t.test(lang+' '+width,async()=>{
    const env = await playContext(browser,lang,width);
    const {page,context,errors,press,activate} = env;
    try {
      const nearDeadline=width===1280&&lang==='en';
      if(nearDeadline)await page.clock.install({time:new Date('2026-01-01T21:00:00Z')});
      await enterFromHome(env,site,lang);
      await press('timed');
      await fits(page);
      await inspect(env,'tickets');
      await activate(page.locator('[data-night-language]'));
      await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ar':'en');
      await expect(inspectArea(page).locator('.r03-ticket')).toHaveCount(4);
      await activate(page.locator('[data-night-language]'));
      await inspectArea(page).locator('.r03-cards').evaluate(el=>el.scrollIntoView({block:'center'}));
      await capture(page,'tickets-'+lang+'-'+width);
      await closeInspection(env);
      await page.reload();
      await reachDoor(env,lang+'-'+width);
      if (nearDeadline) await page.clock.setSystemTime(new Date((await stored(page)).deadline-1200));
      await press('open-door');
      await expect(page.locator('#room03-result')).toBeVisible();
      const s=await stored(page);
      assert.equal(s.status,'escaped');
      assert.equal(s.challengeResult,'escaped');
      assert.ok(s.endedAt < s.deadline);
      if (nearDeadline) assert.ok(s.deadline-s.endedAt<=1200);
      assert.equal(s.mistakes,0);
      assert.equal(Object.values(s.hints).reduce((a,b)=>a+b,0),0);
      await page.locator('#room03-result').evaluate(el=>el.scrollIntoView({block:'start'}));
      await capture(page,'exit-'+lang+'-'+width);
      await review(page,'exit-'+lang+'-'+width);
      await page.addStyleTag({content:'html{font-size:200% !important}'});
      await fits(page);
      assert.equal(await page.locator('audio,video').evaluateAll(all=>all.filter(x=>!x.muted && !x.paused).length),0);
      if (lang==='ar' && width===390) await revisitKeptWin(env,site,s);
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  });
});

test('the deadline survives reload and expiry during inspection; a late exit can only finish training', {timeout:120000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',390);
  const {page,context,press} = env;
  t.after(()=>context.close());
  await page.clock.install({time:new Date('2026-01-01T12:00:00Z')});
  await page.goto(site+entry+'?lang=en');
  await expect(control(page,'timed')).toBeVisible();
  await page.clock.fastForward(35*minute);
  assert.ok((await stored(page))?.startedAt == null);
  await press('timed');
  const start = await stored(page);
  assert.equal(start.deadline-start.startedAt,30*minute);
  await openCabinet(env);
  await inspect(env,'drawer');
  await page.clock.fastForward(7*minute);
  await page.reload();
  const reopened = await stored(page);
  assert.equal(reopened.deadline,start.deadline);
  assert.deepEqual(reopened.inventory,['drawer-key']);
  await expect(page.locator('#room03-clock')).toContainText(/2[23]:/);
  await expect(inspectArea(page)).toBeVisible();
  await page.goto('about:blank');
  await page.clock.fastForward(2*minute);
  await page.goBack();
  await expect(inspectArea(page)).toBeVisible();
  assert.equal((await stored(page)).deadline,start.deadline);
  await expect(page.locator('#room03-clock')).toContainText(/2[01]:/);
  await page.clock.setSystemTime(new Date(start.deadline));
  await page.clock.fastForward(1100);
  await expect(page.locator('#room03-result')).toBeVisible();
  const ended = await stored(page);
  assert.equal(ended.status,'expired');
  assert.equal(ended.endedAt,start.deadline);
  await capture(page,'time-expired');
  await review(page,'time-expired');
  await page.clock.fastForward(minute);
  await page.reload();
  await expect(page.locator('#room03-result')).toBeVisible();
  assert.equal((await stored(page)).endedAt,ended.endedAt);
  await press('continue-training');
  const training=await stored(page);
  assert.equal(training.mode,'training');
  assert.equal(training.challengeResult,'expired');
  assert.deepEqual(training.inventory,ended.inventory);
  await press('pause');
  assert.equal((await stored(page)).status,'paused');
  await press('resume');
  assert.equal((await stored(page)).status,'playing');
});

test('door action is checked against its deadline even before the displayed clock updates',{timeout:120000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',1280);
  const {page,context,press} = env;
  t.after(()=>context.close());
  await page.clock.install({time:new Date('2026-01-01T15:00:00Z')});
  await page.goto(site+entry+'?lang=en');
  await press('timed');
  await reachDoor(env);
  const before=await stored(page);
  const open = control(page,'open-door');
  await open.focus();
  // Change Date.now and dispatch the already focused button in the same browser
  // turn, so the display interval cannot accidentally decide the outcome first.
  await page.evaluate(deadline=>{
    const actual=Date.now;
    Date.now=()=>deadline;
    try {document.activeElement.click();} finally {Date.now=actual;}
  },before.deadline+1);
  await expect(page.locator('#room03-result')).toBeVisible();
  assert.equal((await stored(page)).status,'expired');
  await press('continue-training');
  if (!await control(page,'open-door').isVisible()) await inspect(env,'door');
  await press('open-door');
  await expect(page.locator('#room03-result')).toBeVisible();
  const continued=await stored(page);
  assert.equal(continued.status,'escaped');
  assert.equal(continued.challengeResult,'expired');
});

test('blocked artwork and a missing drawing context retain the playable, text-based objects',async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'ar',320);
  const {page,context,press} = env;
  t.after(()=>context.close());
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind==='2d'?null:original.call(this,kind,...rest);};
  });
  await page.route('**/room03/art/**',route=>route.abort());
  await page.goto(site+entry+'?lang=ar');
  await press('training');
  await openCabinet(env);
  assert.deepEqual((await stored(page)).inventory,['drawer-key']);
  await page.setViewportSize({width:844,height:390});
  await fits(page);
  await page.setViewportSize({width:320,height:844});
  await fits(page);
  await inspect(env,'drawer');
  await press('use-drawer-key');
  await press('take-manual');
  assert.ok((await stored(page)).inventory.includes('manual'));
});

test('one tab owns the live run and a second tab recovers it after the first closes',{timeout:45000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',390);
  const {context,page,press} = env;
  t.after(()=>context.close());
  await page.goto(site+entry+'?lang=en');
  await press('timed');
  await openCabinet(env);
  const original=await stored(page);
  const spectator=await context.newPage();
  await spectator.goto(site+entry+'?lang=en');
  await expect(spectator.locator('[data-room-status="recovery"]')).toBeVisible();
  await expect(control(spectator,'timed')).toHaveCount(0);
  await control(spectator,'retry-save').tap();
  await expect(spectator.locator('[data-room-status="recovery"]')).toBeVisible();
  assert.deepEqual((await stored(spectator)).inventory,original.inventory);
  await page.close();
  await control(spectator,'retry-save').tap();
  await expect(spectator.locator('#room03-clock')).toBeVisible();
  const recovered=await stored(spectator);
  assert.equal(recovered.deadline,original.deadline);
  assert.deepEqual(recovered.inventory,original.inventory);
  await control(spectator,'inspect-drawer').tap();
  await control(spectator,'use-drawer-key').tap();
  assert.equal((await stored(spectator)).flags.drawerOpen,true);
});

async function filesPane(page) {
  const archive=page.locator('#room03-files details');
  if (!await archive.evaluate(d=>d.open)) await archive.locator('summary').click();
  return archive;
}

test('a denied save reports temporary play and a real JSON download restores it without early overwrite',{timeout:45000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',390);
  const {context,page,press} = env;
  t.after(()=>context.close());
  await page.addInitScript(key=>{
    const setItem=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k===key) throw new DOMException('Full','QuotaExceededError');
      return setItem.call(this,k,v);
    };
  },sessionKey);
  await page.goto(site+entry+'?lang=en');
  await press('training');
  await openCabinet(env);
  await expect(page.locator('#room03-storage')).toContainText('Saving could not be confirmed');
  await filesPane(page);
  const pending=page.waitForEvent('download');
  await press('export');
  const downloaded=await pending;
  const buffer=await fs.readFile(await downloaded.path());
  const packet=JSON.parse(buffer);
  assert.deepEqual(packet.state.inventory,['drawer-key']);
  assert.equal(packet.state.status,'playing');
  assert.equal(packet.state.mode,'training');
  if (output) await fs.writeFile(path.join(output,'room03-partial.json'),buffer);
  const target=await playContext(browser,'en',390);
  try {
    await target.page.goto(site+entry+'?lang=en');
    await target.press('training');
    await filesPane(target.page);
    const input=control(target.page,'import');
    await input.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await expect(target.page.locator('#room03-files')).toContainText('could not be opened');
    assert.deepEqual((await stored(target.page)).inventory,[]);
    await input.setInputFiles({name:'copy.json',mimeType:'application/json',buffer});
    await expect(control(target.page,'confirm-import')).toBeVisible();
    assert.deepEqual((await stored(target.page)).inventory,[]);
    await target.press('confirm-import');
    assert.deepEqual((await stored(target.page)).inventory,['drawer-key']);
    await target.page.reload();
    await target.press('inventory');
    await expect(target.page.locator('#room03-panel')).toContainText('Drawer key');
  } finally {await target.context.close();}
});

test('an optional module can be reloaded and damaged storage needs an explicit reset',{timeout:45000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',320);
  const {context,page,press} = env;
  t.after(()=>context.close());
  let fail=true,entryAttempts=0;
  await page.route('**/room03/app.js*',route=>++entryAttempts===1?route.abort():route.continue());
  await page.route('**/room03/panels.js*',route=>fail ? route.abort() : route.continue());
  await page.goto(site+entry+'?lang=en');
  await expect(page.getByRole('status')).toContainText('could not be loaded');
  await page.getByRole('button',{name:'Retry loading'}).tap();
  await press('training');
  await press('inspect-tickets');
  await expect(control(page,'retry-load')).toBeVisible();
  await expect(inspectArea(page)).toHaveCount(0);
  const before=await stored(page);
  fail=false;
  await press('retry-load');
  await expect(inspectArea(page).locator('.r03-ticket')).toHaveCount(4);
  assert.deepEqual((await stored(page)).inventory,before.inventory);
  await page.evaluate(key=>localStorage.setItem(key,'bad json'),sessionKey);
  await page.reload();
  await expect(control(page,'reset-corrupt')).toBeVisible();
  await press('reset-corrupt');
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),sessionKey),'bad json');
  await press('reset-corrupt');
  await expect(control(page,'timed')).toBeVisible();
  await press('timed');
  assert.equal((await stored(page)).status,'playing');
});

async function revisitKeptWin(env,site,win) {
  const {page,press,activate}=env;
  await press('portfolio');
  const shelf=page.locator('.night-notice a[href*="my-notebook.html"]');
  await expect(shelf).toBeVisible();
  const shelfURL=await shelf.getAttribute('href');
  await press('restart');
  await press('confirm-restart');
  await press('training');
  await inspect(env,'tickets');
  const second=await stored(page);
  assert.equal(second.status,'playing');
  assert.equal(second.mode,'training');
  assert.notEqual(second.startedAt,win.startedAt);
  await page.goto(new URL(shelfURL,site+entry).href);
  await expect(page.locator('#night-work-import')).toBeVisible();
  const view=page.locator('a[href*="ink-room03.html?piece="]');
  await expect(view).toHaveCount(1);
  await activate(view);
  const record=page.locator('#room03-saved-result');
  await expect(record).toHaveAttribute('data-outcome','escaped');
  await expect(record).toContainText('5 / 5');
  assert.deepEqual(await stored(page),second);
  const download=page.waitForEvent('download');
  await activate(record.locator('[data-r03="export"]'));
  const bytes=await fs.readFile(await (await download).path());
  const packet=JSON.parse(bytes);
  assert.equal(packet.format,'raven-room03-session');
  assert.deepEqual(packet.state,win);
  if (output) await fs.writeFile(path.join(output,'won-from-portfolio.json'),bytes);
  await press('return-run');
  await expect(page.locator('[data-room-status="playing"]')).toBeVisible();
  assert.deepEqual(await stored(page),second);
  await filesPane(page);
  await control(page,'import').setInputFiles({name:'kept-win.json',mimeType:'application/json',buffer:bytes});
  await expect(control(page,'confirm-import')).toBeVisible();
  assert.deepEqual(await stored(page),second);
  await press('confirm-import');
  await expect(page.locator('#room03-result')).toHaveAttribute('data-outcome','escaped');
  assert.deepEqual(await stored(page),win);
}

test('scene settings persist, Escape returns focus, and the original drawing has the same hotspots at each resolution', {timeout:45000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',1280);
  const {page,context,press,activate}=env;
  t.after(()=>context.close());
  await page.goto(site+entry+'?lang=en');
  await press('training');
  const scene=page.locator('.room03-view');
  const select=scene.locator('[data-room-quality]');
  await activate(scene.locator('.room03-view-settings summary'));
  const widths=[],counts=[];
  for (const quality of ['low','medium','high']) {
    await select.selectOption(quality);
    widths.push(await scene.locator('canvas').evaluate(canvas=>canvas.width));
    counts.push(await scene.locator('[data-room-hotspot]').count());
  }
  assert.ok(widths[0]<widths[1] && widths[1]<widths[2]);
  assert.deepEqual(counts,[counts[0],counts[0],counts[0]]);
  await select.selectOption('medium');
  const light=scene.locator('[data-room-brightness]');
  await light.focus();
  await page.keyboard.press('ArrowRight');
  const adjusted=await light.inputValue();
  await activate(scene.locator('button[data-room-view="projection"]'));
  await inspect(env,'projector');
  await page.keyboard.press('Escape');
  await expect(inspectArea(page)).toBeHidden();
  await expect(control(page,'inspect-projector')).toBeFocused();
  await page.reload();
  await expect(scene).toHaveAttribute('data-room-view','projection');
  await expect(select).toHaveValue('medium');
  await expect(light).toHaveValue(adjusted);
  await activate(control(page,'notebook'));
  const notes=page.locator('#room03-notes');
  await notes.fill('Orange ticket fits here.');
  await press('save-notes');
  await page.reload();
  await expect(notes).toHaveValue('Orange ticket fits here.');
});

test('confirmed errors and requested hints are counted once, notebook reading and reset are free', {timeout:45000},async t=>{
  const {site,browser} = await environment(t);
  const env = await playContext(browser,'en',390);
  const {page,context,press}=env;
  t.after(()=>context.close());
  await page.goto(site+entry+'?lang=en');
  await press('training');
  await inspect(env,'tickets');
  await press('rotate');
  await press('zoom');
  await press('hint');
  const firstHint=await inspectArea(page).locator('.r03-hints').innerText();
  await press('hint');
  assert.notEqual(await inspectArea(page).locator('.r03-hints').innerText(),firstHint);
  await closeInspection(env);
  await press('notebook');
  await expect(page.locator('#room03-panel .r03-ticket')).toHaveCount(4);
  await press('close');
  await inspect(env,'cabinet');
  await page.locator('#room03-code').fill('0000');
  await press('submit');
  const last=await stored(page);
  assert.equal(last.hints.tickets,2);
  assert.equal(last.mistakes,1);
  assert.deepEqual(last.inventory,[]);
  await press('restart');
  await press('cancel-restart');
  assert.equal((await stored(page)).mistakes,1);
  await press('restart');
  await press('confirm-restart');
  await expect(control(page,'training')).toBeVisible();
  await press('training');
  const clean=await stored(page);
  assert.equal(clean.mistakes,0);
  assert.equal(clean.hints.tickets,0);
  assert.deepEqual(clean.seen,[]);
});

test('an older pending file cannot replace a newer import preview before confirmation',{timeout:45000},async t=>{
  const {site,browser}=await environment(t);
  const env=await playContext(browser,'en',390);
  const {page,context,press}=env;
  t.after(()=>context.close());
  await page.addInitScript(()=>{
    const read=File.prototype.text;
    File.prototype.text=async function(){
      if(this.name==='slow.json') await new Promise(done=>{window.finishFirstRead=done;});
      return read.call(this);
    };
  });
  const download=async()=>{
    await filesPane(page);
    const pending=page.waitForEvent('download');
    await press('export');
    return fs.readFile(await (await pending).path());
  };
  await page.goto(site+entry+'?lang=en');
  await press('training');
  const empty=await download();
  await openCabinet(env);
  const recent=await download();
  const file=control(page,'import');
  for (const stale of [empty,Buffer.from('invalid')]) {
    await filesPane(page);
    await page.evaluate(()=>{window.finishFirstRead=null;});
    await file.setInputFiles({name:'slow.json',mimeType:'application/json',buffer:stale});
    await page.waitForFunction(()=>typeof window.finishFirstRead==='function');
    await file.setInputFiles({name:'latest.json',mimeType:'application/json',buffer:recent});
    await expect(control(page,'confirm-import')).toBeVisible();
    await page.evaluate(async()=>{
      window.finishFirstRead();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    });
    await press('confirm-import');
    assert.deepEqual((await stored(page)).inventory,['drawer-key']);
  }
});
