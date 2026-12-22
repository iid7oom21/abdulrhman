// node --test tests/nightshift-gift.cjs  (CHROMIUM_PATH may point at a local Chromium build)
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/', basePath = prefix + 'raven/late-night/';
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.woff2':'font/woff2', '.json':'application/json'};
const rulesUrl = '../raven/late-night/nightshift/gift-rules.js', scriptUrl = '../raven/late-night/nightshift/gift-script.js';
const plan = (first, events, told) => ({version:1, first, events, told});

test('what happened before decides each handover, and every brief can be met', async () => {
  const R = await import(rulesUrl), S = await import(scriptUrl);
  const en = (ar, english) => english, ar = text => text;
  const both = pair => { assert.match(pair[0], /\p{Script=Arabic}/u); assert.match(pair[1], /[a-z]/i); };
  assert.deepEqual(Object.keys(S.events), R.timeline);
  for (const id of R.timeline) both(S.events[id]);
  for (const who of R.people) both(S.names[who]);
  for (const id of R.briefs) both(S.briefText[id]);
  for (const key of Object.keys(S.stills)) both(S.stills[key].description);
  [S.title, S.intro, S.brief, ...S.setting].forEach(both);

  // Harm from giver to receiver is an apology, help the other way is thanks, a shared memory or a leaving is a keepsake.
  const meanings = (giver, receiver, events) => R.readings(giver, receiver, events).map(row => row.meaning + ':' + row.id);
  assert.deepEqual(meanings('suha', 'majid', R.timeline), ['apology:blame', 'thanks:rewind', 'keepsake:retire']);
  assert.deepEqual(meanings('suha', 'afaf', R.timeline), ['keepsake:first-night', 'keepsake:retire']);
  assert.deepEqual(meanings('majid', 'afaf', R.timeline), ['apology:late', 'thanks:cover']);
  assert.deepEqual(meanings('afaf', 'majid', R.timeline), ['apology:shift', 'thanks:ferry']);
  assert.deepEqual(meanings('majid', 'afaf', ['rewind', 'blame', 'retire', 'first-night', 'shift', 'ferry']), []);

  const run = R.playPath(plan('majid', ['blame', 'cover'], true));
  assert.deepEqual(run.path, ['suha', 'majid', 'afaf']);
  assert.deepEqual(run.steps.map(step => step.meaning), ['apology', 'thanks']);
  assert.deepEqual(run.layers, ['thanks', 'apology']);
  assert.equal(run.changed, true);
  assert.deepEqual(run.met, ['thanks', 'changed']);
  assert.match(S.toldText(run, ar), /ويحكي ماجد لعفاف أن الجرس وصله من سهى اعتذارًا/);
  assert.match(S.knowledge(run, en).join(' '), /left Suha as an apology and reached Afaf as thanks/);

  // The keepsake only reaches the last holder when its story is told.
  const silent = R.playPath(plan('afaf', ['first-night', 'shift'], false)), toldRun = R.playPath(plan('afaf', ['first-night', 'shift'], true));
  assert.deepEqual(silent.met, ['apology', 'changed']); assert.deepEqual(toldRun.met, ['apology', 'keepsake', 'changed']);
  assert.match(S.knowledge(silent, ar).join(' '), /ماجد لا يعرف ما كان الجرس عند عفاف؛ بقي ذلك عندها/);
  assert.match(S.toldText(toldRun, ar), /وتحكي عفاف لماجد أن الجرس وصلها من سهى تذكارًا/);
  assert.equal(S.alsoLine(R.playPath(plan('majid', ['rewind', 'blame', 'retire'], false)).steps[0], en),
    'It carries thanks and a keepsake too, but above all it is an apology.');
  // Lines spoken to Afaf address a woman, lines spoken to Majid a man.
  const farewell = first => R.playPath(plan(first, ['retire'], false)).steps[0];
  assert.match(S.said(farewell('afaf'))[0], /خلّيه عندك/); assert.match(S.said(farewell('majid'))[0], /خلّه عندك/);
  const plain = R.playPath(plan('afaf', [], false));
  assert.match(S.said(plain.steps[0])[0], /خذيه/); assert.match(S.said(plain.steps[1])[0], /خذه/);
  assert.equal(S.headline(plain, en), 'The bell reached Majid as a bell and nothing more');
  assert.deepEqual(plain.steps.map(step => step.meaning), ['plain', 'plain']); assert.deepEqual(plain.met, []);
  assert.match(S.meaningLine(plain.steps[0], ar), /هو جرس فقط/);

  // Every plan plays and is told in both languages.
  const met = {}, pairs = {};
  for (const first of ['majid', 'afaf']) for (let mask = 0; mask < 1 << R.timeline.length; mask++) for (const told of [true, false]) {
    const data = plan(first, R.timeline.filter((id, i) => mask & 1 << i), told), result = R.playPath(data);
    assert.ok(R.validPlan(data));
    for (const id of result.met) met[id] = (met[id] || 0) + 1;
    const key = result.steps.map(step => step.meaning).join('>');
    pairs[key] = (pairs[key] || 0) + 1;
    for (const t of [en, ar]) {
      assert.ok(S.headline(result, t) && S.toldText(result, t));
      for (const step of result.steps) assert.ok(S.giving(step, t) && S.meaningLine(step, t) && S.pathReason(step, t) && t(...S.said(step)));
    }
  }
  assert.deepEqual(met, {thanks:256, apology:512, keepsake:224, changed:464});
  assert.equal(Object.keys(pairs).length, 12);
  assert.equal(pairs['keepsake>apology'], 224);

  // Malformed plans and drafts are refused.
  assert.ok(R.validDraft({version:1, first:null, events:[], told:false, found:['keepsake', 'thanks']}));
  for (const bad of [plan('suha', [], false), plan(null, [], false), plan('majid', ['blame', 'blame'], false), plan('majid', ['storm'], false),
    plan('majid', [], 'yes'), {...plan('majid', [], false), version:2}, {...plan('majid', [], false), extra:1},
    JSON.parse('{"version":1,"first":"majid","events":[],"told":false,"__proto__":{}}'), [], null])
    assert.equal(R.validPlan(bad), false, JSON.stringify(bad));
  assert.equal(R.validDraft({version:1, first:null, events:[], told:false, found:['thanks', 'thanks']}), false);
  assert.equal(R.validDraft({version:1, first:null, events:[], told:false, found:['gratitude']}), false);
  assert.deepEqual(R.recordBriefs(['changed'], run), ['thanks', 'changed']);

  // The portable file carries the plan and is refused when it names someone who cannot take the bell first.
  const {portableWork, readWork} = await import('../raven/late-night/work-file.js');
  const file = portableWork({activity:'nightshift-gift', type:'gift-path', title:'Path', data:plan('afaf', ['first-night'], true)});
  assert.deepEqual(readWork(JSON.stringify(file)).data, plan('afaf', ['first-night'], true));
  const tampered = structuredClone(file); tampered.data.first = 'suha';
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

test('choose the past, hand the bell over twice, replay, keep, reopen, export and reopen the file, by touch and by keyboard', async t => {
  const base = await serve(t), route = base + 'nightshift-gift.html';
  const browser = await launch(); t.after(() => browser.close());
  const {validPlan} = await import(rulesUrl);
  const runs = [['ar', 320, 'touch'], ['en', 390, 'touch'], ['en', 1280, 'keys'], ['ar', 1280, 'keys'], ['en', 320, 'touch'], ['ar', 390, 'touch']];
  for (const [lang, width, input] of runs) await t.test(lang + ' ' + width + ' ' + input, async () => {
    const touch = input === 'touch', arabic = lang === 'ar';
    const ctx = await context(browser, {viewport:{width, height:820}, hasTouch:touch, isMobile:touch, acceptDownloads:true, reducedMotion:'reduce'});
    const page = await ctx.newPage(), problems = [];
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url + m.text()) && !fromAssistant(m)) problems.push(m.text()); });
    const press = async selector => {
      const target = page.locator(selector);
      if (touch) return target.tap();
      await target.focus();
      await page.keyboard.press(/data-(event|first|told)/.test(selector) ? 'Space' : 'Enter');
    };
    // Measured against the device width: a phone widens its layout viewport when content overflows.
    const fits = async where => assert.ok(await page.evaluate(w => innerWidth <= w + 1 && document.documentElement.scrollWidth <= w + 1, width), where + ' fits ' + width);
    const pressed = () => page.locator('[data-view=board] [aria-pressed=true]').evaluateAll(nodes => nodes.map(n => n.dataset.event || (n.dataset.first ? 'first:' + n.dataset.first : 'told:' + n.dataset.told)));
    const handOver = async (start, meanings) => {
      await press(start);
      for (const [i, meaning] of meanings.entries()) {
        await page.locator('[data-view=play][data-step="' + (i + 1) + '"]').waitFor();
        if (!touch) assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H2');
        assert.equal(await page.locator('.gift-meaning').getAttribute('data-meaning'), meaning);
        await fits('handover ' + (i + 1));
        await press(i === meanings.length - 1 ? '[data-to-result]' : '[data-next]');
      }
      await page.locator('[data-view=result]').waitFor();
    };
    const found = () => page.locator('[data-brief][data-found=true]').evaluateAll(nodes => nodes.map(n => n.dataset.brief));
    try {
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=board]').waitFor();
      assert.equal(await page.locator('html').getAttribute('dir'), arabic ? 'rtl' : 'ltr');
      assert.equal(await page.locator('h1').innerText(), arabic ? 'الهدية التي غيّرت معناها' : 'The Gift That Changed Its Meaning');
      await page.locator('.gift-photo img').evaluate(img => img.decode());
      await fits('board');
      assert.deepEqual(await pressed(), ['told:false']);

      // Nothing can be handed over until someone takes the bell first.
      await press('[data-play]');
      assert.match(await page.locator('[data-status]').innerText(), arabic ? /اختر من يأخذ الجرس أولًا/ : /Choose who takes the bell first/);

      // An old wrong and a recent kindness: it leaves Suha as an apology and reaches Afaf as thanks.
      for (const id of ['cover', 'blame']) await press('[data-event=' + id + ']');
      await press('[data-first=majid]'); await press('[data-told=true]');
      assert.deepEqual(await pressed(), ['blame', 'cover', 'first:majid', 'told:true']);
      await handOver('[data-play]', ['apology', 'thanks']);
      const result = page.locator('[data-view=result]');
      assert.equal(await result.getAttribute('data-meaning'), 'thanks');
      assert.equal(await result.getAttribute('data-changed'), 'true');
      assert.match(await page.locator('[data-view=result] h2').innerText(), arabic ? /وصل الجرس إلى عفاف شكرًا/ : /The bell reached Afaf as thanks/);
      assert.deepEqual(await page.locator('[data-handover]').evaluateAll(n => n.map(e => e.dataset.meaning)), ['apology', 'thanks']);
      assert.deepEqual(await found(), ['thanks', 'changed']);
      assert.deepEqual(await page.locator('[data-brief][data-now=true]').evaluateAll(n => n.map(e => e.dataset.brief)), ['thanks', 'changed']);
      await fits('result');

      // The other way round, kept silent: the keepsake stays with Afaf.
      await press('[data-revise]');
      await page.locator('[data-view=board]').waitFor();
      for (const id of ['cover', 'blame', 'first-night', 'shift']) await press('[data-event="' + id + '"]');
      await press('[data-first=afaf]'); await press('[data-told=false]');
      await handOver('[data-play]', ['keepsake', 'apology']);
      assert.match(await page.locator('[data-view=result]').innerText(), arabic ? /ماجد لا يعرف ما كان الجرس عند عفاف/ : /Majid doesn’t know what the bell meant to Afaf/);
      assert.deepEqual(await found(), ['thanks', 'apology', 'changed']);
      assert.deepEqual(await page.locator('[data-brief][data-now=true]').evaluateAll(n => n.map(e => e.dataset.brief)), ['apology', 'changed']);

      // Told this time, the same past reaches Majid as an apology and a keepsake of Suha.
      await press('[data-revise]');
      await press('[data-told=true]');
      await handOver('[data-play]', ['keepsake', 'apology']);
      assert.deepEqual(await found(), ['thanks', 'apology', 'keepsake', 'changed']);
      assert.match(await page.locator('.gift-briefs').innerText(), arabic ? /٤ من ٤/ : /4 of 4/);
      await page.locator('.gift-photo img').evaluate(img => img.decode());

      // Keep it, then replay the same path from the start.
      await press('[data-keep]');
      assert.ok(await page.locator('[data-keep]').isDisabled());
      const saved = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('raven.late-night.v1.piece.'))
        .map(k => JSON.parse(localStorage.getItem(k)).value).find(v => v.activity === 'nightshift-gift'));
      assert.equal(saved.type, 'gift-path'); assert.ok(validPlan(saved.data));
      assert.deepEqual(saved.data, plan('afaf', ['first-night', 'shift'], true));
      assert.ok(saved.thumbnail.startsWith('data:image/jpeg;'));
      const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('raven.late-night.v1.draft.nightshift-gift')).value);
      assert.deepEqual(draft.found, ['thanks', 'apology', 'keepsake', 'changed']);
      await handOver('[data-replay]', ['keepsake', 'apology']);
      assert.ok(await page.locator('[data-keep]').isDisabled(), 'replaying the same path keeps it saved');

      // Reloading and switching language keep the choices and the handover in place.
      await page.goto(route + '?lang=' + lang);
      await page.locator('[data-view=board]').waitFor();
      assert.deepEqual(await pressed(), ['first-night', 'shift', 'first:afaf', 'told:true']);
      await press('[data-play]'); await press('[data-next]');
      await page.locator('[data-night-language]').click();
      await page.locator('[data-view=play][data-step="2"]').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.lang), arabic ? 'en' : 'ar');
      await page.locator('[data-night-language]').click();
      await page.locator('[data-view=play][data-step="2"]').waitFor();

      await page.goto(route + '?lang=' + lang + '&piece=' + saved.id);
      await page.locator('[data-view=result][data-first=afaf]').waitFor();
      assert.ok(await page.locator('[data-keep]').isDisabled());

      // Download the path file and open it again.
      const pending = page.waitForEvent('download');
      await press('[data-export]');
      const download = await pending;
      assert.equal(download.suggestedFilename(), 'raven-gift-path.json');
      const text = await fs.readFile(await download.path(), 'utf8'), packet = JSON.parse(text);
      assert.equal(packet.format, 'raven-late-night-work'); assert.equal(packet.activity, 'nightshift-gift');
      assert.deepEqual(packet.data, saved.data);
      await press('[data-reset]');
      await page.locator('[data-view=board]').waitFor();
      assert.deepEqual(await pressed(), ['told:false']);
      await page.locator('[data-import]').setInputFiles({name:'path.json', mimeType:'application/json', buffer:Buffer.from(text)});
      await page.locator('[data-view=result][data-first=afaf]').waitFor();
      assert.match(await page.locator('[data-status]').innerText(), arabic ? /فُتح الطريق من الملف/ : /opened from the file/);
      packet.data.first = 'suha';
      await page.locator('[data-import]').setInputFiles({name:'altered.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(packet))});
      await page.locator('[data-status]').filter({hasText:arabic ? /تعذّر فتح الملف/ : /could not be opened/}).waitFor();
      assert.equal(await page.locator('[data-view=result]').getAttribute('data-first'), 'afaf');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});

