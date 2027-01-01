// No fixture solutions or external services. Search the same legal moves a player has.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {chromium} = require('playwright')
const game = require('../raven/games/pier-seven/rules.js')

function walk(map) {
  const queue = [[game.begin(map), []]], seen = new Set()
  while (queue.length) {
    const [state, moves] = queue.shift()
    if (state.won) return moves
    const key = [state.at, state.carried, state.bridge, state.turns % 2].join()
    if (seen.has(key)) continue
    seen.add(key)
    for (const d of [5, 1, -5, -1, 0]) {
      const next = game.move(map, state, state.at + d)
      if (!next.error) queue.push([next, [...moves, next.at]])
    }
  }
}

function patch(pieces, index = 4, entrance = 8, visited = new Set()) {
  if (visited.has(index)) return
  const copy = [...pieces]
  const next = [index - 4, index + 1, index + 4, index - 1]
  for (let i = 0; i < 4; i++, copy[index] = game.rotate(copy[index])) {
    if (!(copy[index] & entrance)) continue
    const exit = Math.log2(copy[index] - entrance)
    const turns = Array(i).fill(index)
    if (index === 7 && exit === 1) return turns
    const to = next[exit]
    if (to < 0 || to >= 12 || Math.abs((to % 4) - (index % 4)) > 1) continue
    const rest = patch(copy, to, 1 << ((exit + 2) % 4), new Set([...visited, index]))
    if (rest) return turns.concat(rest)
  }
}

test('Each watch has one film target per reel, three reachable routes and a repairable receiver', () => {
  for (let seed = 0; seed < 224; seed++) {
    const crests = new Set()
    for (let stage = 0; stage < 3; stage++) {
      let matches = 0
      for (let time = 0; time <= 120; time++) {
        const {boat, match} = game.frame(seed, stage, time)
        if (match) {
          matches++
          crests.add(boat.crest)
          if (stage === 2) assert.equal(boat.crest, game.answer(seed).film)
        }
      }
      assert.equal(matches, 11)
      const map = game.chart(seed, stage)
      const route = walk(map)
      assert.ok(route?.length <= map.limit && route.length > 7)
      for (const i of route) assert.equal(game.reflect(game.reflect(i, map.mode), map.mode), i)
    }
    assert.equal(crests.size, 3)
    assert.ok(game.channel(seed) >= 880 && game.channel(seed) <= 1080)
    assert.equal(game.strength(seed, game.channel(seed)), 100)
    const board = game.board(seed)
    assert.equal(game.circuit(board).linked, false)
    const turns = patch(board)
    assert.ok(turns?.length)
    for (const i of turns) board[i] = game.rotate(board[i])
    assert.ok(game.circuit(board).linked)
  }
})

test('Invalid saves never grant a rescue and rushed orders cannot bypass a desk', () => {
  assert.equal(game.restoreShift('{oops'), undefined)
  assert.equal(game.restoreShift('{"seed":-4}'), undefined)
  const s = game.createShift(1234)
  assert.equal(game.restoreShift(JSON.stringify({...s, rescued:true})).rescued, false)
  const order = game.answer(s.seed)
  assert.equal(game.dispatch(s, order), undefined)
  const ready = {...s, film:3, ink:3, radio:3}
  const delayed = game.dispatch(ready, {...order, radio:'?'})
  assert.equal(delayed.error, 'radio')
  assert.equal(delayed.misses, 1)
  assert.equal(game.dispatch(delayed, order).rescued, true)
  assert.deepEqual(game.dispatch(ready, order), {...ready, rescued:true})
})

async function visit(t, width, height) {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'})
  const context = await browser.newContext({viewport:{width,height}, isMobile:width < 700, hasTouch:true, reducedMotion:'reduce', serviceWorkers:'block'})
  const page = await context.newPage()
  page.setDefaultTimeout(5500)
  const errors = []
  const base = 'http://127.0.0.1/abdulrhman/'
  const root = path.resolve(__dirname, '..')
  t.after(async () => { await browser.close(); assert.deepEqual(errors, []) })
  page.on('pageerror', e => errors.push(e.message))
  await context.route('**/*', async request => {
    const url = new URL(request.request().url())
    if (!url.href.startsWith(base)) return request.abort()
    const item = decodeURIComponent(url.pathname.slice('/abdulrhman/'.length))
    const file = path.resolve(root, item, item.endsWith('/') ? 'index.html' : '')
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
      errors.push(item)
      return request.fulfill({status:404,body:''})
    }
    return request.fulfill({path:file})
  })
  return {page, url:base + 'raven/games/pier-seven/'}
}

