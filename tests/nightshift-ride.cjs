// node --test tests/nightshift-ride.cjs  (CHROMIUM_PATH may point at a local Chromium build)
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/', basePath = prefix + 'raven/late-night/';
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json'};
const rulesUrl = '../raven/late-night/nightshift/ride-rules.js', scriptUrl = '../raven/late-night/nightshift/ride-script.js';
const allAsk = ['ask', 'ask', 'ask', 'ask', 'ask', 'ask'];

test('the window opens the questions, and what was said can be gone back to', async () => {
  const R = await import(rulesUrl), S = await import(scriptUrl);
  const en = (ar, english) => english, ar = text => text;
  const both = pair => { assert.match(pair[0], /\p{Script=Arabic}/u); assert.match(pair[1], /[a-z]/i); };
  for (const at of R.stretches) {
    assert.ok(S.stills[at] && S.spoken[at], at);
    [S.sights[at].title, S.sights[at].seen, S.asked[at].q, S.asked[at].a, S.remarks[at]].forEach(both);
  }
  for (const fact of R.facts) [S.factNames[fact], S.factText[fact], S.consequence[fact], S.followA[fact]].forEach(both);
  for (const key of Object.keys(S.stills)) both(S.stills[key].description);
  [S.title, S.intro, S.need, S.brief, S.quiet, ...S.setting].forEach(both);

  // A moment missed, then recovered from what was said: on time, and the second brief met.
  const recovered = R.play(['quiet', 'follow:pier', 'quiet', 'ask', 'follow:tower', 'ask']);
  assert.deepEqual(Object.fromEntries(R.facts.map(f => [f, recovered.known[f].how])), {door:'recovered', stairs:'asked', time:'recovered'});
  assert.deepEqual(recovered.missed, [{at:'tower', fact:'time'}]);
  assert.deepEqual(R.arrive(recovered), {missing:[], minute:54, late:0, ending:'ontime', met:['recovered']});
  assert.equal(S.how(recovered.known.door, en), 'Recovered from what was said: his words at 9:41 (the ferry pier), followed up at 9:43.');
  assert.equal(S.how(recovered.known.time, ar), 'استعدته مما قيل: كلامه في ٩:٤٥ (ساعة البرج)، ثم رجعت إليه في ٩:٤٩.');
  assert.equal(S.exchange(recovered.lines[1]).mine[0], 'الأبواب الكبيرة تتسكّر تسعة ونص؟ أجل من وين أدخل؟');

  // Every moment asked in its time: on time, and the first brief.
  const asked = R.play(allAsk), arrived = R.arrive(asked);
  assert.deepEqual(arrived.met, ['asked']); assert.equal(S.arrival(arrived, ar), 'وصلت البكرة إلى غرفة العرض في ٩:٥٤، قبل الإشارة بدقيقة.');
  // Silence all the way: nothing known, every moment passed, eight minutes late.
  const silent = R.play(Array(6).fill('quiet')), late = R.arrive(silent);
  assert.deepEqual(silent.missed.map(m => m.at), ['tower', 'bridge', 'banner']);
  assert.deepEqual([late.minute, late.late, late.ending], [63, 8, 'verylate']);
  assert.equal(S.arrival(late, en), 'The reel arrived at 10:03, eight minutes after the cue. The announcer apologised to the hall twice.');
  assert.match(S.missedText(silent.missed[0], false, ar), /فاتت لحظة ساعة البرج في ٩:٤٥/);
  // Only something said can be gone back to, and only while what it mentions is still unknown.
  assert.equal(R.play(['follow:pier']), null);
  assert.equal(R.play(['ask', 'ask', 'ask', 'follow:tower']), null, 'the clock answer mentions nothing more');
  assert.equal(R.play(['ask', 'ask', 'ask', 'ask', 'ask', 'follow:pier']), null, 'the door is already known');
  assert.equal(R.play(['quiet', 'follow:light']), null, 'that stretch has not been said yet');
  assert.deepEqual(R.options(R.play(['quiet', 'quiet'])), ['ask', 'quiet', 'follow:pier', 'follow:light']);

  // Every legal ride plays and is told in both languages.
  const endings = {}, met = {};
  const walk = moves => {
    const run = R.play(moves);
    if (moves.length < R.stretches.length) return R.options(run).forEach(move => walk([...moves, move]));
    assert.ok(R.validPlan({version:1, moves}));
    const result = R.arrive(run);
    endings[result.ending] = (endings[result.ending] || 0) + 1;
    for (const id of result.met) met[id] = (met[id] || 0) + 1;
    for (const t of [en, ar]) {
      assert.ok(S.arrival(result, t));
      for (const line of run.lines) { const {mine, his} = S.exchange(line); assert.ok(his && (line.kind === 'quiet' || t(...mine))); }
      for (const fact of R.facts) if (run.known[fact]) assert.ok(S.how(run.known[fact], t));
      for (const entry of run.missed) assert.ok(S.missedText(entry, run.known[entry.fact]?.how === 'recovered', t));
    }
  };
  walk([]);
  assert.deepEqual(endings, {ontime:154, late:422, verylate:152});
  assert.deepEqual(met, {asked:8, recovered:146});

  // Malformed rides and drafts are refused.
  assert.ok(R.validDraft({version:1, moves:['quiet', 'follow:pier'], found:['recovered']}));
  for (const bad of [{version:1, moves:allAsk.slice(1)}, {version:2, moves:allAsk}, {version:1, moves:allAsk, extra:1},
    {version:1, moves:[...allAsk.slice(1), 'follow:pier']}, {version:1, moves:[...allAsk.slice(1), 7]}, {version:1, moves:[...allAsk, 'ask']},
    JSON.parse('{"version":1,"moves":["ask","ask","ask","ask","ask","ask"],"__proto__":{}}'), [], null])
    assert.equal(R.validPlan(bad), false, JSON.stringify(bad));
  assert.equal(R.validDraft({version:1, moves:[], found:['asked', 'asked']}), false);
  assert.equal(R.validDraft({version:1, moves:['follow:pier'], found:[]}), false);
  assert.deepEqual(R.recordBriefs(['recovered'], arrived), ['asked', 'recovered']);

  // The portable file carries the ride and is refused when a move is made where it is not allowed.
  const {portableWork, readWork} = await import('../raven/late-night/work-file.js');
  const data = {version:1, moves:['quiet', 'follow:pier', 'quiet', 'ask', 'follow:tower', 'ask']};
  const file = portableWork({activity:'nightshift-ride', type:'ride-log', title:'Ride', data});
  assert.deepEqual(readWork(JSON.stringify(file)).data, data);
  const tampered = structuredClone(file); tampered.data.moves[0] = 'follow:light';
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
// Every page loads the visitor assistant, which asks its own server for status. The game is tested
// without that server: its requests are refused here, and only its own failures are left out of the errors.
const assistant = new URL(require('../raven/assistant/config.json').endpoint).origin;
const fromAssistant = message => (message.location().url + message.text()).includes(assistant);
const context = async (browser, options) => {
  const ctx = await browser.newContext(options);
  await ctx.route(url => url.origin === assistant, r => r.abort());
  return ctx;
};
const launch = () => chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});

