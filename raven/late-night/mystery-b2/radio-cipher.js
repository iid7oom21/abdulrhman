// شفرة المذياع / Radio Cipher
import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, nearest, strength, fmtFreq, GRID, DIAL_MIN, DIAL_MAX} from './radio-cipher-rules.js';

const PULSE_ROLE = [
  null,
  ['نبضة واحدة: رقم العمود', 'One pulse: the column number'],
  ['نبضتان: رقم الصف', 'Two pulses: the row number'],
  ['ثلاث نبضات: باقي قسمة (العمود + الصف) على ٧', 'Three pulses: (column + row) modulo 7'],
];

// --- synthesized receiver audio (created only after the player presses listen) ---
let audio = null;
function ensureAudio() {
  if (audio) return audio;
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const tone = ctx.createOscillator(); tone.type = 'sine'; tone.frequency.value = 600;
  const toneGain = ctx.createGain(); toneGain.gain.value = 0;
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); noise.buffer = noiseBuf; noise.loop = true;
  const noiseFilter = ctx.createBiquadFilter(); noiseFilter.type = 'bandpass'; noiseFilter.frequency.value = 1800;
  const noiseGain = ctx.createGain(); noiseGain.gain.value = 0;
  const master = ctx.createGain(); master.gain.value = 0.5;
  tone.connect(toneGain).connect(master); noise.connect(noiseFilter).connect(noiseGain).connect(master); master.connect(ctx.destination);
  tone.start(); noise.start();
  audio = {ctx, tone, toneGain, noiseGain, master};
  return audio;
}
function setAudio(settings, puzzle, dial) {
  if (!audio) return;
  const on = settings.sound && settings.listening && !settings.visualOnly;
  const s = puzzle ? strength(puzzle, dial) : 0;
  const now = audio.ctx.currentTime;
  audio.master.gain.setTargetAtTime(on ? 0.5 : 0, now, 0.03);
  audio.toneGain.gain.setTargetAtTime(on ? 0.02 + 0.25 * s * s : 0, now, 0.03);
  audio.noiseGain.gain.setTargetAtTime(on ? 0.22 * (1 - s) + 0.02 : 0, now, 0.03);
  audio.tone.frequency.setTargetAtTime(420 + 500 * s, now, 0.03);
}
function blip(settings, n) {
  if (!audio || !settings.sound || settings.visualOnly) return;
  const t0 = audio.ctx.currentTime + 0.02;
  for (let i = 0; i < n; i++) {
    const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
    o.frequency.value = 880; o.connect(g).connect(audio.ctx.destination);
    g.gain.setValueAtTime(0.0001, t0 + i * 0.22);
    g.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.22 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.22 + 0.14);
    o.start(t0 + i * 0.22); o.stop(t0 + i * 0.22 + 0.16);
  }
}

function drawDial(canvas, puzzle, state, marks) {
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const w = canvas.clientWidth || 300, h = 120;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d'); c.scale(dpr, dpr);
  c.fillStyle = '#050c16'; c.fillRect(0, 0, w, h);
  const x = f => 10 + (f - DIAL_MIN) / (DIAL_MAX - DIAL_MIN) * (w - 20);
  // spectrum trace
  c.beginPath();
  for (let px = 10; px <= w - 10; px++) {
    const f = DIAL_MIN + (px - 10) / (w - 20) * (DIAL_MAX - DIAL_MIN);
    const y = h - 26 - strength(puzzle, f) * (h - 44);
    if (px === 10) c.moveTo(px, y); else c.lineTo(px, y);
  }
  c.strokeStyle = '#8cc4e4'; c.lineWidth = 1.5; c.stroke();
  c.lineTo(w - 10, h - 26); c.lineTo(10, h - 26); c.closePath();
  c.fillStyle = 'rgba(140,196,228,.12)'; c.fill();
  // ticks
  c.fillStyle = '#8fa1b3'; c.font = '11px NightPlex, sans-serif'; c.textAlign = 'center';
  for (let f = DIAL_MIN; f <= DIAL_MAX; f += 20) {
    c.fillRect(x(f), h - 26, 1, 6);
    c.fillText(fmtFreq(f), x(f), h - 8);
  }
  for (const m of marks) { c.fillStyle = '#e0b35a'; c.fillRect(x(m) - 1, 6, 2, h - 32); }
  for (const i of state.captured) { c.fillStyle = '#86b3ad'; c.beginPath(); c.arc(x(puzzle.signals[i].freq), 12, 4, 0, Math.PI * 2); c.fill(); }
  // needle
  c.strokeStyle = '#f1d28a'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x(state.dial), 2); c.lineTo(x(state.dial), h - 22); c.stroke();
}

