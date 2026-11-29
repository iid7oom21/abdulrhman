const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

// These fixtures describe an invented browser test, never the private case pack.
// Target action submits and top-level disclosure summaries explicitly: sources
// also contain independent comparison tools that remain available for reading.
const ROOT = path.resolve(__dirname, '..');
const PLAY_PATH = '/raven/deleted-name/play/content.html';
const PENDING_KEY = 'raven_case_pending_operation_v1';
const OPENING_KEY = 'raven.case.opening.v1';
const FORBIDDEN = 'FORBIDDEN_PRIVATE_FIXTURE_SENTINEL';
const VERSION = 'fictional-browser-fixture-v1';
const SCENE_ART = '/raven/deleted-name/assets/scenes/test-safe-scene.webp';
const MATERIAL_ART = '/raven/deleted-name/assets/characters/test-safe-material.webp';
// A synthetic single-pixel PNG, not a story illustration or an author asset.
const ART_PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ioAAAAASUVORK5CYII=', 'base64');
const OPENING = { version: 'paper-opening-2026-11-05-r2', choice: 'precise', recipient: 'jonas' };
const localized = (en, ar) => ({ en, ar });
const clone = value => JSON.parse(JSON.stringify(value));
const materialOptions = [
  { value: 'fixture-letter', label: localized('Fixture letter', 'خطاب الاختبار') },
  { value: 'fixture-map', label: localized('Fixture map', 'خريطة الاختبار') },
];

function projection({ caseId = 'fictional-browser-fixture', notes = true, revision = 4, receiptPreview = false, receiptBundles = false, artwork = false } = {}) {
  const state = {
    caseId, contentVersion: VERSION, revision,
    saveStatus: 'confirmed', persistence: 'disk-file',
    scene: {
      id: 'fixture-desk', title: localized('Fixture reading desk', 'مكتب قراءة الاختبار'),
      body: localized('This invented page is a browser fixture. <img src=x onerror="window.fixtureInjected=true">', 'هذه صفحة خيالية لاختبار المتصفح. <img src=x onerror="window.fixtureInjected=true">'),
      lines: [{ speaker: localized('Fixture narrator', 'راوي الاختبار'), text: localized('Only the supplied reading is visible.', 'تظهر القراءة المعروضة فقط.') }],
    },
    materials: [
      { id: 'fixture-letter', title: materialOptions[0].label, body: localized('Invented letter for this test. ' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(8), 'خطاب خيالي لهذا الاختبار. ' + 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.repeat(8)), type: 'document', source: localized('Fictional desk', 'مكتب خيالي') },
      { id: 'fixture-map', title: materialOptions[1].label, body: localized('An invented map of two empty rooms.', 'خريطة خيالية لغرفتين فارغتين.'), type: 'map', source: localized('Fictional folder', 'مجلد خيالي') },
    ],
    actions: [
      {
        id: 'fixture-report', label: localized('Review fixture report', 'مراجعة تقرير الاختبار'),
        fields: [
          { id: 'subject', type: 'text', label: localized('Report subject', 'موضوع التقرير'), required: true, maxLength: 80 },
          { id: 'summary', type: 'textarea', label: localized('Report summary', 'ملخص التقرير'), required: true, maxLength: 800 },
          { id: 'channel', type: 'select', label: localized('Report destination', 'وجهة التقرير'), required: true, options: [{ value: 'fixture-archive', label: localized('Fictional archive', 'الأرشيف الخيالي') }, { value: 'fixture-draft', label: localized('Private draft', 'مسودة خاصة') }] },
          { id: 'sources', type: 'materialRefs', label: localized('Report sources', 'مصادر التقرير'), required: true, options: materialOptions },
        ],
        // Poisoned extras test defensive rendering and request allowlisting.
        target: FORBIDDEN, flags: { forbidden: FORBIDDEN }, effects: { forbidden: FORBIDDEN },
      },
      { id: 'fixture-advance', label: localized('Turn the fixture page', 'اقلب صفحة الاختبار') },
      ...(notes ? [{ id: 'case.note', label: localized('Add a private note', 'إضافة ملاحظة خاصة'), fields: [
        { id: 'text', type: 'textarea', label: localized('Private note text', 'نص الملاحظة الخاصة'), required: true, maxLength: 2000 },
        { id: 'sourceId', type: 'select', label: localized('Private note source', 'مصدر الملاحظة الخاصة'), required: true, options: materialOptions },
      ] }] : []),
    ],
    notes: [], captures: {}, shares: [], receipts: [], opening: null,
    forbiddenSentinel: FORBIDDEN,
  };
  if (artwork) {
    state.scene.image = SCENE_ART;
    state.scene.imageRow = 2;
    state.materials[0].image = MATERIAL_ART;
    state.materials[0].imageRow = 1;
  }
  if (receiptPreview || receiptBundles) {
    const capture = {
      actionId: 'fixture-earlier-capture', revision: 2,
      label: localized('Captured fixture correction', 'تصحيح الاختبار المسجل'),
      fields: [
        { id: 'text', type: 'textarea', label: localized('Recorded correction', 'التصحيح المسجل') },
        { id: 'sources', type: 'materialRefs', label: localized('Recorded sources', 'المصادر المسجلة') },
      ],
      values: { text: 'The exact earlier captured text.\nIt remains a player statement.', sources: ['fixture-letter'] },
    };
    state.materials.push({ id: 'fixture-unattached', title: localized('Unattached earned sheet', 'ورقة مكتسبة غير مرفقة'), body: localized('An earned sheet that is not part of this filing.', 'ورقة مكتسبة ليست ضمن هذا الإيداع.'), type: 'document', source: localized('Other fixture desk', 'مكتب اختبار آخر') });
    state.captures = {
      fixture_delivery_report: { ...clone(capture), revision: 4, values: { text: 'LATEST_ALIAS_MUST_NOT_REPLACE_REVIEW', sources: ['fixture-unattached'] } },
      'fixture_delivery_report.revision.2': clone(capture),
    };
    state.receipts = [{ id: 'fixture-receipt-original', title: localized('Earlier fixture receipt', 'إيصال اختبار سابق'), kind: 'fixture', scope: 'story-only', revision: 1 }];
    state.shares = [{ materialId: 'fixture-unattached', recipient: 'fixture-unrelated-recipient', revision: 3 }];
    state.actions.unshift({
      id: 'fixture-file-correction', label: localized('File fixture correction', 'إيداع تصحيح الاختبار'),
      receiptPreview: {
        kind: 'fixture-correction', title: localized('Fixture correction receipt', 'إيصال تصحيح الاختبار'), scope: 'story-only',
        fromCapture: 'fixture_delivery_report.revision.2', capture,
        materials: materialOptions.map(option => ({ id: option.value, title: option.label })),
        shares: [
          { materialId: 'fixture-letter', recipient: 'assessment_review' },
          { materialId: 'fixture-map', recipient: 'assessment_review' },
          { materialId: 'fixture-map', recipient: 'incident_followup' },
        ],
        relatesTo: 'fixture-receipt-original',
        target: FORBIDDEN, hiddenFutureReceipt: FORBIDDEN,
      },
      target: FORBIDDEN,
    });
    if (receiptBundles) {
      const extras = [
        [{ id: 'fixture-sketch', title: localized('Fixture sketch', 'رسم الاختبار') }],
        [1,2,3,4,5].map(index => ({ id: 'fixture-range-' + index, title: localized('Fixture range ' + index, 'نطاق الاختبار ' + index) })),
        [{ id: 'fixture-addendum', title: localized('Fixture addendum', 'ملحق الاختبار') }],
      ];
      state.materials.push(...extras.flat().map(material => ({ ...material, body: localized('Invented attachment for browser testing.', 'مرفق خيالي لاختبار المتصفح.'), source: localized('Fixture attachment folder', 'مجلد مرفقات الاختبار'), type: 'document' })));
      const original = state.actions.shift();
      const masks = receiptBundles === true ? [0,1,2,3,4,5,6,7] : receiptBundles;
      state.actions.unshift(...masks.map(mask => {
        const extra = extras.filter((_,bit) => mask & (1 << bit)).flat();
        return { id: 'fixture-package-' + 'abcdefgh'[mask], label: localized('File available fixture package ' + (mask + 1), 'أودع حزمة الاختبار المتاحة ' + (mask + 1)), receiptPreview: {
          ...clone(original.receiptPreview), materials: [...clone(original.receiptPreview.materials),...clone(extra)],
          shares: [...clone(original.receiptPreview.shares),...extra.map(material => ({ materialId: material.id, recipient: 'assessment_review' }))],
        } };
      }));
    }
  }
  return state;
}

function fixture(options = {}) {
  const api = {
    state: projection(options), requests: [], mutations: 0, seen: new Map(),
    failures: [...(options.failures || [])], started: !options.requireStart,
    holdState: null, heldState: null, holdAction: false, heldAction: null,
    artRequests: [], artModes: new Map([[SCENE_ART, 'fail'], [MATERIAL_ART, 'fail']]), heldArt: [],
  };
  const json = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  function apply(body) {
    if (api.seen.has(body.id)) return clone(api.seen.get(body.id));
    api.mutations += 1;
    api.state.revision += 1;
    const preview = api.state.actions.find(action => action.id === body.actionId)?.receiptPreview;
    if (preview) {
      api.state.captures[preview.fromCapture] = clone(preview.capture);
      api.state.shares.push(...preview.shares.map(share => ({ ...share, revision: api.state.revision })));
      api.state.receipts.push({ id: 'fixture-receipt-' + api.state.revision, kind: preview.kind, title: preview.title, scope: 'story-only', fromCapture: preview.fromCapture, relatesTo: preview.relatesTo, revision: api.state.revision });
    } else if (body.actionId === 'case.note') {
      api.state.notes.push({ id: 'fixture-note-' + api.state.revision, text: body.values.text, sourceId: body.values.sourceId });
    } else {
      api.state.scene.title = localized('Fixture report recorded', 'تم تسجيل تقرير الاختبار');
      api.state.captures.fixture_report = { values: clone(body.values), actionId: body.actionId, revision: api.state.revision };
      api.state.receipts.push({ id: 'fixture-receipt-' + api.state.revision, kind: 'fixture', title: localized('Fictional receipt', 'إيصال خيالي'), scope: 'story-only', fromCapture: 'fixture_report', revision: api.state.revision });
    }
    const saved = clone(api.state);
    api.seen.set(body.id, saved);
    return saved;
  }
  api.server = http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://fixture.local').pathname;
    if (api.artModes.has(pathname)) {
      api.artRequests.push(req.url);
      const sendArt = mode => {
        if (res.destroyed || res.writableEnded) return;
        res.writeHead(mode === 'success' ? 200 : 503, { 'Content-Type': mode === 'success' ? 'image/png' : 'text/plain', 'Cache-Control': 'no-store' });
        res.end(mode === 'success' ? ART_PIXEL : 'Synthetic image unavailable');
      };
      const mode = api.artModes.get(pathname);
      if (mode === 'hold') api.heldArt.push({ pathname, url: req.url, release: (result = 'success') => sendArt(result) });
      else sendArt(mode);
      return;
    }
    if (pathname.startsWith('/api/')) {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      let body = null;
      try { body = raw ? JSON.parse(raw) : null; } catch { return json(res, 400, { error: 'invalid_json' }); }
      api.requests.push({ method: req.method, pathname, body });
      if (pathname === '/api/case/config') {
        if (options.unavailable === '404') { res.writeHead(404, { 'Content-Type': 'text/html' }); res.end('<!doctype html><title>Static Pages</title>'); return; }
        return json(res, 200, { enabled: options.unavailable !== 'disabled', caseId: api.state.caseId, contentVersion: VERSION, locales: ['ar', 'en'], defaultLocale: 'ar', scope: 'written-story', persistence: 'disk-file' });
      }
      if (pathname === '/api/case/resume-summary' && req.method === 'GET') {
        if (!api.started) return json(res,401,{error:'session_unavailable'});
        const {caseId,contentVersion,persistence,saveStatus} = api.state;
        return json(res,200,{schemaVersion:1,caseId,contentVersion,resumable:saveStatus === 'confirmed',persistence,saveStatus});
      }
      if (pathname === '/api/case/state') {
        if (!api.started) return json(res, 401, { error: 'no_session' });
        if (api.holdState) {
          const held = api.holdState;
          api.holdState = null;
          api.heldState = { release: () => json(res, 200, held) };
          return;
        }
        return json(res, 200, api.state);
      }
      if (pathname === '/api/case/start' && req.method === 'POST') {
        api.started = true;
        return json(res, 200, api.state);
      }
      if (pathname === '/api/case/actions' && req.method === 'POST') {
        const failure = api.failures.shift();
        if (failure === '503') return json(res, 503, { error: 'storage_unavailable' });
        if (failure === '409') return json(res, 409, { error: 'stale_revision' });
        if (!api.seen.has(body.id) && body.revision !== api.state.revision) return json(res, 409, { error: 'revision_conflict' });
        const result = apply(body);
        if (api.holdAction) {
          api.holdAction = false;
          api.heldAction = { result, release: () => json(res, 200, result) };
          return;
        }
        if (failure === 'network') {
          // Deliver headers before dropping the body. A socket closed before
          // headers may be transparently retried by Chromium itself.
          res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': '100000' });
          res.write('{"incomplete":');
          setTimeout(() => res.destroy(), 20);
          return;
        }
        return json(res, 200, result);
      }
      if (pathname === '/api/case/export') {
        const { forbiddenSentinel, actions, ...earned } = api.state;
        return json(res, 200, { schemaVersion: 1, ...earned });
      }
      return json(res, 404, { error: 'unknown_fixture_endpoint' });
    }
    let file;
    try { file = path.resolve(ROOT, '.' + decodeURIComponent(pathname.endsWith('/') ? pathname + 'index.html' : pathname)); }
    catch { res.writeHead(400); res.end(); return; }
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return api;
}

