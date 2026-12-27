// Set ARCADE_URL to test a running Pages mount instead of the local files.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import {base, serveArcade} from './arcade-fixture.cjs'

test('towns, music and management games have reachable endings on mobile', async (t) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true })
  await serveArcade(p)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(4000)
  const board = p.locator('#stage button'),
    controls = p.locator('#controls button')
  const caption = () => p.locator('.s-caption').first().textContent()
  async function press(list, indices) {
    for (const i of indices) await list.nth(Number(i)).tap()
  }
  const tap = (indices) => press(board, indices)
  const act = (indices) => press(controls, indices)
  const play = async (id, fn) =>
    t.test('game ' + id, async () => {
      await p.goto(base + '#' + id)
      await p.waitForFunction(
        (id) =>
          document.querySelector('#serial').textContent.startsWith(String(id)) &&
          document.querySelector('#stage .s-bench'),
        id,
      )
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await fn()
      await p.locator('#win').waitFor({ timeout: 6500 })
      assert.ok(await p.locator('#stage').evaluate((el) => el.inert))
    })
  await play(31, async () => {
    await tap('0112')
    await act('0100110')
  })
  await play(32, async () => {
    for (const goal of [5, 4, 7, 5, 8, 6]) {
      const heat = p.locator('#stage text').first()
      while (parseInt(await heat.textContent()) < goal) await act('0')
      await p.waitForFunction((n) => parseInt(document.querySelector('#stage text').textContent) === n, goal, {
        timeout: 6500,
      })
      await act('1')
    }
  })
  await play(33, async () => {
    await tap('234')
    await act('1')
    await tap('5')
    await act('0')
  })
  await play(34, () => tap('0125365414263'))
  await play(35, async () => {
    for (let n = 0; n < 4; n++) {
      const clue = await caption()
      const i = ['يصعد', 'يهبط', 'يعود', 'يتكرر'].findIndex((s) => clue.includes(s))
      await act('0')
      await tap([i])
      await act('1')
    }
  })
  await play(36, async () => {
    for (let i = 0; i < 9; i++) {
      const first = (await caption()).split(' · ').at(-1).split('،')[0]
      await board.filter({ hasText: first }).tap()
      if (i % 3 < 2) await board.filter({ hasText: 'رف فارغ' }).tap()
    }
  })
  await play(37, async () => {
    await tap('1')
    await act('01')
    await tap('2')
    await act('221')
    await tap('0')
    await act('2221')
  })
  await play(38, async () => {
    for (const [i, name] of ['البيت', 'البئر', 'السوق', 'البستان', 'المقهى', 'المدرسة'].entries()) {
      const j = (await board.allTextContents()).indexOf(name)
      if (j !== i) await tap([i, j])
    }
    await act('1')
  })
  await play(39, () => act('210212201'))
  await play(40, () => act('1121001110101211'))
  await play(41, () => act('0010010120201200'))
  await play(42, async () => {
    await act('0')
    for (let i = 0; i < 10; i++) {
      const tile = p.locator('#stage svg rect[fill="#e2ba82"]')
      await tile.waitFor()
      const x = Number(await tile.getAttribute('x'))
      await act([2 - (x - 52) / 141])
    }
  })
  await play(43, async () => {
    await tap('0123')
    await p.locator('.s-caption').filter({ hasText: '4 من' }).waitFor()
    await tap('02')
  })
  await play(44, () => act('212122121112112212'))
  await play(45, async () => {
    await tap('01232031')
    await act('0')
  })
  await play(46, async () => {
    const box = await p.locator('#stage svg').boundingBox()
    for (const [i, y] of [
      [3, 105],
      [7, 186],
      [11, 90],
    ])
      await p.touchscreen.tap(box.x + ((22 + i * 34) * box.width) / 520, box.y + (y * box.height) / 260)
    await act('0')
  })
  await play(47, async () => {
    for (const pair of ['01', '23', '45']) {
      await tap(pair)
      await act('1')
    }
  })
  await play(48, () => tap('014'))
  await play(49, async () => {
    for (const i of '230') {
      await act('0')
      await tap(i)
      await act('1')
    }
  })
  await play(50, async () => {
    await tap('0')
    await act('2')
    await tap('1')
    await act('012')
    await tap('2')
    await act('012')
  })
  await play(61, async () => {
    await tap('57698')
    await act('0')
  })
  await play(62, async () => {
    for (const i of '1023') {
      await tap(i)
      await act('0')
    }
  })
  await play(63, async () => {
    await tap('04351627')
    await act('0')
  })
  await play(64, async () => {
    for (let i = 0; i < 6; i++) {
      const clue = await caption()
      const place = /سحاب|غيمة|نجوم/.test(clue) ? 1 : 0
      const job = /يرسم|ترسم/.test(clue) ? 2 : /خبز/.test(clue) ? 3 : 4
      await tap([place, job])
    }
  })
  await play(65, () => tap('0112346567'))
  await play(66, async () => {
    for (const parts of ['046', '157', '238']) {
      await tap(parts)
      await act('0')
    }
  })
  await play(67, () => tap('012030313042424151525'))
  await play(68, async () => {
    for (let i = 0; i < 6; i++) {
      const places = await p.locator('#stage text').allTextContents()
      const buttons = await board.allTextContents()
      const j = buttons.findIndex((btn) => btn.startsWith('إلى ') && places.includes(btn.slice(4)))
      if (j < 0) {
        await act('0')
        i--
        continue
      }
      await tap([j, buttons.length - 3 + places.indexOf(buttons[j].slice(4))])
    }
  })
  await play(69, () => tap('031324'))
  await play(70, () => act('011020103220102220'))
  assert.deepEqual(errors, [])
  assert.equal(await p.locator('#progress').textContent(), '30 / 100')
})
