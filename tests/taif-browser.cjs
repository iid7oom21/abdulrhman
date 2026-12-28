// No authored path, private manuscript or answers are needed to check the public game.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { resolve, sep } = require('node:path');
const { chromium, expect } = require('playwright/test');

const root = resolve(__dirname, '..');
const prefix = 'http://127.0.0.1/abdulrhman/';
const home = prefix + 'raven/';
const game = home + 'deleted-name/taif/';
const slot = 'raven.taif.t1';
let browser;
test.before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' });
});
test.after(() => browser.close());

async function open(t, width, from = game, setup) {
  const mobile = width < 700;
  const context = await browser.newContext({
    viewport: { width, height: mobile ? (width === 320 ? 640 : 844) : 820 },
    reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile, locale: 'ar-SA'
  });
  context.setDefaultTimeout(12000);
  const errors = [], requests = [];
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  await context.route('**/*', async route => {
    const request = route.request();
    const url = request.url();
    requests.push(request);
    if (!url.startsWith(prefix)) return route.abort();
    const relative = decodeURIComponent(new URL(url).pathname.slice(new URL(prefix).pathname.length));
    const path = resolve(root, relative, relative.endsWith('/') ? 'index.html' : '');
    if (!path.startsWith(root + sep)) return route.abort();
    await route.fulfill({ path });
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  if (setup) await setup(context);
  await page.goto(from, {waitUntil:'domcontentloaded'});
  const f = page.frameLocator('#site-content');
  const activate = locator => mobile ? locator.tap() : locator.press('Enter');
  const record = () => page.evaluate(key => localStorage.getItem(key), slot);
  const ready = async () => {
    await page.waitForURL(u => u.pathname === new URL(game).pathname);
    await expect(f.locator('.start .primary')).toBeVisible();
    await expect(f.locator('html')).toHaveAttribute('dir','rtl');
    await expect(page.locator('#music-track-picker option')).toHaveCount(18);
    await expect(page.locator('[data-raven-visitor-widget]')).toBeHidden();
    assert.equal(await f.locator('html').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
    assert.equal(await page.locator('link[rel="canonical"]').first().getAttribute('href'),
      'https://iid7oom21.github.io/abdulrhman/raven/deleted-name/taif/');
  };
  return {page, f, context, requests, activate, ready, record};
}

test('the welcome screen, home artwork, menu, case section and short opening lead to Taif', async t => {
  const {page, f, activate, ready} = await open(t, 390, home);
  const gate = page.locator('#archive-taif');
  await expect(gate).toBeInViewport({ratio:1});
  await expect(gate).toContainText('الاسم المحذوف');
  await page.locator('#site-soundtrack').evaluate(node => node.dataset.check = 'kept');
  await activate(gate);
  await ready();
  await expect(page.locator('#site-soundtrack')).toHaveAttribute('data-check','kept');
  await activate(f.locator('a.brand'));
  const poster = f.locator('#taif-poster');
  await expect(poster).toBeInViewport();
  await expect(f.locator('#taif-play')).toHaveAttribute('href','./deleted-name/taif/');
  await activate(f.locator('#ravenMenuToggle'));
  await expect(f.locator('#taif-menu')).toBeVisible();
  await expect(f.locator('#taif-menu')).toHaveAttribute('href','./deleted-name/taif/');
  await activate(f.locator('#ravenMenuToggle'));
  const bounds = await f.locator('.casePoster img').boundingBox();
  await page.touchscreen.tap(bounds.x + bounds.width/2, bounds.y + bounds.height/2);
  await ready();
  await page.goBack();
  await activate(f.locator('#rvnHeroEnterDeletedName'));
  await expect(f.locator('#task-message-preview')).toBeVisible();
  await activate(f.locator('.taif-jump a'));
  await ready();
  await expect(page.locator('#site-soundtrack')).toHaveAttribute('data-check','kept');
});

for (const width of [320,1280]) {
  test('direct link opens a new investigation, then resumes the same saved scene at '+width+'px', async t => {
    const {page, f, activate, ready, requests, record} = await open(t,width);
    await ready();
    const start = f.locator('.start .primary');
    await expect(start).toHaveText('تحقيق جديد');
    await expect(f.locator('.start .echo')).toHaveCount(0);
    assert.equal(requests.filter(r => r.url().endsWith('.bin')).length,0);
    await activate(start);
    const inspect = f.getByRole('button',{name:'أفحص موضع التوقيع'});
    await expect(inspect).toBeVisible();
    await activate(inspect);
    await expect(inspect).toHaveCount(0);
    const title = await f.locator('.scene-title').innerText();
    const last = await record();
    assert.ok(last);
    await activate(f.locator('.book-button'));
    await expect(f.locator('#overlay details').first()).toBeVisible();
    await activate(f.locator('.pages>.primary'));
    assert.equal(await record(),last);
    await page.reload();
    await ready();
    await expect(start).toHaveText('متابعة');
    await activate(start);
    await expect(f.locator('.scene-title')).toHaveText(title);
    assert.equal(await record(),last);
    await expect(f.locator('.story')).toBeVisible();
    assert.ok(requests.some(r => r.url().endsWith('.bin')));
    assert.deepEqual(requests.filter(r => !r.url().startsWith(prefix) || r.method() !== 'GET' ||
      r.url().includes('/api/')).map(r => r.url()), []);
  });
}

test('a temporarily unavailable page leaves the saved turn intact for a retry', async t => {
  const {page,f,activate,ready,record} = await open(t,390);
  await ready();
  await activate(f.locator('.start .primary'));
  const knock = f.getByRole('button',{name:'أطرق الباب'});
  await expect(knock).toBeVisible();
  const before = await record();
  await page.route('**/*.bin', route => route.abort());
  await activate(knock);
  await expect(f.locator('#alert')).toContainText('تعذّر تحميل المشهد');
  assert.equal(await record(),before);
  await page.unroute('**/*.bin');
  await activate(f.getByRole('button',{name:'إعادة المحاولة'}));
  await expect(knock).toHaveCount(0);
  assert.notEqual(await record(),before);
});

test('a blocked save store gives a visible warning and keeps the story playable', async t => {
  const {f,activate,ready,record} = await open(t,320,game, context => context.addInitScript(key => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (name === key && window !== window.top) throw new DOMException('Unavailable','SecurityError');
      return getItem.call(this,name);
    };
  },slot));
  await ready();
  await expect(f.locator('.metadata')).toContainText('حفظ مؤقّت');
  await activate(f.locator('.start .primary'));
  await activate(f.getByRole('button',{name:'أطرق الباب'}));
  await expect(f.getByRole('button',{name:'أطرق الباب'})).toHaveCount(0);
  assert.equal(await record(),null);
});

test('a stale tab cannot overwrite a newer choice, and a damaged record falls back one turn', async t => {
  const {page,context,f,activate,ready,record} = await open(t,1280);
  await ready();
  await page.evaluate(() => localStorage.setItem('raven.other.example','untouched'));
  await activate(f.locator('.start .primary'));
  const inspect = f.getByRole('button',{name:'أفحص موضع التوقيع'});
  await expect(inspect).toBeVisible();
  const second = await context.newPage();
  await second.goto(game);
  const other = second.frameLocator('#site-content');
  await other.getByRole('button',{name:'متابعة',exact:true}).click();
  const knock = other.getByRole('button',{name:'أطرق الباب'});
  await expect(knock).toBeVisible();
  await activate(inspect);
  await expect(inspect).toHaveCount(0);
  const saved = await record();
  const title = await f.locator('.scene-title').innerText();
  await knock.click();
  await expect(other.locator('#alert')).toContainText('تبويب آخر');
  assert.equal(await record(),saved);
  await other.getByRole('button',{name:'تحديث القائمة'}).click();
  await other.getByRole('button',{name:'متابعة',exact:true}).click();
  await expect(other.locator('.scene-title')).toHaveText(title);
  await second.close();
  await page.evaluate(key => localStorage.setItem(key,'{'),slot);
  await page.reload();
  await ready();
  await expect(f.locator('.hero')).toContainText('استعدنا آخر نقطة حفظ سليمة');
  await activate(f.locator('.start .primary'));
  await expect(inspect).toBeVisible();
  await activate(inspect);
  await expect(f.locator('.scene-title')).toHaveText(title);
  assert.equal(await page.evaluate(() => localStorage.getItem('raven.other.example')), 'untouched');
});
