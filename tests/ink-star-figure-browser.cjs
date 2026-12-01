const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');

function loadPlaywright() {
  for (const mod of ['playwright', 'playwright-core', 'playwright/test']) {
    try { return require(mod); } catch {}
  }
  throw new Error('Playwright not found');
}
const {chromium} = loadPlaywright();

const root = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/';
const evidenceDir = process.env.RAVEN_FIGURE_EVIDENCE || '';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8'
};

async function serve(t) {
  const server = http.createServer(async (req, res) => {
    const target = new URL(req.url, 'http://local').pathname;
    if (!target.startsWith(prefix)) return res.writeHead(404).end();
    const relative = target.slice(prefix.length);
    const file = path.resolve(root, relative.endsWith('/') ? relative + 'index.html' : relative);
    if (!file.startsWith(root + path.sep)) return res.writeHead(404).end();
    try {
      const data = await fs.readFile(file);
      res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
      if (file.endsWith('ink-star-figure.html')) {
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'"
        );
      }
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const host = process.env.RAVEN_TEST_HOST || '127.0.0.1';
  return 'http://' + host + ':' + server.address().port + prefix + 'raven/';
}

async function downloadFile(page, trigger) {
  const [item] = await Promise.all([page.waitForEvent('download'), trigger()]);
  const stream = await item.createReadStream();
  const chunks = [];
  for await (const part of stream) chunks.push(part);
  return {name: item.suggestedFilename(), buffer: Buffer.concat(chunks)};
}

test('Task 33: homepage -> Task 29 saved path -> 3 figures overlay -> save, reopen, export, reimport, storage & resource resilience', {timeout: 180000}, async t => {
  const ravenHome = await serve(t);
  const lateNight = ravenHome + 'late-night/';
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', ...(process.env.RAVEN_TEST_HOST ? ['--host-resolver-rules=MAP ' + process.env.RAVEN_TEST_HOST + ' 127.0.0.1'] : [])]
  });
  t.after(() => browser.close());
  if (evidenceDir) await fs.mkdir(evidenceDir, {recursive: true});

  for (const [width, lang] of [[320, 'ar'], [390, 'en'], [1280, 'ar']]) {
    await t.test(`${lang} ${width}px end-to-end journey`, async () => {
      const touch = width < 600;
      const ctx = await browser.newContext({
        viewport: {width, height: touch ? 844 : 900},
        isMobile: touch,
        hasTouch: touch,
        locale: lang,
        acceptDownloads: true,
        reducedMotion: 'reduce'
      });
      try {
        const page = await ctx.newPage();
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const cspViolations = [];
        await page.exposeFunction('recordCspViolation', (directive, pageUrl) => {
          cspViolations.push({directive, pageUrl});
        });
        await page.addInitScript(() => {
          document.addEventListener('securitypolicyviolation',
            event => window.recordCspViolation(event.effectiveDirective, location.pathname));
        });

        const choose = async locator => {
          if (touch) await locator.tap();
          else { await locator.focus(); await locator.press('Enter'); }
        };

        // 1. Start from homepage -> Ink Nights -> Task 29 (ink-stars)
        await page.goto(ravenHome + 'content.html?lang=' + lang);
        const inkLink = page.locator('#ink-title a[href*="ink-studio.html"]').first();
        await inkLink.waitFor();
        await choose(inkLink);
        await page.waitForURL(/ink-studio\.html/);

        const starsCard = page.locator('a[href*="ink-stars.html"]').first();
        await starsCard.waitFor();
        await choose(starsCard);
        await page.waitForURL(/ink-stars\.html/);

        // 2. Steer a complete Task 29 path and save it to portfolio
        const starBtn = k => page.locator(`[data-stars="${k}"]`);
        const headingBtn = d => page.locator(`[data-stars-heading="${d}"]`);
        const move = async (dir, count) => {
          await choose(headingBtn(dir));
          for (let i = 0; i < count; i++) await choose(starBtn('step'));
        };
        await move('NE', 2);
        await move('E', 3);
        await move('NE', 2);
        await move('SE', 2);
        assert.equal(await page.locator('[data-stars-state]').getAttribute('data-stars-state'), 'complete');

        const starsFiles = page.locator('details').filter({has: starBtn('name')});
        await choose(starsFiles.locator('summary'));
        await starBtn('name').fill('مسار المرفأ');
        await choose(starBtn('save'));
        await page.locator('.night-notice a[href*="my-notebook.html"]').waitFor();

        // 3. Enter Task 33 from Task 29's bridge link (or Ink Nights catalog)
        const figureLink = page.locator('a[href*="ink-star-figure.html"]').first();
        await figureLink.waitFor();
        await choose(figureLink);
        await page.waitForURL(/ink-star-figure\.html/);

        const work = page.locator('.fig-work');
        await work.waitFor();
        assert.equal(await work.getAttribute('data-figure-state'), 'ready');
        assert.equal(await work.getAttribute('data-figure-steps'), '9');
        assert.equal(await page.locator('[data-figure-choice]').count(), 3);

        // Check zero horizontal overflow and lang/dir
        const layout = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          overflow: document.documentElement.scrollWidth > innerWidth
        }));
        assert.equal(layout.lang, lang);
        assert.equal(layout.dir, lang === 'ar' ? 'rtl' : 'ltr');
        assert.equal(layout.overflow, false, `horizontal overflow at ${width}px`);

        // Keep the first rendering to verify that the user's choice changes the actual pixels.
        await page.waitForFunction(() => !document.querySelector('[data-figure="png"]').disabled);
        const imageOfStage = () => page.locator('.fig-stage canvas').evaluate(c => c.toDataURL());
        const keeperFrame = await imageOfStage();

        // 4. Switch figure to projectionist, verify state & canvas non-blank
        await choose(page.locator('[data-figure-choice="projectionist"]'));
        assert.equal(await work.getAttribute('data-figure-selected'), 'projectionist');
        assert.equal(await page.locator('[data-figure-choice="projectionist"]').getAttribute('aria-pressed'), 'true');
        const nonBlank = await page.locator('.fig-stage canvas').evaluate(c => {
          const d = c.getContext('2d').getImageData(420, 220, 120, 120).data;
          let sum = 0;
          for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
          return sum > 0;
        });
        assert.equal(nonBlank, true, 'stage canvas should render figure + path');
        assert.notEqual(await imageOfStage(), keeperFrame, 'the two figures render different pictures');

        if (evidenceDir) {
          await page.locator('.fig-stage').scrollIntoViewIfNeeded();
          await page.screenshot({path: path.join(evidenceDir, `task33-${lang}-${width}.png`), fullPage: width === 1280});
        }

        // 5. Switch language mid-session and confirm selection persists
        await choose(page.locator('[data-night-language]'));
        assert.equal(await work.getAttribute('data-figure-selected'), 'projectionist');
        assert.equal(await work.getAttribute('data-figure-steps'), '9');
        await choose(page.locator('[data-night-language]'));

        // 6. Test Reset choice -> returns to keeper, then choose ferryman and save
        await choose(page.locator('[data-figure="reset"]'));
        assert.equal(await work.getAttribute('data-figure-selected'), 'keeper');
        await choose(page.locator('[data-figure-choice="ferryman"]'));
        assert.equal(await work.getAttribute('data-figure-selected'), 'ferryman');

        const bindings = page.locator('[data-figure="bindings"]');
        const withThreads = await imageOfStage();
        await choose(bindings);
        assert.equal(await bindings.getAttribute('aria-pressed'), 'false');
        assert.notEqual(await imageOfStage(), withThreads, 'binding visibility changes the drawing');

        const filesDetails = page.locator('details').filter({has: page.locator('[data-figure="name"]')});
        await choose(filesDetails.locator('summary'));
        await page.locator('[data-figure="name"]').fill('ملّاح النجوم');
        await choose(page.locator('[data-figure="save"]'));
        await page.locator('.night-notice a[href*="my-notebook.html"]').waitFor();

        // 7. Export PNG & JSON, verify valid payloads, and re-import JSON
        const pngOut = await downloadFile(page, () => choose(page.locator('[data-figure="png"]')));
        assert.equal(pngOut.name, 'raven-star-figure.png');
        assert.deepEqual([...pngOut.buffer.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);

        // Decode the downloaded file and compare each RGBA channel with the selected drawing.
        const matchesStage = await page.locator('.fig-stage canvas').evaluate(async (canvas, png) => {
          const bytes = Uint8Array.from(atob(png), char => char.charCodeAt(0));
          const bitmap = await createImageBitmap(new Blob([bytes], {type: 'image/png'}));
          try {
            if (bitmap.width !== canvas.width || bitmap.height !== canvas.height) return false;
            const copy = document.createElement('canvas');
            copy.width = bitmap.width;
            copy.height = bitmap.height;
            const ctx = copy.getContext('2d');
            ctx.drawImage(bitmap, 0, 0);
            const actual = ctx.getImageData(0, 0, copy.width, copy.height).data;
            const expected = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
            return actual.every((value, index) => value === expected[index]);
          } finally {
            bitmap.close();
          }
        }, pngOut.buffer.toString('base64'));
        assert.equal(matchesStage, true, 'download reproduces the exact selected frame and binding setting');
        if (evidenceDir) await fs.writeFile(path.join(evidenceDir, `exported-${lang}-${width}.png`), pngOut.buffer);

        const jsonOut = await downloadFile(page, () => choose(page.locator('[data-figure="json"]')));
        assert.equal(jsonOut.name, 'raven-star-figure.json');
        const packet = JSON.parse(jsonOut.buffer.toString('utf8'));
        assert.equal(packet.activity, 'ink-star-figure');
        assert.equal(packet.type, 'star-figure');
        assert.equal(packet.data.figure, 'ferryman');
        assert.equal(packet.data.path.moves.length, 9);

        // Re-import the exported JSON with a changed figure ('keeper') to verify round-trip editing
        await choose(bindings);
        assert.equal(await bindings.getAttribute('aria-pressed'), 'true');
        const modified = structuredClone(packet);
        modified.data.figure = 'keeper';
        modified.data.name = 'نسخة مستوردة';
        const fileInput = page.locator('[data-figure="import"]');
        const previewCopy = () => fileInput.setInputFiles({
          name: 'reimport-figure.json',
          mimeType: 'application/json',
          buffer: Buffer.from(JSON.stringify(modified))
        });
        await previewCopy();
        const apply = page.locator('[data-figure="import-apply"]');
        await page.locator('[data-figure="import-apply"]:not([disabled])').waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'the file preview fits the screen');
        await fileInput.setInputFiles({
          name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{')
        });
        await page.waitForFunction(() => {
          const status = document.querySelector('[data-figure-result]');
          return status && !status.hidden && status.textContent.length > 0;
        });
        assert.equal(await apply.isDisabled(), true, 'a rejected file clears the previously staged selection');
        assert.equal(await work.getAttribute('data-figure-selected'), 'ferryman');
        await previewCopy();
        await page.locator('[data-figure="import-apply"]:not([disabled])').waitFor({state: 'visible'});
        await choose(page.locator('[data-figure="import-apply"]'));
        assert.equal(await work.getAttribute('data-figure-selected'), 'keeper');
        assert.equal(await page.locator('[data-figure="name"]').inputValue(), 'نسخة مستوردة');
        assert.equal(await bindings.getAttribute('aria-pressed'), 'false', 'the imported file keeps the binding visibility');

        // 8. Reopen the saved portfolio piece from my-notebook.html
        await page.goto(lateNight + 'my-notebook.html?lang=' + lang);
        const reopen = page.locator('a[href*="ink-star-figure.html?piece="]').first();
        await reopen.waitFor();
        await choose(reopen);
        await page.waitForURL(/ink-star-figure\.html\?piece=/);
        assert.equal(await work.getAttribute('data-figure-selected'), 'ferryman');
        assert.equal(await work.getAttribute('data-figure-steps'), '9');
        assert.equal(await page.locator('[data-figure="name"]').inputValue(), 'ملّاح النجوم');
        assert.equal(await bindings.getAttribute('aria-pressed'), 'false', 'the saved piece keeps the binding visibility');

        assert.deepEqual(errors, [], 'no uncaught page errors');
        assert.deepEqual(cspViolations, [], 'no CSP violations across the entire journey');
      } finally {
        await ctx.close();
      }
    });
  }

  await t.test('saved Task 29 sources take precedence while the separate Task 33 draft survives refresh', async () => {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, hasTouch: true});
    try {
      const page = await ctx.newPage();
      await page.goto(lateNight + 'ink-stars.html?lang=en');
      const sourceId = await page.evaluate(async () => {
        const {saveDraft, writePiece} = await import('./night-store.js');
        const {newStarPath} = await import('./stars/rules.js');
        const {newStarFigure} = await import('./stars/figure-rules.js');
        const oldPath = {...newStarPath(), name: 'At dawn', moves: ['N']};
        const oldFigure = newStarFigure(oldPath, 'At dawn');
        oldFigure.figure = 'projectionist';
        // Exercise data created before binding visibility became a saved option.
        delete oldFigure.showBindings;
        if (!saveDraft('ink-star-figure', oldFigure)) throw new Error('could not seed draft');
        const otherPath = {...newStarPath(), name: 'Return ferry', moves: ['E', 'NE', 'N']};
        return writePiece('ink-stars', {title: 'Return ferry', type: 'star-path', data: otherPath}).id;
      });
      const figurePage = lateNight + 'ink-star-figure.html?lang=en';
      const bindings = page.locator('[data-figure="bindings"]');
      const work = page.locator('.fig-work');
      await page.goto(figurePage);
      assert.equal(await work.getAttribute('data-figure-selected'), 'projectionist');
      assert.equal(await bindings.getAttribute('aria-pressed'), 'true', 'older drafts retain visible bindings');
      await bindings.click();
      await page.reload();
      assert.equal(await bindings.getAttribute('aria-pressed'), 'false', 'draft survives reload');

      await page.goto(lateNight + 'ink-stars.html?lang=en&piece=' + sourceId);
      await page.locator('a[href*="ink-star-figure.html"]').click();
      assert.equal(await work.getAttribute('data-figure-steps'), '3', 'use the path just opened by the player');
      await page.locator('[data-figure-choice="ferryman"]').click();
      await page.goto(figurePage);
      assert.equal(await work.getAttribute('data-figure-steps'), '1');
      assert.equal(await work.getAttribute('data-figure-selected'), 'projectionist');
      assert.equal(await bindings.getAttribute('aria-pressed'), 'false', 'the unrelated original draft survives');
    } finally {
      await ctx.close();
    }
  });

  await t.test('storage failure and blocked art module degrade cleanly', async () => {
    const ctx = await browser.newContext({viewport: {width: 390, height: 844}, hasTouch: true, locale: 'en'});
    try {
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      // Seed a valid Task 29 draft before blocking future writes
      await page.addInitScript(() => {
        const key = 'raven.late-night.v1.draft.ink-stars';
        const val = JSON.stringify({version: 1, value: {version: 1, name: 'Harbour Arc', pace: 'slow', moves: ['NE', 'NE', 'E', 'E']}});
        try { localStorage.setItem(key, val); } catch {}
        const orig = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (String(k).includes('ink-star-figure') || String(k).includes('.piece.')) {
            throw new DOMException('Quota exceeded', 'QuotaExceededError');
          }
          return orig.call(this, k, v);
        };
      });
      await page.route('**/stars/figure-art.js', route => route.abort('failed'));
      await page.goto(lateNight + 'ink-star-figure.html?lang=en');
      const work = page.locator('.fig-work');
      await work.waitFor();
      assert.equal(await work.getAttribute('data-figure-state'), 'ready');
      assert.match(await page.locator('.fig-stage figcaption').innerText(), /Text view/);
      await page.locator('[data-figure-choice="projectionist"]').tap();
      assert.equal(await work.getAttribute('data-figure-selected'), 'projectionist');
      await page.locator('details summary').first().tap();
      await page.locator('[data-figure="save"]').tap();
      assert.match(await page.locator('.night-notice').innerText(), /Saving could not be confirmed/);
      assert.deepEqual(errors, [], 'no uncaught errors on blocked art or quota error');
    } finally {
      await ctx.close();
    }
  });
});
