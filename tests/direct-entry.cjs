// The fixture requests reduced motion. No introduction or welcome gate should interrupt it.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {expect}=require('playwright/test');
const {visit}=require('./support/local-pages.cjs');
for(const [width,route] of [[360,''],[390,'?v=moon-1'],[980,'?v=a30bde0'],[1280,'?lang=en']]){
  test('reduced motion: first visit, refresh and back go straight to the project at '+width, async t=>{
    const {page,frame}=await visit(t,route,width);
    const directly=async()=>{
      await expect(frame.locator('#hall-taif')).toBeVisible();
      await expect(page.locator('#archive-entry-gate, .prologue, #raven-intro-film')).toHaveCount(0);
      await expect(page.locator('#site-soundtrack')).toHaveJSProperty('paused',true);
      await expect(page.locator('#site-content')).toHaveCount(1);
      assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource')
        .some(r=>r.name.includes('/intro/raven-worlds.mp4')||r.name.includes('/site-entry.js'))),false);
    };
    await directly();
    await page.reload({waitUntil:'domcontentloaded'});
    await directly();
    await frame.locator('#hall-taif').click();
    await expect(frame.locator('#case .start')).toBeVisible();
    await page.goBack();
    await directly();
  });
}
test('reduced motion: the introduction is available from the menu and returns to the project',async t=>{
  const {page,frame}=await visit(t,'',390);
  await frame.locator('#ravenMenuToggle').click();
  await expect(frame.locator('#raven-watch-intro')).toHaveAttribute('href','../assets/intro/raven-worlds.mp4');
  await frame.locator('#raven-watch-intro').click();
  const film=page.locator('#raven-intro-film video');
  await expect(film).toBeVisible();
  await expect(film).toHaveAttribute('src',/\/intro\/raven-worlds\.mp4$/);
  await page.locator('#raven-intro-film .prologue-skip').click();
  await expect(page.locator('#archive-entry-gate, #raven-intro-film')).toHaveCount(0);
  await expect(frame.locator('#ravenMenuToggle')).toBeFocused();
  await expect(frame.locator('#hall-taif')).toBeVisible();
});

test('a late archive stylesheet does not move the first screen', async t=>{
  const {page,frame}=await visit(t,'',390);
  await expect(frame.locator('#hall-taif')).toBeVisible();
  await page.waitForLoadState('load');
  const ready=await page.locator('#site-content').boundingBox();
  let resume;
  const released=new Promise(resolve=>{resume=resolve;});
  await page.route('**/assistant/widget.css*',async route=>{
    await released;
    await route.fallback();
  });
  try {
    await Promise.all([
      page.waitForRequest('**/assistant/widget.css*'),
      page.reload({waitUntil:'domcontentloaded'})
    ]);
    await expect(page.locator('.rvw-launcher')).toBeVisible();
    assert.equal((await page.locator('#site-content').boundingBox()).y,ready.y);
  } finally { resume(); }
  await page.waitForLoadState('load');
  await expect(frame.locator('#hall-taif')).toBeVisible();
  assert.equal((await page.locator('#site-content').boundingBox()).y,ready.y);
});
