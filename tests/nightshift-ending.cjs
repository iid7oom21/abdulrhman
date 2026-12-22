// node --test tests/nightshift-ending.cjs  (CHROMIUM_PATH may point at a local Chromium build)
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/', basePath = prefix + 'raven/late-night/';
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json'};
const rulesUrl = '../raven/late-night/nightshift/ending-rules.js', scriptUrl = '../raven/late-night/nightshift/ending-script.js';
// Two different explanations of the same reopening, and one that leaves out the inspection.
const ownArchivePosters = ['keys', 'repairs', 'inspect', 'licence', 'own-projector', 'archive-film', 'posters'];
const lentArchiveRadio = ['archive-film', 'keys', 'repairs', 'inspect', 'licence', 'lent-projector', 'radio'];
const noInspection = ['keys', 'repairs', 'licence', 'own-projector', 'archive-film', 'posters', 'radio'];

test('two different chains explain the reopening, and a chain without the inspection names what it lacks', async () => {
  const R = await import(rulesUrl), S = await import(scriptUrl);
  const en = (ar, english) => english, ar = text => text, num = String;
  for (const id of Object.keys(R.events)) {
    assert.match(S.events[id][0], /\p{Script=Arabic}/u); assert.match(S.events[id][1], /[a-z]/i);
    assert.ok(S.gives[id], id + ' says what it establishes');
    if (R.events[id].requires.length) assert.ok(S.rules[id], id + ' explains what it needs');
    for (const fact of [...R.events[id].requires, ...R.events[id].gives]) assert.ok(S.facts[fact], fact);
  }
  for (const fact of R.goal) assert.ok(S.endRules[fact], fact + ' is explained at the end');
  assert.deepEqual([...R.deck].sort(), Object.keys(R.events).sort());
  assert.equal(R.check(R.deck.slice(0, 8)).holds, false, 'the deck is not dealt in a working order');

  const a = R.check(ownArchivePosters), b = R.check(lentArchiveRadio);
  assert.ok(a.holds && b.holds);
  assert.equal(a.route, 'own-projector|archive-film|posters');
  assert.equal(b.route, 'lent-projector|archive-film|radio');
  assert.notEqual(a.route, b.route);
  assert.ok(a.links.every(link => link.status === 'ok'));
  assert.deepEqual(a.links[3].after, [2], 'the licence comes after the inspection');
  assert.deepEqual(b.links[5].after, [4], 'the lent projector comes after the licence');
  assert.match(S.routeName(b.route, en), /open-air screen’s projector, the archive’s film, the radio announcement/);

  const broken = R.check(noInspection);
  assert.deepEqual([broken.holds, broken.at, broken.id, broken.missing], [false, 2, 'licence', ['safe']]);
  assert.deepEqual(broken.links.map(link => link.status), ['ok', 'ok', 'broken']);
  const named = S.breakText(broken, en, num).join(' ');
  assert.match(named, /At link 3, “The council issued a screening licence once the inspector had signed” needs the inspector’s certificate that the building is safe/);
  assert.match(named, /licenses no building the inspector hasn’t signed off/);
  assert.match(S.breakText(broken, ar, num).join(' '), /تحتاج شهادة المفتش بأن المبنى آمن/);

  // A chain that never tells anyone stops short of the ending, and says so.
  const quiet = R.check(['keys', 'repairs', 'inspect', 'licence', 'own-projector', 'archive-film', 'door']);
  assert.deepEqual([quiet.holds, quiet.at, quiet.missing], [false, 'end', ['word']]);
  assert.match(S.breakText(quiet, en, num).join(' '), /ends without an audience that knows about the opening night/);
  const nothing = R.check([...ownArchivePosters, 'cafe']), twice = R.check([...ownArchivePosters, 'lent-projector']);
  assert.ok(nothing.holds && twice.holds);
  assert.deepEqual([nothing.links[7].status, nothing.links[7].why, twice.links[7].why], ['idle', 'nothing', 'already']);
  assert.match(S.linkNote(nothing.links[7], [], en, num), /explains nothing/);

  // Every holding seven-event chain of real causes, and the eight different explanations among them.
  const causes = Object.keys(R.events).filter(id => R.events[id].gives.length), routes = new Set();
  let holding = 0;
  const walk = (chain, known) => {
    if (chain.length === 7) { const r = R.check(chain); if (r.holds) { holding++; routes.add(r.route); } return; }
    for (const id of causes) if (!chain.includes(id) && R.events[id].requires.every(f => known.has(f)))
      walk([...chain, id], new Set([...known, ...R.events[id].gives]));
  };
  walk([], new Set());
  assert.equal(holding, 181); assert.equal(routes.size, R.routes);
  assert.deepEqual(R.recordRoute([a.route], b), [a.route, b.route]);
  assert.deepEqual(R.recordRoute([a.route], broken), [a.route]);

  for (const bad of [{version:1, chain:[]}, {version:1, chain:['keys', 'keys']}, {version:1, chain:['keys', 'roof']},
    {version:1, chain:[...ownArchivePosters, 'door', 'cafe']}, {version:2, chain:ownArchivePosters}, {version:1, chain:ownArchivePosters, note:''}])
    assert.equal(R.validPlan(bad), false, JSON.stringify(bad));
  assert.ok(R.validDraft({version:1, chain:[], found:[]}));
  assert.equal(R.validDraft({version:1, chain:[], found:['own-projector|archive-film|posters', 'own-projector|archive-film|posters']}), false);
  const {portableWork, readWork} = await import('../raven/late-night/work-file.js');
  const file = portableWork({activity:'nightshift-ending', type:'ending-chain', title:'Chain', data:{version:1, chain:ownArchivePosters}});
  assert.deepEqual(readWork(JSON.stringify(file)).data.chain, ownArchivePosters);
  const tampered = structuredClone(file); tampered.data.chain[0] = 'roof';
  assert.throws(() => readWork(JSON.stringify(tampered)), /settings/);
});

