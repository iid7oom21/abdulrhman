// Run with CHROMIUM_PATH=/usr/bin/chromium node --test tests/visitor-paths.cjs.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const { expect } = require('playwright/test');
const { resolve } = require('node:path');
const { readFile } = require('node:fs/promises');
const { visit, project } = require('./support/local-pages.cjs');
test('the entry offers the first screening and the Arabic investigation before a short case', async t => {
  const {page, frame} = await visit(t, '');
  const gate = page.locator('#archive-entry-gate[open]');
  await expect(gate.locator('#archive-watch')).toHaveAttribute('href', /\/episodes\/\?episode=1/);
  await expect(gate.locator('#archive-taif')).toHaveAttribute('href', /\/deleted-name\/taif\/$/);
  await expect(gate.locator('#archive-taif')).toBeInViewport();
  await expect(gate.locator('#archive-watch')).toBeInViewport();
  await expect(gate.locator('#archive-shadow')).not.toContainText('جديد');
  await gate.locator('#archive-skip').tap();
  await expect(frame.locator('.hallLine')).toContainText('قصص تشاهدها');
  await expect(frame.locator('#hall-taif')).toHaveText('ابدأ القضية');
  await expect(frame.locator('.hallWatch')).toHaveAttribute('href', /episodes\/\?episode=1/);
  await expect(frame.locator('#taif-poster')).toHaveAttribute('href', './deleted-name/taif/');
  await expect(frame.locator('#taif-play')).toHaveAttribute('href', './deleted-name/taif/');
  await expect(frame.locator('#rvnEnterDeletedName')).toHaveAttribute('href', './deleted-name/');
  await expect(frame.locator('.rvnVisualScope').first()).toContainText('لا ينتقل');
  const sequence = await frame.locator('#main-content').evaluate(node => [...node.children].map(x=>x.id));
  assert.equal(sequence[1], 'dialogue-preview');
  assert.deepEqual(sequence,['raven-17','dialogue-preview','worlds-hub','behind-frame','contact-press']);
  assert.ok(await frame.locator('#last-shift').evaluate(node=>Boolean(node.compareDocumentPosition(document.getElementById('games')) & Node.DOCUMENT_POSITION_FOLLOWING)));
  await frame.locator('#hall-taif').tap();
  await frame.locator('.start .primary').tap();
  await expect(frame.locator('.scene')).toBeVisible();
  await frame.locator('.menu-button').tap();
  await frame.locator('a.brand').tap();
  await expect(frame.locator('#hall-taif')).toHaveText('تابع التحقيق');
  await expect(frame.locator('#taif-play')).toHaveText('تابع التحقيق');
  await frame.locator('#taif-play').tap();
  await expect(frame.locator('.start .primary')).toHaveText('متابعة');
});
test('a standalone visitor can enter the full shell with the right language', async t => {
  const {page, frame} = await visit(t,'content.html?lang=en&v=moon-1',320);
  await expect(page.locator('#full-site')).toBeVisible();
  await expect(page.locator('#full-site')).toHaveAttribute('href',/lang=en/);
  await expect(page.locator('#hall-taif')).toContainText('Arabic');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);
  await page.locator('#full-site').click();
  await expect(page.locator('#site-content')).toHaveCount(1);
  await expect(frame.locator('#full-site')).toBeHidden();
  await expect(frame.locator('#site-content')).toHaveCount(0);
  await expect(frame.locator('html')).toHaveAttribute('lang','en');
});
test('translation wrappers and native DOM error reporting coexist', async t => {
  const {page} = await visit(t,'content.html?v=moon-1',1280);
  await page.locator('#home-shelf > a').first().waitFor();
  const state = await page.evaluate(() => {
    const names = [];
    const a = document.createElement('div'), b = document.createElement('div');
    const foreign = b.appendChild(document.createTextNode('test'));
    for (const attempt of [() => a.removeChild(foreign), () => a.insertBefore(document.createTextNode('other'),foreign)]) {
      try { attempt(); } catch (e) { names.push(e.name); }
    }
    for (const node of document.querySelectorAll('.hallLine, #taif-play, #shadow-count')) {
      const wrap = document.createElement('font');
      wrap.append(...node.childNodes);
      node.append(wrap);
    }
    return names;
  });
  assert.deepEqual(state,['NotFoundError','NotFoundError']);
  await page.locator('.rvnLanguage [data-rvn-lang=en]').click();
  await expect(page.locator('#taif-play')).toContainText('Arabic');
  await expect(page.locator('.hallLine')).toContainText('Watch');
});
test('the optional assistant stays available without a network request on entry', async t => {
  const {page,outside}=await visit(t,'late-night/harbour-watch.html');
  await expect(page.locator('.rvw-launcher').first()).toBeAttached();
  assert.deepEqual(outside,[]);
});

test('the library progress link works in the shell and has a standalone game URL', async t => {
  const {page, frame} = await visit(t,'?lang=ar#home-arcade');
  await page.locator('#archive-skip').click({timeout:1000}).catch(() => {});
  await frame.locator('#home-shelf a').first().waitFor();
  const link = frame.locator('#home-progress');
  await expect(link).toHaveAttribute('href', './arcade/#95');
  await link.click();
  const title = frame.frameLocator('#game-view iframe').locator('#gameTitle');
  await expect(title).toContainText('تمثال');
  await title.press('Escape');
  await expect(frame.locator('#game-dialog')).toBeHidden();
  await expect(link).toBeFocused();
  await page.goto(await link.evaluate(a=>a.href));
  await expect(page.locator('#gameTitle')).toContainText('تمثال');
});

