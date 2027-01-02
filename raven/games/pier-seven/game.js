import {
  answer, begin, board, channel, chart, circuit, createShift, desks, dispatch,
  frame, move, reflect, restoreShift, rotate, signals, strength
} from './rules.js'
import { crew } from './crew.js'
import { project, waveform } from './sea.js'

const $ = selector => document.querySelector(selector)
const param = new URLSearchParams(location.search)
const en = param.get('lang') === 'en'
const lang = en ? 'en' : 'ar'
const t = (ar, english) => en ? english : ar
const title = t('نداء الرصيف ٧', 'Pier Seven')
const name = { film: t('شريط العودة', 'Return reel'), ink: t('ساعي الحبر', 'Ink courier'), radio: t('صوت الموجة', 'Radio watch') }
const labels = { film: t('أيّ قارب؟', 'Which boat?'), ink: t('أين نبحث؟', 'Where?'), radio: t('ما إشارة الرد؟', 'Which signal?') }
const crests = [t('النجمة', 'Star'), t('الهلال', 'Moon'), t('المرساة', 'Anchor')]
const places = [t('المنارة', 'Lighthouse'), t('العوّامة الجنوبية', 'South buoy'), t('حاجز الأمواج', 'Breakwater')]
const pictures = { film: './art/channel.webp', ink: '../../late-night/ink/art/courier/departure.webp', radio: '../../late-night/assets/photo/radio-cipher.webp' }
const storage = 'raven.pier7.v1'
const main = $('#game')
const bar = $('#deskbar')
const log = $('#log')
const pausedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const textSignal = code => [...code].map(bit => bit === '_' ? t('فارغ', 'empty') : bit === '.' ? t('قصير', 'short') : t('طويل', 'long')).join(' · ')
const pattern = code => '<bdi dir="ltr" class="pattern" aria-label="' + textSignal(code) + '">' + code.replaceAll('.', '●') + '</bdi>'
const number = n => n.toLocaleString(en ? 'en-US' : 'ar-SA')
const button = (id, label, type = '') => '<button type="button" id="' + id + '" class="' + type + '">' + label + '</button>'
const start = () => createShift(crypto.getRandomValues(new Uint32Array(1))[0])
let shift
let memoryOnly = false
try { shift = restoreShift(localStorage.getItem(storage)) } catch { memoryOnly = true }
if (!shift) shift = start()
let view = ''
let scope
let companion, audio, sound = false
let leaving = () => {}
function save() {
  try { localStorage.setItem(storage, JSON.stringify(shift)) } catch { memoryOnly = true }
}
save()

function tone(f = 455, duration = .1, delay = 0) {
  if (!sound || document.hidden || !audio) return
  const at = audio.currentTime + delay
  const oscillator = audio.createOscillator()
  const volume = audio.createGain()
  oscillator.frequency.value = f
  volume.gain.setValueAtTime(0, at)
  volume.gain.linearRampToValueAtTime(.046, at + .016)
  volume.gain.exponentialRampToValueAtTime(.0001, at + duration)
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start(at)
  oscillator.stop(at + duration + .01)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio?.suspend()
  else if (sound) audio?.resume().catch(() => {})
})
const complete = () => desks.every(d => shift[d] === 3)
const clue = d => {
  const result = answer(shift.seed)
  return { film: crests[result.film], ink: places[result.ink], radio: pattern(result.radio) }[d]
}
function refreshBar() {
  const back = view === 'home' ? '<a class="mark" href="../../?lang=' + lang + '#workshops">RAVEN</a>' :
    button('back', t('سجلّ الميناء', 'Harbour log'), 'plain')
  const url = new URL(location.href)
  url.searchParams.set('lang', en ? 'ar' : 'en')
  bar.innerHTML = back + '<div><button data-eden-play type="button" class="plain eden" aria-haspopup="dialog" aria-label="' +
    t('إيدن · تلميح للّعبة', 'Eden · game hint in Arabic') + '"><img src="../../assets/home/eden.webp" width="33" height="33" alt=""></button>' +
    button('sound', sound ? t('إيقاف الصوت', 'Tones on') : t('تشغيل الصوت', 'Tones off'), 'plain') +
    '<a class="plain" id="language" lang="' + (en ? 'ar' : 'en') + '">' + t('EN', 'عربي') + '</a></div>'
  $('#language').href = url.href
  $('#back')?.addEventListener('click', () => show('home'))
  if (!window.AudioContext) $('#sound').hidden = true
  $('#sound').setAttribute('aria-pressed', String(sound))
  $('#sound').onclick = () => {
    audio ??= new AudioContext()
    sound = !sound
    if (sound) { audio.resume().catch(() => {}); companion?.audio.unlock(); tone() }
    else { audio.suspend(); companion?.audio.silence() }
    refreshBar()
    $('#sound').focus()
  }
  log.innerHTML = '<div class="evidence">' + desks.map(d =>
    '<div>' + labels[d] + '<strong>' + (shift[d] === 3 ? clue(d) : name[d] + ' · ' + number(shift[d]) + '/' + number(3)) + '</strong></div>'
  ).join('') + '</div><small>' + (memoryOnly ? t('الحفظ متاح حتى إغلاق الصفحة فقط.', 'Progress lasts until this page is closed.') :
    t('تُحفظ المراحل المكتملة على هذا الجهاز.', 'Completed stages are saved on this device.')) + '</small>'
}

