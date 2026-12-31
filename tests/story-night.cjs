const {test}=require('node:test');
const {expect}=require('playwright/test');
const assert=require('node:assert/strict');
const {visit,home}=require('./support/local-pages.cjs');

test('new night refreshes the suggestion without disturbing the search or an open puzzle',async t=>{
  const {page,frame}=await visit(t,'short-cases/?lang=ar',390);
  await page.clock.install({time:new Date('2026-12-31T20:59:30Z')});
  await page.reload();
  const today=frame.locator('#night-pick');
  await expect(today).toBeVisible();
  const id=await today.getAttribute('data-night');
  const input=frame.locator('#search');
  await input.fill('البئر');
  await expect(frame.locator('[data-story]')).toHaveCount(1);
  await page.clock.fastForward(32000);
  await expect(today).not.toHaveAttribute('data-night',id);
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('البئر');
  const current=await today.getAttribute('data-night');
  await frame.locator('#featured').tap();
  await frame.locator('#open-0').tap();
  await page.clock.fastForward(86400000);
  await expect(frame.locator('.exhibit.opened')).toHaveCount(1);
  await expect(page).toHaveURL(home+'short-cases/?story='+current+'&lang=ar');
  await frame.locator('#all-tales').tap();
  await expect(today).not.toHaveAttribute('data-night',current);
  await expect(frame.locator('#featured')).toContainText('كمّل');
  await frame.locator('#featured').tap();
  await expect(frame.locator('.exhibit.opened')).toHaveCount(1);
});

test('today is a recommendation only, reading never grants a free solve or rotates it away',async t=>{
  const {page,frame}=await visit(t,'short-cases/?lang=en',1280);
  const today=frame.locator('#night-pick');
  await expect(today).toContainText('Tonight');
  const id=await today.getAttribute('data-night');
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('raven_progress_tale-'))),false);
  await frame.locator('#featured').click();
  await frame.locator('#do-confirm').click();
  await frame.locator('#read-ending').click();
  await expect(frame.locator('.ending')).toBeVisible();
  await frame.locator('#all-tales').click();
  await expect(today).toHaveAttribute('data-night',id);
  await expect(today).toContainText('Ending read');
  await expect(frame.locator('#score')).toContainText('0 pts');
  await expect(frame.locator('[data-story]')).toHaveCount(30);
});
