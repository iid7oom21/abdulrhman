// An ordinary first visit should never require either of the old welcome buttons.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {expect}=require('playwright/test');
const {visit}=require('./support/local-pages.cjs');
for(const [width,route] of [[360,''],[390,'?v=moon-1'],[980,'?v=a30bde0'],[1280,'?lang=en']]){
  test('first visit, refresh and back go straight to the project at '+width, async t=>{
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
test('the original introduction is optional and returns directly to the project',async t=>{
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
