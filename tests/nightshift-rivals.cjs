// node --test tests/nightshift-rivals.cjs  (CHROMIUM_PATH may point at a local Chromium build)
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/', basePath = prefix + 'raven/late-night/';
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json'};
const rulesUrl = '../raven/late-night/nightshift/rivals-rules.js', scriptUrl = '../raven/late-night/nightshift/rivals-script.js';
const d = (pact, fahad, rayya, gifts = []) => ({pact, fahad, rayya, gifts});
// Two different nights that end with the film running, a full house and every promise kept.
const lampFirst = [d('lamp-frame', 'frame', 'frame', ['lamp', 'can']), d('none', 'case', 'case'), d('crowd-half', 'ready', 'crowd')];
const caseFirst = [d('case-frame', 'case', 'case'), d('crowd-half', 'frame', 'frame'), d('none', 'ready', 'crowd', ['lamp', 'can'])];

test('rivals cooperate only for a deal or a favour returned, and every promise is reviewed', async () => {
  const R = await import(rulesUrl), S = await import(scriptUrl);
  const en = (ar, english) => english, ar = text => text;
  for (const id of ['none', ...R.pacts]) { assert.match(S.pactText[id][0], /\p{Script=Arabic}/u); assert.match(S.pactText[id][1], /[a-z]/i); }
  for (const who of ['fahad', 'rayya']) assert.deepEqual(Object.keys(S.moveText[who]), R.moves[who]);
  assert.deepEqual(Object.keys(S.giftText), R.gifts);

  // Round one, no deal: Rayya keeps everything and Fahad won't touch her frame. Each refusal explains itself.
  const s0 = R.start();
  assert.equal(R.giftRefusal(s0, 'none', 'lamp'), 'gift-grudge');
  assert.equal(R.moveRefusal(s0, 0, 'none', 'rayya', 'case'), 'case-grudge');
  assert.equal(R.moveRefusal(s0, 0, 'none', 'rayya', 'crowd'), 'crowd-grudge');
  assert.equal(R.moveRefusal(s0, 0, 'none', 'fahad', 'frame'), 'frame-grudge');
  assert.equal(R.moveRefusal(s0, 0, 'none', 'fahad', 'ready'), 'missing');
  assert.equal(R.moveRefusal(s0, 0, 'lamp-frame', 'fahad', 'ready', ['lamp', 'can']), null);
  assert.equal(R.moveRefusal(s0, 0, 'case-frame', 'fahad', 'ready'), 'agreed');
  // A frame deal promises a carry after the rain if it is made in round two.
  const afterOne = R.playRound(s0, 0, d('crowd-half', 'wait', 'wait')).state;
  assert.equal(R.pactRefusal(afterOne, 1, 'lamp-frame'), 'too-late');
  assert.equal(R.pactRefusal(afterOne, 1, 'crowd-half'), 'made');

  for (const rounds of [lampFirst, caseFirst]) {
    const night = R.playNight({version:1, rounds, final:'split'});
    assert.deepEqual([night.ending, night.full, night.screened], ['together', true, true]);
    assert.deepEqual(night.totals, {help:3, shared:2, kept:2, broken:0, made:2});
    assert.ok(night.log.every(row => row.events.every(e => S.eventText(e, en) && S.eventText(e, ar))));
    assert.ok(S.outcome(night, en).length >= 3);
  }
  // Keeping the takings breaks the last promise: the film still runs, and something breaks.
  const greedy = R.playNight({version:1, rounds:caseFirst, final:'keep'});
  assert.deepEqual([greedy.ending, greedy.totals.broken], ['cost', 1]);
  assert.match(S.eventText(greedy.final[0], en), /broke his word/);

  // A broken frame promise: the rain takes the frame and Rayya stops helping, so the house stays dark.
  const r1 = R.playRound(s0, 0, d('lamp-frame', 'ready', 'wait', ['lamp', 'can']));
  const r2 = R.playRound(r1.state, 1, d('none', 'case', 'frame'));
  assert.deepEqual(r2.events.map(e => e.kind), ['alone', 'alone', 'broken', 'rain']);
  assert.equal(r2.state.betrayed, true); assert.equal(r2.state.frame, 'soaked');
  assert.equal(R.moveRefusal(r2.state, 2, 'none', 'rayya', 'case'), 'betrayed');
  assert.equal(R.pactRefusal(r2.state, 2, 'crowd-half'), 'betrayed');
  const dark = R.playNight({version:1, rounds:[d('lamp-frame', 'ready', 'wait', ['lamp', 'can']), d('none', 'case', 'frame'), d('none', 'wait', 'wait')], final:null});
  assert.deepEqual([dark.ending, dark.totals.broken], ['dark', 1]);
  // Without a show there are no takings, so the promise lapses instead of asking.
  const noShow = {version:1, rounds:[d('crowd-half', 'wait', 'crowd'), d('none', 'wait', 'wait'), d('none', 'wait', 'wait')], final:null};
  assert.ok(R.validPlan(noShow));
  assert.deepEqual(R.playNight(noShow).final.map(e => e.kind + ':' + e.why), ['lapsed:no-show']);

  // Plans must be replayable exactly as the people would allow.
  assert.equal(R.validPlan({version:1, rounds:caseFirst, final:null}), false, 'the takings need an answer');
  assert.equal(R.validPlan({version:1, rounds:dark.log.map(row => row.decision), final:'split'}), false);
  assert.equal(R.validPlan({version:1, rounds:[d('none', 'frame', 'frame'), ...caseFirst.slice(1)], final:'split'}), false);
  assert.equal(R.validPlan({version:1, rounds:[{...caseFirst[0], gifts:['lamp']}, ...caseFirst.slice(1)], final:'split'}), false);
  assert.equal(R.validPlan({version:1, rounds:[d('lamp-frame', 'frame', 'frame', ['lamp']), ...lampFirst.slice(1)], final:'split'}), false);
  assert.equal(R.validPlan({version:2, rounds:caseFirst, final:'split'}), false);
  assert.equal(R.validPlan({version:1, rounds:caseFirst.slice(0, 2), final:null}), false);
  assert.equal(R.validPlan({version:1, rounds:caseFirst, final:'split', note:'x'}), false);
  assert.ok(R.validDraft({version:1, rounds:caseFirst.slice(0, 1), final:null}));
  assert.equal(R.validDraft({version:1, rounds:caseFirst.slice(0, 2), final:'split'}), false);

  // Every legal night replays, narrates every event and has a reason for every refusal it met.
  const subsets = [[], ['lamp'], ['can'], ['lamp', 'can']], endings = {}, reasons = new Set();
  const walk = (state, r, acc) => {
    if (r === 3) {
      for (const final of R.needsFinal(state) ? R.finals : [null]) {
        const night = R.playNight({version:1, rounds:acc, final});
        endings[night.ending] = (endings[night.ending] || 0) + 1;
        assert.ok(night.log.every(row => row.events.every(e => S.eventText(e, en))));
      }
      return;
    }
    for (const pact of ['none', ...R.pacts]) {
      const pr = R.pactRefusal(state, r, pact);
      if (pr) { reasons.add(pr); continue; }
      for (const g of R.gifts) { const why = R.giftRefusal(state, pact, g); if (why) reasons.add(why); }
      for (const fahad of R.moves.fahad) for (const rayya of R.moves.rayya) for (const gifts of subsets) {
        const decision = d(pact, fahad, rayya, gifts);
        for (const who of ['fahad', 'rayya']) { const why = R.moveRefusal(state, r, pact, who, decision[who], gifts); if (why) reasons.add(why); }
        if (R.legal(state, r, decision)) walk(R.playRound(state, r, decision).state, r + 1, [...acc, decision]);
      }
    }
  };
  walk(R.start(), 0, []);
  assert.deepEqual(endings, {dark:1009, together:23, cost:5});
  for (const why of reasons) assert.ok(S.refusals[why], why + ' has words');

  const {portableWork, readWork} = await import('../raven/late-night/work-file.js');
  const plan = {version:1, rounds:caseFirst, final:'split'};
  const file = portableWork({activity:'nightshift-rivals', type:'rivals-night', title:'Night', data:plan});
  assert.deepEqual(readWork(JSON.stringify(file)).data, plan);
  const tampered = structuredClone(file); tampered.data.rounds[0].gifts = ['lamp'];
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

test('three rounds, reviews, a broken promise undone, the takings, keep, reopen and the file, by touch and keyboard', async t => {
  const base = await serve(t), route = base + 'nightshift-rivals.html';
  const browser = await launch(); t.after(() => browser.close());
  const {validPlan} = await import(rulesUrl);
  const runs = [['ar', 320, 'touch'], ['en', 390, 'touch'], ['en', 1280, 'keys'], ['ar', 1280, 'keys'], ['en', 320, 'touch'], ['ar', 390, 'touch']];
  for (const [lang, width, input] of runs) await t.test(lang + ' ' + width + ' ' + input, async () => {
    const touch = input === 'touch';
    const ctx = await context(browser, {viewport:{width, height:820}, hasTouch:touch, isMobile:touch, acceptDownloads:true, reducedMotion:'reduce'});
    const page = await ctx.newPage(), problems = [];
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url + m.text()) && !fromAssistant(m)) problems.push(m.text()); });
    // Refused choices are aria-disabled; touch still reaches them, so they can explain themselves.
    const press = async (selector, explain = false) => {
      const target = page.locator(selector);
      if (touch) return target.tap({force:explain});
      await target.focus();
      await page.keyboard.press(/data-(pact|move|gift)/.test(selector) ? 'Space' : 'Enter');
    };
    const fits = async where => assert.ok(await page.evaluate(w => innerWidth <= w + 1 && document.documentElement.scrollWidth <= w + 1, width), where + ' fits ' + width);
    const pressed = selector => page.locator(selector).getAttribute('aria-pressed');
    const events = key => page.locator('[data-view=review] [data-ledger=' + key + '] [data-event]').evaluateAll(n => n.map(e => e.dataset.event));
    const roundView = async r => { await page.locator('[data-view=round][data-round="' + r + '"]').waitFor(); };
    const playRound = async (choices, review) => {
      for (const sel of choices) await press(sel);
      await press('[data-end]');
      await page.locator('[data-view=review]').waitFor();
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H2');
      if (review) for (const [key, kinds] of Object.entries(review)) assert.deepEqual(await events(key), kinds, key);
    };
    try {
      await page.goto(route + '?lang=' + lang);
      await roundView(0);
      assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await page.locator('h1').innerText(), lang === 'ar' ? 'الخصمان والعاصفة' : 'Two Rivals and a Storm');
      await page.locator('.rivals-photo img').evaluate(img => img.decode());
      await fits('round one');

      // No deal yet: Fahad won't carry his rival's frame, and says why.
      await press('[data-move="fahad:frame"]', true);
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /بلا اتفاق/ : /without an agreement/);
      await press('[data-end]');
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /كل منهما/ : /each of them/);
      // A deal settles moves; changing the deal releases them.
      await press('[data-pact="case-frame"]');
      assert.equal(await pressed('[data-move="fahad:case"]'), 'true'); assert.equal(await pressed('[data-move="rayya:case"]'), 'true');
      await press('[data-pact="lamp-frame"]');
      assert.equal(await pressed('[data-gift=lamp]'), 'true'); assert.equal(await pressed('[data-gift=can]'), 'true');
      assert.equal(await pressed('[data-move="fahad:case"]'), 'false');
      // Language switch keeps the round as it is.
      await page.locator('[data-night-language]').click();
      await roundView(0);
      assert.equal(await pressed('[data-pact="lamp-frame"]'), 'true');
      await page.locator('[data-night-language]').click();
      await roundView(0);
      await playRound(['[data-move="fahad:ready"]', '[data-move="rayya:wait"]'],
        {help:[], share:['share'], pacts:['pact', 'pending'], other:['ready']});
      await fits('review one');
      await press('[data-next]');
      await roundView(1);
      assert.equal(await page.locator('.rivals-due').count(), 1);
      assert.equal(await page.locator('[data-pact="case-frame"]').getAttribute('aria-disabled'), 'true');

      // Break the promise, see it reviewed, then take the round back.
      await playRound(['[data-move="fahad:case"]', '[data-move="rayya:frame"]'],
        {help:['alone', 'alone'], pacts:['broken'], other:['rain']});
      await press('[data-undo]');
      await roundView(1);
      assert.equal(await pressed('[data-move="fahad:case"]'), 'true');
      await playRound(['[data-move="fahad:frame"]'], {help:['help'], pacts:['kept']});

      // A reload resumes at the next round.
      await page.reload();
      await roundView(2);
      await playRound(['[data-move="fahad:case"]', '[data-move="rayya:case"]'], {help:['help']});
      await press('[data-to-ten]');
      let result = page.locator('[data-view=result]');
      await result.waitFor();
      assert.equal(await result.getAttribute('data-ending'), 'together');
      assert.equal(await result.getAttribute('data-full'), 'false');
      assert.equal(await page.locator('[data-totals]').getAttribute('data-totals'), '2,2,1,0');
      await fits('result');

      // The other opening reaches a full house, with the takings to settle.
      await press('[data-again]');
      await roundView(0);
      await playRound(['[data-pact="case-frame"]'], {help:['help'], pacts:['pact', 'pending']});
      await press('[data-next]');
      await playRound(['[data-pact="crowd-half"]', '[data-move="fahad:frame"]', '[data-move="rayya:frame"]'], {pacts:['pact', 'kept', 'pending']});
      await press('[data-next]');
      await playRound(['[data-gift=lamp]', '[data-gift=can]', '[data-move="fahad:ready"]', '[data-move="rayya:crowd"]'], {share:['share'], help:['help']});
      await press('[data-to-ten]');
      await page.locator('[data-view=final]').waitFor();
      await press('[data-final=keep]');
      await result.waitFor();
      assert.equal(await result.getAttribute('data-ending'), 'cost');
      await press('[data-back]');
      await page.locator('[data-view=final]').waitFor();
      await press('[data-final=split]');
      await page.locator('[data-view=result][data-ending=together][data-full=true]').waitFor();
      await page.locator('.rivals-photo img').evaluate(img => img.decode());

      await press('[data-keep]');
      assert.ok(await page.locator('[data-keep]').isDisabled());
      const saved = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('raven.late-night.v1.piece.'))
        .map(k => JSON.parse(localStorage.getItem(k)).value).find(v => v.activity === 'nightshift-rivals'));
      assert.equal(saved.type, 'rivals-night'); assert.ok(validPlan(saved.data)); assert.equal(saved.data.final, 'split');
      assert.ok(saved.thumbnail.startsWith('data:image/jpeg;'));
      await page.goto(route + '?lang=' + lang + '&piece=' + saved.id);
      await page.locator('[data-view=result][data-ending=together]').waitFor();
      assert.ok(await page.locator('[data-keep]').isDisabled());

      const pending = page.waitForEvent('download');
      await press('[data-export]');
      const download = await pending;
      assert.equal(download.suggestedFilename(), 'raven-rivals-night.json');
      const text = await fs.readFile(await download.path(), 'utf8'), packet = JSON.parse(text);
      assert.equal(packet.activity, 'nightshift-rivals'); assert.deepEqual(packet.data, saved.data);
      await press('[data-again]');
      await roundView(0);
      await page.locator('[data-import]').setInputFiles({name:'night.json', mimeType:'application/json', buffer:Buffer.from(text)});
      await page.locator('[data-view=result][data-ending=together]').waitFor();
      assert.match(await page.locator('[data-status]').innerText(), lang === 'ar' ? /فُتحت الليلة/ : /opened from the file/);
      packet.data.rounds[2].gifts = [];
      await page.locator('[data-import]').setInputFiles({name:'bad.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(packet))});
      await page.locator('[data-status]').filter({hasText:lang === 'ar' ? /تعذّر فتح الملف/ : /could not be opened/}).waitFor();
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-ending'), 'together');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});

test('the night still plays when storage, artwork or the file module are unavailable', async t => {
  const base = await serve(t), route = base + 'nightshift-rivals.html';
  const browser = await launch(); t.after(() => browser.close());
  const finish = async (page, click) => {
    for (const [i, choices] of [['[data-pact="case-frame"]'], ['[data-move="fahad:frame"]', '[data-move="rayya:frame"]'],
      ['[data-gift=lamp]', '[data-gift=can]', '[data-move="fahad:ready"]', '[data-move="rayya:wait"]']].entries()) {
      for (const sel of choices) await click(page.locator(sel));
      await click(page.locator('[data-end]'));
      await click(page.locator(i < 2 ? '[data-next]' : '[data-to-ten]'));
    }
    await page.locator('[data-view=result][data-ending=together]').waitFor();
  };
  await t.test('storage refuses every write', async () => {
    const ctx = await context(browser, {viewport:{width:1280, height:820}, acceptDownloads:true});
    try {
      const page = await ctx.newPage();
      await page.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
      await page.goto(route + '?lang=en');
      await finish(page, loc => loc.click());
      assert.ok(await page.getByText('Device storage is full.', {exact:false}).isVisible());
      await page.locator('[data-keep]').click();
      assert.equal(await page.locator('[data-keep]').isDisabled(), false);
      assert.match(await page.locator('[data-status]').innerText(), /download the night file/);
      const pending = page.waitForEvent('download');
      await page.locator('[data-export]').click();
      assert.equal((await pending).suggestedFilename(), 'raven-rivals-night.json');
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
      await page.locator('.rivals-photo.is-missing').waitFor();
      assert.match(await page.locator('.rivals-photo.is-missing').innerText(), /مركب صغير/);
      offline = false;
      await page.locator('[data-retry]').tap();
      await page.locator('.rivals-photo:not(.is-missing) img').evaluate(img => img.complete ? img.decode() : new Promise(r => img.onload = r));
      offline = true;
      await finish(page, loc => loc.tap());
      await page.locator('[data-export]').tap();
      await page.locator('[data-status]').filter({hasText:/تعذّر تجهيز ملف الليلة/}).waitFor();
      await page.locator('[data-keep]').tap();
      assert.ok(await page.locator('[data-keep]').isDisabled());
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});