test('the Pages entry and standalone content describe one series and only link bundled artwork', async t => {
  for (const path of ['', 'content.html?v=moon-1']) {
    const {page, outside} = await visit(t, path, 1280);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#07080a');
    const info = await page.evaluate(()=>({
      canonical:document.querySelector('link[rel="canonical"]').href,
      alternates:Array.from(document.querySelectorAll('link[hreflang]'), a=>[a.hreflang, a.href]),
      structured:Array.from(document.querySelectorAll('script[type="application/ld+json"]'), t=>JSON.parse(t.textContent)),
      social:['og:title','og:image','og:description','og:url','og:image:alt','twitter:card','twitter:title','twitter:image','twitter:description','twitter:image:alt']
        .map(k=>document.querySelector('meta[property="'+k+'"],meta[name="'+k+'"]')?.content),
      assets:Array.from(document.querySelectorAll('.rvnVaultGrid a,.rvnVaultGrid img,.rvnPressAssets a,.rvnDropCard'),a=>a.getAttribute('src')||a.getAttribute('href'))
    }));
    const url='https://iid7oom21.github.io/abdulrhman/raven/';
    assert.equal(info.canonical,url);
    assert.deepEqual(Object.fromEntries(info.alternates),{ar:url,en:url+'?lang=en','x-default':url});
    assert.ok(info.social.every(Boolean));
    const byType=Object.fromEntries(info.structured.map(o=>[o['@type'],o]));
    assert.equal(byType.CreativeWorkSeries?.name,'RAVEN 17');
    assert.equal(byType.CreativeWorkSeries.publisher['@id'], byType.Organization['@id']);
    assert.equal(byType.WebSite.url, url);
    if (path) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
      assert.equal(info.assets.length,10);
      for (const item of info.assets) {
        assert.match(item,/^\.\.?\/assets\/.+\.(?:webp|svg)$/);
        assert.ok((await readFile(resolve(project,'raven',item))).length > 0);
      }
    }
    assert.ok(!outside.some(host=>host.includes('websitepublisher')));
  }
});

for (const [width, lang] of [[320,'ar'],[390,'en'],[1280,'ar'],[1280,'en']]) {
  test('seven destinations, menu, motion and terminal at '+width+' '+lang, async t => {
    const framed = width!==320 && !(width===1280 && lang==='en');
    const {page,frame}=await visit(t,(framed?'?':'content.html?v=moon-1&')+'lang='+lang+'#top',width,
      () => { if (location.protocol==='http:') sessionStorage.setItem('raven_prologue_v1','1'); });
    const view=framed?frame:page;
    await view.locator('#home-shelf > a').first().waitFor({state:'attached'});
    if (framed && await page.locator('#archive-entry-gate[open]').count()) await page.locator('#archive-skip').click();
    await expect(view.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
    await expect(view.locator('body > header.hall')).toHaveCount(1);
    await expect(view.locator('main header.hall')).toHaveCount(0);
    const regions = await view.locator('body > header.hall,main > section,body > footer').evaluateAll(nodes=>nodes.map(n=>n.id||n.localName));
    assert.deepEqual(regions,['top','raven-17','dialogue-preview','worlds-hub','behind-frame','contact-press','footer']);
    await expect(view.locator('#worlds-hub #home-query')).toHaveCount(1);
    await expect(view.locator('#worlds-hub #home-shuffle')).toHaveCount(1);
    const skip = view.locator('.rvnSkipLink');
    await skip.focus();
    await skip.press('Enter');
    await expect(view.locator('#main-content')).toBeFocused();
    const menu=view.locator('#ravenMenuToggle');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded','true');
    await expect(view.locator('#ravenMotionToggle')).toBeVisible();
    assert.equal(await view.locator('#ravenHeroMotion').evaluate(v=>v.paused),true);
    await view.locator('#ravenMotionToggle').press('Escape');
    await expect(menu).toBeFocused();
    await expect(view.locator('#ravenNavPanel')).toBeHidden();
    await view.locator('#archive-experience details summary').click();
    const terminal=view.locator('#rvnOpenTerminal');
    await terminal.click();
    await expect(view.locator('#rvnTermInput')).toBeFocused();
    await view.locator('#rvnTermInput').press('Escape');
    await expect(view.locator('#rvnTerminal')).toBeHidden();
    await expect(terminal).toBeFocused();
    assert.equal(await view.locator('html').evaluate(n=>n.scrollWidth<=innerWidth),true);
  });
}

test('home uses one local layout and independent module entries for the hall and library', async t => {
  const {page}=await visit(t,'content.html?lang=en',1280);
  const markup=await readFile(resolve(project,'raven/content.html'),'utf8');
  const files=await page.evaluate(source=>({
    // The reading controls and the assistant may add their own shared sheet.
    sheets:[...new DOMParser().parseFromString(source,'text/html').querySelectorAll('link[rel="stylesheet"]')].map(n=>n.getAttribute('href')),
    entries:[...document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src'))
  }),markup);
  assert.equal(files.sheets.filter(s=>s.includes('/raven-home-stage.css')).length,1);
  assert.ok(files.sheets.length<=8);
  assert.ok(!files.sheets.some(s=>/hotfix|hall-layout|atlas\.css/.test(s)));
  // The independent, deferred assistant has its own single-file budget.
  assert.deepEqual(files.entries.filter(s=>s.endsWith('/raven-ai.js')),['./raven-ai.js']);
  assert.ok(files.entries.filter(s=>!s.endsWith('/raven-ai.js')).length<=6);
  assert.ok(files.entries.some(s=>s.startsWith('./assets/home.js')));
  assert.ok(files.entries.some(s=>s.startsWith('./assets/home-library.js')));
});