test('the bell is still handed over when storage, artwork or the file module are unavailable', async t => {
  const base = await serve(t), route = base + 'nightshift-gift.html';
  const browser = await launch(); t.after(() => browser.close());
  await t.test('storage refuses every write', async () => {
    const ctx = await context(browser, {viewport:{width:1280, height:820}, acceptDownloads:true});
    try {
      const page = await ctx.newPage();
      await page.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
      await page.goto(route + '?lang=en');
      for (const selector of ['[data-event=rewind]', '[data-first=majid]']) await page.locator(selector).click();
      assert.ok(await page.getByText('Device storage is full.', {exact:false}).isVisible());
      await page.locator('[data-play]').click();
      await page.locator('[data-next]').click();
      await page.locator('[data-to-result]').click();
      await page.locator('[data-view=result][data-meaning=plain]').waitFor();
      await page.locator('[data-keep]').click();
      assert.equal(await page.locator('[data-keep]').isDisabled(), false);
      assert.match(await page.locator('[data-status]').innerText(), /download the path file/);
      const pending = page.waitForEvent('download');
      await page.locator('[data-export]').click();
      assert.equal((await pending).suggestedFilename(), 'raven-gift-path.json');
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
      await page.locator('.gift-photo.is-missing').waitFor();
      assert.match(await page.locator('.gift-photo.is-missing').innerText(), /جرس نحاسي/);
      offline = false;
      await page.locator('[data-retry]').tap();
      await page.locator('.gift-photo:not(.is-missing) img').evaluate(img => img.complete ? img.decode() : new Promise(r => img.onload = r));
      offline = true;
      for (const selector of ['[data-event=late]', '[data-first=majid]']) await page.locator(selector).tap();
      await page.locator('[data-play]').tap();
      await page.locator('[data-next]').tap();
      await page.locator('[data-to-result]').tap();
      await page.locator('[data-view=result][data-meaning=apology]').waitFor();
      await page.locator('.gift-photo.is-missing').waitFor();
      await page.locator('[data-export]').tap();
      await page.locator('[data-status]').filter({hasText:/تعذّر تجهيز ملف الطريق/}).waitFor();
      await page.locator('[data-keep]').tap();
      assert.ok(await page.locator('[data-keep]').isDisabled(), 'a path without a thumbnail can still be kept');
      assert.deepEqual(problems, []);
    } finally { await ctx.close(); }
  });
});
