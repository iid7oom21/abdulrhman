// CHROMIUM_PATH=/usr/bin/chromium node --test tests/scene-kit-browser.cjs
const test=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {serveArcade,base}=require('./arcade-fixture.cjs')

test('illustrated tools on a touch screen',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  t.after(()=>browser.close())
  async function mobile(t){
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ar-SA',serviceWorkers:'block'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(6500)
    await serveArcade(page)
    t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
    return page
  }

  await t.test('a drawing survives closing the drawer, can be erased and never crosses to a shared turn',async t=>{
    const {fieldNotes}=await import('../raven/arcade/field-notes.js')
    const p=await mobile(t)
    const tool=key=>p.locator('[data-kit='+key+']').tap()
    await p.goto(base+'#51')
    await p.locator('#stage .rn-table').waitFor()
    await p.locator('.rs-case').tap()
    await p.locator('.rs-photo').evaluate(e=>e.decode())
    await tool('compass')
    assert.equal(await p.locator('.rs-tip').innerText(),fieldNotes[50])
    await tool('lamp')
    assert.equal(await p.locator('#surface.rs-lit').count(),1)
    async function sketch(){
      await tool('pen')
      const ink=p.locator('svg.rs-ink.rs-writing')
      await ink.scrollIntoViewIfNeeded()
      const {x,y,width:w,height:h}=await ink.boundingBox()
      await p.mouse.move(x+w*.25,y+h*.38)
      await p.mouse.down()
      await p.mouse.move(x+w*.63,y+h*.6,{steps:6})
      await p.mouse.up()
      assert.match(await ink.locator('path').getAttribute('d'),/L/)
    }
    await sketch()
    await p.locator('.rs-case').tap()
    assert.equal(await p.locator('svg.rs-writing').count(),0)
    // Simulate a stage that renders on each choice.
    await p.locator('#surface').evaluate(board=>board.replaceChildren(board.querySelector('#stage')))
    assert.equal(await p.locator('svg.rs-ink path').count(),1)
    await p.locator('.rs-case').tap()
    await tool('clear')
    assert.equal(await p.locator('svg.rs-ink path').count(),0)
    await sketch()
    await p.goto(base+'#71')
    await p.locator('#surface.rs-lit').waitFor({state:'detached'})
    await p.locator('.rs-case').tap()
    assert.equal(await p.locator('.rs-ink,[data-kit=pen]').count(),0)
    assert.equal(await p.locator('.rs-guide').count(),1)
  })

  await t.test('the hourglass halves the actual game clock and can be released mid-round',async t=>{
    const p=await mobile(t)
    await p.clock.install()
    await p.goto(base+'#83')
    await p.locator('#stage canvas').waitFor()
    await p.locator('.rs-case').tap()
    const sand=p.locator('[data-kit=sand]')
    await sand.tap()
    await p.locator('#controls button').first().tap()
    const status=p.locator('#status')
    await p.clock.runFor(21000)
    assert.doesNotMatch(await status.innerText(),/انتهى الوقت/)
    await sand.tap()
    await p.clock.runFor(11000)
    assert.match(await status.innerText(),/انتهى الوقت/)
    assert.equal(await p.locator('.rs-guide').getAttribute('data-rs-mood'),'danger')
  })

  await t.test('the short film controls retain contrast over the workshop theme on a small screen',async t=>{
    const p=await mobile(t)
    await p.setViewportSize({width:320,height:680})
    await p.goto(new URL('../after-show-25/01-last-send.html?lang=ar',base).href)
    await p.locator('.rs-case').tap()
    await p.locator('[data-kit=compass]').tap()
    const tools=await p.locator('.rs-guide button:is(.rs-case,[data-kit=compass],[data-kit=lamp])').evaluateAll(nodes=>{
      const luminance=rgb=>{
        const [r,g,b]=rgb.match(/[0-9.]+/g).map(n=>n/255).map(x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4)
        return .2126*r+.7152*g+.0722*b
      }
      return nodes.map(button=>{
        const style=getComputedStyle(button)
        const a=luminance(style.color),b=luminance(style.backgroundColor)
        return [style.backgroundImage,(Math.max(a,b)+.05)/(Math.min(a,b)+.05),button.offsetHeight]
      })
    })
    assert.equal(tools.length,3)
    for(const [image,contrast,height] of tools){
      assert.equal(image,'none')
      assert.ok(contrast>=4.5)
      assert.ok(height>=44)
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  })

  // Keep this contract independent of WebGL support in CI. Only the engine's
  // loading screen and focus target are simulated here.
  await t.test('the side mission accepts a retry, allows untimed play and leaves canvas controls alone',async t=>{
    const {missions}=await import('../raven/late-night/scene-kit/missions.js')
    const p=await mobile(t)
    const url=new URL('../scene-kit-fixture.html',base)
    await p.route(url.href,r=>r.fulfill({contentType:'text/html',body:`<!doctype html>
      <html lang="ar"><meta name="viewport" content="width=device-width, initial-scale=1">
      <body><canvas id="game" tabindex="0"></canvas><div id="loading" hidden></div>
      <script>window.keys=[];window.addEventListener('keydown',e=>keys.push(e.code))</script>
      <script data-raven-mission="space-worm" type="module" src="late-night/scene-kit/mission.js"></script></body></html>`}))
    await p.goto(url.href)
    const badge=p.locator('.rs-badge')
    await badge.waitFor()
    const y=(await badge.boundingBox()).y
    await badge.press('ArrowUp')
    assert.ok((await badge.boundingBox()).y<y)
    await badge.tap()
    const modal=p.locator('.rs-mission')
    const step=()=>modal.getAttribute('data-step')
    const move=key=>p.locator('[data-move='+key+']').tap()
    const index=missions['space-worm'].correct
    await move('start')
    await move('prop'+(1-index))
    assert.equal(await p.locator('.rs-guide').getAttribute('data-rs-mood'),'danger')
    await move('prop'+index)
    await move('steady')
    await move('go')
    assert.equal(await step(),'won')
    await p.keyboard.press('Escape')
    assert.equal(await modal.isVisible(),false)
    assert.deepEqual(await p.evaluate(()=>keys),[])
    await badge.tap()
    assert.equal(await step(),'won')
    await p.locator('[data-hide]').tap()
    assert.equal(await badge.isVisible(),false)
    assert.equal(await p.evaluate(()=>document.activeElement.id),'game')
  })
})
