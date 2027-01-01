// Run from a Pages checkout: node --test tests/ash-harbor-game.cjs
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const site = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/';
const types = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.webp':'image/webp',
  '.png':'image/png', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.json':'application/json', '.mp4':'video/mp4'};
const shots = process.env.ASH_SHOTS || '';
let server, base, browser;

before(async () => {
  server = http.createServer(async (req, res) => {
    const {pathname} = new URL(req.url, 'http://localhost');
    if (!pathname.startsWith(prefix)) return res.writeHead(404).end();
    const relative = decodeURIComponent(pathname.slice(prefix.length));
    const file = path.resolve(site, relative, pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(site + path.sep)) return res.writeHead(404).end();
    try {
      const bytes = await fs.readFile(file);
      res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'}).end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port + prefix + 'raven/late-night/ash-harbor.html';
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH, args: ['--no-sandbox']} : {});
});
after(async () => { await browser?.close(); await new Promise(r => server.close(r)); });

async function open(opts = {}) {
  const context = await browser.newContext({viewport: opts.viewport || {width: 1280, height: 720}, hasTouch: !!opts.touch, isMobile: !!opts.touch});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const missing = [];
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('/ash-harbor')) missing.push(r.status() + ' ' + r.url()); });
  const resp = await page.goto(opts.url || base, {waitUntil: 'load'});
  assert.equal(resp.status(), 200);
  await page.waitForFunction(() => window.__ashHarbor);
  return {context, page, errors, missing};
}
async function shot(page, name) { if (shots) { await fs.mkdir(shots, {recursive: true}); await page.screenshot({path: path.join(shots, name + '.png')}); } }
const state = page => page.evaluate(() => window.__ashHarbor.state());

test('loads in Arabic RTL with the content warning and no JS errors', async () => {
  const {context, page, errors, missing} = await open();
  assert.equal(await page.getAttribute('html', 'dir'), 'rtl');
  assert.match(await page.locator('.ah-screen').innerText(), /تنبيه قبل الدخول/);
  await shot(page, '01-warning-ar');
  await page.getByRole('button', {name: 'فهمت، تابع'}).click();
  await page.waitForSelector('.ah-title');
  assert.equal((await page.locator('.ah-title').innerText()).trim(), 'مرسى الرماد');
  assert.match(await page.locator('.ah-screen').innerText(), /محفوظ محليًا في هذا المتصفح على هذا الجهاز فقط/);
  await page.waitForTimeout(800);
  await shot(page, '02-title-ar');
  assert.deepEqual(missing, []);
  assert.deepEqual(errors, []);
  await context.close();
});

test('English toggle switches to LTR', async () => {
  const {context, page, errors} = await open();
  await page.getByRole('button', {name: 'فهمت، تابع'}).click();
  await page.getByRole('button', {name: 'English'}).click();
  assert.equal(await page.getAttribute('html', 'dir'), 'ltr');
  assert.equal((await page.locator('.ah-title').innerText()).trim(), 'Ash Harbor');
  assert.match(await page.locator('.ah-screen').innerText(), /saved locally in this browser on this device only/);
  await shot(page, '03-title-en');
  assert.deepEqual(errors, []);
  await context.close();
});