test('ride, miss a moment, go back to what was said, ride again, keep, resume, reopen, export and reopen the file', async t => {
  const base = await serve(t), route = base + 'nightshift-ride.html';
  const browser = await launch(); t.after(() => browser.close());
  const {validPlan} = await import(rulesUrl);
  const runs = [['ar', 320, 'touch'], ['en', 390, 'touch'], ['en', 1280, 'keys'], ['ar', 1280, 'keys'], ['en', 320, 'touch'], ['ar', 390, 'touch']];
  for (const [lang, width, input] of runs) await t.test(lang + ' ' + width + ' ' + input, async () => {
    const touch = input === 'touch', arabic = lang === 'ar';
    const ctx = await context(browser, {viewport:{width, height:820}, hasTouch:touch, isMobile:touch, acceptDownloads:true, reducedMotion:'reduce'});
    const page = await ctx.newPage(), problems = [];
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url + m.text()) && !fromAssistant(m)) problems.push(m.text()); });
    // A way back to something already known is aria-disabled. Touch still reaches it, so it can explain itself.
    const press = async (selector, explain = false) => {
      const target = page.locator(selector);
      if (touch) return target.tap({force:explain});
      await target.focus();
      await page.keyboard.press(selector.includes('quiet') ? 'Space' : 'Enter');
    };
    // Measured against the device width: a phone widens its layout viewport when content overflows.
    const fits = async where => assert.ok(await page.evaluate(w => innerWidth <= w + 1 && document.documentElement.scrollWidth <= w + 1, width), where + ' fits ' + width);
    // A new stretch takes focus to its heading, a reply to what was said; a refused button keeps it.
    const at = async (stretch, phase, focused = true) => {
      await page.locator('[data-view=ride][data-stretch=' + stretch + '][data-phase=' + phase + ']').waitFor();
      if (!touch && focused) assert.equal(await page.evaluate(() => document.activeElement?.tagName), phase === 'choose' ? 'H2' : 'DIV');
    };
    const exchange = async (stretch, move, learned = null, focused = true) => {
      await at(stretch, 'choose', focused);
      await press('[data-move="' + move + '"]');
      await at(stretch, 'reply');
      assert.equal(await page.locator('[data-learned]').count() ? await page.locator('[data-learned]').getAttribute('data-learned') : null, learned, stretch);
      await fits(stretch + ' reply');
      await press(stretch === 'windows' ? '[data-get-off]' : '[data-next]');
    };
    const known = () => page.locator('[data-view=result] [data-fact]').evaluateAll(n => Object.fromEntries(n.map(e => [e.dataset.fact, e.dataset.how])));
    const found = () => page.locator('[data-brief][data-found=true]').evaluateAll(n => n.map(e => e.dataset.brief));
    try {
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=board]').waitFor();
      assert.equal(await page.locator('html').getAttribute('dir'), arabic ? 'rtl' : 'ltr');
      assert.equal(await page.locator('h1').innerText(), arabic ? 'رحلة بين محطتين وحديث واحد' : 'Two Stations, One Conversation');
      await page.locator('.ride-photo img').evaluate(img => img.decode());
      await fits('board');
      assert.equal(await page.locator('[data-fact][data-known=false]').count(), 3);

      // Silence at the pier; going back to it recovers the door. The clock passes unasked, and is recovered later.
      await press('[data-start]');
      await at('pier', 'choose');
      assert.match(await page.locator('.ride-log').innerText(), arabic ? /لم يُقل شيء بعد/ : /Nothing has been said yet/);
      await page.locator('.ride-photo img').evaluate(img => img.decode());
      await fits('pier');
      await exchange('pier', 'quiet');
      await exchange('light', 'follow:pier', 'door');
      assert.equal(await page.locator('[data-fact=door]').getAttribute('data-known'), 'true');
      await exchange('tower', 'quiet');
      await exchange('bridge', 'ask', 'stairs');
      await at('banner', 'choose');
      await press('[data-move="follow:pier"]', true);
      assert.match(await page.locator('[data-status]').innerText(), arabic ? /صار معروفًا/ : /already known/);
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement?.dataset.move), 'follow:pier');
      await exchange('banner', 'follow:tower', 'time', false);
      await exchange('windows', 'ask');
      const result = page.locator('[data-view=result]');
      await result.waitFor();
      assert.equal(await result.getAttribute('data-ending'), 'ontime');
      assert.equal(await result.getAttribute('data-minute'), '54');
      assert.deepEqual(await known(), {door:'recovered', stairs:'asked', time:'recovered'});
      assert.deepEqual(await page.locator('[data-missed]').evaluateAll(n => n.map(e => e.dataset.missed + ':' + e.dataset.recovered)), ['tower:true']);
      assert.equal(await page.locator('.ride-full [data-line]').count(), 6);
      assert.deepEqual(await found(), ['recovered']);
      await fits('result');

      // Ride again, asking every moment in its time.
      await press('[data-again]');
      for (const stretch of ['pier', 'light', 'tower', 'bridge', 'banner', 'windows'])
        await exchange(stretch, 'ask', {tower:'time', bridge:'stairs', banner:'door'}[stretch] || null);
      await result.waitFor();
      assert.deepEqual(await known(), {door:'asked', stairs:'asked', time:'asked'});
      assert.match(await page.locator('.ride-missed').innerText(), arabic ? /لم تفت لحظة/ : /None of the three moments/);
      assert.deepEqual(await found(), ['asked', 'recovered']);
      assert.match(await page.locator('.ride-briefs').innerText(), arabic ? /٢ من ٢/ : /2 of 2/);
      await page.locator('.ride-photo img').evaluate(img => img.decode());

      // Keep it.
      await press('[data-keep]');
      assert.ok(await page.locator('[data-keep]').isDisabled());
      const saved = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('raven.late-night.v1.piece.'))
        .map(k => JSON.parse(localStorage.getItem(k)).value).find(v => v.activity === 'nightshift-ride'));
      assert.equal(saved.type, 'ride-log'); assert.ok(validPlan(saved.data));
      assert.deepEqual(saved.data, {version:1, moves:allAsk});
      assert.ok(saved.thumbnail.startsWith('data:image/jpeg;'));

      // A ride left halfway resumes where it stopped, and survives switching language.
      await press('[data-again]');
      await exchange('pier', 'quiet');
      await exchange('light', 'quiet');
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=board]').waitFor();
      assert.match(await page.locator('[data-resume]').innerText(), arabic ? /٩:٤٥/ : /9:45/);
      const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('raven.late-night.v1.draft.nightshift-ride')).value);
      assert.deepEqual(draft, {version:1, moves:['quiet', 'quiet'], found:['asked', 'recovered']});
      await press('[data-resume]');
      await at('tower', 'choose');
      assert.equal(await page.locator('[data-move^="follow:"]').count(), 2);
      await page.locator('[data-night-language]').click();
      await page.locator('[data-view=ride][data-stretch=tower][data-phase=choose]').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.lang), arabic ? 'en' : 'ar');
      await page.locator('[data-night-language]').click();
      await page.locator('[data-view=ride][data-stretch=tower][data-phase=choose]').waitFor();

      await page.goto(route + '?lang=' + lang + '&piece=' + saved.id);
      await page.locator('[data-view=result][data-ending=ontime]').waitFor();
      assert.ok(await page.locator('[data-keep]').isDisabled());
      assert.deepEqual(await known(), {door:'asked', stairs:'asked', time:'asked'});

      // Download the ride file and open it again.
      const pending = page.waitForEvent('download');
      await press('[data-export]');
      const download = await pending;
      assert.equal(download.suggestedFilename(), 'raven-ride.json');
      const text = await fs.readFile(await download.path(), 'utf8'), packet = JSON.parse(text);
      assert.equal(packet.format, 'raven-late-night-work'); assert.equal(packet.activity, 'nightshift-ride');
      assert.deepEqual(packet.data, saved.data);
      await press('[data-reset]');
      await page.locator('[data-view=board] [data-start]').waitFor();
      await page.locator('[data-import]').setInputFiles({name:'ride.json', mimeType:'application/json', buffer:Buffer.from(text)});
      await page.locator('[data-view=result][data-ending=ontime]').waitFor();
      assert.match(await page.locator('[data-status]').innerText(), arabic ? /فُتحت الرحلة من الملف/ : /opened from the file/);
      packet.data.moves[0] = 'follow:light';
      await page.locator('[data-import]').setInputFiles({name:'altered.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(packet))});
      await page.locator('[data-status]').filter({hasText:arabic ? /تعذّر فتح الملف/ : /could not be opened/}).waitFor();
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-ending'), 'ontime');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});

test('the ride still runs when storage, artwork or the file module are unavailable', async t => {
  const base = await serve(t), route = base + 'nightshift-ride.html';
  const browser = await launch(); t.after(() => browser.close());
  const rideThrough = async (page, tap) => {
    await page.locator('[data-start]')[tap]();
    for (let i = 0; i < 6; i++) {
      await page.locator('[data-move=quiet]')[tap]();
      await page.locator(i === 5 ? '[data-get-off]' : '[data-next]')[tap]();
    }
    await page.locator('[data-view=result][data-ending=verylate]').waitFor();
  };
  await t.test('storage refuses every write', async () => {
    const ctx = await context(browser, {viewport:{width:1280, height:820}, acceptDownloads:true});
    try {
      const page = await ctx.newPage();
      await page.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
      await page.goto(route + '?lang=en');
      await rideThrough(page, 'click');
      assert.ok(await page.getByText('Device storage is full.', {exact:false}).isVisible());
      await page.locator('[data-keep]').click();
      assert.equal(await page.locator('[data-keep]').isDisabled(), false);
      assert.match(await page.locator('[data-status]').innerText(), /download the ride file/);
      const pending = page.waitForEvent('download');
      await page.locator('[data-export]').click();
      assert.equal((await pending).suggestedFilename(), 'raven-ride.json');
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
      await page.locator('.ride-photo.is-missing').waitFor();
      assert.match(await page.locator('.ride-photo.is-missing').innerText(), /رصيف محطة فارغ/);
      offline = false;
      await page.locator('[data-retry]').tap();
      await page.locator('.ride-photo:not(.is-missing) img').evaluate(img => img.complete ? img.decode() : new Promise(r => img.onload = r));
      offline = true;
      await rideThrough(page, 'tap');
      await page.locator('.ride-photo.is-missing').waitFor();
      await page.locator('[data-export]').tap();
      await page.locator('[data-status]').filter({hasText:/تعذّر تجهيز ملف الرحلة/}).waitFor();
      await page.locator('[data-keep]').tap();
      assert.ok(await page.locator('[data-keep]').isDisabled(), 'a ride without a thumbnail can still be kept');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});
