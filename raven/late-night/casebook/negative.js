import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, aligned, WORDS, W, H, LIMIT} from './negative-rules.js';

const digits = (text, lang) => lang === 'ar' ? String(text).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(text);
const CELL = 10;

// Draw the word with the page font and sample it onto the pixel grid.
function wordMask(wordIndex, lang) {
  const c = document.createElement('canvas');
  c.width = W * 4; c.height = H * 4;
  const ctx = c.getContext('2d', {willReadFrequently: true});
  ctx.fillStyle = '#fff';
  ctx.font = '700 44px NightPlex, "Segoe UI", Tahoma, Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.direction = lang === 'ar' ? 'rtl' : 'ltr';
  ctx.fillText(WORDS[wordIndex][lang === 'ar' ? 0 : 1], c.width / 2, c.height / 2 + 2);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const mask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sum += data[((y * 4 + j) * c.width + x * 4 + i) * 4 + 3];
    mask[y * W + x] = sum > 16 * 110 ? 1 : 0;
  }
  return mask;
}

function paint(canvas, puzzle, state, lang) {
  const mask = wordMask(puzzle.word, lang);
  const layers = Array.from({length: puzzle.layers}, () => new Uint8Array(W * H));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y * W + x]) layers[puzzle.band[x]][y * W + x] = 1;
  const ctx = canvas.getContext('2d');
  canvas.width = W * CELL; canvas.height = H * CELL + 64;
  // film base with sprocket holes
  ctx.fillStyle = '#07090d'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const sum = new Float32Array(W * H);
  const values = state.layers.map(() => new Float32Array(W * H));
  state.layers.forEach((s, k) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const sx = x - s.dx, sy = y - s.dy;
      const ink = sx >= 0 && sx < W && sy >= 0 && sy < H ? layers[k][sy * W + sx] : 0;
      sum[y * W + x] += s.neg ? 1 - ink : ink;
      values[k][y * W + x] = ink;
    }
  });
  const solved = aligned(puzzle, state);
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const v = sum[y * W + x] / puzzle.layers;
    const light = Math.round(18 + v * 200);
    ctx.fillStyle = solved ? 'rgb(' + Math.round(light * 0.8) + ',' + Math.round(light * 0.95) + ',' + light + ')' : 'rgb(' + light + ',' + Math.round(light * 0.92) + ',' + Math.round(light * 0.8) + ')';
    if (!solved && values[state.active][y * W + x]) ctx.fillStyle = state.layers[state.active].neg ? '#0b1626' : COLORS[state.active];
    ctx.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1);
  }
  ctx.fillStyle = '#d8c9a0';
  for (let x = 0; x < W; x += 2) { ctx.fillRect(x * CELL + 3, 2, 5, CELL - 5); ctx.fillRect(x * CELL + 3, (H - 1) * CELL + 3, 5, CELL - 5); }
  // Registration marks: bring every coloured mark onto the fixed cross.
  const tx = canvas.width / 2, ty = H * CELL + 32;
  ctx.strokeStyle = '#31455c'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(tx - 150, ty); ctx.lineTo(tx + 150, ty); ctx.moveTo(tx, ty - 28); ctx.lineTo(tx, ty + 28); ctx.stroke();
  ctx.strokeStyle = '#e8eef3'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(tx, ty, 13, 0, Math.PI * 2); ctx.stroke();
  state.layers.forEach((s, k) => {
    const x = tx + s.dx * 32, y = ty + s.dy * 6;
    ctx.beginPath(); ctx.arc(x, y, k === state.active ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS[k]; ctx.fill();
    ctx.font = '700 14px NightPlex, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(digits(k + 1, lang), x + 9, y - 7);
  });
}
const COLORS = ['#8cc4e4', '#f0c98a', '#e59aa9'];

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  root.append(element('p', t('الكلمة موزعة على طبقات فيلم، وبعضها مطبوع كسالب ومُزاح عن مكانه. اعكس الطبقات السالبة وحرّك كل طبقة حتى تتطابق الطبقات وتظهر الكلمة. عند التطابق التام تُعتمد المرحلة. ضع علامات التسجيل الملوّنة أسفل الفيلم على الدائرة الثابتة.',
    'The word is spread across film layers; some are printed as negatives and shifted. Invert the negative layers and move each layer until they line up and the word appears. When they match exactly, the level is accepted. Move the coloured registration marks below the film onto the fixed circle.')));
  const canvas = element('canvas', null, 'b4-film');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('طبقات الفيلم المتراكبة', 'Overlaid film layers'));
  const draw = () => paint(canvas, puzzle, state, lang);
  draw();
  if (document.fonts?.ready) document.fonts.ready.then(() => { if (canvas.isConnected) draw(); });
  root.append(canvas);

  const layers = group('b4-layers');
  layers.setAttribute('role', 'group'); layers.setAttribute('aria-label', t('اختر الطبقة', 'Choose a layer'));
  state.layers.forEach((s, k) => {
    const b = button(t('الطبقة ', 'Layer ') + digits(k + 1, lang) + (s.neg ? t(' · سالبة', ' · negative') : t(' · موجبة', ' · positive')),
      () => view.update({...state, active: k}, 'layer-' + k), '', 'layer-' + k);
    b.setAttribute('aria-pressed', String(state.active === k));
    b.disabled = view.phase !== 'play';
    layers.append(b);
  });
  root.append(layers);

  const active = state.layers[state.active];
  root.append(element('p', t('الطبقة المحددة: ', 'Selected layer: ') + digits(state.active + 1, lang) + t('. الحركات: ', '. Moves: ') + digits(state.moves || 0, lang), 'b4-note'));

  const move = (dx, dy, key) => {
    const next = state.layers.map((s, k) => k === state.active ? {...s, dx: Math.max(-LIMIT, Math.min(LIMIT, s.dx + dx)), dy: Math.max(-LIMIT, Math.min(LIMIT, s.dy + dy))} : s);
    commit(next, key);
  };
  const commit = (next, key) => {
    const candidate = {...state, layers: next, moves: state.moves + 1};
    if (aligned(puzzle, candidate)) view.win({...candidate, solved: true}, t('ظهرت الكلمة.', 'The word appeared.'));
    else view.update(candidate, key);
  };
  const pad = group('b4-pad');
  pad.setAttribute('role', 'group');
  canvas.tabIndex = 0; pad.setAttribute('aria-label', t('تحريك الطبقة المحددة', 'Move the selected layer'));
  const mk = (label, aria, fn, key, disabled) => { const b = button(label, fn, '', key); b.setAttribute('aria-label', aria); b.disabled = disabled || view.phase !== 'play'; return b; };
  const blank = () => element('span');
  const vertical = puzzle.twoD;
  pad.append(blank(), mk('↑', t('حرّك لأعلى', 'Move up'), () => move(0, -1, 'mv-up'), 'mv-up', !vertical), blank());
  // In RTL the visual left arrow still moves left on screen.
  pad.append(mk('←', t('حرّك لليسار', 'Move left'), () => move(-1, 0, 'mv-left'), 'mv-left'),
    mk('↓', t('حرّك لأسفل', 'Move down'), () => move(0, 1, 'mv-down'), 'mv-down', !vertical),
    mk('→', t('حرّك لليمين', 'Move right'), () => move(1, 0, 'mv-right'), 'mv-right'));
  pad.addEventListener('keydown', e => {
    const map = {ArrowUp: [0, -1, 'mv-up'], ArrowDown: [0, 1, 'mv-down'], ArrowLeft: [-1, 0, 'mv-left'], ArrowRight: [1, 0, 'mv-right']};
    const m = map[e.key];
    if (!m || view.phase !== 'play') return;
    if (m[1] && !vertical) return;
    e.preventDefault();
    move(m[0], m[1], m[2]);
  });
  canvas.addEventListener('keydown', e => {
    const map = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]};
    const m = map[e.key];
    if (!m || view.phase !== 'play' || (m[1] && !vertical)) return;
    e.preventDefault();
    move(m[0], m[1], 'film');
  });
  canvas.dataset.focusKey = 'film';
  root.append(pad);
  const invert = button(active.neg ? t('اعكس الطبقة المحددة إلى موجب', 'Invert selected layer to positive') : t('اعكس الطبقة المحددة إلى سالب', 'Invert selected layer to negative'), () => {
    commit(state.layers.map((s, k) => k === state.active ? {...s, neg: !s.neg} : s), 'invert');
  }, '', 'invert');
  invert.disabled = view.phase !== 'play';
  root.append(invert);
  if (!vertical) root.append(element('p', t('في المرحلة الأولى الإزاحة أفقية فقط.', 'At the first level the shift is horizontal only.'), 'b4-note'));
}

