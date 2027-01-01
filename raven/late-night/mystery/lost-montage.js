// المونتاج المفقود / The Lost Montage
import {startGame, element, group, button} from './kit.js';
import {create, fresh, valid, isSolved} from './lost-montage-rules.js';

const MAX_TRIES = 3;

function drawFrame(canvas, f) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  // Wall lit by the window: light grows over the take.
  const tones = ['#0c1420', '#16243a', '#233a56', '#33527a'];
  ctx.fillStyle = tones[Math.min(3, f.light)]; ctx.fillRect(0, 0, W, H);
  // Window on the right wall
  ctx.fillStyle = ['#0a1a33', '#1d3b66', '#3f6fa8', '#7aa6d8'][Math.min(3, f.light)];
  ctx.fillRect(W * 0.72, H * 0.1, W * 0.22, H * 0.42);
  ctx.strokeStyle = '#05080d'; ctx.lineWidth = 3;
  ctx.strokeRect(W * 0.72, H * 0.1, W * 0.22, H * 0.42);
  ctx.beginPath(); ctx.moveTo(W * 0.83, H * 0.1); ctx.lineTo(W * 0.83, H * 0.52); ctx.moveTo(W * 0.72, H * 0.31); ctx.lineTo(W * 0.94, H * 0.31); ctx.stroke();
  // Floor and table
  ctx.fillStyle = '#1a1410'; ctx.fillRect(0, H * 0.78, W, H * 0.22);
  ctx.fillStyle = '#4a3322'; ctx.fillRect(W * 0.08, H * 0.62, W * 0.62, H * 0.07);
  ctx.fillRect(W * 0.12, H * 0.69, W * 0.04, H * 0.2); ctx.fillRect(W * 0.62, H * 0.69, W * 0.04, H * 0.2);
  // Lamp at the left end of the table
  ctx.fillStyle = '#2b2b2b'; ctx.fillRect(W * 0.1, H * 0.42, W * 0.015, H * 0.2);
  ctx.fillStyle = f.lamp ? '#f2d38a' : '#3a3f47';
  ctx.beginPath(); ctx.moveTo(W * 0.06, H * 0.44); ctx.lineTo(W * 0.16, H * 0.44); ctx.lineTo(W * 0.13, H * 0.34); ctx.lineTo(W * 0.09, H * 0.34); ctx.closePath(); ctx.fill();
  if (f.lamp) { const g = ctx.createRadialGradient(W * 0.11, H * 0.48, 2, W * 0.11, H * 0.48, W * 0.22); g.addColorStop(0, 'rgba(242,211,138,.45)'); g.addColorStop(1, 'rgba(242,211,138,0)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.25, W * 0.4, H * 0.5); }
  // Seated figure behind the table, facing: gaze -1 left, 0 camera, 1 right
  const px = W * 0.42, py = H * 0.36;
  ctx.fillStyle = '#0a0d12';
  ctx.beginPath(); ctx.ellipse(px, H * 0.6, W * 0.11, H * 0.12, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, W * 0.065, 0, Math.PI * 2); ctx.fill();
  // Nose / face direction marker
  ctx.fillStyle = '#c9b39a';
  const fx = px + f.gaze * W * 0.035;
  ctx.beginPath(); ctx.arc(fx, py + 2, W * 0.018, 0, Math.PI * 2); ctx.fill();
  if (f.gaze === 0) { ctx.fillStyle = '#e8eef3'; ctx.fillRect(px - W * 0.03, py - 6, 4, 3); ctx.fillRect(px + W * 0.015, py - 6, 4, 3); }
  else { ctx.fillStyle = '#e8eef3'; ctx.fillRect(fx + f.gaze * 4 - 2, py - 6, 4, 3); }
  // Cup
  if (f.cup < 3) {
    const cx = W * (0.2 + f.cup * 0.15);
    ctx.fillStyle = '#e8eef3'; ctx.fillRect(cx - 7, H * 0.55, 14, 14);
    ctx.strokeStyle = '#e8eef3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx + 9, H * 0.62, 4, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  }
  // Film frame edges
  ctx.fillStyle = '#02060d'; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8);
  ctx.fillStyle = '#8fa1b3';
  for (let x = 6; x < W; x += 18) { ctx.fillRect(x, 2, 8, 4); ctx.fillRect(x, H - 6, 8, 4); }
}

function describe(f, t) {
  const cup = [t('الكوب في يسار الطاولة', 'the cup is on the left of the table'), t('الكوب في وسط الطاولة', 'the cup is in the middle of the table'), t('الكوب في يمين الطاولة', 'the cup is on the right of the table'), t('الكوب مرفوع من الطاولة', 'the cup has been taken off the table')][f.cup];
  const lamp = f.lamp ? t('المصباح مضاء', 'the lamp is on') : t('المصباح مطفأ', 'the lamp is off');
  const gaze = f.gaze < 0 ? t('الشخص ينظر إلى اليسار', 'the person looks left') : f.gaze > 0 ? t('الشخص ينظر إلى اليمين', 'the person looks right') : t('الشخص ينظر إلى الكاميرا', 'the person looks at the camera');
  const light = [t('ضوء النافذة خافت جدًا', 'the window light is very dim'), t('ضوء النافذة خافت', 'the window light is dim'), t('ضوء النافذة متوسط', 'the window light is moderate'), t('ضوء النافذة ساطع', 'the window light is bright')][Math.min(3, f.light)];
  return [cup, lamp, gaze, light].join(t('، ', ', '));
}

function move(view, from, to) {
  const state = structuredClone(view.state);
  if (to < 0 || to >= state.order.length || view.phase !== 'play') return;
  if (state.locked.includes(state.order[from]) || state.locked.includes(state.order[to])) { view.announce(view.t('هذا الإطار مثبّت بالتلميح.', 'That frame is locked by a hint.')); return; }
  [state.order[from], state.order[to]] = [state.order[to], state.order[from]];
  state.selected = null;
  view.update(state, 'lm-frame-' + to, view.t('نُقل الإطار إلى الموضع ', 'Frame moved to position ') + view.fmt(to + 1));
}

function render(view) {
  const {root, t, puzzle, state} = view;
  const ended = view.phase !== 'play';
  root.append(element('p', t('قواعد الاستمرارية: الكوب ينتقل من اليسار إلى اليمين ثم يُرفع ولا يرجع، والمصباح إذا أُضيء يبقى مضاءً، والنظرة تدور من اليسار نحو الكاميرا ثم اليمين، وضوء النافذة يزداد مع دخول الليل ولا ينقص.',
    'Continuity rules: the cup moves from left to right, then is taken away, and never goes back; once lit, the lamp stays on; the gaze turns from left to the camera, then right; the window light grows as night falls and never fades.'), 'my-note'));
  root.append(element('p', t('اختر إطارًا ثم إطارًا آخر لتبديلهما، أو استخدم أسهم النقل. الترتيب يُقرأ من اليمين في العربية.', 'Select one frame, then another to swap them, or use the move arrows.'), 'my-note'));
  const strip = group('lm-strip');
  strip.setAttribute('role', 'list');
  state.order.forEach((id, pos) => {
    const f = puzzle.frames[id];
    const card = group('lm-frame');
    card.setAttribute('role', 'listitem');
    const locked = state.locked.includes(id);
    if (locked) card.dataset.locked = 'true';
    const pick = button('', () => {
      if (ended) return;
      if (state.selected === null) { const next = structuredClone(state); next.selected = pos; view.update(next, 'lm-frame-' + pos); }
      else if (state.selected === pos) { const next = structuredClone(state); next.selected = null; view.update(next, 'lm-frame-' + pos); }
      else move(view, state.selected, pos);
    }, 'lm-pick', 'lm-frame-' + pos);
    pick.style.cssText = 'display:block;width:100%;padding:0;background:none;border:0';
    const canvas = element('canvas');
    canvas.width = 300; canvas.height = 190;
    drawFrame(canvas, f);
    pick.append(canvas);
    pick.disabled = ended;
    pick.setAttribute('aria-pressed', String(state.selected === pos));
    pick.setAttribute('aria-label', t('الموضع ', 'Position ') + view.fmt(pos + 1) + ': ' + describe(f, t) + (locked ? t('، مثبّت', ', locked') : ''));
    if (state.selected === pos) card.classList.add('my-selected');
    card.append(element('div', t('الموضع ', 'Position ') + view.fmt(pos + 1) + (locked ? ' · ' + t('مثبّت', 'locked') : ''), 'lm-pos'), pick);
    const moves = group('lm-moves');
    // In RTL the earlier position is to the right; label by order, not by screen side.
    const prev = button(t('→ قبل', '← Earlier'), () => move(view, pos, pos - 1), '', 'lm-prev-' + pos);
    const next = button(t('بعد ←', 'Later →'), () => move(view, pos, pos + 1), '', 'lm-next-' + pos);
    prev.disabled = ended || pos === 0; next.disabled = ended || pos === state.order.length - 1;
    prev.setAttribute('aria-label', t('انقل الإطار إلى الموضع السابق', 'Move frame to the earlier position'));
    next.setAttribute('aria-label', t('انقل الإطار إلى الموضع التالي', 'Move frame to the later position'));
    moves.append(prev, next);
    card.append(moves);
    strip.append(card);
  });
  root.append(strip);
  const submit = button(t('اعتمد المونتاج', 'Confirm the cut'), () => {
    if (ended) return;
    if (isSolved(state.order)) { view.win(null, t('المونتاج متصل وسليم.', 'The cut is continuous and correct.')); return; }
    const tries = state.tries + 1;
    const wrong = state.order.filter((id, i) => id !== i).length;
    const next = {...structuredClone(state), tries, selected: null};
    if (tries >= MAX_TRIES) view.lose({...next, order: puzzle.frames.map(f => f.id)}, 'my-next', t('انتهت المحاولات. الترتيب الصحيح معروض.', 'No attempts left. The correct order is shown.'));
    else view.mistake(next, 'lm-submit', t('الاستمرارية مكسورة في ', 'Continuity breaks in ') + view.fmt(wrong) + t(' مواضع. المحاولات المتبقية: ', ' positions. Attempts left: ') + view.fmt(MAX_TRIES - tries));
  }, 'my-primary', 'lm-submit');
  submit.disabled = ended;
  root.append(group('my-row', submit, element('span', t('المحاولات المتبقية: ', 'Attempts left: ') + view.fmt(MAX_TRIES - state.tries), 'my-note')));
}

function hint(game, puzzle, n) {
  const next = structuredClone(game);
  const target = n; // lock frame n at position n
  const at = next.order.indexOf(target);
  if (at !== target) {
    const other = next.order[target];
    next.order[target] = target; next.order[at] = other;
  }
  if (!next.locked.includes(target)) next.locked.push(target);
  next.selected = null;
  return {game: next, note: ['ثُبّت الإطار الصحيح في الموضع ' + (target + 1) + '.', 'The correct frame was locked at position ' + (target + 1) + '.']};
}

startGame({
  id: 'lost-montage',
  title: ['الثانية المفقودة', 'The Missing Second'],
  intro: ['رتّب لقطات فيلم مبعثرة حسب الاستمرارية: الكوب والنظرة والضوء.', 'Reorder scattered film frames by continuity: the cup, the gaze and the light.'],
  rules: [
    ['لقطة واحدة متصلة قُطعت إلى إطارات واختلط ترتيبها.', 'One continuous take was cut into frames and their order was shuffled.'],
    ['أعد ترتيبها بحيث تتقدم التفاصيل في اتجاه واحد: الكوب، المصباح، نظرة الشخص، وضوء النافذة.', 'Reorder them so the details progress in one direction: the cup, the lamp, the person’s gaze and the window light.'],
    ['اختر إطارًا ثم آخر لتبديلهما، أو استخدم أزرار النقل. يعمل باللمس ولوحة المفاتيح.', 'Select one frame then another to swap them, or use the move buttons. Works with touch and keyboard.'],
    ['اعتمد المونتاج حين يتصل المشهد. لك ثلاث محاولات، وكل مرحلة تضيف إطارات ودلائل أكثر.', 'Confirm the cut when the scene flows. You have three attempts, and each level adds frames and cues.'],
  ],
  create, fresh, valid, render, hint,
});