function serve(t) {
  const server = http.createServer(async (req, res) => {
    const {pathname} = new URL(req.url, 'http://localhost');
    const file = path.resolve(root, decodeURIComponent(pathname.slice(prefix.length)), pathname.endsWith('/') ? 'index.html' : '');
    if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return res.writeHead(404).end();
    try { const bytes = await fs.readFile(file); res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(bytes); }
    catch { res.writeHead(404).end(); }
  });
  return new Promise(ready => server.listen(0, '127.0.0.1', () => { t.after(() => server.close()); ready('http://127.0.0.1:' + server.address().port + basePath); }));
}
// Every page loads the visitor assistant, which asks its own server for status. The games are tested
// without that server: its requests are refused here, and only its own failures are left out of the errors.
const assistant = new URL(require('../raven/assistant/config.json').endpoint).origin;
const fromAssistant = message => (message.location().url + message.text()).includes(assistant);
const context = async (browser, options) => {
  const ctx = await browser.newContext(options);
  await ctx.route(url => url.origin === assistant, r => r.abort());
  return ctx;
};
const launch = () => chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});

test('build, break, mend, find a second explanation, keep, reopen and the file, by touch and keyboard', async t => {
  const base = await serve(t), route = base + 'nightshift-ending.html';
  const browser = await launch(); t.after(() => browser.close());
  const runs = [['ar', 320, 'touch'], ['en', 390, 'touch'], ['en', 1280, 'keys'], ['ar', 1280, 'keys'], ['en', 320, 'touch'], ['ar', 390, 'touch']];
  for (const [lang, width, input] of runs) await t.test(lang + ' ' + width + ' ' + input, async () => {
    const touch = input === 'touch';
    const ctx = await context(browser, {viewport:{width, height:820}, hasTouch:touch, isMobile:touch, acceptDownloads:true, reducedMotion:'reduce'});
    const page = await ctx.newPage(), problems = [];
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url + m.text()) && !fromAssistant(m)) problems.push(m.text()); });
    const press = async (selector, explain = false) => {
      const target = page.locator(selector);
      if (touch) return target.tap({force:explain});
      await target.focus();
      await page.keyboard.press('Enter');
    };
    const fits = async where => assert.ok(await page.evaluate(w => innerWidth <= w + 1 && document.documentElement.scrollWidth <= w + 1, width), where + ' fits ' + width);
    const chain = () => page.locator('.ending-chain [data-link]').evaluateAll(n => n.map(e => e.dataset.link));
    const add = async ids => { for (const id of ids) await press('[data-add="' + id + '"]'); };
    const result = page.locator('[data-view=result]');
    try {
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=build]').waitFor();
      assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await page.locator('h1').innerText(), lang === 'ar' ? 'النهاية أولًا' : 'The Ending Comes First');
      await page.locator('.ending-photo img').evaluate(img => img.decode());
      await fits('builder');
      await press('[data-check-chain]');
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /حدثًا واحدًا/ : /at least one event/);

      // The licence first: the check stops at it and names what it lacks.
      await add(['licence', 'keys', 'repairs', 'inspect']);
      assert.deepEqual(await chain(), ['licence', 'keys', 'repairs', 'inspect']);
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement?.dataset.add), 'lent-projector', 'focus moves to the next card in the box');
      await press('[data-check-chain]');
      await result.waitFor();
      assert.deepEqual([await result.getAttribute('data-holds'), await result.getAttribute('data-at'), await result.getAttribute('data-missing')], ['false', '0', 'safe']);
      assert.match(await page.locator('.ending-missing').innerText(), lang === 'ar' ? /شهادة المفتش بأن المبنى آمن/ : /inspector’s certificate that the building is safe/);
      assert.equal(await page.locator('[data-keep]').count(), 0, 'a broken chain cannot be kept');
      await fits('broken result');

      // Mend it by moving the licence later, then finish the first explanation.
      await press('[data-edit]');
      for (let i = 0; i < 3; i++) await press('[data-down="licence"]');
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement?.dataset.up), 'licence', 'focus stays on the moved link');
      assert.deepEqual(await chain(), ['keys', 'repairs', 'inspect', 'licence']);
      // Switching language keeps the chain.
      await page.locator('[data-night-language]').click();
      assert.deepEqual(await chain(), ['keys', 'repairs', 'inspect', 'licence']);
      await page.locator('[data-night-language]').click();
      await add(['own-projector', 'archive-film', 'posters']);
      await press('[data-check-chain]');
      await page.locator('[data-view=result][data-holds=true]').waitFor();
      assert.equal(await result.getAttribute('data-route'), 'own-projector|archive-film|posters');
      assert.equal(await page.locator('[data-found]').count(), 1);

      // A different explanation of the same ending, with a café that explains nothing.
      await press('[data-edit]');
      for (const id of ['posters', 'archive-film', 'own-projector']) await press('[data-remove="' + id + '"]');
      await add(['lent-projector', 'festival-film', 'radio', 'cafe']);
      assert.equal(await page.locator('.ending-count').innerText(), lang === 'ar' ? 'الحلقات: ٨ من ٨' : 'Links: 8 of 8');
      await press('[data-add="door"]', true);
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /ممتلئة/ : /full/);
      await press('[data-check-chain]');
      await page.locator('[data-view=result][data-holds=true]').waitFor();
      assert.equal(await result.getAttribute('data-route'), 'lent-projector|festival-film|radio');
      assert.equal(await page.locator('.ending-links [data-link=cafe]').getAttribute('data-state'), 'idle');
      assert.deepEqual(await page.locator('[data-found]').evaluateAll(n => n.map(e => e.dataset.found)),
        ['own-projector|archive-film|posters', 'lent-projector|festival-film|radio']);
      await page.locator('.ending-photo img').evaluate(img => img.decode());
      await fits('holding result');

      await press('[data-keep]');
      assert.ok(await page.locator('[data-keep]').isDisabled());
      const saved = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('raven.late-night.v1.piece.'))
        .map(k => JSON.parse(localStorage.getItem(k)).value).find(v => v.activity === 'nightshift-ending'));
      assert.equal(saved.type, 'ending-chain'); assert.equal(saved.data.chain.length, 8);
      assert.ok(saved.thumbnail.startsWith('data:image/jpeg;'));
      // The draft and the explanations found survive a reload.
      await page.reload();
      await page.locator('[data-view=build]').waitFor();
      assert.equal((await chain()).length, 8);
      await page.goto(route + '?lang=' + lang + '&piece=' + saved.id);
      await page.locator('[data-view=result][data-holds=true]').waitFor();
      assert.equal(await page.locator('[data-found]').count(), 2);
      assert.ok(await page.locator('[data-keep]').isDisabled());

      const pending = page.waitForEvent('download');
      await press('[data-export]');
      const download = await pending;
      assert.equal(download.suggestedFilename(), 'raven-ending-chain.json');
      const text = await fs.readFile(await download.path(), 'utf8'), packet = JSON.parse(text);
      assert.equal(packet.activity, 'nightshift-ending'); assert.deepEqual(packet.data, saved.data);
      await press('[data-clear]');
      await page.locator('[data-view=build]').waitFor();
      assert.equal((await chain()).length, 0);
      await page.locator('[data-import]').setInputFiles({name:'chain.json', mimeType:'application/json', buffer:Buffer.from(text)});
      await page.locator('[data-view=result][data-holds=true]').waitFor();
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /فُتحت السلسلة/ : /opened from the file/);
      packet.data.chain = ['keys', 'keys'];
      await page.locator('[data-import]').setInputFiles({name:'bad.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(packet))});
      await page.locator('[data-status]').filter({hasText:lang === 'ar' ? /تعذّر فتح الملف/ : /could not be opened/}).waitFor();
      assert.equal(await result.getAttribute('data-holds'), 'true');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});