function render(view) {
  const {root, t, puzzle, state, settings, fmt} = view;
  const locked = view.phase !== 'play';
  const near = nearest(puzzle, state.dial);
  const s = strength(puzzle, state.dial);
  const canLock = near.dist <= puzzle.tol;

  // receiver
  const panel = group('my-panel rc-radio');
  panel.append(element('h2', t('جهاز الاستقبال', 'The receiver')));
  const canvas = element('canvas', null, 'rc-spectrum');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('مخطط قوة الإشارة عبر الترددات، والمؤشر عند ', 'Signal strength across the band, needle at ') + fmtFreq(state.dial));
  panel.append(canvas);

  const readout = group('rc-readout');
  const freq = element('strong', fmtFreq(state.dial), 'rc-freq'); freq.dir = 'ltr'; freq.dataset.rcFreq = '';
  const meterWrap = group('rc-meter');
  const meter = element('div', null, 'rc-meter-fill'); meter.style.inlineSize = Math.round(s * 100) + '%';
  meterWrap.append(meter);
  meterWrap.setAttribute('role', 'meter'); meterWrap.setAttribute('aria-valuemin', '0'); meterWrap.setAttribute('aria-valuemax', '100');
  meterWrap.setAttribute('aria-valuenow', String(Math.round(s * 100)));
  meterWrap.setAttribute('aria-label', t('قوة الإشارة', 'Signal strength'));
  const meterText = element('span', t('قوة الإشارة: ', 'Signal strength: ') + fmt(Math.round(s * 100)) + t('٪', '%'), 'rc-meter-text');
  readout.append(freq, meterWrap, meterText);
  if (settings.visualOnly || !settings.sound) readout.append(element('span', canLock ? t('◆ الإشارة مقفلة تقريبًا', '◆ Signal almost locked') : s > 0.45 ? t('◇ الإشارة تقوى', '◇ Signal rising') : t('· تشويش', '· Static'), 'rc-lamp'));
  panel.append(readout);

  const slider = element('input', null, 'rc-slider');
  slider.type = 'range'; slider.min = String(DIAL_MIN); slider.max = String(DIAL_MAX); slider.step = '1';
  slider.value = String(state.dial); slider.disabled = locked;
  slider.dataset.focusKey = 'rc-slider';
  slider.setAttribute('aria-label', t('قرص التردد', 'Tuning dial'));
  slider.setAttribute('aria-valuetext', fmtFreq(state.dial));
  const setDial = (v, key) => {
    const dial = Math.max(DIAL_MIN, Math.min(DIAL_MAX, v));
    if (dial === state.dial) return;
    setAudio(settings, puzzle, dial);
    view.update({...state, dial}, key);
  };
  slider.addEventListener('input', () => setDial(Number(slider.value), 'rc-slider'));
  panel.append(slider);

  const tune = group('my-controls rc-tune');
  const steps = [[-10, '−١٫٠', '−1.0'], [-1, '−٠٫١', '−0.1'], [1, '+٠٫١', '+0.1'], [10, '+١٫٠', '+1.0']];
  for (const [d, ar, en] of steps) {
    const b = button(t(ar, en), () => setDial(state.dial + d, 'rc-step' + d), '', 'rc-step' + d);
    b.disabled = locked; b.dir = 'ltr';
    b.setAttribute('aria-label', t('حرّك التردد ', 'Move frequency ') + t(ar, en));
    tune.append(b);
  }
  const mark = button(t('علّم هذا التردد', 'Mark this frequency'), () => {
    const marks = state.marks.includes(state.dial) ? state.marks.filter(m => m !== state.dial) : [...state.marks, state.dial].slice(-8);
    view.update({...state, marks}, 'rc-mark');
  }, '', 'rc-mark');
  mark.disabled = locked; mark.setAttribute('aria-pressed', String(state.marks.includes(state.dial)));
  tune.append(mark);
  panel.append(tune);

  const lock = button(canLock ? t('ثبّت الإشارة وفكّها', 'Lock and decode the signal') : t('ثبّت الإشارة (الإشارة ضعيفة)', 'Lock signal (signal too weak)'), () => {
    if (state.captured.includes(near.index)) {
      view.announce(t('هذه الإشارة مسجلة من قبل.', 'This signal is already logged.'));
      return;
    }
    blip(settings, puzzle.signals[near.index].pulses);
    view.update({...state, captured: [...state.captured, near.index]}, 'rc-lock', t('سُجّلت إشارة جديدة في الدفتر.', 'A new signal was logged.'));
  }, 'my-primary', 'rc-lock');
  lock.disabled = locked || !canLock;
  panel.append(lock);
  root.append(panel);
  requestAnimationFrame(() => drawDial(canvas, puzzle, state, state.marks));

  // notebook
  const book = group('my-panel rc-book');
  book.append(element('h2', t('دفتر الإشارات', 'Signal log')));
  const key = element('ul', null, 'rc-key');
  for (let p = 1; p <= 3; p++) key.append(element('li', t(...PULSE_ROLE[p])));
  if (puzzle.decoy) key.append(element('li', t('إحدى الإشارات دخيلة مزروعة للتضليل: جرّب الاستغناء عن إشارة واحدة حتى تتفق البقية على مربع واحد.', 'One signal is a planted decoy: try leaving one signal out until the rest agree on a single square.')));
  book.append(key);
  if (!state.captured.length) book.append(element('p', t('لم تسجل أي إشارة بعد.', 'No signals logged yet.'), 'my-small'));
  const list = element('ol', null, 'rc-log');
  for (const i of state.captured) {
    const sig = puzzle.signals[i];
    const li = element('li');
    const pulses = element('span', '●'.repeat(sig.pulses), 'rc-pulses');
    pulses.setAttribute('aria-hidden', 'true');
    li.append(element('span', fmtFreq(sig.freq) + ' · ', 'rc-log-freq'), pulses,
      element('span', ' ' + t('(' + fmt(sig.pulses) + (sig.pulses === 1 ? ' نبضة' : ' نبضات') + ')', '(' + sig.pulses + (sig.pulses === 1 ? ' pulse' : ' pulses') + ')')),
      element('strong', ' ← ' + fmt(sig.value), 'rc-value'));
    li.querySelector('.rc-log-freq').dir = 'ltr';
    list.append(li);
  }
  book.append(list);
  root.append(book);

  // map
  const map = group('my-panel rc-map');
  map.append(element('h2', t('خريطة المرفأ', 'Harbour map')));
  map.append(element('p', t('الأعمدة من اليمين إلى اليسار، والصفوف من الأعلى إلى الأسفل. اختر المربع ثم أكّد.', 'Columns run left to right, rows top to bottom. Choose a square, then confirm.'), 'my-small'));
  const grid = element('div', null, 'rc-grid');
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', t('خريطة المربعات', 'Grid map'));
  grid.style.gridTemplateColumns = 'auto repeat(' + GRID + ', minmax(0, 1fr))';
  grid.append(element('span', ''));
  for (let col = 1; col <= GRID; col++) { const h = element('span', fmt(col), 'rc-axis'); h.setAttribute('aria-hidden', 'true'); grid.append(h); }
  for (let row = 1; row <= GRID; row++) {
    const h = element('span', fmt(row), 'rc-axis'); h.setAttribute('aria-hidden', 'true'); grid.append(h);
    for (let col = 1; col <= GRID; col++) {
      const picked = state.pick && state.pick.col === col && state.pick.row === row;
      const b = button('', () => view.update({...state, pick: {col, row}}, 'rc-cell-' + col + '-' + row), 'rc-cell', 'rc-cell-' + col + '-' + row);
      b.setAttribute('aria-pressed', String(Boolean(picked)));
      b.setAttribute('aria-label', t('العمود ', 'Column ') + fmt(col) + t('، الصف ', ', row ') + fmt(row));
      b.disabled = locked;
      grid.append(b);
    }
  }
  map.append(grid);
  const confirm = button(state.pick ? t('أكّد المربع: عمود ', 'Confirm square: column ') + fmt(state.pick.col) + t('، صف ', ', row ') + fmt(state.pick.row) : t('اختر مربعًا أولًا', 'Choose a square first'), () => {
    const ok = state.pick.col === puzzle.target.col && state.pick.row === puzzle.target.row;
    if (ok) view.win(state, t('صحيح، هذا موقع الإشارة.', 'Correct, that is the signal’s location.'));
    else view.mistake(state, 'rc-confirm', t('ليس هذا المربع. راجع الدفتر والشروط.', 'Not this square. Review the log and the rules.'));
  }, 'my-primary', 'rc-confirm');
  confirm.disabled = locked || !state.pick;
  map.append(confirm);
  if (locked) map.append(element('p', t('الموقع الصحيح: العمود ', 'Correct location: column ') + fmt(puzzle.target.col) + t('، الصف ', ', row ') + fmt(puzzle.target.row), 'rc-answer'));
  root.append(map);
  setAudio(settings, puzzle, state.dial);
}