function show(next, initial = false) {
  leaving()
  companion?.destroy()
  leaving = () => {}
  scope?.abort()
  scope = new AbortController()
  view = next
  const url = new URL(location.href)
  if (next === 'home') url.searchParams.delete('mission')
  else url.searchParams.set('mission', next)
  if (url.href !== location.href) history.replaceState(history.state, '', url)
  refreshBar()
  main.className = next
  document.title = (name[next] ? name[next] + ' · ' : '') + title + ' | RAVEN'
  companion=crew({host:$('#crew'),surface:main,desk:next,level:shift[next],sound:()=>sound,en,rescued:shift.rescued})
  if (next === 'home') home()
  else if (next === 'rescue') rescue()
  else if (shift[next] === 3) found(next)
  else if (next === 'ink') courier()
  else if (next === 'radio') radio()
  else movie()
  if (!initial) {
    main.focus({ preventScroll: true })
    scrollTo({ top: 0, behavior: 'instant' })
  }
  document.dispatchEvent(new CustomEvent('raven:pier', { detail: { desk: next, stage: shift[next] } }))
}

function home() {
  const details = {
    film: t('راقب الأضواء وأوقف الشريط عند خط الرصد.', 'Read the lights. Freeze the crossing.'),
    ink: t('أوصل رسالة قبل أن يقطع المدّ الطريق.', 'Carry a letter through the rising tide.'),
    radio: t('اضبط التردّد وأصلح دائرة الاستقبال.', 'Tune a frequency and repair the circuit.')
  }
  main.innerHTML = `<section class="cover"><div>
      <div class="stamp">RAVEN &nbsp; / &nbsp; VII</div>
      <h1>${title}</h1>
      <p>${t('خرجت ثلاثة قوارب قبل العاصفة. عاد اثنان، والثالث يطلب النجدة. اجمع أدلّتك من أي محطة ثم وجّه فريق الإنقاذ.', 'Three boats sailed before the storm. Only two made it back. Start at any station, gather the clues, then send the rescue crew.')}</p>
      ${complete() ? button('launch', shift.rescued ? t('اقرأ خاتمة المناوبة', 'Read your ending') : t('أرسل فريق الإنقاذ', 'Dispatch rescue'), 'gold') : ''}
    </div></section>
    <div class="choices">${desks.map(d =>
      `<button class="desk" id="open-${d}">
        <img src="${pictures[d]}" alt="">
        <span class="card-text"><span class="stamp">${shift[d] === 3 ? t('دليل محفوظ', 'Filed') : labels[d]}</span>
        <strong>${name[d]}</strong><span>${details[d]}</span>
        <span class="meter">${[1, 2, 3].map(i => '<i class="' + (shift[d] >= i ? 'lit' : '') + '"></i>').join('')}</span></span>
      </button>`).join('')}</div>`
  for (const d of desks) $('#open-' + d).onclick = () => show(d)
  if ($('#launch')) $('#launch').onclick = () => show('rescue')
}

