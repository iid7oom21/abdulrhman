// خريطة الظلال / Map of Shadows
import {startGame, element, group, button} from './kit.js?v=polish-1';
import {HOURS, POINTS, pointName, sunAzimuth, shadowDirection, shadowRatio, create, fresh, valid, answerDir} from './shadow-map-rules.js';

const MAX_TRIES = 3;

function drawScene(canvas, puzzle, reveal) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  // Top-down map: north is up.
  ctx.fillStyle = '#3a4a4c'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(200,225,240,.10)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Sea to the north, road running east–west.
  ctx.fillStyle = '#0d2236'; ctx.fillRect(0, 0, W, 70);
  ctx.fillStyle = 'rgba(140,196,228,.55)'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('البحر', W * 0.3, 42);
  ctx.fillStyle = '#2b3942'; ctx.fillRect(0, H - 110, W, 64);
  ctx.setLineDash([18, 14]); ctx.strokeStyle = 'rgba(232,238,243,.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, H - 78); ctx.lineTo(W, H - 78); ctx.stroke(); ctx.setLineDash([]);

  const shadowDeg = shadowDirection(puzzle.hour);
  const ratio = shadowRatio(puzzle.hour);
  const a = shadowDeg * Math.PI / 180;
  const dx = Math.sin(a), dy = -Math.cos(a);
  const cy = H * 0.5;
  puzzle.objects.forEach((kind, i) => {
    const x = W * (puzzle.objects.length === 1 ? 0.46 : 0.3 + i * 0.34);
    const hgt = puzzle.heights[i];
    const rad = 12 + hgt * 4;
    const wide = Math.max(9, rad * 0.55);
    const len = Math.min(230, 34 * hgt * ratio);
    const ex = x + dx * len, ey = cy + dy * len;
    // Shadow
    ctx.fillStyle = 'rgba(3,6,10,.78)';
    const px = -dy, py = dx;
    ctx.beginPath();
    ctx.moveTo(x + px * wide, cy + py * wide);
    ctx.lineTo(x - px * wide, cy - py * wide);
    ctx.lineTo(ex - px * wide * 0.7, ey - py * wide * 0.7);
    ctx.lineTo(ex + px * wide * 0.7, ey + py * wide * 0.7);
    ctx.closePath(); ctx.fill();
    // Height ruler: a faint bar beside the object, one unit = object height, to judge shadow length.
    const rx = x - 70;
    ctx.strokeStyle = 'rgba(232,238,243,.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rx, cy + 34 * hgt / 2); ctx.lineTo(rx, cy - 34 * hgt / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx - 6, cy + 34 * hgt / 2); ctx.lineTo(rx + 6, cy + 34 * hgt / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx - 6, cy - 34 * hgt / 2); ctx.lineTo(rx + 6, cy - 34 * hgt / 2); ctx.stroke();
    // Object from above
    ctx.fillStyle = kind === 'tree' ? '#3f6b5c' : kind === 'bench' ? '#7a5a3c' : '#b2d8eb';
    if (kind === 'bench') ctx.fillRect(x - rad * 1.4, cy - rad * 0.6, rad * 2.8, rad * 1.2);
    else { ctx.beginPath(); ctx.arc(x, cy, rad, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#e8eef3'; ctx.lineWidth = 2;
    if (kind !== 'bench') { ctx.beginPath(); ctx.arc(x, cy, rad, 0, Math.PI * 2); ctx.stroke(); }
  });

  // Compass rose, unless the level hides it.
  const cx = W - 64, ccy = 130;
  ctx.save(); ctx.translate(cx, ccy);
  ctx.strokeStyle = 'rgba(178,216,235,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.stroke();
  if (puzzle.level < 2) {
    ctx.fillStyle = '#b84a41'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8eef3'; ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8eef3'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -44);
  } else {
    ctx.fillStyle = '#8fa1b3'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('؟', 0, 10);
  }
  ctx.restore();
  if (reveal) {
    ctx.fillStyle = '#b2d8eb'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(String(puzzle.hour).padStart(2, '0') + ':00', 16, 104);
  }
}

