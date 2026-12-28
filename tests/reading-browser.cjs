// CHROMIUM_PATH=/usr/bin/chromium node --test tests/reading-browser.cjs
// Exercise display settings through the same Pages mount as a visitor.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { resolve, sep } = require('node:path');
const { readFileSync } = require('node:fs');
const { chromium, expect } = require('playwright/test');

const root = resolve(__dirname, '..');
const prefix = 'http://127.0.0.1/abdulrhman/';
const home = prefix + 'raven/';
const displayKey = 'raven.reading.v1';
let browser;
test.before(async () => {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
});
test.after(() => browser.close());

async function visit(t, path='', width=390, setup) {
  const mobile = width < 700;
  const context = await browser.newContext({
    viewport:{width, height:width===320 ? 568 : 844},
    hasTouch:mobile, isMobile:mobile, locale:'ar-SA', reducedMotion:'reduce'
  });
  context.setDefaultTimeout(12000);
  const errors = [];
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  context.on('weberror', e => errors.push(e.error().message));
  context.on('response', r => {
    if (r.url().includes('/home/velvet/') && !r.ok()) errors.push(r.status()+' '+r.url());
  });
  await context.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(prefix)) return route.abort();
    const relative = decodeURIComponent(new URL(url).pathname.slice(new URL(prefix).pathname.length));
    const file = resolve(root,relative,relative.endsWith('/') ? 'index.html' : '');
    return file.startsWith(root+sep) ? route.fulfill({path:file}) : route.abort();
  });
  if (setup) await context.addInitScript(setup);
  const page = await context.newPage();
  await page.goto(home+path,{waitUntil:'domcontentloaded'});
  const f = page.frameLocator('#site-content');
  const panel = page.locator('#reading-sheet');
  const press = locator => mobile ? locator.tap() : locator.press('Enter');
  return {context,page,f,panel,press};
}

// Applicable to text with an opaque backing colour. Art and film are reviewed separately.
async function legible(locator, minimumSize) {
  const result = await locator.first().evaluate(el => {
    const view = el.ownerDocument.defaultView;
    const style = node => view.getComputedStyle(node);
    function luminance(color) {
      const rgb = color.match(/[\d.]+/g).slice(0,3).map(value => {
        const channel = Number(value)/255;
        return channel <= .04045 ? channel/12.92 : ((channel+.055)/1.055)**2.4;
      });
      return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    }
    let surface = el;
    while (surface && style(surface).backgroundColor === 'rgba(0, 0, 0, 0)') surface = surface.parentElement;
    const light = luminance(style(surface).backgroundColor), ink = luminance(style(el).color);
    return {
      size:parseFloat(style(el).fontSize),
      surface:light,
      contrast:(Math.max(light,ink)+.05)/(Math.min(light,ink)+.05)
    };
  });
  assert.ok(result.size >= minimumSize, 'font size '+result.size+'px');
  assert.ok(result.contrast >= 7, 'text contrast '+result.contrast.toFixed(1));
  assert.ok(result.surface < .1, 'reading surface must stay dark');
}

