// CHROMIUM_PATH=/usr/bin/chromium node --test tests/library.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {stat} = require('node:fs/promises');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = path.resolve(__dirname, '..');
const mount = 'http://127.0.0.1/abdulrhman/';
const hall = mount + 'raven/';
function localFile(url) {
  const name = new URL(url).pathname.slice(new URL(mount).pathname.length);
  const file = path.resolve(root, name, name.endsWith('/') ? 'index.html' : '');
  assert.ok(file.startsWith(root + path.sep));
  return file;
}
test('each Road night is searchable by both titles and either digit set', async () => {
  const {roads,roadFilter,roadTitle} = await import('../raven/dispatch/wave/catalog.js');
  assert.deepEqual(roads.map(item => item.id), Array.from({length:100}, (_, i) => i+101));
  for (const {id,title} of roads) {
    assert.equal(roadTitle(id,false),title);
    assert.ok(roadFilter(title)(id), title);
    assert.ok(roadFilter(roadTitle(id,true))(id), roadTitle(id,true));
    const eastern = String(id).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    for (const query of [String(id),eastern]) {
      const matches = roadFilter(query);
      assert.deepEqual(roads.filter(item => matches(item.id)).map(item => item.id), [id]);
    }
  }
});

test('each Shadow file is searchable by both titles and either digit set', async () => {
  const {items,shadowFilter,shadowTitle,shadowCover} = await import('../raven/dispatch/third/catalog.js');
  assert.deepEqual(items.map(item => item.id), Array.from({length:50}, (_, i) => i+201));
  assert.equal(new Set(items.map(item => shadowTitle(item.id,true))).size, 50);
  for (const {id,title} of items) {
    assert.equal(shadowTitle(id,false),title);
    assert.ok(shadowFilter(title)(id), title);
    assert.ok(shadowFilter(shadowTitle(id,true))(id), shadowTitle(id,true));
    assert.ok((await stat(path.join(root,'raven/dispatch',shadowCover(id).split('?')[0]))).size > 2000, shadowCover(id));
    const eastern = String(id).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    for (const query of [String(id),eastern]) {
      const matches = shadowFilter(query);
      assert.deepEqual(items.filter(item => matches(item.id)).map(item => item.id), [id]);
    }
  }
});