function settingsPanel(box, view) {
  const {t, settings} = view;
  box.classList.add('rc-settings');
  const visual = button(t('وضع بصري فقط', 'Visual-only mode'), () => {
    view.set({...settings, visualOnly: !settings.visualOnly}, 'rc-visual');
  }, '', 'rc-visual');
  visual.setAttribute('aria-pressed', String(settings.visualOnly));
  const sound = button(settings.listening ? (settings.sound ? t('الصوت: يعمل', 'Sound: on') : t('الصوت: مكتوم', 'Sound: muted')) : t('شغّل صوت المذياع', 'Turn on radio sound'), () => {
    const a = ensureAudio();
    if (!a) { view.announce(t('الصوت غير متاح في هذا المتصفح؛ الوضع البصري يكفي للعب.', 'Sound is unavailable in this browser; visual mode is enough to play.')); return; }
    a.ctx.resume?.();
    if (!settings.listening) view.set({...settings, listening: true, sound: true}, 'rc-sound');
    else view.set({...settings, sound: !settings.sound}, 'rc-sound');
  }, '', 'rc-sound');
  sound.disabled = settings.visualOnly;
  sound.setAttribute('aria-pressed', String(settings.listening && settings.sound && !settings.visualOnly));
  box.append(visual, sound, element('span', t('كل ما يُسمع يظهر أيضًا في المخطط والمؤشر والدفتر.', 'Everything you can hear is also shown in the trace, the meter and the log.'), 'my-small'));
}