function hint(game, puzzle, n) {
  if (n === 0) {
    const k = game.layers.findIndex(s => s.neg);
    if (k >= 0) return {note: ['الطبقة ' + (k + 1) + ' ما زالت سالبة: خلفيتها فاتحة والحروف داكنة فيها.', 'Layer ' + (k + 1) + ' is still negative: its background is light and its letters are dark.']};
    return {note: ['كل الطبقات موجبة الآن؛ المشكلة في الإزاحة.', 'All layers are positive now; the problem is the offsets.']};
  }
  if (n === 1) {
    const k = game.layers.findIndex(s => s.dx || s.dy);
    if (k < 0) return {note: ['كل الطبقات في مكانها؛ تحقق من السالب والموجب.', 'All layers are in place; check negative and positive.']};
    const s = game.layers[k];
    return {note: ['الطبقة ' + (k + 1) + ' مزاحة ' + Math.abs(s.dx) + ' خانة ' + (s.dx > 0 ? 'إلى اليمين' : s.dx < 0 ? 'إلى اليسار' : '') + (s.dy ? ' و' + Math.abs(s.dy) + ' خانة ' + (s.dy > 0 ? 'للأسفل' : 'للأعلى') : '') + '.',
      'Layer ' + (k + 1) + ' is shifted ' + Math.abs(s.dx) + ' cells ' + (s.dx > 0 ? 'right' : s.dx < 0 ? 'left' : '') + (s.dy ? ' and ' + Math.abs(s.dy) + ' cells ' + (s.dy > 0 ? 'down' : 'up') : '') + '.']};
  }
  const k = game.layers.findIndex(s => s.dx || s.dy || s.neg);
  if (k < 0) return {note: ['الطبقات متطابقة.', 'The layers match.']};
  const next = game.layers.map((s, i) => i === k ? {dx: 0, dy: 0, neg: false} : s);
  const nextGame = {...game, layers: next, active: k};
  return {game: nextGame, win: aligned(puzzle, nextGame), note: ['ضُبطت الطبقة ' + (k + 1) + ' على وضعها الصحيح.', 'Layer ' + (k + 1) + ' was set to its correct position.']};
}

function explain(puzzle, game, t, lang) {
  return t('الكلمة المخفية: ', 'The hidden word: ') + WORDS[puzzle.word][lang === 'ar' ? 0 : 1];
}

startGame({
  id: 'negative-film',
  title: ['الوجه الآخر للصورة', 'The Other Side of the Picture'],
  intro: ['اعكس طبقات الفيلم السالب وطابقها حتى تظهر الرسالة.', 'Invert and align the film-negative layers until the message appears.'],
  rules: [
    ['اختر طبقة، ثم حرّكها بالأسهم أو بأزرار الاتجاه.', 'Choose a layer, then move it with the arrow keys or direction buttons.'],
    ['الطبقة السالبة خلفيتها فاتحة؛ اعكسها لتصبح موجبة.', 'A negative layer has a light background; invert it to make it positive.'],
    ['عندما تتطابق الطبقات كلها تظهر الكلمة وتُقبل المرحلة تلقائيًا.', 'When all layers line up, the word appears and the level is accepted automatically.'],
    ['ثلاث مراحل: طبقتان أفقيًا، ثم ثلاث طبقات في الاتجاهين.', 'Three levels: two layers horizontally, then three layers in both directions.'],
  ],
  create, fresh, valid, render, hint, explain,
});