function layout(text, content, after = '') {
  main.innerHTML = `<section class="task">
    <div class="heading"><h1>${name[view]}</h1>
    <span class="stamp">${number(shift[view] + 1)} / ${number(3)}</span></div>
    <p class="brief">${text}</p>
    ${content}
    <div id="reply" role="status"></div>
    ${after || '<div id="waypoint" data-mark-spot="pier-' + view + '-' + shift[view] + '"></div>'}
  </section>`
}
function reply(text) {
  companion.caution()
  $('#reply').textContent = text
  tone(205)
}
function stageDone() {
  shift[view]++
  save()
  tone(628, .3)
  tone(790, .4, .14)
  show(view)
}
function found(d) {
  const next = desks.find(k => shift[k] < 3)
  const story = {
    film: t('طابقت ختمَي الوصول مع سجل المغادرة. القارب الذي لا يظهر على شريط العودة يحمل شعار', 'You matched both arrivals with the launch reel. The boat still missing carries the emblem'),
    ink: t('يتسلّم الحارس الظرف. تحت طبقة الحبر الأخيرة يقرأ آخر موقع للقارب', 'The keeper opens the letter. Under the final layer of ink lies the last known position'),
    radio: t('ينحسر التشويش. هذه إشارة الضوء التي سينتظرها الطاقم', 'As the static clears, the crew asks you to send this light signal')
  }
  main.innerHTML = `<section class="outcome"><img src="${d === 'ink' ? '../../late-night/ink/art/courier/arrival.webp' : pictures[d]}" alt="">
    <div><p class="stamp">${name[d]} · ${t('دليل محفوظ', 'Filed')}</p><p>${story[d]}</p>
    <h1>${clue(d)}</h1>
    ${button('next', next ? t('انتقل إلى ', 'Go to ') + name[next] : t('غرفة الإنقاذ', 'Rescue desk'), 'gold')}
    </div></section>`
  $('#next').onclick = () => show(next || 'rescue')
}

