// غرفة الصدى / The Echo Room
import {startGame, element, group, button} from './kit.js?v=polish-1';
import {cue, create, fresh, valid} from './echo-room-rules.js';

let audio = null;
function ping(pan, loud) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    audio ||= new Ctx();
    if (audio.state === 'suspended') audio.resume();
    const now = audio.currentTime;
    const len = Math.floor(audio.sampleRate * 0.35);
    const buffer = audio.createBuffer(1, len, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
    const src = audio.createBufferSource(); src.buffer = buffer;
    const tone = audio.createBiquadFilter(); tone.type = 'bandpass'; tone.frequency.value = 1400; tone.Q.value = 1.2;
    const gain = audio.createGain(); gain.gain.value = 0.15 + 0.6 * loud;
    const panner = audio.createStereoPanner ? audio.createStereoPanner() : null;
    src.connect(tone).connect(gain);
    if (panner) { panner.pan.value = Math.max(-1, Math.min(1, pan)); gain.connect(panner).connect(audio.destination); }
    else gain.connect(audio.destination);
    src.start(now);
    // A faint echo from the far wall, delayed by distance.
    const echo = audio.createBufferSource(); echo.buffer = buffer;
    const eg = audio.createGain(); eg.gain.value = 0.12 * loud;
    const delay = audio.createDelay(1); delay.delayTime.value = 0.12 + 0.3 * (1 - loud);
    echo.connect(tone); tone.connect(eg); eg.connect(delay).connect(audio.destination);
    echo.start(now + 0.02);
    return true;
  } catch { return false; }
}

const side = (pan, t) => pan < -0.25 ? t('من اليسار', 'from the left') : pan > 0.25 ? t('من اليمين', 'from the right') : Math.abs(pan) <= 0.25 ? t('من الأمام أو الخلف مباشرة', 'straight ahead or behind') : '';
const strength = (loud, t) => loud > 0.66 ? t('قوي', 'strong') : loud > 0.4 ? t('متوسط', 'medium') : t('خافت', 'faint');