test('the integrated RAVEN library', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors = [];
  const fetched = [];
  page.on('request', req => fetched.push(new URL(req.url()).pathname));
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(mount)) return route.abort();
    if (route.request().resourceType() === 'media' && !url.includes('/assets/audio/raven/')) return route.abort();
    return route.fulfill({path:localFile(url)});
  });
  const frame = page.frameLocator('#site-content');
  const filter = frame.locator('#home-filter');
  const query = frame.locator('#home-query');
  const tiles = frame.locator('#home-shelf > a');
  const tabs = frame.locator('#library-groups button');
  const shorts = frame.locator('#library-groups [data-choice="shorts"]');
  const roads = frame.locator('#library-groups [data-choice="roads"]');
  const count = frame.locator('#home-count');
  async function checkLastTab(label) {
    const last = tabs.last();
    await expect(last).toHaveText(label);
    const clearance = await last.evaluate(button => {
      const rail = button.parentElement;
      button.scrollIntoView({inline:'end', block:'nearest', behavior:'instant'});
      const bounds = rail.getBoundingClientRect();
      const tab = button.getBoundingClientRect();
      const gap = getComputedStyle(rail).direction === 'rtl' ? tab.left - bounds.left : bounds.right - tab.right;
      rail.scrollLeft = 0;
      return gap;
    });
    assert.ok(clearance >= 27, label + ' clears the edge fade'); // allow subpixel rounding
  }
  await page.goto(hall);
  await page.frameLocator('#site-content').locator('#ravenMenuToggle').tap();
  await page.frameLocator('#site-content').locator('#ravenNavPanel [href="#home-arcade"]').tap();
  await page.waitForURL(url => url.hash === '#home-arcade');
  await expect(tiles).toHaveCount(474);
  assert.deepEqual(fetched.filter(url => /dispatch\/(noir|soundlab|objects|cutroom|press|wave|third)\/(?!(catalog|shared|keys)\.js$).*\.js$/.test(url)), [],
    'home loads the catalogues and shared controls without any Road nights or Shadow files experience modules');
  const inventory = await tiles.evaluateAll(links => links.map(a => ({
    path:a.href, image:a.querySelector('img')?.src, label:a.innerText, id:a.id,
    target:a.dataset.group === 'tales'
      ? a.pathname.endsWith('/raven/short-cases/') && 'tale-' + new URL(a.href).searchParams.get('story') === a.dataset.entry
      : a.pathname.endsWith('/raven/dispatch/')
      ? (a.dataset.group === 'roads' && /^#entry-(1\d\d|200)$/.test(a.hash) && a.dataset.entry === 'road-' + a.hash.slice(7))
        || (a.dataset.group === 'shadow' && /^#entry-2([0-4]\d|50)$/.test(a.hash) && a.dataset.entry === 'shadow-' + a.hash.slice(7))
        || (a.dataset.group === 'files' && /^#case-([1-9]|1\d|2[0-5])$/.test(a.hash))
        || (['patrol','bell'].includes(a.dataset.entry) && a.hash === '#' + a.dataset.entry)
      : a.hash && !a.hash.startsWith('#game-') ? !!document.getElementById(a.hash.slice(1)) : true
  })));
  assert.equal(new Set(inventory.map(item => item.id)).size, 474);
  assert.equal(new Set(inventory.map(item => item.path)).size, 474);
  const ninth = inventory.find(item => item.id === 'entry-ninth-line');
  assert.match(ninth.path, /\/games\/ninth-line\//);
  assert.match(ninth.label, /الخط التاسع/);
  const pier = inventory.find(item => item.id === 'entry-pier-seven');
  assert.match(pier.path, /\/games\/pier-seven\//);
  assert.match(pier.label, /نداء الرصيف ٧/);
  for (const item of inventory) {
    assert.ok(item.target && item.label && item.path.startsWith(mount), item.id);
    assert.ok((await stat(localFile(item.path))).isFile(), item.path);
    if (item.image?.startsWith(mount)) assert.ok((await stat(localFile(item.image))).isFile(), item.image);
  }
  assert.equal(await frame.locator('html').evaluate(node => node.scrollWidth <= innerWidth), true);
  assert.deepEqual(await tabs.evaluateAll(items => items.slice(0, 5).map(b => b.dataset.choice)), ['all','games','shorts','roads','shadow']);
  // The first screen of the mixed shelf holds games, a Road night and a film scene.
  assert.deepEqual(await tiles.evaluateAll(links => links.slice(0, 4).map(a => a.id)), ['short-1','short-2','entry-road-101','entry-shadow-221']);
  await expect(shorts).toBeInViewport({ratio:1});
  await expect(roads).toContainText('ليالي الطريق');
  await expect(shorts).toContainText('ألعاب قصيرة');
  await expect(shorts.locator('small')).toHaveText('100');
  await expect(frame.locator('#home-arcade-title')).toHaveCSS('font-kerning', 'normal');
  await checkLastTab('خطط ودفاتر');
  await expect(frame.locator('#home-progress')).toContainText('الألعاب القصيرة');
  await tabs.nth(1).tap();
  await expect(count).toHaveText('1–4 / 105');
  const gameIds = await tiles.evaluateAll(items => items.map(a => a.id));
  assert.equal(new Set(gameIds).size, 105);
  assert.deepEqual(gameIds.slice(0, 8), ['short-1','short-2','short-3','short-4',
    'entry-deleted-name-night','entry-night-of-the-raven','entry-ravnrise','entry-space-worm']);
  await frame.locator('#home-next').tap();
  await expect(count).toHaveText('5–8 / 105');
  const covers = frame.locator('#home-shelf [data-group="games"] img');
  await expect(covers).toHaveCount(5);
  for (const [i,cover] of (await covers.all()).entries()) {
    if (i === 4) await frame.locator('#home-next').tap();
    await expect(cover).toBeInViewport({ratio:1});
    await expect(cover).toHaveAttribute('src', /^\.\/assets\/game-covers\/.+\.webp$/);
    assert.equal(await cover.evaluate(async img => { await img.decode(); return img.naturalWidth / img.naturalHeight; }), 8/5);
  }
  await shorts.tap();
  await expect(filter).toHaveValue('shorts');
  await expect(count).toHaveText('1–4 / 100');
  assert.deepEqual(await tiles.evaluateAll(items => items.map(a => a.id)), Array.from({length:100}, (_, i) => 'short-' + (i + 1)));
  await query.fill('صعود رايفن');
  await expect(tiles).toHaveCount(0);
  await expect(frame.locator('#home-no-games')).toBeVisible();
  await query.fill('٩١');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('href', '#game-91');
  await query.clear();
  await frame.locator('#home-next').tap();
  await expect(count).toHaveText('5–8 / 100');
  await frame.locator('#short-5').tap();
  await page.waitForURL(url => url.hash === '#game-5');
  await expect(frame.locator('#game-dialog')).toBeVisible();
  await page.goBack();
  await expect(frame.locator('#game-dialog')).toBeHidden();
  await expect(filter).toHaveValue('shorts');
  await expect(shorts).toHaveAttribute('aria-pressed','true');
  await expect(count).toHaveText('5–8 / 100');
  await expect(frame.locator('#short-5')).toBeInViewport({ratio:1});
  for (let group = 0; group < 10; group++) {
    await filter.selectOption(String(group));
    await expect(tiles).toHaveCount(10);
    await expect(tiles.first()).toHaveAttribute('href', '#game-' + (group * 10 + 1));
    await expect(shorts).toHaveAttribute('aria-pressed','true');
  }
  await filter.selectOption('done');
  await expect(tiles).toHaveCount(0);
  await filter.selectOption('new');
  await expect(tiles).toHaveCount(100);
  await expect(shorts).toHaveAttribute('aria-pressed','true');
  for (const [group, count] of Object.entries({
    games:105, shorts:100, roads:100, shadow:50, files:25, screen:6, case:5, studio:4, night:42, ink:14, workshops:35, cinema:25, lab:9, extras:6, music:18
  })) {
    await filter.selectOption(group);
    await expect(tiles).toHaveCount(count);
    await expect(frame.locator('#library-groups [data-choice="'+group+'"]')).toHaveAttribute('aria-pressed','true');
  }
  const song = page.locator('#site-soundtrack');
  const original = await song.elementHandle();
  await frame.locator('#entry-song-1').tap();
  await expect(song).toHaveAttribute('src', /14\.mp3$/);
  await page.waitForFunction(() => !document.querySelector('#site-soundtrack').paused);
  await filter.selectOption('all');
  await query.fill('صعود رايفن');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('href', '#game-ravnrise');
  await query.fill('٩١');
  await expect(tiles.first()).toHaveAttribute('href', '#game-91');
  await query.fill('١٢١');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('href', /dispatch\/\?lang=ar#entry-121$/);
  await expect(tiles.first()).toContainText('راديو منتصف الليل');
  await query.fill('200');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('id','entry-road-200');
  await query.fill('٢٢١');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('href', '/abdulrhman/raven/dispatch/?lang=ar#entry-221');
  await expect(tiles.first()).toContainText('باب الأرشيف');
  await expect(tiles.first().locator('small')).toHaveText('لوحة المخرج · 221');
  await query.fill('250');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('id','entry-shadow-250');
  await query.fill('251');
  await expect(tiles).toHaveCount(0);
  await query.fill('ملفات الظل');
  await expect(tiles).toHaveCount(50);
  await query.fill('مفتاح النزيل');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('href', '/abdulrhman/raven/dispatch/?lang=ar#bell');
  await query.fill('الوردية الأخيرة');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('id','entry-patrol');
  await expect(tiles.first()).toHaveAttribute('href', '/abdulrhman/raven/dispatch/?lang=ar#patrol');
  await expect(tiles.first().locator('small')).toContainText('5 د');
  await query.fill('The Last Shift');
  await expect(tiles).toHaveCount(1);
  // Archive files open in a window over the hall, so closing one finds the same search.
  const file = frame.frameLocator('#file-view iframe'), close = frame.locator('#file-close');
  await tiles.first().tap();
  await expect(file.locator('.pt-game h1')).toHaveText('الوردية الأخيرة');
  await close.tap();
  await expect(query).toHaveValue('The Last Shift');
  await query.clear();
  await filter.selectOption('cinema');
  await query.fill('طاولة');
  await frame.locator('#entry-cinema-03-light').tap();
  await expect(frame.locator('.workbench')).toBeEnabled();
  await page.locator('#site-library').tap();
  await expect(query).toHaveValue('طاولة');
  await expect(filter).toHaveValue('cinema');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toBeInViewport();
  await query.clear();
  await frame.locator('#library-groups [data-choice="studio"]').tap();
  await frame.locator('#entry-studio').tap();
  await expect(frame.locator('#root button').first()).toBeVisible();
  await page.goBack();
  await expect(filter).toHaveValue('studio');
  await expect(frame.locator('#entry-studio')).toBeInViewport();
  assert.ok(await original.evaluate(a => a === document.querySelector('#site-soundtrack') && !a.paused));
  await frame.locator('[data-raven-language="en"]').first().tap();
  await expect(frame.locator('#home-arcade-title')).toHaveText('RAVEN library');
  await checkLastTab('Extras');
  await expect(frame.locator('#entry-visual-lab')).toHaveAttribute('href', /visual-lab\/\?lang=en/);
  await expect(shorts).toContainText('Quick games');
  await expect(frame.locator('#home-progress')).toContainText('Quick games');
  await shorts.tap();
  await expect(frame.locator('#home-shelf')).toHaveAttribute('dir', 'ltr');
  await expect(count).toHaveText('1–4 / 100');
  await frame.locator('#home-next').tap();
  await expect(count).toHaveText('5–8 / 100');
  await expect(frame.locator('#short-5')).toBeInViewport({ratio:1});
  await frame.locator('#home-prev').tap();
  await expect(count).toHaveText('1–4 / 100');
  await expect(frame.locator('#short-1')).toBeInViewport({ratio:1});
  await filter.selectOption('case');
  await expect(frame.locator('#entry-patrol strong')).toHaveText('The Last Shift');
  await expect(frame.locator('#entry-patrol')).toHaveAttribute('href', '/abdulrhman/raven/dispatch/?lang=en#patrol');
  await roads.tap();
  await expect(roads).toContainText('Road nights');
  await expect(tiles).toHaveCount(100);
  const entries = await tiles.evaluateAll(nodes=>nodes.map(a=>({
    id:a.dataset.entry, cover:a.querySelector('img').src, title:a.querySelector('strong').textContent
  })));
  assert.deepEqual(entries.map(x=>x.id),Array.from({length:100},(_,i)=>'road-'+(101+i)));
  assert.equal(new Set(entries.map(x=>x.cover)).size,100);
  assert.equal(new Set(entries.map(x=>x.title)).size,100);
  assert.ok(entries.every(x=>/[a-z]/i.test(x.title)));
  for (const [term,number] of [['جوال مفقود',141],['١٠٥',105],['Press Kit',182],['sound effects',185],['راديو منتصف الليل',121]]) {
    await query.fill(term);
    await expect(tiles).toHaveCount(1);
    await expect(tiles.first()).toHaveAttribute('href', '/abdulrhman/raven/dispatch/?lang=en#entry-'+number);
  }
  await expect(tiles.first()).toContainText('Midnight Radio 17');
  await tiles.first().tap();
  await expect(file.locator('.wave-head h1')).toContainText('راديو منتصف الليل');
  await expect(file.locator('.dispatch-content')).toHaveAttribute('lang','ar');
  await close.tap();
  await expect(query).toHaveValue('راديو منتصف الليل');
  await expect(filter).toHaveValue('roads');
  await expect(tiles).toHaveCount(1);
  await tiles.first().tap();
  await file.locator('.wave-bar a').tap();
  const grid = file.locator('.w-grid');
  await expect(grid).toHaveAttribute('lang','en');
  await expect(grid).toHaveAttribute('dir','ltr');
  const cards = grid.locator('.w-card');
  await expect(cards).toHaveCount(100);
  const gallery = await cards.evaluateAll(nodes=>nodes.map(a=>({
    id:'road-'+a.hash.slice(7), cover:a.querySelector('img').src,title:a.querySelector('strong').textContent
  })));
  assert.deepEqual(gallery,entries);
  await file.locator('.w-tools input').fill('١٤١');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('The Lost Phone');
  await file.locator('.w-tools input').fill('Time Capsule');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute('href','#entry-198');

  // A Shadow file opens from the shelf, and Back returns to the same search.
  await close.tap();
  await expect(query).toHaveValue('راديو منتصف الليل');
  await query.clear();
  await filter.selectOption('shadow');
  await expect(tiles).toHaveCount(50);
  const shadows = await tiles.evaluateAll(nodes=>nodes.map(a=>({
    id:a.dataset.entry, cover:a.querySelector('img').src, title:a.querySelector('strong').textContent
  })));
  assert.deepEqual(shadows.map(x=>x.id),Array.from({length:50},(_,i)=>'shadow-'+(201+i)));
  assert.equal(new Set(shadows.map(x=>x.cover)).size,50);
  assert.ok(shadows.every(x=>/[a-z]/i.test(x.title)));
  await query.fill('invisible ink');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first().locator('small')).toHaveText('Forensics lab · 212');
  await tiles.first().tap();
  await expect(file.locator('.wave-head h1')).toHaveText('الحبر الخفي');
  await expect(file.locator('.wave-third .ws')).toBeVisible();
  await page.goBack();
  await expect(filter).toHaveValue('shadow');
  await expect(query).toHaveValue('invisible ink');
  await expect(tiles.first()).toBeInViewport();
  // Its index is the hall's own section, with the same names and pictures.
  await tiles.first().tap();
  await file.locator('.wave-bar a').tap();
  await page.waitForURL(url => url.hash === '#shadow-files');
  await expect(frame.locator('#shadow-shelf .shadowItem')).toHaveCount(50);
  const section = await frame.locator('#shadow-shelf .shadowItem').evaluateAll(nodes=>nodes.map(a=>({
    id:'shadow-'+a.hash.slice(7), cover:a.querySelector('img').src, title:a.querySelector('strong').textContent
  })));
  assert.deepEqual(section.sort((a,b) => a.id.localeCompare(b.id)),shadows);
  assert.deepEqual(errors, []);
});
