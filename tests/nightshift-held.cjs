// node --test tests/nightshift-held.cjs  (CHROMIUM_PATH may point at a local Chromium build)
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/', basePath = prefix + 'raven/late-night/';
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json'};
const rulesUrl = '../raven/late-night/nightshift/held-rules.js', scriptUrl = '../raven/late-night/nightshift/held-script.js';
const plan = (window, aisle, first, last) => ({version:1, choices:{window, aisle, first, last}});

test('every spoken line is true at its minute, and four different actions clear the mix-up', async () => {
  const R = await import(rulesUrl), S = await import(scriptUrl);
  const en = (ar, english) => english, ar = text => text;
  assert.deepEqual(Object.keys(S.scenes), R.beats);
  for (const beat of R.beats) {
    const scene = S.scenes[beat];
    assert.ok(S.stills[scene.still], beat);
    for (const pair of [scene.title, scene.context, scene.prompt]) {
      assert.match(pair[0], /\p{Script=Arabic}/u); assert.match(pair[1], /[a-z]/i);
    }
    assert.deepEqual(Object.keys(S.lines[beat]), R.options[beat]);
    for (const id of R.options[beat]) {
      const line = S.lines[beat][id], row = R.option(beat, id);
      assert.match(line.label[0], /\p{Script=Arabic}/u); assert.match(line.label[1], /[a-z]/i);
      if (row.claim) assert.ok(line.words && S.names[line.speaker], beat + ':' + id + ' names its speaker and words');
      if (!R.sayable(beat, id)) assert.ok(S.refusals[beat + ':' + id], beat + ':' + id + ' explains why it cannot be said');
    }
  }
  // The same words change truth with the last bell.
  assert.equal(R.truthAt('held', 'first'), 'true'); assert.equal(R.truthAt('held', 'last'), 'false');
  assert.equal(R.truthAt('free', 'first'), 'false'); assert.equal(R.truthAt('free', 'last'), 'true');
  assert.equal(R.truthAt('no-show', 'window'), 'unknown');
  assert.deepEqual(['window:wont', 'first:free', 'last:still'].map(key => R.refusal(...key.split(':'))), ['unknown', 'not-yet', 'no-longer']);

  // Plans that would need an untrue or unknowable line are refused, as are malformed ones.
  assert.ok(R.validPlan(plan('held', 'ask', 'still', 'signal')));
  for (const bad of [plan('wont', 'ask', 'still', 'signal'), plan('held', 'ask', 'free', 'signal'), plan('held', 'ask', 'still', 'still'),
    {version:2, choices:plan('held', 'ask', 'still', 'signal').choices}, {version:1, choices:{window:'held', aisle:'ask', first:'still'}},
    {version:1, choices:{...plan('held', 'ask', 'still', 'signal').choices, extra:'x'}}, {...plan('held', 'ask', 'still', 'signal'), title:'x'},
    JSON.parse('{"version":1,"choices":{"window":"held","aisle":"ask","first":"still","last":"signal","__proto__":{}}}'), [], null])
    assert.equal(R.validPlan(bad), false, JSON.stringify(bad));
  assert.ok(R.validDraft({version:1, choices:{window:'for'}, found:['read', 'ask']}));
  assert.equal(R.validDraft({version:1, choices:{first:'free'}, found:[]}), false);
  assert.equal(R.validDraft({version:1, choices:{}, found:['ask', 'ask']}), false);
  assert.equal(R.validDraft({version:1, choices:{}, found:['guess']}), false);

  // Mix-up, then four ways to clear it. Each keeps every spoken line true.
  const cases = {
    ask:plan('held', 'ask', 'still', 'signal'), read:plan('for', 'read', 'maybe', 'count'),
    told:plan('held', 'middle', 'aloud', 'signal'), released:plan('for', 'boat', 'still', 'release')
  };
  for (const [way, data] of Object.entries(cases)) {
    const run = R.playScene(data);
    assert.equal(run.ending, 'cleared', way); assert.equal(run.cleared.way, way); assert.equal(run.seat, 'aisle');
    assert.equal(run.mixup.beat, 'window');
    assert.ok(run.steps.every(step => !step.truth || step.truth.value === 'true'));
    const words = S.explanation(run, data, en).join(' ');
    assert.match(words, /began at 7:50/); assert.match(words, /cleared at/);
    assert.match(S.explanation(run, data, ar).join(' '), /وزال الساعة/);
  }
  assert.equal(new Set(Object.values(cases).map(data => R.playScene(data).cleared.way)).size, 4);
  const clear = R.playScene(plan('terms', 'boat', 'still', 'signal'));
  assert.equal(clear.ending, 'clear'); assert.equal(clear.mixup, null); assert.equal(clear.seat, 'aisle');
  assert.deepEqual(clear.steps.map(step => step.belief), ['bell', 'bell', 'bell', 'free']);
  const stuck = R.playScene(plan('held', 'middle', 'maybe', 'signal'));
  assert.deepEqual([stuck.ending, stuck.seat, stuck.cleared], ['stuck', 'middle', null]);
  assert.equal(R.playScene(plan('for', 'boat', 'still', 'count')).seat, 'back');
  assert.deepEqual(R.expiring(plan('held', 'ask', 'still', 'signal')), ['window', 'first']);
  assert.deepEqual(R.recordWay(['read'], R.playScene(cases.ask)), ['ask', 'read']);
  assert.deepEqual(R.recordWay(['ask'], stuck), ['ask']);

  // Every truthful plan plays, narrates each moment and keeps every spoken line true.
  const say = beat => R.options[beat].filter(id => R.sayable(beat, id)), endings = {};
  for (const w of say('window')) for (const a of say('aisle')) for (const f of say('first')) for (const l of say('last')) {
    const data = plan(w, a, f, l), run = R.playScene(data);
    endings[run.ending] = (endings[run.ending] || 0) + 1;
    assert.ok(run.steps.every(step => S.narrate(step, run, en) && S.narrate(step, run, ar) && (!step.truth || step.truth.value === 'true')));
    assert.ok(S.outcome(run, en).length >= 2 && S.explanation(run, data, en).length >= 1);
  }
  assert.deepEqual(endings, {clear:36, cleared:56, stuck:16});

  // The portable file carries the plan and is refused when a line is altered to an untrue one.
  const {portableWork, readWork} = await import('../raven/late-night/work-file.js');
  const file = portableWork({activity:'nightshift-held', type:'held-scene', title:'Scene', data:cases.told});
  assert.deepEqual(readWork(JSON.stringify(file)).data, cases.told);
  const tampered = structuredClone(file); tampered.data.choices.first = 'free';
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

test('stage, play, revise, keep, reopen, export and reopen the file in both languages, by touch and by keyboard', async t => {
  const base = await serve(t), route = base + 'nightshift-held.html';
  const browser = await launch(); t.after(() => browser.close());
  const {validPlan} = await import(rulesUrl);
  const runs = [['ar', 320, 'touch'], ['en', 390, 'touch'], ['en', 1280, 'keys'], ['ar', 1280, 'keys'], ['en', 320, 'touch'], ['ar', 390, 'touch']];
  for (const [lang, width, input] of runs) await t.test(lang + ' ' + width + ' ' + input, async () => {
    const touch = input === 'touch';
    const ctx = await context(browser, {viewport:{width, height:820}, hasTouch:touch, isMobile:touch, acceptDownloads:true, reducedMotion:'reduce'});
    const page = await ctx.newPage(), problems = [];
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url + m.text()) && !fromAssistant(m)) problems.push(m.text()); });
    // A line nobody can say is aria-disabled. Touch still reaches it, so it can explain itself.
    const press = async (selector, explain = false) => {
      const target = page.locator(selector);
      if (touch) return target.tap({force:explain});
      await target.focus();
      await page.keyboard.press(selector.includes('option') ? 'Space' : 'Enter');
    };
    // Measured against the device width: a phone widens its layout viewport when content overflows.
    const fits = async where => assert.ok(await page.evaluate(w => innerWidth <= w + 1 && document.documentElement.scrollWidth <= w + 1, width), where + ' fits ' + width);
    const pressed = beat => page.locator('[data-beat=' + beat + '] [aria-pressed=true]').getAttribute('data-option');
    const stage = async choices => { for (const [beat, id] of Object.entries(choices)) await press('[data-option="' + beat + ':' + id + '"]'); };
    const playThrough = async beliefs => {
      await press('[data-play]');
      await page.locator('[data-view=play][data-step=window]').waitFor();
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H2');
      for (const [i, belief] of beliefs.entries()) {
        assert.equal(await page.locator('[data-belief]').getAttribute('data-belief'), belief);
        await fits('moment ' + i);
        await press(i === beliefs.length - 1 ? '[data-to-result]' : '[data-next]');
      }
      await page.locator('[data-view=result]').waitFor();
    };
    try {
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=board]').waitFor();
      assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await page.locator('h1').innerText(), lang === 'ar' ? 'المقعد الذي ظنّه محجوزًا' : 'The Seat He Thought Was Held');
      await page.locator('.held-photo img').evaluate(img => img.decode());
      await fits('board');

      // A line nobody can say truthfully explains itself and is never chosen.
      await press('[data-option="window:wont"]', true);
      assert.equal(await page.locator('[data-option="window:wont"]').getAttribute('aria-pressed'), null);
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /لا تعرف/ : /doesn’t know/);
      await press('[data-play]');
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /كل لحظة/ : /every moment/);

      // True words, wrong conclusion: the seat stays empty all film.
      await stage({window:'held', aisle:'middle', first:'still', last:'signal'});
      assert.equal(await pressed('window'), 'window:held');
      await playThrough(['all', 'all', 'all', 'all']);
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-ending'), 'stuck');
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-seat'), 'middle');
      assert.deepEqual(await page.locator('[data-expiring]').evaluateAll(n => n.map(e => e.dataset.expiring)), ['window', 'first']);
      assert.equal(await page.locator('[data-found]').count(), 0);
      await fits('result');

      // Two different ways to clear it.
      await press('[data-revise]');
      await page.locator('[data-view=board]').waitFor();
      await stage({aisle:'ask'});
      await playThrough(['all', 'bell', 'bell', 'free']);
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-way'), 'ask');
      assert.match(await page.locator('.held-explain').innerText(), lang === 'ar' ? /سأل بدر/ : /Badr asked/);
      assert.equal(await page.locator('[data-check]').count(), 3);
      await press('[data-revise]');
      await stage({aisle:'middle', first:'aloud'});
      await playThrough(['all', 'all', 'bell', 'free']);
      const result = page.locator('[data-view=result]');
      assert.equal(await result.getAttribute('data-ending'), 'cleared');
      assert.equal(await result.getAttribute('data-way'), 'told');
      assert.equal(await result.getAttribute('data-seat'), 'aisle');
      assert.deepEqual(await page.locator('[data-found]').evaluateAll(n => n.map(e => e.dataset.found)), ['ask', 'told']);
      await page.locator('.held-photo img').evaluate(img => img.decode());

      // Keep it, then reopen it from its saved record.
      await press('[data-keep]');
      assert.ok(await page.locator('[data-keep]').isDisabled());
      const saved = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('raven.late-night.v1.piece.'))
        .map(k => JSON.parse(localStorage.getItem(k)).value).find(v => v.activity === 'nightshift-held'));
      assert.equal(saved.type, 'held-scene'); assert.ok(validPlan(saved.data));
      assert.deepEqual(saved.data.choices, {window:'held', aisle:'middle', first:'aloud', last:'signal'});
      assert.ok(saved.thumbnail.startsWith('data:image/jpeg;'));
      const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('raven.late-night.v1.draft.nightshift-held')).value);
      assert.deepEqual(draft.found, ['ask', 'told']);

      // Switching language keeps the scene where it is.
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=board]').waitFor();
      assert.equal(await pressed('first'), 'first:aloud');
      await press('[data-play]'); await press('[data-next]');
      await page.locator('[data-night-language]').click();
      await page.locator('[data-view=play][data-step=aisle]').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.lang), lang === 'ar' ? 'en' : 'ar');
      await page.locator('[data-night-language]').click();
      await page.locator('[data-view=play][data-step=aisle]').waitFor();

      await page.goto(route + '?lang=' + lang + '&piece=' + saved.id);
      await page.locator('[data-view=result][data-way=told]').waitFor();
      assert.ok(await page.locator('[data-keep]').isDisabled());

      // Download the scene file and open it again.
      const pending = page.waitForEvent('download');
      await press('[data-export]');
      const download = await pending;
      assert.equal(download.suggestedFilename(), 'raven-held-seat.json');
      const text = await fs.readFile(await download.path(), 'utf8'), packet = JSON.parse(text);
      assert.equal(packet.format, 'raven-late-night-work'); assert.equal(packet.activity, 'nightshift-held');
      assert.deepEqual(packet.data, saved.data);
      await press('[data-reset]');
      await page.locator('[data-view=board]').waitFor();
      assert.equal(await page.locator('[aria-pressed=true]').count(), 0);
      await page.locator('[data-import]').setInputFiles({name:'scene.json', mimeType:'application/json', buffer:Buffer.from(text)});
      await page.locator('[data-view=result][data-way=told]').waitFor();
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /فُتح المشهد/ : /opened from the file/);
      packet.data.choices.last = 'still';
      await page.locator('[data-import]').setInputFiles({name:'untrue.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(packet))});
      await page.locator('[data-status]').filter({hasText:lang === 'ar' ? /تعذّر فتح الملف/ : /could not be opened/}).waitFor();
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-way'), 'told');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});

test('the scene still plays when storage, artwork or the file module are unavailable', async t => {
  const base = await serve(t), route = base + 'nightshift-held.html';
  const browser = await launch(); t.after(() => browser.close());
  await t.test('storage refuses every write', async () => {
    const ctx = await context(browser, {viewport:{width:1280, height:820}, acceptDownloads:true});
    try {
      const page = await ctx.newPage();
      await page.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
      await page.goto(route + '?lang=en');
      for (const option of ['window:for', 'aisle:boat', 'first:still', 'last:release']) await page.locator('[data-option="' + option + '"]').click();
      assert.ok(await page.getByText('Device storage is full.', {exact:false}).isVisible());
      await page.locator('[data-play]').click();
      for (let i = 0; i < 3; i++) await page.locator('[data-next]').click();
      await page.locator('[data-to-result]').click();
      await page.locator('[data-view=result][data-way=released]').waitFor();
      await page.locator('[data-keep]').click();
      assert.equal(await page.locator('[data-keep]').isDisabled(), false);
      assert.match(await page.locator('[data-status]').innerText(), /download the scene file/);
      const pending = page.waitForEvent('download');
      await page.locator('[data-export]').click();
      assert.equal((await pending).suggestedFilename(), 'raven-held-seat.json');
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
      await page.locator('.held-photo.is-missing').waitFor();
      assert.match(await page.locator('.held-photo.is-missing').innerText(), /مقعد خالٍ/);
      offline = false;
      await page.locator('[data-retry]').tap();
      await page.locator('.held-photo:not(.is-missing) img').evaluate(img => img.complete ? img.decode() : new Promise(r => img.onload = r));
      offline = true;
      for (const option of ['window:held', 'aisle:read', 'first:maybe', 'last:count']) await page.locator('[data-option="' + option + '"]').tap();
      await page.locator('[data-play]').tap();
      for (let i = 0; i < 3; i++) await page.locator('[data-next]').tap();
      await page.locator('[data-to-result]').tap();
      await page.locator('[data-view=result][data-way=read]').waitFor();
      await page.locator('.held-photo.is-missing').waitFor();
      await page.locator('[data-export]').tap();
      await page.locator('[data-status]').filter({hasText:/تعذّر تجهيز ملف المشهد/}).waitFor();
      await page.locator('[data-keep]').tap();
      assert.ok(await page.locator('[data-keep]').isDisabled(), 'a scene without a thumbnail can still be kept');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});