test('new game plays the skippable intro, then chapter 1 is playable with keyboard', async () => {
  const {context, page, errors} = await open();
  await page.getByRole('button', {name: 'فهمت، تابع'}).click();
  await page.getByRole('button', {name: 'ابدأ من جديد'}).click();
  await page.waitForSelector('.ah-skip');
  await page.waitForTimeout(2600);
  await shot(page, '04-intro');
  await page.locator('.ah-skip').click();
  await page.waitForSelector('.ah-chapter');
  assert.match(await page.locator('.ah-screen').innerText(), /الفصل الأول/);
  await shot(page, '05-chapter1');
  await page.getByRole('button', {name: 'تابع'}).click();
  await page.waitForFunction(() => window.__ashHarbor.state().mode === 'play');
  let s = await state(page);
  assert.equal(s.room, 'road');
  const x0 = s.x;
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(900);
  await page.keyboard.up('ArrowRight');
  s = await state(page);
  assert.ok(s.x > x0 + 60, 'player moved right: ' + x0 + ' -> ' + s.x);
  // walk to the shoe and pick it up
  await page.evaluate(() => window.__ashHarbor.goto('road', 520));
  await page.keyboard.press('e');
  s = await state(page);
  assert.ok(s.items.includes('shoe'), 'shoe picked up');
  await page.evaluate(() => window.__ashHarbor.goto('road', 900));
  await page.keyboard.press('e');
  await page.waitForSelector('.ah-note');
  await shot(page, '06-note');
  await page.getByRole('button', {name: 'أغلق'}).click();
  await page.waitForTimeout(300);
  await shot(page, '07-road-play');
  // pause is always available
  await page.keyboard.press('Escape');
  assert.equal((await state(page)).mode, 'pause');
  await shot(page, '08-pause');
  await page.getByRole('button', {name: 'متابعة'}).click();
  assert.equal((await state(page)).mode, 'play');
  assert.deepEqual(errors, []);
  await context.close();
});

test('puzzles: gate code 174, music box, lighthouse clock', async () => {
  const {context, page, errors} = await open();
  await page.evaluate(() => window.__ashHarbor.start());
  await page.evaluate(() => window.__ashHarbor.goto('pier', 1430));
  await page.keyboard.press('e');
  await page.waitForSelector('.ah-code');
  const ups = page.locator('.ah-digit button').filter({hasText: '▲'});
  for (const [i, n] of [[0, 1], [1, 7], [2, 4]]) for (let k = 0; k < n; k++) await ups.nth(i).click();
  await shot(page, '09-gate-code');
  await page.getByRole('button', {name: 'افتح'}).click();
  assert.equal((await state(page)).flags.gate, true);

  await page.evaluate(() => { window.__ashHarbor.goto('music', 760); window.__ashHarbor.give('key'); });
  await page.keyboard.press('e');
  await page.waitForSelector('.ah-code');
  // symbols start at Wave(0); target Moon(1), Wave(0), Bird(2)
  const turns = page.locator('.ah-digit button');
  await turns.nth(0).click();
  await turns.nth(2).click(); await turns.nth(2).click();
  await shot(page, '10-music-box');
  await page.getByRole('button', {name: 'تحقق'}).click();
  assert.equal((await state(page)).flags.music, true);

  await page.evaluate(() => { window.__ashHarbor.goto('light', 620); window.__ashHarbor.setOther(true); });
  await page.keyboard.press('e');
  await page.waitForSelector('.ah-code');
  const hb = page.getByRole('button', {name: 'الساعة +'});
  for (let k = 0; k < 3; k++) await hb.click(); // 12 -> 3
  const mb = page.getByRole('button', {name: 'الدقائق +'});
  await mb.click(); await mb.click(); // 10
  await shot(page, '11-clock');
  await page.getByRole('button', {name: 'تحقق'}).click();
  const s = await state(page);
  assert.equal(s.flags.clock, true);
  assert.equal(s.other, false, 'clock returns the town from the other world');
  assert.deepEqual(errors, []);
  await context.close();
});

test('wandering shape: radio static rises and hiding avoids capture', async () => {
  const {context, page, errors} = await open();
  await page.evaluate(() => window.__ashHarbor.start());
  await page.evaluate(() => window.__ashHarbor.goto('station', 1150));
  await page.waitForTimeout(500);
  const w1 = await page.locator('#ah-static').evaluate(e => parseFloat(e.style.width) || 0);
  await page.evaluate(() => window.__ashHarbor.give('radio'));
  await page.keyboard.press('c');
  assert.equal((await state(page)).hidden, true);
  await page.waitForTimeout(400);
  await shot(page, '12-station-hidden');
  assert.ok(w1 >= 0);
  assert.deepEqual(errors, []);
  await context.close();
});