function movie() {
  const reel = shift.film
  const returned = [1, 2].map(i => crests[(i + answer(shift.seed).film) % 3])
  const brief = [
    t('ثبّت القارب المتجه إلى اليمين بمصباح واحد حين يدخل وسط الإطار الذهبي.', 'Capture the boat moving right with one lamp when the bracket turns gold.'),
    t('سجّلت عودة ' + returned[0] + '. في الكاميرا المقابلة، ثبّت قاربًا يتجه لليسار بمصباحين.', returned[0] + ' returned. On the opposite camera, capture the boat moving left with two lamps.'),
    t('هذا شريط المغادرة. عاد قاربا ' + returned.join(' و') + '. ثبّت القارب الذي لم يعد.', 'The departure reel. ' + returned.join(' and ') + ' came back. Capture the one that didn’t.')
  ]
  layout(brief[reel], `<div class="monitor">
     <canvas id="film" aria-hidden="true"></canvas>
     <span class="time" dir="ltr">CAM 0${reel + 1} &nbsp; <span id="clock"></span></span>
     <span id="gate"></span>
   </div>
   <div class="readout" id="readout"></div>
   <div class="transport" dir="ltr">
     <button id="before" aria-label="${t('ارجع عُشر ثانية', 'Back one tenth')}">−</button>
     <input id="time" type="range" min="0" max="120" step="1" value="0" aria-label="${t('موضع الشريط', 'Film position')}">
     <button id="after" aria-label="${t('تقدّم عُشر ثانية', 'Forward one tenth')}">+</button>
   </div>
   <div class="actions">${button('play', '')}${button('pin', t('ثبّت اللقطة', 'Capture frame'), 'gold')}</div>`)
  const film = $('#film'), time = $('#time'), play = $('#play')
  let tick = 0, startTime = 0, raf = 0, running = false
  const draw = (n = tick) => {
    tick = Math.min(120, Math.max(0, n))
    const scene = frame(shift.seed, reel, tick)
    const b = scene.boat
    project(film, scene, tick)
    time.value = tick
    $('#clock').textContent = (tick / 10).toFixed(1).padStart(4, '0') + ' / 12.0'
    const inside = b.x >= 0 && b.x <= 1
    const aligned = b.aligned ? t('داخل الإطار', 'Aligned') : t('خارج الإطار', 'Outside')
    const text = inside ? [crests[b.crest],
      b.heading === 1 ? t('يمين', 'Right') : t('يسار', 'Left'),
      b.lamps === 1 ? t('مصباح واحد', '1 lamp') : t('مصباحان', '2 lamps')].join(' · ') : t('الممر خالٍ', 'Clear water')
    $('#readout').textContent = text
    $('#gate').textContent = aligned
    $('#gate').className = b.aligned ? 'lock' : ''
    time.setAttribute('aria-valuetext', (tick / 10).toFixed(1) + ' · ' + text + ' · ' + aligned)
  }
  function update() {
    const n = Math.round((performance.now() - startTime) / 100)
    if (n !== tick) draw(n)
    if (tick === 120) return setPlay(false)
    if (running) raf = requestAnimationFrame(update)
  }
  function setPlay(on) {
    cancelAnimationFrame(raf)
    running = on
    play.textContent = on ? t('إيقاف مؤقت', 'Pause') : (tick >= 120 ? t('أعد الشريط', 'Replay') : t('تشغيل', 'Play'))
    if (on) {
      if (tick === 120) draw(0)
      startTime = performance.now() - 100 * tick
      update()
    }
  }
  function seek(n) {
    draw(n)
    setPlay(false)
    companion.update()
    $('#reply').textContent = ''
  }
  $('#before').onclick = () => seek(tick - 1)
  $('#after').onclick = () => seek(tick + 1)
  time.onpointerdown = () => setPlay(false)
  time.oninput = () => seek(Number(time.value))
  play.onclick = () => setPlay(!running)
  film.onclick = () => setPlay(!running)
  $('#pin').onclick = () => {
    setPlay(false)
    const result = frame(shift.seed, reel, tick)
    if (result.match) stageDone()
    else reply(!result.boat.aligned ?
      t('قرّب القارب من المنتصف. حرّك الشريط حتى يضيء الإطار.', 'Move closer to the centre until the bracket lights up.') :
      reel < 2 ? t('راجِع الاتجاه وعدد المصابيح وجرّب قاربًا آخر.', 'Check the heading and lamps on another boat.') :
        t('هذا القارب عاد. ابحث عن الشعار الثالث.', 'That boat returned. Look for the third emblem.'))
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPlay(false) }, { signal: scope.signal })
  addEventListener('resize', () => draw(), { signal: scope.signal })
  leaving = () => cancelAnimationFrame(raf)
  draw()
  setPlay(!pausedMotion.matches && !document.hidden)
}