function render(view) {
  const {root, t, puzzle, state} = view;
  const size = puzzle.size;
  const layout = group('er-layout');
  const left = group('my-panel');
  left.append(element('h3', t('مخطط الغرفة', 'Floor plan')));
  left.append(element('p', t('أنت تنظر نحو أعلى المخطط. اختر خانة ثم أكّد مكان المصدر.', 'You face the top of the plan. Select a cell, then confirm the source location.'), 'my-note'));
  const grid = group('er-grid');
  grid.style.gridTemplateColumns = 'repeat(' + size + ', minmax(0, 1fr))';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', t('مخطط الغرفة', 'Floor plan'));
  const ended = view.phase !== 'play';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const idx = y * size + x;
    const postIndex = puzzle.posts.findIndex(p => p.x === x && p.y === y);
    const cell = button('', () => {
      if (ended) return;
      const next = structuredClone(state); next.guess = idx;
      view.update(next, 'er-cell-' + idx);
    }, 'er-cell', 'er-cell-' + idx);
    cell.setAttribute('role', 'gridcell');
    cell.disabled = ended;
    let label = t('العمود ', 'Column ') + view.fmt(x + 1) + t('، الصف ', ', row ') + view.fmt(y + 1);
    if (postIndex !== -1) {
      cell.dataset.kind = postIndex === state.post ? 'listener' : 'post';
      label += postIndex === state.post ? t('، موضع الاستماع الحالي', ', current listening spot') : t('، موضع استماع متاح', ', available listening spot');
      cell.textContent = postIndex === state.post ? '◉' : '○';
    }
    if (state.guess === idx) { cell.setAttribute('aria-pressed', 'true'); if (postIndex === -1) cell.textContent = '✕'; }
    else cell.setAttribute('aria-pressed', 'false');
    if ((ended || state.revealed) && puzzle.source.x === x && puzzle.source.y === y) { cell.dataset.reveal = 'source'; cell.textContent = '♪'; label += t('، مصدر الصوت', ', sound source'); }
    else if (ended && state.guess === idx) cell.dataset.reveal = 'miss';
    cell.setAttribute('aria-label', label);
    cell.addEventListener('keydown', e => {
      const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
      if (!d) return;
      e.preventDefault();
      const nx = Math.max(0, Math.min(size - 1, x + d[0])), ny = Math.max(0, Math.min(size - 1, y + d[1]));
      root.querySelector('[data-focus-key="er-cell-' + (ny * size + nx) + '"]')?.focus();
    });
    grid.append(cell);
  }
  left.append(grid);

  const right = group('my-panel');
  right.append(element('h3', t('الاستماع', 'Listening')));
  const mode = button(state.visual ? t('الوضع البصري فقط: مفعّل', 'Visual-only mode: on') : t('الوضع البصري فقط: مطفأ', 'Visual-only mode: off'), () => {
    const next = structuredClone(state); next.visual = !next.visual; view.update(next, 'er-mode');
  }, 'my-choice', 'er-mode');
  mode.setAttribute('aria-pressed', String(state.visual));
  right.append(mode);
  right.append(element('p', t('في الوضع البصري تظهر مؤشرات الاتجاه والشدة بدل الصوت، فيعمل اللغز بلا صوت.', 'In visual mode, direction and strength meters replace the sound, so the puzzle works muted.'), 'my-note'));

  if (puzzle.posts.length > 1) {
    const posts = group('my-row');
    posts.append(element('span', t('استمع من:', 'Listen from:')));
    puzzle.posts.forEach((p, i) => {
      const b = button(i === 0 ? t('الأسفل', 'Bottom') : p.x === 0 ? t('اليسار', 'Left side') : t('اليمين', 'Right side'), () => {
        if (ended) return;
        const next = structuredClone(state); next.post = i; view.update(next, 'er-post-' + i);
      }, 'my-choice', 'er-post-' + i);
      b.setAttribute('aria-pressed', String(state.post === i));
      b.disabled = ended;
      posts.append(b);
    });
    right.append(posts);
  }

  const listen = button(t('أصدر نبضة واستمع', 'Send a ping and listen'), () => {
    if (ended) return;
    const from = puzzle.posts[state.post];
    const c = cue(from, puzzle.source, size);
    if (!state.visual) ping(c.pan, c.loud);
    const next = structuredClone(state);
    next.heard.push({post: state.post, pan: Math.round(c.pan * 100) / 100, loud: Math.round(c.loud * 100) / 100});
    view.update(next, 'er-listen', t('وصل الصدى ', 'The echo arrived ') + side(c.pan, t) + t('، وكان ', ', and was ') + strength(c.loud, t) + '.');
  }, 'my-primary', 'er-listen');
  listen.disabled = ended;
  right.append(listen);

  const last = state.heard[state.heard.length - 1];
  const meters = group('er-meters');
  meters.setAttribute('aria-label', t('مؤشرات الصدى', 'Echo meters'));
  const mk = (label, value, text) => {
    meters.append(element('span', label));
    const bar = element('div', null, 'er-bar');
    const fill = element('i'); fill.style.width = Math.round(value * 100) + '%';
    bar.append(fill); bar.setAttribute('role', 'meter'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', String(Math.round(value * 100))); bar.setAttribute('aria-label', label + ': ' + text);
    meters.append(bar);
  };
  if (last && state.visual) {
    mk(t('الأذن اليسرى', 'Left ear'), last.loud * (1 - last.pan) / 2, '');
    mk(t('الأذن اليمنى', 'Right ear'), last.loud * (1 + last.pan) / 2, '');
    mk(t('الشدة', 'Strength'), last.loud, strength(last.loud, t));
  } else if (last) {
    meters.append(element('span', t('آخر نبضة', 'Last ping')), element('span', side(last.pan, t) + ' · ' + strength(last.loud, t)));
  } else {
    meters.append(element('span', t('آخر نبضة', 'Last ping')), element('span', t('لم تستمع بعد', 'Nothing heard yet')));
  }
  right.append(meters);

  if (state.heard.length) {
    const log = element('ol', null, 'er-log');
    state.heard.slice(-6).forEach(h => {
      const p = puzzle.posts[h.post];
      const where = h.post === 0 ? t('الأسفل', 'bottom') : p.x === 0 ? t('اليسار', 'left side') : t('اليمين', 'right side');
      log.append(element('li', t('من ', 'From ') + where + ': ' + side(h.pan, t) + ' · ' + strength(h.loud, t) + (state.visual ? ' (' + view.fmt(Math.round(h.loud * 100)) + '%)' : '')));
    });
    right.append(log);
  }

  const confirm = button(t('أكّد مكان المصدر', 'Confirm the source'), () => {
    if (ended) return;
    if (state.guess === null) { view.announce(t('اختر خانة على المخطط أولًا.', 'Select a cell on the plan first.')); return; }
    const gx = state.guess % size, gy = Math.floor(state.guess / size);
    if (gx === puzzle.source.x && gy === puzzle.source.y) { view.win(null, t('حددت مصدر الصوت بدقة.', 'You located the sound source exactly.')); return; }
    const tries = state.tries + 1;
    const dist = Math.hypot(gx - puzzle.source.x, gy - puzzle.source.y);
    const near = dist <= 1.5 ? t('قريب جدًا', 'very close') : dist <= 3 ? t('قريب', 'close') : t('بعيد', 'far');
    const next = {...structuredClone(state), tries};
    const left = puzzle.attempts - tries;
    if (left <= 0) view.lose({...next, revealed: true}, t('انتهت المحاولات. المصدر معلّم على المخطط.', 'No attempts left. The source is marked on the plan.'));
    else view.mistake(next, 'er-confirm', t('ليس هنا. تخمينك ', 'Not here. Your guess was ') + near + t('. المحاولات المتبقية: ', '. Attempts left: ') + view.fmt(left));
  }, '', 'er-confirm');
  confirm.disabled = ended;
  right.append(group('my-row', confirm, element('span', t('المحاولات المتبقية: ', 'Attempts left: ') + view.fmt(puzzle.attempts - state.tries), 'my-note')));
  layout.append(left, right);
  root.append(layout);
}