test('Touch play, checkpoint reload, solving all three desks, rescue and new watch', async t => {
  const {page:p, url} = await visit(t, 390, 844)
  await p.goto(url + '?mission=film')
  const tap = selector => p.locator(selector).tap()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('raven.pier7.v1')))
  const range = (selector, value) => p.locator(selector).evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input')) }, value)
  const {seed} = await state()
  await tap('#pin')
  assert.match(await p.innerText('#reply'), /المنتصف/)
  await tap('#after')
  assert.equal(await p.inputValue('#time'), '1')
  for (let i = 0; i < 3; i++) {
    const clip = game.clips(seed,i).find(c => game.frame(seed,i,c.at).match)
    await range('#time', clip.at)
    await tap('#pin')
    assert.equal((await state()).film, i+1)
    if (!i) await p.reload()
  }
  await tap('#next')
  assert.equal(await p.locator('#chart button').count(),25)
  for (let level = 0; level < 3; level++) {
    const map = game.chart(seed, level)
    const steps = walk(map)
    const cell = i => '[data-square="' + i + '"]'
    if (!level) {
      await tap(cell(steps[0]))
      await tap('#undo')
      assert.equal(await p.locator(cell(map.start)).getAttribute('data-kind'), '@')
    }
    let last = map.start
    for (const i of steps) {
      await tap(i === last ? '#wait' : cell(i))
      last = i
    }
    assert.equal((await state()).ink, level+1)
  }
  await tap('#next')
  await range('#dial', 880)
  await tap('#listen')
  assert.ok((await p.innerText('#reply')).length)
  await range('#dial', game.channel(seed) - 1)
  await tap('#up')
  await tap('#listen')
  await tap('#connect')
  assert.ok((await p.innerText('#reply')).length)
  for (const i of patch(game.board(seed))) await p.locator('#circuit button').nth(i).tap()
  await tap('#connect')
  const answer = game.answer(seed)
  for (const bit of answer.radio) await tap(bit === '.' ? '#short' : '#long')
  await tap('#send')
  await tap('#next')
  const select = (k,i) => p.selectOption('select[name="' + k + '"]',String(i))
  await select('film',(answer.film+1)%3)
  await select('ink',answer.ink)
  await select('radio',game.signals.indexOf(answer.radio))
  await tap('#game form button')
  assert.equal((await state()).misses,1)
  await select('film',answer.film)
  await tap('#game form button')
  assert.equal((await state()).rescued,true)
  await p.reload()
  assert.match(await p.innerText('.outcome h1'), /الضباب/)
  await tap('#again')
  assert.equal((await state()).film,0)
  assert.equal((await state()).rescued,false)
  assert.equal(await p.locator('.desk').count(),3)
})

test('Every entry fits a 320px screen, switches language and survives unavailable storage', async t => {
  const {page:p, url} = await visit(t,320,568)
  await p.addInitScript(() => { Storage.prototype.setItem = () => {throw new Error('storage off')} })
  for (const lang of ['ar','en']) {
    for (const mission of ['home', ...game.desks]) {
      await p.goto(url + '?lang=' + lang + '&mission=' + mission)
      await p.evaluate(() => document.fonts.ready)
      assert.equal(await p.locator('html').getAttribute('lang'),lang)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth),320,mission)
      assert.ok(await p.locator('main h1').isVisible())
      assert.match(await p.innerText('#log'),/إغلاق|closed/)
    }
  }
  await p.locator('#language').tap()
  await p.waitForURL(/lang=ar/)
  assert.ok(await p.locator('#dial').isVisible())
})