for (const lang of ['ar','en']) {
  test(lang+' on a 320px phone: menu, reading controls and illustrated destinations', async t => {
    const {page, f, panel, press} = await visit(t,'?lang='+lang,320);
    const welcome = page.locator('#archive-reading');
    const row = page.locator('.featuredGames.compact');
    await expect(welcome).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('data-reading','velvet');
    await expect(page.locator('#archive-entry-gate')).toHaveCSS('background-image',/\/raven\/assets\/home\/velvet\/mulberry\.webp/);
    await legible(page.locator('#archive-entry-title'),22);
    await legible(page.locator('#archive-skip'),15);
    await expect(row).toBeInViewport({ratio:1});
    await expect(welcome).toHaveAccessibleName(lang==='ar'?'الإضاءة وحجم النص':'Display and text size');
    await press(welcome);
    await expect(panel).toBeVisible();
    await legible(panel.locator('.reading-sample'),17);
    await expect(panel.locator('[data-theme=velvet]')).toHaveText(lang==='ar'?'مخملي':'Velvet');
    await expect(panel.locator('[data-theme=velvet]')).toHaveAttribute('aria-pressed','true');
    await expect(panel.locator('[data-theme=amber]')).toHaveText(lang==='ar'?'عنبري':'Amber');
    await press(panel.locator('[data-theme=night]'));
    await expect(page.locator('#archive-entry-gate')).not.toHaveCSS('background-image',/url\(/);
    await press(panel.locator('[data-type=big]'));
    await press(panel.locator('.apply-reading'));
    await expect(panel).toBeHidden();
    await press(page.locator('#archive-skip'));
    await expect(f.locator('html')).toHaveAttribute('data-reading','night');
    await expect(f.locator('html')).toHaveAttribute('data-large-type','');
    await expect(f.locator('.world img')).toHaveCount(6);
    await f.locator('.world img').evaluateAll(images => Promise.all(images.map(i => i.decode())));
    await legible(f.locator('.worldName'),17);
    assert.ok(await f.locator('html').evaluate(r => r.scrollWidth <= r.clientWidth+1));
    await page.reload({waitUntil:'domcontentloaded'});
    await expect(page.locator('html')).toHaveAttribute('data-reading','night');
    await expect(f.locator('html')).toHaveAttribute('data-large-type','');
    assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),displayKey),{theme:'night',large:true});
  });
}

test('a saved daylight preference opens on velvet in the player, notebook and standalone rooms', async t => {
  const {page,f,panel,press} = await visit(t,'deleted-name/taif/',390,() => {
    if (location.protocol==='http:' && !localStorage.getItem('raven.reading.v1'))
      localStorage.setItem('raven.reading.v1',JSON.stringify({theme:'day',large:true}));
  });
  const velvetLarge = async doc => {
    await expect(doc.locator('html')).toHaveAttribute('data-reading','velvet');
    await expect(doc.locator('html')).toHaveAttribute('data-large-type','');
  };
  await velvetLarge(page);
  await velvetLarge(f);
  await press(f.locator('.start .primary'));
  await legible(f.locator('.speech'),23);
  await legible(f.locator('.choice'),20);
  await press(f.locator('.book-button'));
  await expect(f.locator('#overlay')).toBeVisible();
  await legible(f.locator('#dialog-title'),20);
  await page.goto(home+'lab/',{waitUntil:'domcontentloaded'});
  await velvetLarge(page);
  await press(page.locator('#standalone-reading'));
  await press(panel.locator('[data-theme=night]'));
  await press(panel.locator('[data-theme=velvet]'));
  await press(panel.locator('.apply-reading'));
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),displayKey),{theme:'velvet',large:true});
  await page.reload({waitUntil:'domcontentloaded'});
  await velvetLarge(page);
  await legible(page.locator('.card p'),20);
});

test('the amber fabric reaches the scene and notebook, and survives reopening with the same save', async t => {
  const {page,f,panel,press} = await visit(t,'deleted-name/taif/',390,() => {
    if (location.protocol==='http:' && !localStorage.getItem('raven.reading.v1'))
      localStorage.setItem('raven.reading.v1',JSON.stringify({theme:'gold',large:false}));
  });
  const amber = /\/raven\/assets\/home\/velvet\/amber\.webp/;
  await expect(f.locator('html')).toHaveAttribute('data-reading','velvet');
  await press(f.locator('.start .primary'));
  await expect(f.locator('[data-action=inspect]')).toBeVisible();
  const slot = () => page.evaluate(()=>localStorage.getItem('raven.taif.t1'));
  const original = await slot();
  assert.ok(original);
  await press(page.locator('#site-reading'));
  await press(panel.locator('[data-theme=amber]'));
  await expect(panel.locator('[data-theme=amber]')).toHaveAttribute('aria-pressed','true');
  await expect(panel).toHaveCSS('background-image',amber);
  await press(panel.locator('.apply-reading'));
  await expect(f.locator('.scene .story')).toHaveCSS('background-image',amber);
  await press(f.locator('.book-button'));
  await expect(f.locator('#overlay')).toHaveCSS('background-image',amber);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(f.locator('html')).toHaveAttribute('data-reading','amber');
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),displayKey),{theme:'amber',large:false});
  assert.equal(await slot(),original);
});