function hint(game, puzzle, n) {
  const next = structuredClone(game);
  const s = puzzle.source;
  const size = puzzle.size;
  if (n === 0) return {game: next, note: ['المصدر في النصف ' + (s.y < (size - 1) / 2 ? 'العلوي' : 'السفلي') + ' من المخطط.', 'The source is in the ' + (s.y < (size - 1) / 2 ? 'upper' : 'lower') + ' half of the plan.']};
  if (n === 1) return {game: next, note: ['المصدر في ' + (s.x < size / 2 ? 'النصف الأيسر' : s.x > (size - 1) / 2 ? 'النصف الأيمن' : 'العمود الأوسط') + ' من المخطط.', 'The source is in the ' + (s.x < size / 2 ? 'left' : s.x > (size - 1) / 2 ? 'right' : 'middle') + ' part of the plan.']};
  next.guess = s.y * size + s.x;
  return {game: next, note: ['حُددت خانة المصدر على المخطط. أكّدها.', 'The source cell is selected on the plan. Confirm it.']};
}

startGame({
  id: 'echo-room',
  title: ['غرفة تتنفّس', 'The Breathing Room'],
  intro: ['حدّد مصدر الصوت على مخطط الغرفة من اتجاه الصدى وشدته.', 'Locate the sound source on the floor plan from the direction and strength of the echo.'],
  rules: [
    ['مصدر صوت مخفي في الغرفة. أصدر نبضة واستمع: الصدى يصلك أقوى من الجهة التي فيها المصدر.', 'A sound source is hidden in the room. Send a ping and listen: the echo reaches you stronger from the side where the source is.'],
    ['شدة الصدى تدل على المسافة: الصدى القوي يعني مصدرًا قريبًا.', 'The strength of the echo tells the distance: a strong echo means a close source.'],
    ['فعّل «الوضع البصري فقط» لترى مؤشرات اليسار واليمين والشدة بدل الصوت.', 'Turn on “Visual-only mode” to see left, right and strength meters instead of sound.'],
    ['في المراحل الأعلى توجد مواضع استماع جانبية تساعدك على تحديد الموقع بدقة.', 'Higher levels add side listening spots that help you triangulate.'],
    ['اختر خانة وأكّد. التخمين الخاطئ يخبرك إن كنت قريبًا، والمحاولات محدودة.', 'Select a cell and confirm. A wrong guess tells you how close you were, and attempts are limited.'],
  ],
  create, fresh, valid, render, hint,
  // The visual-only setting is a player preference and stays on across levels and new runs.
  carry: (previous, next) => ({...next, visual: Boolean(previous?.visual)}),
});