// Symbols are drawn as paths so a courier's directions stay legible on any device.
const shapes = {
  L: 'M2 5H22V19H2ZM2 5L12 13L22 5',
  B: 'M4 19H20M10 19L15 8M15 8A3 3 0 1 1 16 8Z',
  D: 'M4 4V20M20 4V20M4 12H20M8 9V15M16 9V15',
  T: 'M2 9Q5 5 9 9T16 9T23 9M2 15Q5 11 9 15T16 15T23 15',
  E: 'M4 21V3M5 4Q9 1 14 4T21 4V14Q17 17 13 14T5 14',
  '@': 'M18 8A6 6 0 1 0 6 8Q6 13 12 21Q18 13 18 8ZM14 8A2 2 0 1 1 10 8A2 2 0 0 1 14 8',
  '#': 'M4 21V9L12 3L20 9V21ZM9 20V13H15V20'
}
const icon = s => shapes[s] ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + shapes[s] + '"/></svg>' : ''
function courier() {
  const level = shift.ink
  const map = chart(shift.seed, level)
  const history = [begin(map)]
  const tiles = {
    '@': t('موقعك', 'You'), '#': t('بيت', 'House'), '.': t('طريق', 'Street'), S: t('البداية', 'Start'),
    L: t('الرسالة', 'Letter'), E: t('الراية', 'Flag'), T: t('المدّ', 'Tide'), D: t('الجسر', 'Bridge'), B: t('ذراع الجسر', 'Lever')
  }
  const warnings = {
    path: t('اختر بلاطة ملاصقة. البيوت تسدّ الطريق.', 'Choose an adjacent open street.'),
    tide: t('المدّ مرتفع. انتظر دورًا ثم اعبر.', 'High tide. Wait a turn, then cross.'),
    letter: t('خُذ الرسالة قبل بلوغ الراية.', 'Collect the letter before reaching the flag.'),
    bridge: t('مرّ بذراع الجسر لفتح الممر.', 'Use the lever to open this bridge.'),
    limit: t('انتهت خطواتك. تراجع أو أعد هذا الطريق.', 'Out of steps. Undo or restart this route.')
  }
  layout([
    t('امشِ إلى الرسالة ثمّ الراية. المس طريقًا ملاصقًا أو استخدم الأسهم.', 'Reach the letter, then the flag. Tap a neighbouring street or use the arrow keys.'),
    t('افتح الجسر من الذراع وخُذ الرسالة. اعبر الماء عند الجَزر.', 'Pull the lever and collect the letter. Cross the water at low tide.'),
    t('المدّ يتغيّر مع كل خطوة. اضبط عبورك وخذ الرسالة الأخيرة إلى الراية.', 'The tide turns with every step. Time the crossings to carry the last letter to the flag.')
  ][level], `<div class="route">
    <aside><img src="../../late-night/ink/art/courier/${['departure','shelter','crossing'][level]}.webp" alt="">
      <div class="key">${(level ? 'LEDBT' : 'LE').split('').map(s => '<span>' + icon(s) + tiles[s] + '</span>').join('')}</div>
    </aside>
    <div><div id="steps" class="readout" role="status"></div>
    <div id="chart" dir="ltr" role="group" aria-label="${t('خريطة الميناء', 'Harbour chart')}"></div>
    <div class="actions">
      ${button('undo', t('تراجع', 'Undo'))}
      ${level ? button('wait', t('انتظر', 'Wait')) : ''}
      ${button('reset', t('أعد الطريق', 'Restart'))}
    </div></div></div>`, '<div id="waypoint"></div>')
  const cells = map.cells.map((tile, index) => {
    const cell = document.createElement('button')
    cell.type = 'button'
    cell.className = 'tile'
    cell.dataset.square = index
    if (tile !== '#') cell.dataset.mapPlace = 'pier-ink-' + level + '-' + reflect(index, map.mode)
    cell.onclick = () => walk(index)
    $('#chart').append(cell)
    return cell
  })
  const update = () => {
    const s = history.at(-1)
    const tideHigh = s.turns % 2 === 0
    $('#undo').disabled = !s.turns
    $('#steps').textContent = [
      t('المتبقي ', 'Left ') + number(map.limit - s.turns),
      ...(level ? [tideHigh ? t('مدّ مرتفع', 'High tide') : t('جَزر', 'Low tide')] : []),
      s.carried ? t('معك رسالة', 'Carrying letter') : ''
    ].filter(Boolean).join(' · ')
    cells.forEach((cell, i) => {
      const tile = map.cells[i]
      const current = s.at === i
      const symbol = current ? '@' : tile === 'L' && s.carried ? '.' : tile
      if (cell.dataset.kind !== symbol) {
        cell.dataset.kind = symbol
        cell.innerHTML = icon(symbol)
      }
      cell.classList.toggle('open', (tile === 'D' && s.bridge) || (tile === 'T' && !tideHigh) || (tile === 'B' && s.bridge))
      cell.classList.toggle('near', !current && !move(map, s, i).error)
      cell.setAttribute('aria-label', (Math.floor(i / 5) + 1) + ', ' + (i % 5 + 1) + ' · ' + tiles[symbol])
      cell.disabled = tile === '#'
    })
    if(s.turns>=map.limit)companion.caution()
    else companion.update()
    $('#reply').textContent = s.turns >= map.limit ? warnings.limit : ''
    $('#waypoint').dataset.markSpot = cells[s.at].dataset.mapPlace
    document.dispatchEvent(new Event('raven:pier'))
  }
  function walk(index) {
    const s = history.at(-1)
    const next = move(map, s, index)
    if (next.error) return reply(warnings[next.error])
    history.push(next)
    if (next.won) return stageDone()
    update()
    if (next.carried !== s.carried) $('#reply').textContent = t('الرسالة معك. اتّجه للراية.', 'Letter collected. Head to the flag.')
    if (next.bridge !== s.bridge || next.carried !== s.carried) companion.audio.play('gear')
    if (next.bridge !== s.bridge) $('#reply').textContent = t('فُتح الجسر.', 'Bridge opened.')
    tone(next.bridge !== s.bridge || next.carried !== s.carried ? 670 : 278, .16)
  }
  $('#undo').onclick = () => { if (history.length > 1) history.pop(); update() }
  if ($('#wait')) $('#wait').onclick = () => walk(history.at(-1).at)
  $('#reset').onclick = () => { history.length = 1; update() }
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest('dialog, input, textarea, [contenteditable]')) return
    const delta = { ArrowUp: -5, ArrowDown: 5, ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!delta) return
    e.preventDefault()
    walk(history.at(-1).at + delta)
  }, { signal: scope.signal })
  update()
}