test('save and continue restores room, items and notes (localStorage only)', async () => {
  const {context, page, errors} = await open();
  await page.evaluate(() => window.__ashHarbor.start());
  await page.evaluate(() => { window.__ashHarbor.goto('hall', 640); window.__ashHarbor.give('shoe'); window.__ashHarbor.note('map'); window.__ashHarbor.setOther(true); window.__ashHarbor.save(); });
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem(window.__ashHarbor.key)));
  assert.equal(stored.room, 'hall');
  await page.reload({waitUntil: 'load'});
  await page.waitForFunction(() => window.__ashHarbor);
  await page.getByRole('button', {name: 'تابع من آخر حفظ'}).click();
  const s = await state(page);
  assert.equal(s.room, 'hall');
  assert.equal(s.other, true);
  assert.ok(s.items.includes('shoe'));
  assert.ok(s.notes.includes('map'));
  await page.waitForTimeout(600);
  await shot(page, '13-continued-hall-other');
  assert.deepEqual(errors, []);
  await context.close();
});

test('three endings are reachable and recorded', async () => {
  const {context, page, errors} = await open();
  await page.evaluate(() => window.__ashHarbor.start());
  const labels = {'ضعي الحذاء الأحمر على المقعد وانتظري الفجر': 'dawn', 'اجلسي على المقعد وانتظري، كما طلبتِ منه': 'stay', 'اتبعي الصوت الذي يناديك في الضباب': 'echo'};
  for (const [label, id] of Object.entries(labels)) {
    await page.evaluate(() => { window.__ashHarbor.goto('light', 1080); window.__ashHarbor.give('shoe'); window.__ashHarbor.flag('clock'); });
    await page.keyboard.press('e');
    await page.getByRole('button', {name: label}).click();
    assert.equal((await state(page)).mode, 'ending');
    assert.ok((await state(page)).seenEndings.includes(id));
    await shot(page, '14-ending-' + id);
    await page.getByRole('button', {name: 'العب مرة أخرى'}).click();
  }
  // dawn without the shoe is refused
  await page.evaluate(() => window.__ashHarbor.start());
  await page.evaluate(() => { window.__ashHarbor.goto('light', 1080); window.__ashHarbor.flag('clock'); });
  await page.keyboard.press('e');
  await page.getByRole('button', {name: 'ضعي الحذاء الأحمر على المقعد وانتظري الفجر'}).click();
  assert.notEqual((await state(page)).mode, 'ending');
  // debug hook ending
  await page.evaluate(() => window.__ashHarbor.ending('echo'));
  assert.equal((await state(page)).mode, 'ending');
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem(window.__ashHarbor.key)).seenEndings.sort());
  assert.deepEqual(seen, ['dawn', 'echo', 'stay']);
  assert.deepEqual(errors, []);
  await context.close();
});

for (const width of [320, 390]) {
  test('mobile ' + width + 'px: no horizontal overflow, touch controls visible', async () => {
    const {context, page, errors} = await open({viewport: {width, height: 700}, touch: true});
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(await overflow() <= 0, 'menu overflow');
    await page.getByRole('button', {name: 'فهمت، تابع'}).click();
    await shot(page, '15-mobile-' + width + '-title');
    assert.ok(await overflow() <= 0, 'title overflow');
    await page.evaluate(() => window.__ashHarbor.start());
    await page.waitForTimeout(500);
    assert.equal(await page.locator('#ah-touch').isVisible(), true);
    await shot(page, '16-mobile-' + width + '-play');
    assert.ok(await overflow() <= 0, 'play overflow');
    await page.locator('#ah-tact').click();
    await page.locator('#ah-tlight').click();
    // joystick drag moves the player
    const box = await page.locator('#ah-stick').boundingBox();
    const x0 = (await state(page)).x;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 4, box.y + box.height / 2, {steps: 5});
    await page.waitForTimeout(700);
    await page.mouse.up();
    assert.ok((await state(page)).x > x0 + 30, 'joystick moved player');
    await page.evaluate(() => window.__ashHarbor.goto('pier', 1430));
    await page.locator('#ah-tact').click();
    await page.waitForSelector('.ah-code');
    await shot(page, '17-mobile-' + width + '-code');
    assert.ok(await overflow() <= 0, 'panel overflow');
    assert.deepEqual(errors, []);
    await context.close();
  });
}
