const {test}=require('node:test');
const {expect}=require('playwright/test');
const {visit}=require('./support/local-pages.cjs');
function desk(t,path) {
  return visit(t,'dispatch/#'+path,1280,()=>{
    if (location.protocol==='http:') sessionStorage.setItem('raven_prologue_v1','1');
  });
}
test('149: reading through the receipt with Tab or pointer is not a submission',async t=>{
  const {frame}=await desk(t,'entry-149');
  const choices=frame.locator('.wave-objects .ws button');
  await expect(choices).toHaveCount(3);
  for (const choice of await choices.all()) {
    await choice.hover();
    await choice.focus();
    await expect(frame.locator('.wave-bar bdi')).not.toContainText('✓');
  }
  for(const choice of await choices.all()) {
    await choice.press('Enter');
    if ((await frame.locator('.wave-bar bdi').textContent()).includes('✓')) break;
  }
  await expect(frame.locator('.wave-bar bdi')).toContainText('✓');
});

test('146: the second screen is a guide, only a submitted answer can finish the activity',async t=>{
  const {page,frame}=await desk(t,'entry-146~phone');
  const open=frame.getByRole('button',{name:'افتح شاشة السؤال'});
  await expect(open).toBeVisible();
  await expect(frame.locator('.wave-bar bdi')).not.toContainText('✓');
  await open.click();
  await expect(frame.locator('.wo-qr')).toBeVisible();
  await expect(frame.locator('.wave-bar bdi')).not.toContainText('✓');
  await page.reload();
  await expect(frame.locator('.wave-bar bdi')).not.toContainText('✓');
});