function radio() {
  if (shift.radio === 1) return patch()
  if (shift.radio === 2) return pulses()
  layout(t('حرّك المؤشر حتى تكتمل الإشارة. استخدم الزرين لضبط عُشر الدرجة الأخير.', 'Find the strongest signal, then fine-tune by tenths with the buttons.'),
    `<div class="receiver">
      <div id="tuner"><output dir="ltr"></output><span id="level"></span></div>
      <canvas id="scope" aria-hidden="true"></canvas>
    </div>
    <div class="transport" dir="ltr">
      ${button('down', '−0.1')}
      <input type="range" id="dial" min="880" max="1080" value="980" step="1" aria-label="${t('تردّد الاستقبال', 'Radio frequency')}">
      ${button('up', '+0.1')}
    </div>
    <div class="actions">${button('listen', t('ثبّت التردد', 'Lock frequency'), 'gold')}</div>`)
  const dial = $('#dial')
  const canvas = $('#scope')
  let score, raf, drawTime = 0
  function retune(value) {
    dial.value = value
    score = strength(shift.seed, Number(dial.value))
    $('#tuner output').textContent = (Number(dial.value) / 10).toFixed(1) + ' MHz'
    $('#level').textContent = t('قوة الإشارة ', 'Signal ') + number(score) + '%'
    dial.setAttribute('aria-valuetext', $('#tuner output').textContent + ' · ' + $('#level').textContent)
    companion.update()
    $('#reply').textContent = ''
    waveform(canvas, score, 0)
  }
  function animate(ms) {
    if (ms - drawTime > 48) {
      drawTime = ms
      waveform(canvas, score, ms / 1200)
    }
    raf = requestAnimationFrame(animate)
  }
  dial.oninput = () => retune(dial.value)
  dial.onchange = () => tone(250 + 4 * score, .23)
  $('#down').onclick = () => retune(Number(dial.value) - 1)
  $('#up').onclick = () => retune(Number(dial.value) + 1)
  $('#listen').onclick = () => {
    const target = channel(shift.seed)
    if (Number(dial.value) === target) return stageDone()
    reply(Number(dial.value) < target ? t('التردّد أعلى من هنا.', 'Tune a little higher.') : t('التردّد أقل من هنا.', 'Tune a little lower.'))
  }
  retune(980)
  if (!pausedMotion.matches) raf = requestAnimationFrame(animate)
  addEventListener('resize', () => waveform(canvas, score, 0), { signal: scope.signal })
  leaving = () => cancelAnimationFrame(raf)
}