test('the chain still checks when storage, artwork or the file module are unavailable', async t => {
  const base = await serve(t), route = base + 'nightshift-ending.html';
  const browser = await launch(); t.after(() => browser.close());
  const build = async (page, click) => {
    for (const id of ownArchivePosters) await click(page.locator('[data-add="' + id + '"]'));
    await click(page.locator('[data-check-chain]'));
    await page.locator('[data-view=result][data-holds=true]').waitFor();
  };
  await t.test('storage refuses every write', async () => {
    const ctx = await context(browser, {viewport:{width:1280, height:820}, acceptDownloads:true});
    try {
      const page = await ctx.newPage();
      await page.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
      await page.goto(route + '?lang=en');
      await build(page, loc => loc.click());
      assert.ok(await page.getByText('Device storage is full.', {exact:false}).isVisible());
      await page.locator('[data-keep]').click();
      assert.equal(await page.locator('[data-keep]').isDisabled(), false);
      assert.match(await page.locator('[data-status]').innerText(), /download the chain file/);
      const pending = page.waitForEvent('download');
      await page.locator('[data-export]').click();
      assert.equal((await pending).suggestedFilename(), 'raven-ending-chain.json');
    } finally { await ctx.close(); }
  });
  await t.test('artwork and the file module are offline', async () => {
    const ctx = await context(browser, {viewport:{width:390, height:820}, hasTouch:true, isMobile:true});
    try {
      const page = await ctx.newPage(), problems = [];
      page.on('pageerror', e => problems.push(e.message));
      let offline = true;
      await page.route(/\.webp(\?|$)/, r => offline ? r.abort() : r.continue());
      await page.route('**/work-file.js', r => r.abort());
      await page.goto(route + '?lang=ar');
      await page.locator('.ending-photo.is-missing').waitFor();
      assert.match(await page.locator('.ending-photo.is-missing').innerText(), /ستارة مخملية/);
      offline = false;
      await page.locator('[data-retry]').tap();
      await page.locator('.ending-photo:not(.is-missing) img').evaluate(img => img.complete ? img.decode() : new Promise(r => img.onload = r));
      offline = true;
      await build(page, loc => loc.tap());
      await page.locator('[data-export]').tap();
      await page.locator('[data-status]').filter({hasText:/تعذّر تجهيز ملف السلسلة/}).waitFor();
      await page.locator('[data-keep]').tap();
      assert.ok(await page.locator('[data-keep]').isDisabled());
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});