test('unavailable textures leave the fallback gradients and controls in place', async t => {
  const {context,page,panel,press} = await visit(t,'',320);
  const blocked = new Set();
  await context.route('**/home/velvet/*.webp', route => {
    blocked.add(route.request().url().split('/').at(-1));
    return route.abort();
  });
  await page.reload({waitUntil:'domcontentloaded'});
  const gate = page.locator('#archive-entry-gate');
  for (const theme of ['velvet','amber']) {
    await press(page.locator('#archive-reading'));
    await press(panel.locator('[data-theme='+theme+']'));
    await press(panel.locator('.apply-reading'));
    await expect(gate).toHaveCSS('background-image', /webp".*linear-gradient/);
    await legible(page.locator('#archive-skip'),15);
  }
  await expect.poll(()=>[...blocked].sort()).toEqual(['amber.webp','mulberry.webp']);
  await press(page.locator('#archive-skip'));
  await expect(gate).toBeHidden();
});

test('a keyboard change keeps the scene, the saved investigation and the music element intact', async t => {
  const {page,f,panel,press} = await visit(t,'deleted-name/taif/',1200,() => {
    if (location.protocol === 'http:') localStorage.setItem('raven.dispatch.quiet','true');
  });
  await press(f.locator('.start .primary'));
  await expect(f.locator('[data-action=inspect]')).toBeVisible();
  const slot = () => page.evaluate(()=>localStorage.getItem('raven.taif.t1'));
  const record = await slot();
  assert.ok(record);
  await legible(f.locator('.speech'),19);
  await legible(f.locator('.choice'),17);
  await f.locator('html').evaluate(el => el.dataset.instance = 'original');
  await page.locator('#site-soundtrack').evaluate(el => el.dataset.instance = 'original');
  const control = page.locator('#site-reading');
  await press(control);
  await press(panel.locator('[data-theme=night]'));
  await press(panel.locator('[data-type=big]'));
  await page.keyboard.press('Escape');
  await expect(control).toBeFocused();
  await expect(f.locator('html')).toHaveAttribute('data-quiet','');
  assert.equal(await f.locator('html').evaluate(el=>getComputedStyle(el,'::after').content),'none');
  await legible(f.locator('.speech'),23);
  await legible(f.locator('.choice'),20);
  await expect(page.locator('#site-soundtrack')).toHaveAttribute('data-instance','original');
  await expect(f.locator('html')).toHaveAttribute('data-instance','original');
  assert.equal(await slot(),record);
});

test('a refused preference write keeps the current display usable and explains the limitation', async t => {
  const {page,f,panel,press} = await visit(t,'',390,() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key,value) {
      if (key === 'raven.reading.v1') throw new DOMException('Test','QuotaExceededError');
      return write.call(this,key,value);
    };
  });
  await press(page.locator('#archive-reading'));
  await press(panel.locator('[data-theme=night]'));
  await expect(panel.getByRole('status')).toBeVisible();
  await press(panel.locator('.apply-reading'));
  await press(page.locator('#archive-skip'));
  await expect(f.locator('html')).toHaveAttribute('data-reading','night');
  await press(f.locator('#taif-poster'));
  await expect(f.locator('.start .primary')).toBeVisible();
  await expect(f.locator('html')).toHaveAttribute('data-reading','night');
});

test('when the hubs open directly their controls stay in the header and sync across tabs', async t => {
  const {context,page,panel,press} = await visit(t,'late-night/',320);
  const other = await context.newPage();
  await other.goto(home+'lab/',{waitUntil:'domcontentloaded'});
  await expect(other.locator('header #standalone-reading')).toBeVisible();
  await press(page.locator('header #standalone-reading'));
  await press(panel.locator('[data-theme=night]'));
  await press(panel.locator('[data-type=big]'));
  await press(panel.locator('.apply-reading'));
  await expect(other.locator('html')).toHaveAttribute('data-reading','night');
  await expect(other.locator('html')).toHaveAttribute('data-large-type','');
  await other.goto(home+'late-night/ink-studio.html',{waitUntil:'domcontentloaded'});
  await expect(other.locator('header #standalone-reading')).toBeVisible();
  for (const tab of [page,other]) {
    await expect(tab.locator('.rvw-launcher')).toHaveCSS('position','static');
    assert.ok(await tab.locator('html').evaluate(r=>r.scrollWidth<=r.clientWidth+1));
  }
  await press(other.locator('.rvw-launcher'));
  await expect(other.locator('#raven-visitor-dialog')).toBeVisible();
});