function hourLabel(h, lang, fmt) {
  const f = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en', {minimumIntegerDigits: 2, useGrouping: false});
  return f.format(h) + ':' + f.format(0);
}

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  const ended = view.phase !== 'play';
  const layout = group('sm-layout');
  const left = group('my-panel');
  left.append(element('h3', t('المشهد', 'The scene')));
  const canvas = element('canvas', null, 'my-canvas');
  canvas.width = 640; canvas.height = 400;
  canvas.setAttribute('role', 'img');
  const ratio = shadowRatio(puzzle.hour);
  canvas.setAttribute('aria-label', t('مشهد مرسوم فيه ', 'A drawn scene with ') + puzzle.objects.length + t(' جسم وظلالها تمتد ', ' object(s), whose shadows stretch ') + (ratio > 2.2 ? t('طويلة جدًا', 'very long') : ratio > 1.1 ? t('بطول متوسط', 'to a medium length') : t('قصيرة', 'short')) + '.');
  drawScene(canvas, puzzle, ended || state.revealed);
  left.append(canvas);
  left.append(element('p', puzzle.northOffset === 0
    ? t('البوصلة تشير إلى الشمال، والبحر في الشمال. الخط الفاتح بجانب كل جسم يمثل طوله الحقيقي، لتقارن به طول الظل.', 'The compass points north, and the sea is to the north. The pale bar beside each object shows its real height, to compare with the shadow length.')
    : t('البوصلة مفقودة، لكن البحر في أعلى الخريطة وهو الشمال. الخط الفاتح بجانب كل جسم يمثل طوله الحقيقي، لتقارن به طول الظل.', 'The compass is missing, but the sea at the top of the map is north. The pale bar beside each object shows its real height, to compare with the shadow length.'), 'my-note'));

  const right = group('my-panel');
  right.append(element('h3', t('استنتاجك', 'Your deduction')));
  right.append(element('p', t('طول الظل يدل على ارتفاع الشمس أي على الساعة، واتجاهه عكس اتجاه الشمس.', 'Shadow length tells the sun’s height, hence the hour; its direction is opposite the sun.'), 'my-note'));
  right.append(element('p', t('كم الساعة؟', 'What time is it?')));
  const hours = group('sm-options');
  hours.setAttribute('role', 'group'); hours.setAttribute('aria-label', t('الساعة', 'Time'));
  for (const h of HOURS[puzzle.level] ?? HOURS[2]) {
    const b = button(hourLabel(h, lang), () => { if (ended) return; const next = structuredClone(state); next.hour = h; view.update(next, 'sm-hour-' + h); }, 'my-choice', 'sm-hour-' + h);
    b.setAttribute('aria-pressed', String(state.hour === h)); b.disabled = ended;
    hours.append(b);
  }
  right.append(hours);
  right.append(element('p', t('من أي اتجاه تأتي الشمس؟', 'From which direction does the sun shine?')));
  const dirs = group('sm-options');
  dirs.setAttribute('role', 'group'); dirs.setAttribute('aria-label', t('اتجاه الشمس', 'Sun direction'));
  for (const d of POINTS[puzzle.level] ?? POINTS[2]) {
    const b = button(t(...pointName(d)), () => { if (ended) return; const next = structuredClone(state); next.dir = d; view.update(next, 'sm-dir-' + d); }, 'my-choice', 'sm-dir-' + d);
    b.setAttribute('aria-pressed', String(state.dir === d)); b.disabled = ended;
    dirs.append(b);
  }
  right.append(dirs);
  const submit = button(t('اعتمد الاستنتاج', 'Confirm deduction'), () => {
    if (ended) return;
    if (state.hour === null || state.dir === null) { view.announce(t('اختر الساعة والاتجاه أولًا.', 'Choose both the time and the direction first.')); return; }
    const okH = state.hour === puzzle.hour, okD = state.dir === answerDir(puzzle);
    if (okH && okD) { view.win(null, t('استنتاج صحيح: الوقت واتجاه الشمس.', 'Correct: both the time and the sun’s direction.')); return; }
    const tries = state.tries + 1;
    const next = {...structuredClone(state), tries};
    const msg = (!okH && !okD ? t('الوقت والاتجاه غير صحيحين.', 'Both the time and the direction are wrong.') : !okH ? t('الاتجاه صحيح، لكن الوقت لا.', 'The direction is right, but the time is not.') : t('الوقت صحيح، لكن الاتجاه لا.', 'The time is right, but the direction is not.'))
      + t(' المحاولات المتبقية: ', ' Attempts left: ') + view.fmt(MAX_TRIES - tries);
    if (tries >= MAX_TRIES) view.lose({...next, revealed: true}, t('انتهت المحاولات. الإجابة: ', 'No attempts left. Answer: ') + hourLabel(puzzle.hour, lang) + ' · ' + t(...pointName(answerDir(puzzle))));
    else view.mistake(next, 'sm-submit', msg);
  }, 'my-primary', 'sm-submit');
  submit.disabled = ended;
  right.append(submit, element('p', t('المحاولات المتبقية: ', 'Attempts left: ') + view.fmt(MAX_TRIES - state.tries), 'my-note'));
  layout.append(left, right);
  root.append(layout);
}

function hint(game, puzzle, n) {
  const next = structuredClone(game);
  const ratio = shadowRatio(puzzle.hour);
  if (n === 0) return {game: next, note: ['طول الظل يقارب ' + ratio.toFixed(1) + ' مرة من طول الجسم.', 'The shadow is about ' + ratio.toFixed(1) + ' times the object’s height.']};
  if (n === 1) {
    const name = pointName(shadowDirection(puzzle.hour));
    return {game: next, note: ['الظل يمتد نحو ' + name[0] + '.', 'The shadow stretches toward the ' + name[1].toLowerCase() + '.']};
  }
  next.hour = puzzle.hour;
  return {game: next, note: ['حُددت الساعة الصحيحة، بقي اتجاه الشمس.', 'The correct hour is selected; the sun’s direction remains.']};
}

startGame({
  id: 'shadow-map',
  title: ['حيث يسقط الظل', 'Where the Shadow Falls'],
  intro: ['استنتج الساعة واتجاه الشمس من زاوية الظلال وطولها في مشاهد مرسومة.', 'Deduce the hour and the sun’s direction from the angle and length of shadows in drawn scenes.'],
  rules: [
    ['الشمس تشرق من الشرق، وتكون في الجنوب عند الظهيرة، وتغرب في الغرب.', 'The sun rises in the east, stands in the south at noon, and sets in the west.'],
    ['الظل يقع في الجهة المقابلة للشمس، ويكون قصيرًا حين ترتفع الشمس وطويلًا حين تنخفض.', 'A shadow falls opposite the sun; it is short when the sun is high and long when the sun is low.'],
    ['اختر الساعة ثم اتجاه الشمس، ثم اعتمد استنتاجك. لك ثلاث محاولات في كل مرحلة.', 'Choose the hour, then the sun’s direction, then confirm. You have three attempts per level.'],
    ['كل مرحلة تضيف أوقاتًا واتجاهات أدق، والأخيرة تخفي البوصلة.', 'Each level adds finer times and directions, and the last hides the compass.'],
  ],
  create, fresh, valid, render, hint,
});