async function eventually(predicate, message) {
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    if (await predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  assert.fail(message);
}

const actionRequests = api => api.requests.filter(item => item.pathname === '/api/case/actions');
const startRequests = api => api.requests.filter(item => item.pathname === '/api/case/start');

async function textIncludes(page, selector, text) {
  await page.waitForFunction(({ selector, text }) => document.querySelector(selector)?.textContent.includes(text), { selector, text });
}

async function noOverflow(page, width = 320) {
  const result = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
  assert.equal(result.width, width, `the actual browser viewport is ${width} CSS pixels`);
  assert.ok(result.document <= width + 1 && result.body <= width + 1, 'no horizontal overflow: ' + JSON.stringify(result));
}

async function english(page) {
  await page.locator('#language-en').click();
  await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr');
}

async function ready(page) {
  await page.locator('#case-app').waitFor({ state: 'visible' });
  await textIncludes(page, '#scene-title', 'مكتب قراءة الاختبار');
}

async function reportReview(page) {
  await english(page);
  const form = page.locator('form[data-action-id="fixture-report"]');
  await form.getByLabel('Report subject', { exact: true }).fill('An invented browser report');
  await form.getByLabel('Report summary', { exact: true }).fill('My statement is a test, not an established fact.');
  await form.getByLabel('Report destination', { exact: true }).selectOption('fixture-archive');
  const sources = form.locator('input[type="checkbox"][value="fixture-letter"]');
  if (await sources.count()) await sources.check();
  else await form.getByLabel('Report sources', { exact: true }).selectOption(['fixture-letter']);
  await form.locator('button[type="submit"]').click();
  await page.locator('#review-panel').waitFor({ state: 'visible' });
}

async function chooseBundle(form, action) {
  const select = form.locator('select');
  if (await select.count()) {await select.selectOption(action.id);return;}
  const ids = new Set(action.receiptPreview.materials.map(material => material.id));
  for (const card of await form.locator('[data-attachment-card="optional"]').all()) {
    const members = await card.locator('.attachment-members a').evaluateAll(links => links.map(link => decodeURIComponent(link.hash.slice('#material-'.length))));
    await card.locator('input[data-attachment-group]').setChecked(members.every(id => ids.has(id)));
  }
  assert.equal(await form.getAttribute('data-action-id'),action.id,'attachment selection resolves to the original projected action');
}

function assertActionRequest(request, actionId, revision) {
  assert.deepEqual(Object.keys(request.body).sort(), ['actionId', 'contentVersion', 'id', 'revision', 'values']);
  assert.equal(request.method, 'POST');
  assert.equal(request.body.actionId, actionId);
  assert.equal(request.body.contentVersion, VERSION);
  assert.equal(request.body.revision, revision);
  assert.equal(typeof request.body.id, 'string');
  assert.ok(request.body.id.length >= 8, 'an operation has a stable nonempty identifier');
  assert.doesNotMatch(JSON.stringify(request.body), new RegExp(FORBIDDEN));
}

test('case play browser: fictional API, bilingual mobile reading, explicit actions and reliable retries', { timeout: 120000 }, async t => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  t.after(() => browser.close());

  async function check(options, run) {
    const api = fixture(options);
    await new Promise(resolve => api.server.listen(0, '127.0.0.1', resolve));
    const context = await browser.newContext({ viewport: { width: options.width || 320, height: 720 }, acceptDownloads: true });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    if (options.controlledClock) await page.clock.install();
    await page.addInitScript(({ opening, openingRaw }) => {
      if (localStorage.getItem('fixture_unrelated_preference') === null) localStorage.setItem('fixture_unrelated_preference', 'keep-local');
      if (sessionStorage.getItem('fixture_unrelated_session') === null) sessionStorage.setItem('fixture_unrelated_session', 'keep-session');
      if (localStorage.getItem('raven_music_cinematic_v1') === null) localStorage.setItem('raven_music_cinematic_v1', 'off');
      if (opening !== undefined) sessionStorage.setItem('raven.case.opening.v1', JSON.stringify(opening));
      if (openingRaw !== undefined) sessionStorage.setItem('raven.case.opening.v1', openingRaw);
    }, { opening: options.opening, openingRaw: options.openingRaw });
    try {
      await page.goto(`http://127.0.0.1:${api.server.address().port}${PLAY_PATH}`);
      await run(page, api);
      assert.deepEqual(pageErrors, [], 'the production UI raises no uncaught browser errors');
      assert.deepEqual(await page.evaluate(() => [localStorage.getItem('fixture_unrelated_preference'), sessionStorage.getItem('fixture_unrelated_session'), localStorage.getItem('raven_music_cinematic_v1')]), ['keep-local', 'keep-session', 'off']);
      const playerContent = await page.locator('#site-content').count() ? page.frameLocator('#site-content') : page;
      assert.equal(await playerContent.locator('audio').count(), 0, 'play does not add another audio player');
      assert.doesNotMatch(await page.locator('body').innerText(), new RegExp(FORBIDDEN));
    } finally {
      await context.close();
      api.server.closeAllConnections();
      await new Promise(resolve => api.server.close(resolve));
    }
  }

  await t.test('failed scene artwork keeps reading and actions available, with explicit recovery', () => check({ artwork: true }, async (page, api) => {
    await ready(page);
    const scene = page.locator('#scene-art .case-art');
    await scene.locator('.case-art-retry').waitFor({ state: 'visible' });
    assert.equal(await scene.locator('.case-art-image').isVisible(), false);
    assert.match(await scene.locator('.case-art-status[role="status"]').innerText(), /صورة/);
    assert.equal(await page.locator('form[data-action-id="fixture-report"]').isVisible(), true);
    assert.equal(api.artRequests.filter(url => url.startsWith(SCENE_ART)).length, 1);
    assert.equal(actionRequests(api).length, 0);
  }));
  const artCount = (api, image) => api.artRequests.filter(url => url.split('?')[0] === image).length;
  async function restoredArt(figure, row) {
    await eventually(() => figure.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), 'the requested illustration did not decode');
    assert.equal(await figure.locator('.case-art-image').isVisible(), true, 'a successful retry restores the frame');
    assert.equal(await figure.locator('.case-art-image').evaluate(frame => frame.style.getPropertyValue('--image-top')), `${row * -100}%`, 'the original atlas crop remains intact');
    assert.equal(await figure.locator('.case-art-image').evaluate(frame => frame.classList.contains('case-art-atlas')), true);
  }
  function unchangedByArt(api, before) {
    assert.deepEqual(api.state, before, 'image retries do not change the projected scene, revision, captures or receipts');
    assert.equal(actionRequests(api).length, 0, 'illustration recovery never submits an engine action');
    assert.equal(startRequests(api).length, 0, 'illustration recovery never starts another session');
    assert.equal(api.mutations, 0);
  }

  for (const width of [320, 390]) for (const locale of ['ar', 'en']) {
    await t.test(`artwork recovery at ${width}px ${locale} retains text, crop, keyboard focus and unsent draft`, () => check({ artwork: true, width }, async (page, api) => {
      await ready(page);
      const scene = page.locator('#scene-art .case-art');
      await scene.locator('.case-art-retry').waitFor({ state: 'visible' });
      if (locale === 'en') await english(page);
      const material = page.locator('#material-fixture-letter');
      await material.locator(':scope > summary').click();
      await material.locator('.case-art').scrollIntoViewIfNeeded();
      await material.locator('.case-art-retry').waitFor({ state: 'visible' });
      for (const figure of [scene, material.locator('.case-art')]) {
        assert.equal(await figure.locator('.case-art-image').isVisible(), false);
        assert.match(await figure.locator('.case-art-status[role="status"]').innerText(), locale === 'ar' ? /صورة/ : /illustration|image/i);
        const bounds = await figure.locator('.case-art-retry').boundingBox();
        assert.ok(bounds.height >= 44, 'retry remains a touch-size control');
      }
      assert.match(await material.locator('.material-text').innerText(), locale === 'ar' ? /خطاب خيالي/ : /Invented letter/);
      assert.match(await page.locator('#scene-body').innerText(), locale === 'ar' ? /صفحة خيالية/ : /invented page/);
      assert.equal(artCount(api, SCENE_ART), 1, 'language changes do not automatically retry failed artwork');
      assert.equal(artCount(api, MATERIAL_ART), 1);
      const draft = page.locator('form[data-action-id="fixture-report"] textarea');
      await draft.fill('Unsubmitted fixture draft retained through illustration recovery.');
      if (process.env.RAVEN_CASE_ART_OUTPUT && ((width === 320 && locale === 'ar') || (width === 390 && locale === 'en'))) {
        fs.mkdirSync(process.env.RAVEN_CASE_ART_OUTPUT, { recursive: true, mode: 0o700 });
        await page.screenshot({ path: path.join(process.env.RAVEN_CASE_ART_OUTPUT, `failed-art-${width}-${locale}.png`), fullPage: true });
      }
      const before = clone(api.state);
      for (const [figure, image, row] of [[scene, SCENE_ART, 2], [material.locator('.case-art'), MATERIAL_ART, 1]]) {
        api.artModes.set(image, 'success');
        const retry = figure.locator('.case-art-retry');
        await retry.focus();
        await page.keyboard.press('Enter');
        await restoredArt(figure, row);
        assert.equal(await figure.locator('figcaption').evaluate(caption => document.activeElement === caption && caption.getClientRects().length > 0), true, 'successful keyboard retry moves focus to its visible caption');
        assert.equal(artCount(api, image), 2, 'one explicit retry creates one image request');
      }
      await page.locator(locale === 'ar' ? '#language-en' : '#language-ar').evaluate(button => button.click());
      await restoredArt(scene, 2);
      await restoredArt(material.locator('.case-art'), 1);
      assert.equal(await material.locator('.case-art figcaption').evaluate(caption => document.activeElement === caption), true, 'a language render preserves focused recovery captions when the language control did not take focus');
      assert.equal(artCount(api, SCENE_ART), 2, 'changing language retains the loaded scene image');
      assert.equal(artCount(api, MATERIAL_ART), 2, 'changing language retains the loaded material image');
      assert.equal(await draft.inputValue(), 'Unsubmitted fixture draft retained through illustration recovery.');
      await noOverflow(page, width);
      unchangedByArt(api, before);
    }));
  }

  await t.test('pending artwork retry has a bounded deadline, guards repeat clicks and ignores superseded responses', () => check({ artwork: true, controlledClock: true }, async (page, api) => {
    await ready(page);
    const scene = page.locator('#scene-art .case-art'), retry = scene.locator('.case-art-retry');
    await retry.waitFor({ state: 'visible' });
    const before = clone(api.state);
    api.artModes.set(SCENE_ART, 'hold');
    await retry.focus();
    await retry.evaluate(button => { button.click(); button.click(); button.click(); });
    await eventually(() => api.heldArt.length === 1, 'one held image request was not received');
    assert.equal(await retry.getAttribute('aria-disabled'), 'true');
    assert.equal(artCount(api, SCENE_ART), 2, 'repeated clicks cannot issue concurrent retries');
    await page.clock.fastForward(20001);
    await eventually(async () => await retry.getAttribute('aria-disabled') !== 'true', 'the retry deadline did not restore an available retry');
    assert.match(await scene.locator('.case-art-status[role="status"]').innerText(), /وقتًا|وقتاً|أطول/);
    assert.equal(await scene.locator('.case-art-image').isVisible(), false);
    await page.clock.fastForward(60000);
    assert.equal(artCount(api, SCENE_ART), 2, 'timeout never schedules an automatic retry');
    api.artModes.set(SCENE_ART, 'fail');
    await retry.evaluate(button => button.click());
    await eventually(async () => artCount(api, SCENE_ART) === 3 && await retry.getAttribute('aria-disabled') !== 'true', 'a new explicit attempt did not finish');
    const draft = page.locator('form[data-action-id="fixture-report"] textarea');
    await draft.fill('Draft survives a late, superseded illustration.');
    await draft.focus();
    api.heldArt[0].release('success');
    await page.waitForTimeout(100);
    assert.equal(await scene.locator('.case-art-image').isVisible(), false, 'success from the superseded attempt cannot restore the failed current attempt');
    assert.equal(await draft.evaluate(input => input === document.activeElement), true, 'a superseded result cannot steal focus');
    api.artModes.set(SCENE_ART, 'success');
    await retry.evaluate(button => button.click());
    await restoredArt(scene, 2);
    assert.equal(await draft.evaluate(input => input === document.activeElement), true, 'a programmatic retry does not move focus from another control');
    assert.equal(await draft.inputValue(), 'Draft survives a late, superseded illustration.');
    assert.equal(artCount(api, SCENE_ART), 4);
    unchangedByArt(api, before);
  }));

  await t.test('language changes keep an in-flight image request and removed artwork cannot return on a stale response', () => check({ artwork: true }, async (page, api) => {
    await ready(page);
    const scene = page.locator('#scene-art .case-art'), retry = scene.locator('.case-art-retry');
    await retry.waitFor({ state: 'visible' });
    api.artModes.set(SCENE_ART, 'hold');
    await retry.click();
    await eventually(() => api.heldArt.length === 1, 'pending retry was not observed');
    await english(page);
    assert.equal(await retry.getAttribute('aria-disabled'), 'true');
    assert.equal(artCount(api, SCENE_ART), 2, 'a language render reuses the in-flight image');
    assert.equal(await page.locator('#language-en').evaluate(button => button === document.activeElement), true);
    delete api.state.scene.image;
    const before = clone(api.state);
    await page.locator('#state-refresh').click();
    await scene.waitFor({ state: 'detached' });
    const draft = page.locator('form[data-action-id="fixture-report"] textarea');
    await draft.fill('A newer view is still usable.');
    await draft.focus();
    api.heldArt[0].release('success');
    await page.waitForTimeout(100);
    assert.equal(await page.locator('#scene-art .case-art').count(), 0, 'removed artwork is not resurrected by an old load');
    assert.equal(await draft.evaluate(input => input === document.activeElement), true);
    assert.equal(await draft.inputValue(), 'A newer view is still usable.');
    assert.equal(artCount(api, SCENE_ART), 2);
    unchangedByArt(api, before);
  }));

  await t.test('unsafe or unsupported artwork URLs never become images or network requests', () => check({}, async (page, api) => {
    await ready(page);
    const unsafe = ['https://invalid.example/author-secret.webp', 'data:image/svg+xml,<svg onload="alert(1)"></svg>', '/raven/deleted-name/assets/scenes/../../secret.webp', '/raven/deleted-name/assets/scenes/bad.svg'];
    const foreignRequests = [];
    await page.route('https://invalid.example/**', route => { foreignRequests.push(route.request().url()); return route.abort(); });
    for (const url of unsafe) {
      api.state.scene.image = url;
      api.state.materials[0].image = url;
      const count = api.requests.filter(request => request.pathname === '/api/case/state').length;
      await page.locator('#state-refresh').click();
      await eventually(() => api.requests.filter(request => request.pathname === '/api/case/state').length > count, 'refresh did not request the updated fixture');
      await page.waitForFunction(() => !document.querySelector('#state-refresh').disabled);
      assert.equal(await page.locator('.case-art').count(), 0, 'the URL allowlist excludes ' + url);
    }
    assert.deepEqual(foreignRequests, []);
    assert.equal(api.artRequests.length, 0);
    assert.equal(actionRequests(api).length, 0);
    assert.equal(api.state.revision, 4);
  }));
  if (process.env.RAVEN_CASE_ART_ONLY === '1') return;

  for (const unavailable of ['404', 'disabled']) {
    await t.test(`static availability ${unavailable} has no simulated start or completion`, () => check({ unavailable }, async (page, api) => {
      await eventually(() => api.requests.some(item => item.pathname === '/api/case/config'), 'config was not requested');
      await page.waitForFunction(() => !/جارٍ التحقق/.test(document.querySelector('#connection-title').textContent));
      assert.equal(await page.locator('#case-app').isVisible(), false);
      assert.equal(await page.locator('#case-start').count(), 0);
      assert.equal(await page.locator('#case-link').isVisible(), true, 'unavailable service still offers a reading/back link');
      await english(page);
      assert.match(await page.locator('#connection').innerText(), /unavailable|not available|server|written opening/i);
      assert.equal(startRequests(api).length, 0);
      assert.equal(actionRequests(api).length, 0);
      await noOverflow(page);
    }));
  }

  await t.test('enabled config and 401 offer explicit start; reload resumes without another start', () => check({ requireStart: true }, async (page, api) => {
    await page.locator('#case-start').waitFor({ state: 'visible' });
    assert.equal(startRequests(api).length, 0);
    await page.locator('#case-start').focus();
    await page.keyboard.press('Enter');
    await ready(page);
    assert.equal(startRequests(api).length, 1);
    assert.deepEqual(startRequests(api)[0].body, { contentVersion: VERSION });
    await page.reload();
    await ready(page);
    assert.equal(startRequests(api).length, 1, 'existing progress is read rather than restarted');
    await noOverflow(page);
  }));

  for (const importOpening of [true, false]) {
    await t.test(`the declared local opening is reviewed and ${importOpening ? 'imported only by explicit start' : 'can be omitted explicitly'}`, () => check({ requireStart: true, opening: OPENING }, async (page, api) => {
      await page.locator('#opening-summary').waitFor({ state: 'visible' });
      assert.equal(startRequests(api).length, 0);
      await noOverflow(page);
      await english(page);
      await textIncludes(page, '#opening-summary', 'Precise clarification');
      await textIncludes(page, '#opening-summary', 'Jonas');
      assert.match(await page.locator('#opening-summary').innerText(), /local opening choice, not proof of earlier delivery/i);
      assert.equal(startRequests(api).length, 0);
      await page.locator(importOpening ? '#case-start' : '#case-start-without-opening').click();
      await textIncludes(page, '#scene-title', 'Fixture reading desk');
      assert.equal(startRequests(api).length, 1);
      assert.deepEqual(startRequests(api)[0].body, { contentVersion: VERSION, ...(importOpening ? { opening: OPENING } : {}) });
      assert.deepEqual(JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), OPENING_KEY)), OPENING);
      await noOverflow(page);
    }));
  }

  const invalidOpenings = [
    ['unknown fields', { opening: { ...OPENING, materials: [FORBIDDEN] } }],
    ['invalid version', { opening: { ...OPENING, version: 'fictional-obsolete-opening' } }],
    ['invalid choice', { opening: { ...OPENING, choice: 'fictional-unknown-choice' } }],
    ['invalid recipient combination', { opening: { ...OPENING, choice: 'wait', recipient: 'jonas' } }],
    ['malformed saved JSON', { openingRaw: '{fictional broken opening' }],
  ];
  for (const [reason, storage] of invalidOpenings) {
    await t.test(`opening ${reason} is not imported and its original local value is preserved`, () => check({ requireStart: true, ...storage }, async (page, api) => {
      await page.locator('#opening-warning').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#opening-summary').count(), 0);
      assert.equal(startRequests(api).length, 0);
      await page.locator('#case-start').click();
      await ready(page);
      assert.deepEqual(startRequests(api)[0].body, { contentVersion: VERSION });
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), OPENING_KEY), storage.openingRaw ?? JSON.stringify(storage.opening));
    }));
  }

  await t.test('an existing server session resumes without importing local opening knowledge', () => check({ opening: { ...OPENING, materials: [FORBIDDEN] } }, async (page, api) => {
    await ready(page);
    assert.equal(await page.locator('#opening-summary').count(), 0);
    assert.equal(await page.locator('#opening-warning').count(), 0);
    assert.equal(startRequests(api).length, 0);
    assert.equal(actionRequests(api).length, 0);
    assert.deepEqual(JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), OPENING_KEY)), { ...OPENING, materials: [FORBIDDEN] });
  }));

  await t.test('returning from the lab reads the existing server session without importing an opening or private lab state', () => check({ requireStart:true, opening:OPENING }, async (page, api) => {
    await page.locator('#opening-summary').waitFor();
    await page.goto(new URL('/raven/investigation-lab/',page.url()).href);
    const player = page.frameLocator('#site-content');
    await player.locator('#case-start').waitFor();
    assert.equal(await player.locator('#opening-summary,#case-start-without-opening').count(),0);
    await player.locator('#case-start').click();
    await player.locator('#lab-workbench:not([hidden])').waitFor();
    assert.deepEqual(startRequests(api).map(request => request.body),[{contentVersion:VERSION}]);
    await page.evaluate(() => sessionStorage.setItem('raven_lab_pending_operation_v1','unrelated lab record'));
    api.state.scene.title = localized('Current fixture session','جلسة الاختبار الحالية');
    const readsBeforeReturn = api.requests.filter(r => r.pathname === '/api/case/state').length;
    await player.locator('#case-link').click();
    await player.locator('#scene-title').getByText('جلسة الاختبار الحالية',{exact:true}).waitFor();
    assert.equal(await player.locator('#opening-summary,#pending-download,#operation-retry').count(),0);
    assert.equal(api.requests.filter(r => r.pathname === '/api/case/state').length,readsBeforeReturn + 1);
    assert.equal(startRequests(api).length,1);assert.equal(actionRequests(api).length,0);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('raven_lab_pending_operation_v1')),'unrelated lab record');
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key),OPENING_KEY),JSON.stringify(OPENING));
  }));

  await t.test('home reads only resume availability and keeps private content off both case entry links', () => check({caseId:'deleted-name'}, async (page, api) => {
    await ready(page);
    const sentinel = 'PRIVATE_FIXTURE_FOR_HOME';
    api.state.notes = [{text:sentinel + '_NOTE'}];
    api.state.materials[0].title = localized(sentinel + '_SOURCE',sentinel + '_SOURCE');
    const pending = {id:'fixture-home-pending',revision:api.state.revision,contentVersion:VERSION,actionId:'fixture-report',values:{subject:sentinel + '_UNCONFIRMED'}};
    await page.evaluate(({key,pending}) => {
      sessionStorage.setItem(key,JSON.stringify(pending));
      sessionStorage.setItem('raven_studio_ident_v1','1');
    },{key:PENDING_KEY,pending});
    const before = api.requests.length;
    const origin = new URL(page.url()).origin;
    await page.route('**/*',route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.locator('#home-link').click();
    const home = page.frameLocator('#site-content');
    const enter = home.locator('#rvnHeroEnterDeletedName');
    await enter.waitFor();
    await home.locator('#rvnCaseResume').waitFor();
    assert.equal(await home.locator('#rvnCaseResumeStatus').innerText(),'الجلسة متاحة للمتابعة.');
    assert.equal(new URL(await home.locator('#rvnCaseResumeLink').getAttribute('href'),page.url()).pathname,'/raven/deleted-name/play/');
    assert.ok(!(await home.locator('body').innerText()).includes(sentinel));
    assert.ok(!(await page.locator('body').innerText()).includes(sentinel));
    assert.deepEqual(api.requests.slice(before),[{method:'GET',pathname:'/api/case/resume-summary',body:null}]);
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),PENDING_KEY),JSON.stringify(pending));
    await enter.click();await home.locator('#hook').waitFor({state:'attached'});
    assert.equal(new URL(page.url()).pathname,'/raven/deleted-name/');
    assert.ok(!(await home.locator('body').innerText()).includes(sentinel));
    assert.equal(startRequests(api).length,0);assert.equal(actionRequests(api).length,0);
  }));

  await t.test('320px Arabic and English render earned reading, comparison, safe text, focus and live status', () => check({}, async (page, api) => {
    await ready(page);
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    await textIncludes(page, '#scene-body', 'راوي الاختبار');
    assert.match(await page.locator('#scene-body').textContent(), /<img src=x/);
    assert.equal(await page.evaluate(() => window.fixtureInjected), undefined);
    assert.equal(await page.locator('#scene-body img').count(), 0);
    await page.locator('#comparison > summary').click();
    await page.locator('#compare-a').selectOption('fixture-letter');
    await page.locator('#compare-b').selectOption('fixture-map');
    await textIncludes(page, '#comparison-body', 'خريطة الاختبار');
    await noOverflow(page);
    await english(page);
    await textIncludes(page, '#scene-title', 'Fixture reading desk');
    await textIncludes(page, '#materials-list', 'Fixture letter');
    await textIncludes(page, '#comparison-body', 'Fixture map');
    assert.equal(await page.locator('#announcement').getAttribute('role'), 'status');
    assert.equal(await page.locator('#announcement').getAttribute('aria-live'), 'polite');
    await noOverflow(page);
    assert.equal(actionRequests(api).length, 0, 'changing the display language is not a story action');
  }));

  await t.test('generic field values are reviewed before POST; only projected action input is sent', () => check({}, async (page, api) => {
    await ready(page);
    await reportReview(page);
    assert.equal(actionRequests(api).length, 0);
    await textIncludes(page, '#review-panel', 'An invented browser report');
    await textIncludes(page, '#review-panel', 'My statement is a test');
    await textIncludes(page, '#review-panel', 'Fictional archive');
    await textIncludes(page, '#review-panel', 'Fixture letter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'review-title');
    await noOverflow(page);
    await page.locator('#review-confirm').focus();
    await page.keyboard.press('Enter');
    await textIncludes(page, '#scene-title', 'Fixture report recorded');
    assert.equal(actionRequests(api).length, 1);
    assertActionRequest(actionRequests(api)[0], 'fixture-report', 4);
    assert.deepEqual(actionRequests(api)[0].body.values, { subject: 'An invented browser report', summary: 'My statement is a test, not an established fact.', channel: 'fixture-archive', sources: ['fixture-letter'] });
    assert.equal(await page.evaluate(() => document.activeElement.id), 'scene-title');
    assert.ok((await page.locator('#announcement').textContent()).trim(), 'completed transitions announce their result');
    await textIncludes(page, '#receipts-body', 'Fictional receipt');
    assert.match(await page.locator('#receipts-panel').innerText(), /story|fictional/i);
    await page.locator('#language-ar').click();
    await textIncludes(page, '#scene-title', 'تم تسجيل تقرير الاختبار');
    await english(page);
    assert.equal(actionRequests(api).length, 1);
    await noOverflow(page);
  }));

  await t.test('receipt review shows the exact captured correction, recipients and earned attachments before confirmation in both languages', () => check({ receiptPreview: true }, async (page, api) => {
    await ready(page);
    const before = clone(api.state), preview = clone(api.state.actions[0].receiptPreview);
    const action = page.locator('form[data-action-id="fixture-file-correction"] button[type="submit"]');
    await action.focus();await page.keyboard.press('Enter');
    await page.locator('#review-panel').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(() => document.activeElement.id), 'review-title');
    assert.equal(actionRequests(api).length, 0);
    await textIncludes(page, '.receipt-preview', 'التصحيح المسجل');
    await textIncludes(page, '.receipt-preview', 'نسخة الجلسة: 2');
    await textIncludes(page, '.receipt-preview', 'الجهة التي أصدرت التقييم');
    await textIncludes(page, '.receipt-preview', 'الجهة المتابعة لواقعة المكتبة');
    await noOverflow(page);
    await english(page);
    await textIncludes(page, '.receipt-capture', preview.capture.values.text);
    await textIncludes(page, '.receipt-capture', 'Session revision: 2');
    await textIncludes(page, '.receipt-preview', 'The organization that issued the assessment');
    await textIncludes(page, '.receipt-preview', 'The organization following up the library incident');
    assert.doesNotMatch(await page.locator('.receipt-preview').innerText(), /LATEST_ALIAS_MUST_NOT_REPLACE_REVIEW|Unattached earned sheet|fixture-unrelated-recipient|fixture-receipt-5/);
    assert.deepEqual(await page.locator('.receipt-attachments > li a[href^="#material-"]').evaluateAll(links => links.map(link => [link.textContent, link.getAttribute('href')])), [['Fixture letter', '#material-fixture-letter'], ['Fixture map', '#material-fixture-map']]);
    await textIncludes(page, '.receipt-attachments', 'Source: Fictional desk');
    await textIncludes(page, '.receipt-attachments', 'Source: Fictional folder');
    assert.equal(await page.locator('.receipt-attachments>li').nth(0).innerText().then(text => text.includes('The organization following up the library incident')), false, 'each attachment shows only its actual recipients');
    await page.locator('.receipt-attachments a[href="#material-fixture-map"]').focus();await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'material-fixture-map');
    assert.equal(await page.locator('#material-fixture-map').evaluate(node => node.open), true);
    await page.locator('.receipt-preview a[href="#receipt-fixture-receipt-original"]').focus();await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'receipt-fixture-receipt-original');
    assert.deepEqual(api.state, before, 'reading the capture and source or related receipt links cannot mutate the case');
    await page.setViewportSize({ width: 390, height: 844 });await noOverflow(page, 390);
    await page.locator('#language-ar').click();await noOverflow(page, 390);
    await english(page);
    await page.locator('#review-confirm').focus();await page.keyboard.press('Enter');
    await page.locator('#review-panel').waitFor({ state: 'hidden' });
    await eventually(() => api.mutations === 1, 'confirmation did not file the reviewed receipt');
    assert.equal(actionRequests(api).length, 1);
    assertActionRequest(actionRequests(api)[0], 'fixture-file-correction', before.revision);
    assert.deepEqual(actionRequests(api)[0].body.values, {}, 'preview metadata and captured text are never sent back as action authority');
    const receipt = api.state.receipts.at(-1);
    assert.equal(receipt.fromCapture, preview.fromCapture);
    assert.equal(receipt.relatesTo, preview.relatesTo);
    assert.deepEqual(api.state.captures[receipt.fromCapture], preview.capture, 'the confirmed receipt uses exactly the reviewed capture');
    assert.deepEqual(api.state.shares.slice(before.shares.length).map(({ revision, ...share }) => share), preview.shares, 'the receipt shares exactly the reviewed materials with the reviewed recipients');
    await page.locator('#receipt-' + receipt.id + ' a').click();
    const focused = await page.evaluate(() => document.activeElement.textContent);
    assert.match(focused, /The exact earlier captured text/);
    assert.doesNotMatch(focused, /LATEST_ALIAS_MUST_NOT_REPLACE_REVIEW/);
  }));

  await t.test('cancelling receipt review preserves local drafts and does not create a pending operation or receipt', () => check({ receiptPreview: true }, async (page, api) => {
    await ready(page);await english(page);
    const draft = page.locator('form[data-action-id="fixture-report"]').getByLabel('Report summary', { exact: true });
    await draft.fill('Unsubmitted local draft survives receipt review.');
    const before = clone(api.state);
    await page.locator('form[data-action-id="fixture-file-correction"] button[type="submit"]').click();
    await page.locator('#language-ar').click();
    await page.locator('#review-edit').focus();await page.keyboard.press('Enter');
    assert.equal(await page.locator('#review-panel').isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'bundle-fixture-file-correction:review');
    await english(page);
    assert.equal(await draft.inputValue(), 'Unsubmitted local draft survives receipt review.');
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), null);
    assert.equal(actionRequests(api).length, 0);
    assert.deepEqual(api.state, before);
    await page.locator('form[data-action-id="fixture-advance"] button[type="submit"]').click();
    await eventually(() => actionRequests(api).length === 1, 'ordinary no-field actions should still submit directly');
    assert.equal(await page.locator('#review-panel').isVisible(), false);
    assertActionRequest(actionRequests(api)[0], 'fixture-advance', before.revision);
  }));

  await t.test('changed case state rejects an old receipt review and refresh requires reviewing the new snapshot', () => check({ receiptPreview: true }, async (page, api) => {
    await ready(page);await english(page);
    await page.locator('form[data-action-id="fixture-file-correction"] button[type="submit"]').click();
    api.state.revision += 1;
    const next = api.state.actions[0].receiptPreview;
    next.capture.revision = api.state.revision;
    next.capture.values.text = 'Changed correction that needs a fresh review.';
    next.fromCapture = 'fixture_delivery_report.revision.' + api.state.revision;
    await page.locator('#review-confirm').click();
    await textIncludes(page, '#connection-message', 'case state changed');
    assert.equal(api.mutations, 0);
    assert.equal(api.state.receipts.length, 1);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), null, 'a rejected stale review is not retried as an uncertain operation');
    assert.equal(actionRequests(api)[0].body.revision, 4);
    await page.locator('#state-refresh').click();
    await page.waitForFunction(() => document.body.getAttribute('aria-busy') === 'false');
    assert.equal(await page.locator('#review-panel').isVisible(), false);
    await page.locator('form[data-action-id="fixture-file-correction"] button[type="submit"]').click();
    await textIncludes(page, '.receipt-capture', next.capture.values.text);
    assert.doesNotMatch(await page.locator('.receipt-capture').innerText(), /exact earlier captured text/);
    await page.locator('#state-refresh').click();
    await page.locator('#review-panel').waitFor({ state: 'hidden' });
    assert.equal(actionRequests(api).length, 1, 'refresh invalidates the displayed review without submitting another action');
  }));

  await t.test('editing reviewed inputs requires a fresh review and preserves the new draft', () => check({}, async (page, api) => {
    await ready(page);await reportReview(page);
    const form = page.locator('form[data-action-id="fixture-report"]');
    await form.getByLabel('Report summary', { exact: true }).fill('A revised statement that has not been confirmed.');
    assert.equal(await page.locator('#review-panel').isVisible(), false);
    assert.equal(actionRequests(api).length, 0);
    await page.locator('#language-ar').click();await english(page);
    await form.locator('button[type="submit"]').click();
    await textIncludes(page, '#review-panel', 'A revised statement that has not been confirmed.');
    await page.locator('#review-edit').click();
    assert.equal(await form.getByLabel('Report summary', { exact: true }).inputValue(), 'A revised statement that has not been confirmed.');
    assert.equal(actionRequests(api).length, 0);
  }));

  await t.test('a receipt confirmed before a lost response retries the same operation without a second receipt', () => check({ receiptPreview: true, failures: ['network'] }, async (page, api) => {
    await ready(page);await english(page);
    await page.locator('form[data-action-id="fixture-file-correction"] button[type="submit"]').click();
    await page.locator('#review-confirm').click();
    await page.locator('#operation-retry').waitFor({ state: 'visible' });
    const original = clone(actionRequests(api)[0].body);
    await page.locator('#language-ar').click();
    assert.equal(actionRequests(api).length, 1);
    await page.locator('#operation-retry').click();
    await eventually(async () => await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY) === null, 'receipt retry did not clear its pending operation');
    assert.deepEqual(actionRequests(api)[1].body, original);
    assert.equal(api.mutations, 1);
    assert.equal(api.state.receipts.length, 2, 'the earlier receipt and one new correction receipt remain');
  }));

  await t.test('eight authorized attachment bundles share one review control and each files its exact projected materials', () => check({ receiptBundles: true }, async (page, api) => {
    await ready(page);
    const actions = clone(api.state.actions.filter(action => action.receiptPreview));
    const form = page.locator('.receipt-bundle'), optional = form.locator('input[data-attachment-group]');
    assert.equal(await form.count(), 1);
    assert.equal(await form.getAttribute('data-attachment-selector'),'checkbox');
    assert.equal(await form.locator('button[type="submit"]').count(), 1);
    assert.equal(await form.locator('select').count(),0);
    assert.equal(await optional.count(),3,'five co-required ranges have one logical control');
    assert.deepEqual(await optional.evaluateAll(inputs=>inputs.map(input=>input.checked)),[false,false,false]);
    assert.equal(await form.getAttribute('data-action-id'),actions[0].id,'only the required-only baseline is initially selected');
    assert.equal(await form.locator('[data-attachment-card="optional"]').nth(1).locator('.attachment-members a').count(),5);
    assert.deepEqual(await form.locator('input[data-attachment-required]').evaluateAll(inputs=>inputs.map(input=>[input.checked,input.disabled])),[[true,true],[true,true]]);
    assert.deepEqual(await form.locator('.bundle-required a').evaluateAll(links => links.map(link => link.getAttribute('href'))), ['#material-fixture-letter','#material-fixture-map']);
    assert.equal(await page.locator('form[data-action-id="fixture-advance"]').count(), 1, 'navigation remains independent');
    assert.equal(await page.locator('#notebook-actions form[data-action-id="case.note"]').count(), 1);
    await form.locator('button.primary').click();
    assert.equal(await page.locator('#review-panel').isVisible(), true, 'the baseline still requires explicit review and confirmation');
    assert.equal(await page.locator('.receipt-attachments>li').count(),2);
    assert.equal(actionRequests(api).length, 0);
    await page.locator('#review-edit').click();
    await optional.first().focus();await page.keyboard.press('Space');
    assert.equal(await form.getAttribute('data-action-id'),actions[1].id,'native keyboard selection reaches an allowed bundle');
    await page.keyboard.press('Space');
    assert.equal(await form.getAttribute('data-action-id'),actions[0].id);
    await noOverflow(page);
    await english(page);await noOverflow(page);
    await page.setViewportSize({ width:390,height:844 });await noOverflow(page,390);
    await page.locator('#language-ar').click();await noOverflow(page,390);await english(page);
    if (process.env.RAVEN_UI_SCREENSHOT_DIR) {
      fs.mkdirSync(process.env.RAVEN_UI_SCREENSHOT_DIR,{recursive:true});
      await chooseBundle(form,actions[7]);
      for (const [locale,width,height] of [['ar',320,720],['en',390,844]]) {
        await page.setViewportSize({width,height});await page.locator('#language-'+locale).click();await noOverflow(page,width);
        await form.screenshot({path:path.join(process.env.RAVEN_UI_SCREENSHOT_DIR,`fixture-attachments-${locale}-${width}.png`)});
        await form.locator('button[type="submit"]').click();
        await page.locator('#review-panel').screenshot({path:path.join(process.env.RAVEN_UI_SCREENSHOT_DIR,`fixture-review-${locale}-${width}.png`)});
        await page.locator('#review-edit').click();
      }
    }
    for (const action of actions) {
      const before = clone(api.state), preview = action.receiptPreview;
      await chooseBundle(form,action);
      await textIncludes(page,'.bundle-counts','Selected attachments: ' + preview.materials.length);
      await form.locator('button[type="submit"]').focus();await page.keyboard.press('Enter');
      await page.locator('#review-panel').waitFor({ state:'visible' });
      assert.equal(await page.evaluate(() => document.activeElement.id), 'review-title');
      assert.deepEqual(await page.locator('.receipt-attachments > li a[href^="#material-"]').evaluateAll(links => links.map(link => link.getAttribute('href'))), preview.materials.map(material => '#material-' + material.id));
      await textIncludes(page,'.receipt-capture',preview.capture.values.text);
      assert.equal(actionRequests(api).length, before.receipts.length - 1, 'review itself sends no action');
      await page.locator('#review-confirm').focus();await page.keyboard.press('Enter');
      await eventually(() => api.state.revision === before.revision + 1, 'bundle was not filed');
      await page.waitForFunction(() => document.body.getAttribute('aria-busy') === 'false');
      assertActionRequest(actionRequests(api).at(-1),action.id,before.revision);
      assert.deepEqual(actionRequests(api).at(-1).body.values, {});
      assert.deepEqual(api.state.shares.slice(before.shares.length).map(({ revision,...share }) => share),preview.shares);
      assert.deepEqual(api.state.captures[api.state.receipts.at(-1).fromCapture],preview.capture);
      assert.equal(api.state.receipts.at(-1).relatesTo,preview.relatesTo);
      assert.deepEqual(await optional.evaluateAll(inputs=>inputs.map(input=>input.checked)),[false,false,false],'a fresh projection clears optional selection');
      assert.equal(await page.locator('#review-panel').isVisible(),false,'a new projection never retains confirmation');
      assert.equal(await form.locator('input[data-attachment-required]:enabled').count(),0,'busy reset cannot enable required materials');
    }
    assert.equal(api.mutations,8);
    assert.equal(api.state.receipts.length,9);
  }));

  await t.test('bundle selection and unrelated drafts survive locale changes; changing or cancelling selection has no delivery effects', () => check({ receiptBundles:true }, async (page,api) => {
    await ready(page);await english(page);
    const form=page.locator('.receipt-bundle'),actions=api.state.actions.filter(action=>action.receiptPreview);
    const draft=page.locator('form[data-action-id="fixture-report"]').getByLabel('Report summary',{exact:true});
    await draft.fill('Keep this unsubmitted draft while choosing attachments.');
    const before=clone(api.state);
    await chooseBundle(form,actions[7]);await form.locator('button.primary').click();
    await page.locator('#language-ar').click();
    assert.equal(await form.getAttribute('data-action-id'),'fixture-package-h');
    assert.equal(await page.locator('#review-panel').isVisible(),true);
    await page.locator('#review-edit').focus();await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id),'bundle-fixture-package-a:optional:2');
    assert.equal(await form.getAttribute('data-action-id'),'fixture-package-h');
    await english(page);
    assert.equal(await draft.inputValue(),'Keep this unsubmitted draft while choosing attachments.');
    await form.locator('button.primary').click();
    await chooseBundle(form,actions[1]);
    assert.equal(await page.locator('#review-panel').isVisible(),false,'a changed bundle invalidates its review');
    await form.locator('button.primary').click();
    assert.equal(await page.locator('.receipt-attachments>li').count(),3,'new review reflects the changed bundle');
    await page.locator('#review-edit').click();
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),PENDING_KEY),null);
    assert.equal(actionRequests(api).length,0);assert.deepEqual(api.state,before);
  }));

  await t.test('only projected combinations are selectable, including co-occurring attachment ranges', () => check({receiptBundles:[0,3,7]},async(page,api)=>{
    await ready(page);await english(page);
    const form=page.locator('.receipt-bundle'),select=form.locator('select');
    assert.deepEqual(await select.locator('option').evaluateAll(options=>options.map(option=>option.value)),['','fixture-package-a','fixture-package-d','fixture-package-h']);
    await select.selectOption('fixture-package-d');
    assert.equal(await form.locator('.bundle-additional a').count(),6,'the authorized range group stays together with its co-required attachment');
    assert.equal(await form.locator('input[type="checkbox"]').count(),0,'the UI cannot assemble a partial unauthorized bundle');
    await select.evaluate(node=>{node.append(new Option('Injected unavailable selection','fixture-package-c'));node.value='fixture-package-c';node.dispatchEvent(new Event('change',{bubbles:true}));});
    await form.locator('button.primary').click();
    assert.equal(await page.locator('#review-panel').isVisible(),false);assert.equal(actionRequests(api).length,0,'an unknown DOM option cannot become action authority');
    await select.selectOption('fixture-package-h');await form.locator('button.primary').click();await page.locator('#review-confirm').click();
    await eventually(()=>api.mutations===1,'authorized restricted bundle did not file');
    assert.equal(actionRequests(api)[0].body.actionId,'fixture-package-h');
  }));

  await t.test('disconnected combinations and duplicate material sets keep every original action reachable through the select',()=>check({receiptBundles:[1,2]},async(page,api)=>{
    await ready(page);await english(page);
    const form=page.locator('.receipt-bundle'),select=form.locator('select');
    assert.equal(await form.getAttribute('data-attachment-selector'),'select','without a required-only choice, checkbox toggles could trap the player');
    assert.deepEqual(await select.locator('option').evaluateAll(options=>options.map(option=>option.value)),['','fixture-package-b','fixture-package-c']);
    for(const action of api.state.actions.filter(action=>action.receiptPreview)) {
      await chooseBundle(form,action);await form.locator('button.primary').click();
      assert.equal(await page.locator('.receipt-attachments>li').count(),action.receiptPreview.materials.length);
      await page.locator('#review-edit').click();
    }
    const baseline=projection({receiptBundles:[0,1]}).actions;
    const duplicate={...clone(baseline[0]),id:'fixture-same-materials-other-choice',label:localized('Keep a distinct original choice','اختيار أصلي مختلف')};
    api.state.actions=[...baseline,duplicate];
    await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    assert.equal(await form.getAttribute('data-attachment-selector'),'select','identical materials cannot choose between distinct actions');
    assert.deepEqual(await select.locator('option').evaluateAll(options=>options.map(option=>option.value)),['','fixture-package-a','fixture-package-b',duplicate.id]);
    await chooseBundle(form,duplicate);await form.locator('button.primary').click();await page.locator('#review-confirm').click();
    await eventually(()=>api.mutations===1,'the duplicate-set action disappeared');
    assert.equal(actionRequests(api)[0].body.actionId,duplicate.id);
  }));

  await t.test('material recipient scope differences retain separate actions instead of checkbox authority',()=>check({receiptBundles:[0,1]},async(page,api)=>{
    await ready(page);
    const changed=api.state.actions.find(action=>action.id==='fixture-package-b');
    changed.receiptPreview.shares.find(share=>share.materialId==='fixture-letter').recipient='incident_followup';
    await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    assert.equal(await page.locator('.receipt-bundle').count(),0,'same global recipients do not erase a changed per-material scope');
    for(const id of ['fixture-package-a','fixture-package-b']) assert.equal(await page.locator(`form[data-action-id="${id}"]`).count(),1);
    await page.locator('form[data-action-id="fixture-package-b"] button[type="submit"]').click();
    await textIncludes(page,'.receipt-attachments>li:first-child','الجهة المتابعة');
    assert.equal(actionRequests(api).length,0);
  }));

  await t.test('different receipt meanings keep independent attachment selectors',()=>check({receiptBundles:[0,1]},async(page,api)=>{
    await ready(page);
    const original=api.state.actions.filter(action=>action.receiptPreview);
    const second=original.map(action=>({...clone(action),id:action.id+'-other',receiptPreview:{...clone(action.receiptPreview),capture:{...clone(action.receiptPreview.capture),values:{text:'A separately captured report.',sources:['fixture-map']}}}}));
    api.state.actions.push(...second);
    await page.locator('#state-refresh').click();
    await eventually(async()=>await page.locator('.receipt-bundle').count()===2,'independent report selectors were combined');
    const forms=page.locator('.receipt-bundle');
    assert.equal(await forms.nth(0).locator('input[data-attachment-group]').count(),1);
    assert.equal(await forms.nth(1).locator('input[data-attachment-group]').count(),1);
    const ids=await page.locator('[id]').evaluateAll(nodes=>nodes.map(node=>node.id));
    assert.equal(ids.length,new Set(ids).size,'independent groups never duplicate DOM ids');
    await chooseBundle(forms.nth(1),second[1]);await forms.nth(1).locator('button.primary').click();
    await textIncludes(page,'.receipt-capture','A separately captured report.');assert.equal(actionRequests(api).length,0);
    assert.equal(await forms.nth(0).getAttribute('data-action-id'),original[0].id);
  }));

  await t.test('action ids resembling control suffixes cannot collide across fixed, checkbox, and fallback groups',()=>check({receiptBundles:[0,1]},async(page,api)=>{
    await ready(page);await english(page);
    const group=(ids,masks)=>projection({receiptBundles:masks}).actions.filter(action=>action.receiptPreview).map((action,index)=>({
      ...action,id:ids[index],receiptPreview:{...action.receiptPreview,capture:{...action.receiptPreview.capture,values:{text:'Distinct group '+ids[0]}}}
    }));
    api.state.actions=[
      ...group(['a','a-with-extra'],[0,1]),...group(['s','s-with-some','s-with-all'],[0,3,7]),
      ...['a-optional-0','a-required-0','a-help','a-review','select-s','help-s'].flatMap(id=>group([id],[0])),
    ];
    await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    const ids=await page.locator('[id]').evaluateAll(nodes=>nodes.map(node=>node.id));
    assert.equal(ids.length,new Set(ids).size,'encoded action ids and control suffixes have separate namespaces');
    const check=page.locator('#bundle-a'),select=page.locator('#bundle-s');
    await check.locator('input[data-attachment-group]').check();await check.locator('button.primary').click();await page.locator('#review-edit').click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'bundle-a:optional:0');
    assert.equal(await check.getAttribute('data-action-id'),'a-with-extra');
    await select.locator('select').selectOption('s-with-all');await select.locator('button.primary').click();await page.locator('#review-edit').click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'bundle-s:select');
    assert.equal(actionRequests(api).length,0);
  }));

  await t.test('single bundles stay fixed and legacy or incomplete previews retain separate actions',()=>check({receiptBundles:[7]},async(page,api)=>{
    await ready(page);await english(page);
    assert.equal(await page.locator('.receipt-bundle[data-attachment-selector="fixed"]').count(),1);
    const single=page.locator('form[data-action-id="fixture-package-h"]');
    assert.equal(await single.locator('select,input[data-attachment-group]').count(),0);
    assert.equal(await single.locator('input[data-attachment-required]:disabled:checked').count(),9);
    assert.equal(await single.locator('.bundle-required a').count(),9);
    await single.locator('button.primary').click();assert.equal(await page.locator('.receipt-attachments>li').count(),9);
    await page.locator('#review-edit').click();
    const actions=projection({receiptBundles:[0,1]}).actions;
    delete actions[1].receiptPreview.capture;
    api.state.actions=actions;await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    assert.equal(await page.locator('.receipt-bundle[data-attachment-selector="fixed"]').count(),1,'the complete choice remains fixed');
    assert.equal(await page.locator('form[data-action-id="fixture-package-b"].receipt-bundle').count(),0,'partial preview metadata keeps its ordinary action');
    assert.equal(await page.locator('#actions form').count(),4);
    for(const action of api.state.actions)delete action.receiptPreview;
    await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    assert.equal(await page.locator('.receipt-bundle').count(),0);
    await page.locator('form[data-action-id="fixture-package-b"] button[type="submit"]').click();
    await eventually(()=>api.mutations===1,'legacy no-input action no longer works');assert.equal(actionRequests(api)[0].body.actionId,'fixture-package-b');
  }));

  await t.test('a complete fixed receipt without attachments states that scope and still requires review',()=>check({receiptPreview:true},async(page,api)=>{
    await ready(page);await english(page);
    const action=api.state.actions.find(action=>action.receiptPreview);action.receiptPreview.materials=[];action.receiptPreview.shares=[];
    await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    const form=page.locator('.receipt-bundle[data-attachment-selector="fixed"]');
    await textIncludes(page,'.receipt-bundle','No materials are attached.');assert.equal(await form.locator('input,select').count(),0);
    await form.locator('button.primary').click();await textIncludes(page,'.receipt-preview','This choice includes no material sharing.');
    await page.locator('#review-edit').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'bundle-fixture-file-correction:review');
    assert.equal(actionRequests(api).length,0);
  }));

  await t.test('stale bundle reviews are rejected and refreshed attachment data requires a fresh choice',()=>check({receiptBundles:true},async(page,api)=>{
    await ready(page);await english(page);
    const form=page.locator('.receipt-bundle');
    await chooseBundle(form,api.state.actions.find(action=>action.id==='fixture-package-h'));await form.locator('button.primary').click();
    api.state.revision++;
    api.state.actions=api.state.actions.filter(action=>!action.receiptPreview || action.id==='fixture-package-a' || action.id==='fixture-package-b');
    await page.locator('#review-confirm').click();await textIncludes(page,'#connection-message','case state changed');
    assert.equal(api.mutations,0);assert.equal(api.state.receipts.length,1);
    await page.locator('#state-refresh').click();await page.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');
    assert.equal(await page.locator('#review-panel').isVisible(),false);assert.equal(await form.getAttribute('data-action-id'),'fixture-package-a');
    assert.deepEqual(await form.locator('input[data-attachment-group]').evaluateAll(inputs=>inputs.map(input=>input.checked)),[false]);
    await chooseBundle(form,api.state.actions.find(action=>action.id==='fixture-package-b'));await form.locator('button.primary').click();await page.locator('#review-confirm').click();
    await eventually(()=>api.mutations===1,'newly reviewed bundle was not filed');assert.equal(actionRequests(api).at(-1).body.revision,5);
  }));

  await t.test('repeated bundle confirmation and lost response keep one operation and one receipt',()=>check({receiptBundles:true,failures:['network']},async(page,api)=>{
    await ready(page);await english(page);
    const form=page.locator('.receipt-bundle');await chooseBundle(form,api.state.actions.find(action=>action.id==='fixture-package-d'));await form.locator('button.primary').click();
    await page.locator('#review-confirm').evaluate(node=>{node.click();node.click();});
    await page.locator('#operation-retry').waitFor({state:'visible'});
    assert.equal(actionRequests(api).length,1);assert.equal(await form.locator('input:enabled,button:not([data-compare-material]):enabled').count(),0);
    const original=clone(actionRequests(api)[0].body);await page.locator('#language-ar').click();
    assert.equal(await form.getAttribute('data-action-id'),'fixture-package-d');assert.equal(await form.locator('input:enabled,button:not([data-compare-material]):enabled').count(),0);
    await page.locator('#operation-retry').click();await eventually(async()=>await page.evaluate(key=>sessionStorage.getItem(key),PENDING_KEY)===null,'bundle retry remained pending');
    assert.deepEqual(actionRequests(api)[1].body,original);assert.equal(api.mutations,1);assert.equal(api.state.receipts.length,2);
  }));

  await t.test('an unresolved filing reload shows its exact locked attachments without choosing or resending a different bundle',()=>check({receiptBundles:true,failures:['503']},async(page,api)=>{
    await ready(page);await english(page);
    const form=page.locator('.receipt-bundle');
    await chooseBundle(form,api.state.actions.find(action=>action.id==='fixture-package-h'));await form.locator('button.primary').click();await page.locator('#review-confirm').click();
    await page.locator('#operation-retry').waitFor({state:'visible'});
    const original=clone(actionRequests(api)[0].body);
    assert.equal(api.state.revision,4);assert.equal(api.mutations,0);
    await page.reload();await page.locator('#case-app').waitFor({state:'visible'});await textIncludes(page,'#scene-title','Fixture reading desk');
    assert.equal(await form.getAttribute('data-action-id'),'fixture-package-h');
    assert.deepEqual(await form.locator('input[data-attachment-group]').evaluateAll(inputs=>inputs.map(input=>[input.checked,input.disabled])),[[true,true],[true,true],[true,true]]);
    assert.equal(await form.locator('input[data-attachment-required]:enabled').count(),0);
    assert.equal(await page.locator('#review-panel').isVisible(),false);
    assert.equal(actionRequests(api).length,1,'reload does not confirm or retry');
    await english(page);assert.equal(await form.getAttribute('data-action-id'),'fixture-package-h');
    await page.locator('#operation-retry').click();
    await eventually(async()=>await page.evaluate(key=>sessionStorage.getItem(key),PENDING_KEY)===null,'exact pending bundle retry did not finish');
    assert.deepEqual(actionRequests(api)[1].body,original);assert.equal(api.mutations,1);
    assert.deepEqual(await form.locator('input[data-attachment-group]').evaluateAll(inputs=>inputs.map(input=>input.checked)),[false,false,false]);
  }));

  await t.test('case.note is offered only when projected and sends only the selected earned source', () => check({}, async (page, api) => {
    await ready(page);
    await english(page);
    await page.locator('#notebook > summary').click();
    const form = page.locator('#notebook-actions form[data-action-id="case.note"]');
    await form.getByLabel('Private note text', { exact: true }).fill('An explicitly private test observation.');
    await form.getByLabel('Private note source', { exact: true }).selectOption('fixture-map');
    assert.deepEqual(await form.locator('select option').evaluateAll(options => options.map(item => item.value).filter(Boolean)), ['fixture-letter', 'fixture-map']);
    await form.locator('button[type="submit"]').click();
    await page.locator('#review-confirm').click();
    await textIncludes(page, '#notes-list', 'An explicitly private test observation.');
    assert.equal(actionRequests(api).length, 1);
    assertActionRequest(actionRequests(api)[0], 'case.note', 4);
    assert.deepEqual(actionRequests(api)[0].body.values, { text: 'An explicitly private test observation.', sourceId: 'fixture-map' });
    assert.deepEqual(api.state.shares, [], 'a note does not become an implicit share');
  }));

  await t.test('the client does not invent a case.note action absent from projection', () => check({ notes: false }, async (page, api) => {
    await ready(page);
    assert.equal(await page.locator('[data-action-id="case.note"]').count(), 0);
    await english(page);
    assert.equal(await page.locator('[data-action-id="case.note"]').count(), 0);
    assert.equal(actionRequests(api).length, 0);
  }));

  await t.test('unknown network result and 503 retain one operation ID and input through explicit retries', () => check({ failures: ['network', '503'] }, async (page, api) => {
    await ready(page);
    await reportReview(page);
    await page.locator('#review-confirm').click();
    await page.locator('#operation-retry').waitFor({ state: 'visible' });
    assert.equal(actionRequests(api).length, 1);
    const original = clone(actionRequests(api)[0].body);
    let pending = await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY);
    assert.ok(pending && pending.includes(original.id), 'an uncertain operation remains recoverable');
    await page.locator('#language-ar').click();
    assert.equal(actionRequests(api).length, 1, 'language changes cannot retry an uncertain write');
    await page.reload();
    await page.locator('#operation-retry').waitFor({ state: 'visible' });
    await textIncludes(page, '#scene-title', 'تم تسجيل تقرير الاختبار');
    assert.equal(actionRequests(api).length, 1, 'reload restores the operation without submitting it automatically');
    assert.deepEqual(JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY)), original);
    await page.locator('#operation-retry').click();
    await eventually(() => actionRequests(api).length === 2, 'first explicit retry was not sent');
    await page.locator('#operation-retry').waitFor({ state: 'visible' });
    assert.deepEqual(actionRequests(api)[1].body, original, '503 retry preserves the entire original request');
    pending = await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY);
    assert.ok(pending && pending.includes(original.id));
    await page.locator('#operation-retry').click();
    await eventually(async () => await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY) === null, 'successful retry did not clear its pending operation');
    assert.equal(actionRequests(api).length, 3);
    assert.deepEqual(actionRequests(api)[2].body, original);
    assert.equal(api.mutations, 1, 'the first write committed once even though its response was lost');
    assert.equal(api.state.receipts.length, 1);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), null);
  }));

  await t.test('language change during a write keeps the same operation and ignores its late original response', () => check({}, async (page, api) => {
    await ready(page);
    await reportReview(page);
    api.holdAction = true;
    await page.locator('#review-confirm').click();
    await eventually(() => api.heldAction !== null, 'the first action response was not held');
    const original = clone(actionRequests(api)[0].body);
    await page.locator('#language-ar').click();
    assert.equal(actionRequests(api).length, 1);
    await page.locator('#operation-retry').click();
    await eventually(async () => await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY) === null, 'explicit retry did not complete');
    assert.equal(actionRequests(api).length, 2);
    assert.deepEqual(actionRequests(api)[1].body, original);
    assert.equal(api.mutations, 1);
    api.heldAction.result.scene.title = localized('Obsolete action response', 'استجابة إجراء قديمة');
    const response = page.waitForResponse(item => item.url().endsWith('/api/case/actions'));
    api.heldAction.release();
    await response;
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await textIncludes(page, '#scene-title', 'تم تسجيل تقرير الاختبار');
    assert.doesNotMatch(await page.locator('#scene-title').textContent(), /استجابة إجراء قديمة/);
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), null);
  }));

  await t.test('a pending read arriving after a language switch cannot replace the current projection', () => check({}, async (page, api) => {
    await ready(page);
    api.holdState = clone(api.state);
    api.holdState.scene.title = localized('Obsolete fixture response', 'استجابة اختبار قديمة');
    await page.locator('#state-refresh').click();
    await eventually(() => api.heldState !== null, 'refresh read was not held');
    await english(page);
    const response = page.waitForResponse(item => item.url().endsWith('/api/case/state'));
    api.heldState.release();
    await response;
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await textIncludes(page, '#scene-title', 'Fixture reading desk');
    assert.doesNotMatch(await page.locator('#scene-title').textContent(), /Obsolete/);
    assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
    assert.equal(actionRequests(api).length, 0);
    await noOverflow(page);
  }));

  await t.test('opening=none ignores an older valid import without deleting it', () => check({ requireStart: true, opening: { version: 'paper-opening-2026-11-05-r2', choice: 'precise', recipient: 'jonas' } }, async (page, api) => {
    await page.locator('#opening-summary').waitFor();
    const original = await page.evaluate(key => sessionStorage.getItem(key), OPENING_KEY);
    await page.goto(page.url() + '?opening=none');
    await page.locator('#case-start').waitFor();
    assert.equal(await page.locator('#opening-summary').count(), 0);
    await page.locator('#case-start').click();await ready(page);
    assert.deepEqual(startRequests(api)[0].body, { contentVersion: VERSION });
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), OPENING_KEY), original);
    await page.reload();await ready(page);
    assert.equal(startRequests(api).length, 1, 'existing sessions still resume');
  }));

  await t.test('material disclosures retain their state and source links reveal the requested document', () => check({}, async (page, api) => {
    await ready(page);
    assert.equal(await page.locator('#materials-list details[open]').count(), 0);
    await page.locator('#material-fixture-letter > summary').click();
    await page.evaluate(() => document.getElementById('language-en').click());
    assert.equal(await page.locator('#material-fixture-letter').evaluate(node => node.open), true);
    await page.locator('#state-refresh').click();
    await textIncludes(page, '#scene-title', 'Fixture reading desk');
    assert.equal(await page.locator('#material-fixture-letter').evaluate(node => node.open), true);
    api.state.notes.push({ id: 'fixture-existing-note', text: 'Fixture note referring to an earned map.', sourceId: 'fixture-map' });
    await page.locator('#state-refresh').click();
    await page.locator('#notebook > summary').click();
    await page.locator('#notes-list a[href="#material-fixture-map"]').click();
    assert.equal(await page.locator('#material-fixture-map').evaluate(node => node.open), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'material-fixture-map');
    api.state.materials.push({ id: 'fixture-new-sheet', title: localized('Newly requested sheet', 'ورقة طُلبت الآن'), body: localized('An earned fixture sheet.', 'ورقة اختبار مكتسبة.'), source: localized('Fixture source', 'مصدر الاختبار'), type: 'document' });
    await page.locator('#state-refresh').click();
    await page.locator('#material-fixture-new-sheet').waitFor();
    assert.equal(await page.locator('#material-fixture-new-sheet').evaluate(node => node.open), true, 'a newly acquired requested material is not hidden');
    assert.equal(actionRequests(api).length, 0);
  }));

  await t.test('storage uncertainty pauses changes without losing the pending operation', () => check({ failures: ['503'] }, async (page, api) => {
    await ready(page);await reportReview(page);await page.locator('#review-confirm').click();
    await page.locator('#operation-retry').waitFor({ state: 'visible' });
    const original = clone(actionRequests(api)[0].body), actions = clone(api.state.actions);
    Object.assign(api.state, { saveStatus: 'unconfirmed', readOnly: true, storageUnavailable: true, actions: [] });
    await page.locator('#state-refresh').click();
    await textIncludes(page, '#save-status', 'Saving is unconfirmed');
    assert.equal(await page.locator('#operation-retry').count(), 0);
    assert.equal(await page.locator('#actions form').count(), 0);
    assert.equal(await page.locator('#notebook-actions form').count(), 0);
    assert.doesNotMatch(await page.locator('#save-status').innerText(), /was saved|server memory only/);
    assert.deepEqual(JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY)), original);
    assert.equal(actionRequests(api).length, 1);
    Object.assign(api.state, { saveStatus: 'confirmed', readOnly: false, storageUnavailable: false, actions });
    await page.locator('#storage-refresh').click();
    await page.locator('#operation-retry').click();
    await eventually(async () => await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY) === null, 'recovered storage did not settle the original operation');
    assert.deepEqual(actionRequests(api)[1].body, original);
    assert.equal(api.mutations, 1);
  }));

  await t.test('an older confirmed disk session remains readable and exportable with a version notice', () => check({}, async (page, api) => {
    await ready(page);
    Object.assign(api.state, { contentVersion: VERSION + '-earlier', readOnly: true, contentVersionMismatch: true, actions: [] });
    const previous = clone(api.state);
    const operation = JSON.stringify({ id: 'fixture-old-version-operation', revision: previous.revision, contentVersion: previous.contentVersion, actionId: 'fixture-advance', values: {} });
    await page.evaluate(({key,operation}) => sessionStorage.setItem(key,operation), {key:PENDING_KEY,operation});
    await page.reload();await ready(page);
    await textIncludes(page, '#connection-title', 'اختلاف إصدار المحتوى');
    await textIncludes(page, '#save-status', 'حُفظت هذه الخطوة');
    await english(page);
    await textIncludes(page, '#connection-title', 'read-only');
    await textIncludes(page, '#connection-message', 'different content version');
    await textIncludes(page, '#save-status', 'This step was saved');
    assert.doesNotMatch(await page.locator('#connection').innerText(), /not confirmed|storage.*restored/);
    assert.equal(await page.locator('#actions form,#notebook-actions form,#operation-retry,#case-start').count(), 0);
    assert.equal(await page.locator('#pending-download').count(), 1);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), operation);
    await textIncludes(page, '#materials-list', 'Fixture letter');
    const downloadPromise = page.waitForEvent('download');await page.locator('#case-export').click();
    const exported = JSON.parse(fs.readFileSync(await (await downloadPromise).path(), 'utf8'));
    assert.equal(exported.contentVersion, previous.contentVersion);assert.equal(exported.revision, previous.revision);
    assert.equal(exported.readOnly, true);assert.deepEqual(exported.materials, previous.materials);
    Object.assign(api.state, { storageUnavailable: true, saveStatus: 'unconfirmed' });
    await page.locator('#state-refresh').click();
    await textIncludes(page, '#connection-title', 'saving could not be confirmed');
    await textIncludes(page, '#save-status', 'Saving is unconfirmed');
    assert.doesNotMatch(await page.locator('#save-status').innerText(), /was saved/);
    Object.assign(api.state, { storageUnavailable: false, saveStatus: 'confirmed' });
    await page.locator('#storage-refresh').click();
    await textIncludes(page, '#connection-title', 'read-only');await textIncludes(page, '#save-status', 'This step was saved');
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), operation);
    assert.equal(actionRequests(api).length, 0);assert.equal(startRequests(api).length, 0);
  }));

  await t.test('an unexplained read-only state remains paused without claiming confirmed saving', () => check({}, async (page, api) => {
    await ready(page);await english(page);
    Object.assign(api.state, { readOnly: true, actions: [] });
    await page.locator('#state-refresh').click();
    await textIncludes(page, '#save-status', 'Saving is unconfirmed');
    assert.equal(await page.locator('#actions form,#notebook-actions form,#operation-retry').count(), 0);
    assert.doesNotMatch(await page.locator('#save-status').innerText(), /was saved/);
    assert.equal(actionRequests(api).length, 0);
  }));

  await t.test('recording range review uses earned materials and keeps its selection across language changes', () => check({}, async (page, api) => {
    await ready(page);
    api.state.materials.push(
      { id: 'fixture-range-a', type: 'recording', title: localized('00:00–00:04', '00:00–00:04'), body: localized('Fixture doorway only. No event inside is visible.', 'عتبة اختبار فقط. لا تظهر الواقعة في الداخل.'), source: localized('Fixture excerpt A', 'مقتطف الاختبار أ') },
      { id: 'fixture-range-b', type: 'recording', title: localized('00:04–00:08', '00:04–00:08'), body: localized('An unidentified fixture sound; no attribution.', 'صوت اختبار مجهول المصدر؛ دون إسناد.'), source: localized('Fixture excerpt B', 'مقتطف الاختبار ب') }
    );
    await page.locator('#state-refresh').click();
    await page.locator('#timeline-range').selectOption('fixture-range-b');
    await textIncludes(page, '#timeline-inspection', 'صوت اختبار مجهول المصدر');
    await english(page);
    assert.equal(await page.locator('#timeline-range').inputValue(), 'fixture-range-b');
    await textIncludes(page, '#timeline-inspection', 'no attribution');
    assert.deepEqual(await page.locator('#timeline-range option').evaluateAll(options => options.map(option => option.value)), ['', 'fixture-range-a', 'fixture-range-b']);
    assert.equal(actionRequests(api).length, 0, 'reading an earned range cannot invent an author action');
    await noOverflow(page);
  }));

  await t.test('captured field metadata preserves readable report choices after refresh', () => check({}, async (page, api) => {
    await ready(page);
    api.state.captures.fixture_saved_report = {
      actionId: 'completed-fixture-action', revision: 3,
      label: localized('Earlier fixture report', 'تقرير اختبار سابق'),
      fields: [
        { id: 'destination', type: 'select', label: localized('Destination', 'الوجهة'), options: [{ value: 'fixture-only-code', label: localized('Fictional receiving desk', 'مكتب الاستلام الخيالي') }] },
        { id: 'sources', type: 'materialRefs', label: localized('Chosen sources', 'المصادر المختارة') }
      ],
      values: { destination: 'fixture-only-code', sources: ['fixture-letter'] }
    };
    await page.locator('#state-refresh').click();await english(page);
    await textIncludes(page, '#reports-body', 'Fictional receiving desk');
    assert.doesNotMatch(await page.locator('#reports-body').innerText(), /fixture-only-code/);
    assert.equal(await page.locator('#reports-body a[href="#material-fixture-letter"]').count(), 1);
    assert.equal(actionRequests(api).length, 0);
  }));

  await t.test('RTL times, grouped shares and receipt snapshot aliases remain readable without changing data', () => check({}, async (page, api) => {
    await ready(page);
    api.state.materials.push({ id: 'fixture-clock', title: localized('Review 00:00–00:23', 'فحص 00:00–00:23'), body: localized('At 01:12 a fictional sound occurs.', 'عند 01:12 يصدر صوت خيالي.'), type: 'recording', source: localized('Fixture recording', 'تسجيل اختبار') });
    api.state.shares = [
      { materialId: 'fixture-letter', recipient: 'assessment_review', revision: 2 },
      { materialId: 'fixture-map', recipient: 'assessment_review', revision: 3 },
      { materialId: 'fixture-clock', recipient: 'incident_followup', revision: 4 }
    ];
    const latest = { actionId: 'fixture-capture', revision: 4, label: localized('Saved fixture report', 'تقرير اختبار محفوظ'), values: { text: 'Current fictional report' } };
    api.state.captures = { report: clone(latest), 'report.revision.4': clone(latest), 'report.revision.2': { ...clone(latest), revision: 2, values: { text: 'Earlier fictional report' } } };
    api.state.receipts = [{ id: 'fixture-immutable-receipt', kind: 'fixture', title: localized('Fixture delivery', 'تسليم اختبار'), scope: 'story-only', fromCapture: 'report.revision.4', revision: 4 }];
    await page.locator('#state-refresh').click();
    assert.equal(await page.locator('#material-fixture-clock > summary').textContent(), 'فحص 00:00–00:23');
    assert.equal(await page.locator('#material-fixture-clock > summary bdi').getAttribute('dir'), 'ltr');
    assert.equal(await page.locator('#material-fixture-clock > summary bdi').innerText(), '00:00–00:23');
    assert.equal(await page.locator('#permissions-body>details').count(), 2);
    assert.equal(await page.locator('#permissions-body>details[open]').count(), 0);
    assert.doesNotMatch(await page.locator('#permissions-body').innerText(), /assessment_review|incident_followup/);
    await page.locator('#shares-summary-assessment_review').click();
    assert.equal(await page.locator('#permissions-body details[data-recipient="assessment_review"] li').count(), 2);
    await english(page);
    assert.equal(await page.locator('#permissions-body details[data-recipient="assessment_review"]').evaluate(node => node.open), true);
    assert.equal(await page.locator('#reports-body article').count(), 2, 'an identical current capture/snapshot pair is displayed once, while a distinct older revision remains');
    await page.locator('#receipts-body a').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'capture-report');
    assert.match(await page.locator('#capture-report').innerText(), /Current fictional report/);
    const filed = clone(api.state.captures['report.revision.4']);
    api.state.revision += 1;
    api.state.captures.report = { ...clone(filed), revision:api.state.revision, values:{ text:'Revised private draft' } };
    await page.locator('#state-refresh').click();
    await textIncludes(page,'#capture-report','Revised private draft');
    await page.locator('#receipts-body a').click();
    const focused = page.locator('#reports-body article:focus');
    assert.match(await focused.innerText(),/Current fictional report/);
    assert.doesNotMatch(await focused.innerText(),/Revised private draft/);
    assert.deepEqual(api.state.captures['report.revision.4'],filed);
    assert.equal(Object.keys(api.state.captures).length, 3, 'presentation does not rewrite the stored snapshots');
    assert.equal(actionRequests(api).length, 0);
    await noOverflow(page);
  }));

  await t.test('a corrupt pending operation with extra authority is preserved and not sent', () => check({}, async (page, api) => {
    await ready(page);
    const raw = JSON.stringify({ id: 'fixture-pending-id', revision: 4, contentVersion: VERSION, actionId: 'fixture-advance', values: {}, target: FORBIDDEN });
    await page.evaluate(({ key, raw }) => sessionStorage.setItem(key, raw), { key: PENDING_KEY, raw });
    await page.reload();await page.locator('#pending-download').waitFor();await english(page);
    await textIncludes(page, '#connection', 'original local record was left unchanged');
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), PENDING_KEY), raw);
    assert.equal(await page.locator('#operation-retry').count(), 0);
    assert.equal(actionRequests(api).length, 0);
  }));

  await t.test('export downloads the current earned session artifact', () => check({}, async (page, api) => {
    await ready(page);
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#case-export').click();
    const download = await downloadPromise;
    const exported = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
    assert.equal(exported.caseId, 'fictional-browser-fixture');
    assert.deepEqual(exported.materials.map(item => item.id), ['fixture-letter', 'fixture-map']);
    assert.equal(exported.contentVersion, VERSION);
    assert.doesNotMatch(JSON.stringify(exported), new RegExp(FORBIDDEN));
    assert.equal(api.requests.filter(item => item.pathname === '/api/case/export').length, 1);
    assert.equal(actionRequests(api).length, 0);
  }));
});