startGame({
  id: 'radio-cipher',
  title: ['موجة صامتة', 'Silent Frequency'],
  intro: ['اضبط المذياع، التقط الإشارات، وفكّها إلى إحداثيات على خريطة المرفأ.', 'Tune the radio, catch the signals and decode them into coordinates on the harbour map.'],
  rules: [
    ['حرّك قرص التردد حتى تبلغ قوة الإشارة ذروتها، ثم ثبّت الإشارة.', 'Move the tuning dial until the signal peaks, then lock it.'],
    ['كل إشارة تحمل نبضات ورقمًا: نبضة للعمود، نبضتان للصف، وثلاث نبضات لباقي القسمة.', 'Each signal carries pulses and a number: one pulse for the column, two for the row, three for the modulo check.'],
    ['اجمع الإشارات في الدفتر واستنتج المربع، ثم اختره على الخريطة.', 'Combine the logged signals, deduce the square and choose it on the map.'],
    ['يمكنك اللعب بالصوت أو بالوضع البصري فقط.', 'Play with sound or in visual-only mode.'],
  ],
  create, fresh, valid, render,
  settings: {
    fresh: () => ({visualOnly: false, sound: false, listening: false}),
    valid: s => Boolean(s) && typeof s.visualOnly === 'boolean' && typeof s.sound === 'boolean' && typeof s.listening === 'boolean',
    render: settingsPanel,
  },
  hint(game, puzzle, n) {
    const missing = puzzle.signals.map((s, i) => i).filter(i => !puzzle.signals[i].decoy && !game.captured.includes(i));
    if (n === 0 && missing.length) {
      const f = puzzle.signals[missing[0]].freq;
      return {note: ['إحدى الإشارات الحقيقية قرب التردد ' + fmtFreq(Math.round(f / 10) * 10) + '.', 'One genuine signal is near ' + fmtFreq(Math.round(f / 10) * 10) + '.']};
    }
    if (n <= 1 && missing.length) {
      const i = missing[0];
      return {game: {...game, dial: puzzle.signals[i].freq}, note: ['ضبطنا القرص لك على إشارة حقيقية؛ ثبّتها.', 'The dial was set to a genuine signal for you; lock it.']};
    }
    const {col, row} = puzzle.target;
    return {note: ['المربع في العمود ' + col + '، والصف بين ' + Math.max(1, row - 1) + ' و' + Math.min(GRID, row + 1) + '.', 'The square is in column ' + col + ', and its row is between ' + Math.max(1, row - 1) + ' and ' + Math.min(GRID, row + 1) + '.']};
  },
});