test('every engraved navigation mark points to a unique row in the local vector strip', () => {
  const read = name => readFileSync(resolve(root,name),'utf8');
  const css = read('raven/assets/raven-marks.css');
  const svg = read('raven/assets/raven-marks.svg');
  const rows = [...svg.matchAll(/<g id="([^"]+)" transform="translate\(0 (\d+)\)"/g)];
  assert.equal(rows.length,26);
  assert.equal(new Set(rows.map(r=>r[1])).size,rows.length);
  rows.forEach(([,name,y],i) => {
    assert.equal(Number(y),i*32);
    assert.ok(css.includes('[data-rvn-mark="'+name+'"] { --mark-row:'+i+'; }'));
  });
  for (const source of [read('raven/content.html'),read('site-entry.js')]) {
    for (const [,name] of source.matchAll(/data-rvn-mark="([a-z]+)"/g))
      assert.ok(rows.some(row=>row[1]===name));
  }
});

for (const [width,size] of [[320,840],[1200,1440]]) {
  test('a failed '+width+'px episode cover retries only its own file', async t => {
    const {page,press} = await visit(t,'',width);
    const url = home+'assets/home/gold/raven-'+size+'.webp';
    const paths = [];
    await page.route(url+'*',route => {
      paths.push(route.request().url());
      return route.request().url() === url ? route.abort() : route.fallback();
    });
    await page.goto(home+'episodes/content.html?lang=ar',{waitUntil:'domcontentloaded'});
    const retry = page.locator('.ep-art-recovery button');
    const player = page.locator('#ravenEpisodePlayer');
    await expect(retry).toHaveAccessibleName(/أعد تحميل الصورة/);
    await expect(retry).toBeVisible();
    assert.equal(await player.getAttribute('poster'),null);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    const source = await player.getAttribute('src');
    await player.evaluate(el=>{
      el.changes = [];
      for (const key of ['play','pause','load']) el[key] = ()=>el.changes.push(key);
    });
    await press(retry);
    await expect(retry).toBeHidden();
    await expect(page.locator('.ep-play')).toBeFocused();
    await expect(player).toHaveAttribute('poster',url+'?raven-media-retry=1');
    assert.deepEqual([...new Set(paths)],[url,url+'?raven-media-retry=1']);
    assert.deepEqual(await player.evaluate(el=>el.changes),[]);
    assert.equal(await player.getAttribute('src'),source);
    assert.ok(await page.locator('.ep-hero-image img').evaluate(img=>img.naturalWidth>0));
  });
}

test('high-contrast mode keeps the menu, soundtrack and archive glyphs visible', async t => {
  const {page,f,press} = await visit(t,'',390);
  await page.emulateMedia({forcedColors:'active'});
  await press(page.locator('#archive-skip'));
  await expect(f.locator('#ravenMenuToggle')).toBeVisible();
  await expect(page.locator('.rvw-launcher')).toBeVisible();
  for (const [target,pseudo] of [
    [page.locator('#music-prev'),'::before'],
    [page.locator('#music-toggle'),'::before'],
    [page.locator('#music-next'),'::before'],
    [page.locator('.rvw-launcher'),'::before'],
    [page.locator('#music-settings-label'),'::after'],
    [f.locator('#ravenMenuToggle span').first(),null]
  ]) {
    const visible = await target.evaluate((el,pseudo) => {
      const view = el.ownerDocument.defaultView;
      const icon = view.getComputedStyle(el,pseudo);
      const button = view.getComputedStyle(el.closest('button,summary'));
      return icon.backgroundColor !== 'rgba(0, 0, 0, 0)' && icon.backgroundColor !== button.backgroundColor
        && parseFloat(icon.width) > 0 && parseFloat(icon.height) > 0;
    },pseudo);
    assert.ok(visible, String(target)+' must have a visible system-colour glyph');
  }
});