function patch() {
  layout(t('دوّر قطع النحاس لتصل الكهرباء من الطرف الأيسر إلى الأيمن. اتبع الخط المضيء.', 'Rotate the brass leads to carry power from left to right. Follow the lit line.'),
    `<div class="patch" dir="ltr"><div id="circuit"></div></div>
    <div class="actions">${button('reset', t('أعد التوصيل', 'Reset'))}${button('connect', t('افتح القناة', 'Connect'), 'gold')}</div>`)
  let pieces = board(shift.seed)
  const sides = [t('أعلى', 'Up'), t('يمين', 'Right'), t('أسفل', 'Down'), t('يسار', 'Left')]
  const jacks = pieces.map((_, i) => {
    const jack = document.createElement('button')
    jack.type = 'button'
    jack.onclick = () => { companion.update(); pieces[i] = rotate(pieces[i]); $('#reply').textContent = ''; draw(); tone(292) }
    $('#circuit').append(jack)
    return jack
  })
  const draw = () => {
    const { live, linked } = circuit(pieces)
    jacks.forEach((jack, i) => {
      const ports = [0, 1, 2, 3].filter(k => (1 << k) & pieces[i])
      const ends = ['24 0', '48 24', '24 48', '0 24']
      jack.classList.toggle('lit', live.has(i))
      jack.setAttribute('aria-label', (i + 1) + ' · ' + ports.map(k => sides[k]).join(' · ') + (live.has(i) ? t(' · مضيء', ' · Lit') : ''))
      jack.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M${ends[ports[0]]}L24 24L${ends[ports[1]]}"/>
        <circle cx="24" cy="24" r="4"/>
      </svg>`
    })
    $('#circuit').classList.toggle('linked', linked)
    if (linked) $('#reply').textContent = t('اكتملت الدائرة. افتح القناة.', 'Circuit complete. Connect now.')
  }
  $('#reset').onclick = () => { pieces = board(shift.seed); $('#reply').textContent = ''; draw() }
  $('#connect').onclick = () => {
    if (circuit(pieces).linked) stageDone()
    else reply(t('الدائرة مقطوعة. ابدأ من المصباح الأيسر.', 'Open circuit. Start at the left lamp.'))
  }
  draw()
}

function pulses() {
  const code = answer(shift.seed).radio
  let entry = '', timer
  layout(t('راقب ومضات المنارة الأربع ثم أعدها بالترتيب. اختر «عرض الإشارة» لقراءة النبضات.', 'Watch four flashes, then repeat them in order. Use “Show pattern” for a visual transcript.'),
    `<div class="beacon"><div id="lamp" aria-hidden="true"></div><div class="flashes" dir="ltr"></div></div>
    <div class="actions">${button('replay', t('أعد النداء', 'Replay'))}${button('transcript', t('عرض الإشارة', 'Show pattern'))}</div>
    <div id="entry" dir="ltr" aria-live="polite"></div>
    <div class="actions">${button('short', t('قصير ●', 'Short ●'))}${button('long', t('طويل ــ', 'Long ━'))}${button('undo', t('تراجع', 'Undo'))}</div>
    <div class="actions">${button('send', t('ثبّت الرد', 'Confirm signal'), 'gold')}</div>`)
  const track = $('.flashes')
  const lamp = $('#lamp')
  function playCode() {
    clearTimeout(timer)
    companion.update()
    $('#reply').textContent = ''
    let i = 0
    track.innerHTML = pattern('____')
    function flash() {
      const duration = code[i] === '.' ? 310 : 930
      lamp.classList.add('on')
      tone(553, duration / 1000)
      timer = setTimeout(() => {
        lamp.classList.remove('on')
        i++
        track.innerHTML = pattern(code.slice(0, i).padEnd(4, '_'))
        if (i < code.length) timer = setTimeout(flash, 490)
        else timer = setTimeout(() => { track.textContent = t('انتهى النداء', 'Signal ended') }, 900)
      }, duration)
    }
    lamp.classList.remove('on')
    timer = setTimeout(flash, 450)
  }
  function edit(next) {
    entry = next.slice(0, 4)
    $('#entry').innerHTML = pattern(entry.padEnd(4, '_'))
    $('#undo').disabled = !entry
    $('#short').disabled = $('#long').disabled = entry.length === 4
    companion.update()
    $('#reply').textContent = ''
  }
  $('#short').onclick = () => { edit(entry + '.'); tone(648, .19) }
  $('#long').onclick = () => { edit(entry + '−'); tone(648, .58) }
  $('#undo').onclick = () => edit(entry.slice(0, -1))
  $('#replay').onclick = playCode
  $('#transcript').onclick = () => {
    clearTimeout(timer)
    lamp.classList.remove('on')
    track.innerHTML = pattern(code)
    $('#reply').textContent = textSignal(code)
  }
  $('#send').onclick = () => {
    if (code === entry) stageDone()
    else if (entry.length < 4) reply(t('أدخل أربع نبضات.', 'Enter four pulses.'))
    else { edit(''); reply(t('لم يتعرّف الطاقم على الرد. أعد النداء.', 'The crew didn’t recognise the response. Replay the signal.')) }
  }
  edit('')
  if (!pausedMotion.matches) playCode()
  else $('#transcript').click()
  leaving = () => clearTimeout(timer)
}

function rescue() {
  if (!complete()) return show('home')
  if (shift.rescued) {
    const after = shift.misses > 0
    main.innerHTML = `<section class="outcome">
      <img src="./art/channel.webp" alt="">
      <div>
        <p class="stamp">${t('خاتمة المناوبة', 'End of watch')}</p>
        <h1>${after ? t('بعد انقشاع الضباب', 'When the fog lifted') : t('قبل الفجر', 'Before dawn')}</h1>
        <p>${after ?
          t('أخّر التصحيح خروج الدورية. عند أول ضوء، ظهرت يد تلوّح من وراء الضباب. سلّمك الربّان مصباحه وقال «كنت أعرف إنّكم بترجعون».', 'The correction delayed the patrol. At first light a hand appeared through the fog. The captain gave you the lamp. “I knew you’d come back.”') :
          t('لمّا أرسلت النبضة الرابعة، أضاء مصباح من قلب العتمة. سحبت الدورية القارب إلى الرصيف قبل أن تنطفئ بطاريته بلحظات.', 'On your fourth pulse a light answered in the dark. The patrol towed the launch in just as its battery faded.')}</p>
        <p class="stamp">${t('عاد الطاقم كاملًا', 'All hands safe')}</p>
        ${button('again', t('مناوبة جديدة', 'New watch'), 'gold')}
        <a href="../../?lang=${lang}#workshops">${t('ارجع إلى رايفن', 'Return to Raven')}</a>
      </div></section>`
    $('#again').onclick = () => { shift = start(); save(); show('home') }
    return
  }
  const choices = { film: crests, ink: places, radio: signals }
  main.innerHTML = `<section class="task dispatch">
    <h1>${t('أمر الإنقاذ', 'Rescue order')}</h1>
    <p>${t('استعن بسجلّك أسفل النموذج. اختر القارب والموقع وإشارة الضوء. كل خطأ يؤخّر الدورية.', 'Use the log below. Select the boat, position and signal. Each correction delays rescue.')}</p>
    <form>${desks.map(d => `<label>${labels[d]}<select name="${d}" required ${d === 'radio' ? 'dir="ltr"' : ''}>
      <option value="">${t('اختر', 'Select')}</option>
      ${choices[d].map((word, i) => `<option value="${i}">${d === 'radio' ? word.replaceAll('.', '●').split('').join(' ') : word}</option>`).join('')}
    </select></label>`).join('')}
    <button class="gold" type="submit">${t('أرسل الدورية', 'Send patrol')}</button></form>
    <div id="reply" role="status"></div>
    <div id="waypoint" data-mark-spot="pier-rescue"></div></section>`
  main.querySelector('form').onsubmit = e => {
    e.preventDefault()
    const parsed = new FormData(e.currentTarget)
    const order = { film: Number(parsed.get('film')), ink: Number(parsed.get('ink')), radio: signals[Number(parsed.get('radio'))] }
    const result = dispatch(shift, order)
    if (!result) return
    const { error, ...updated } = result
    shift = updated
    save()
    if (error) {
      reply(t('تأخرت الدورية. راجع دليل ', 'Patrol delayed. Check ') + name[error])
      $('select[name="' + error + '"]').focus()
      return
    }
    tone(440, .4)
    tone(660, .6, .3)
    window.RavenCheckpoint?.({ game: 'pier-seven', event: 'rescue' })
    show('rescue')
  }
}

document.documentElement.dir = en ? 'ltr' : 'rtl'
document.documentElement.lang = lang
const initial = param.get('mission')
show(desks.includes(initial) || initial === 'rescue' ? initial : 'home', true)