test('the notebook reopens only the last explicitly read, still-earned material for the current session', async t => {
  const api = fixture();
  api.state.clientSessionTag = 'a'.repeat(64);
  const original = clone(api.state.materials);
  await new Promise(resolve => api.server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  t.after(async () => {await browser.close();api.server.closeAllConnections();await new Promise(resolve => api.server.close(resolve));});
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',error => errors.push(error.message));
  const base = 'http://127.0.0.1:' + api.server.address().port + '/raven/deleted-name/play/content.html';
  const control = page.locator('#notebook-read-material');
  const book = page.locator('#notebook > summary');
  const map = page.locator('#material-summary-fixture-map');
  const key = 'raven_case_last_read_v1';
  const evidence = process.env.RAVEN_READING_PLACE_PROOF;
  await page.goto(base);await ready(page);
  await book.tap();
  await textIncludes(page,'#notebook-read-material','اقرأ أول مادة وصلتك');
  await control.tap();
  assert.equal(await page.locator('#material-summary-fixture-letter').evaluate(node=>node===document.activeElement),true);
  await map.focus();await page.keyboard.press('Enter');
  await textIncludes(page,'#notebook-read-material',original[1].title.ar);
  const saved = await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  assert.deepEqual(saved,{session:'a'.repeat(64),caseId:api.state.caseId,version:api.state.contentVersion,id:'fixture-map'});
  await page.reload();await ready(page);await book.tap();await english(page);
  await textIncludes(page,'#notebook-read-material','Reopen the last material you read');
  await textIncludes(page,'#notebook-read-material',original[1].title.en);
  if (evidence) {fs.mkdirSync(evidence,{recursive:true});await book.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(evidence,'notebook-last-read-en-390.png')});}
  await control.focus();await page.keyboard.press('Enter');
  assert.equal(await map.evaluate(node=>node===document.activeElement && node.parentElement.open),true);
  api.state.notes.push({id:'fixture-note-1',sourceId:'fixture-letter',text:'Private visitor interpretation.'});
  await page.locator('#state-refresh').click();await textIncludes(page,'#notes-list','Private visitor interpretation.');
  const noteDraft = page.locator('#notebook-actions textarea');
  const letterText = page.locator('#material-fixture-letter .material-text');
  await noteDraft.fill('A first reading.');await noteDraft.fill('My revised reading.');
  assert.equal(await letterText.textContent(),original[0].body.en);
  assert.deepEqual(api.state.materials,original);
  const linkedSource = page.locator('#notes-list .source-reference a');
  await linkedSource.click();
  await textIncludes(page,'#notebook-read-material',original[0].title.en);
  await page.locator('#material-fixture-map').evaluate(node=>node.open=false);
  await map.click();
  api.state.clientSessionTag='b'.repeat(64);
  await page.locator('#state-refresh').click();
  await textIncludes(page,'#notebook-read-material','Read your first material');
  assert.ok((await control.innerText()).includes(original[0].title.en));
  await page.evaluate(key=>{
    const originalWrite=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value){
      if (name===key) throw new DOMException('Save unavailable','QuotaExceededError');
      return originalWrite.call(this,name,value);
    };
  },key);
  await page.locator('#material-fixture-map').evaluate(node=>node.open=false);
  await map.click();
  await textIncludes(page,'#notebook-read-material',original[1].title.en);
  await page.reload();await page.locator('#case-app').waitFor();await book.click();
  await textIncludes(page,'#notebook-read-material','Read your first material');
  await page.evaluate(key=>localStorage.setItem(key,'{invalid'),key);
  await page.reload();await page.locator('#case-app').waitFor();await book.click();
  await textIncludes(page,'#notebook-read-material','Read your first material');
  api.state.materials=[];await page.locator('#state-refresh').click();
  await control.waitFor({state:'hidden'});
  api.state.materials = Array.from({length:18},(_,index)=>({...original[0],id:'reading-fixture-'+index}));
  await page.reload();
  const middle = page.locator('#material-summary-reading-fixture-10');
  await middle.waitFor();
  const before = await middle.evaluate(node => {
    node.focus({preventScroll:true});
    scrollTo(0,scrollY+node.getBoundingClientRect().y-150);
    return node.getBoundingClientRect().y;
  });
  await middle.press('Enter');
  assert.ok(await middle.evaluate(node=>node.parentElement.open));
  await middle.press('Enter');
  assert.equal(await middle.evaluate(node=>node.parentElement.open),false);
  assert.ok(Math.abs((await middle.boundingBox()).y-before)<=2,'the middle reading position survives opening and closing its material');
  assert.equal(actionRequests(api).length,0,'reading never submits a case action');
  assert.deepEqual(errors,[]);
});
