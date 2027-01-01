// عدسة المراقبة — compare two CCTV frames, mark the changes, then explain them.
import {startGame, element, group, button} from '../kit.js?v=polish-1';
import {OBJECTS, create, fresh, valid, changeText} from './rules.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

// Fixed plan positions (x, y) for each object on a 320x200 frame.
const POS = {
  door: [30, 120], window: [250, 40], lamp: [160, 30], chair: [120, 140], box: [210, 150],
  clock: [90, 36], plant: [285, 150], coat: [60, 70], cup: [170, 120], frame: [200, 60],
};

function drawFrame(puzzle, later, t) {
  const svg = S('svg', {viewBox: '0 0 320 200', class: 'cc-frame', role: 'img'});
  svg.setAttribute('aria-label', later ? t('اللقطة الثانية، بعد الحادثة', 'Second frame, after the incident') : t('اللقطة الأولى، قبل الحادثة', 'First frame, before the incident'));
  svg.append(S('rect', {x: 0, y: 0, width: 320, height: 200, fill: '#0b1624'}));
  // floor and back wall
  svg.append(S('rect', {x: 0, y: 0, width: 320, height: 105, fill: '#122236'}));
  svg.append(S('polygon', {points: '0,105 320,105 320,200 0,200', fill: '#0d1a2a'}));
  for (let x = 0; x < 320; x += 40) svg.append(S('line', {x1: x, y1: 105, x2: x - 30, y2: 200, stroke: '#16283c', 'stroke-width': 1}));
  svg.append(S('line', {x1: 0, y1: 105, x2: 320, y2: 105, stroke: '#1f3450', 'stroke-width': 2}));
  // table
  svg.append(S('rect', {x: 135, y: 112, width: 80, height: 8, fill: '#3a2c22'}));
  svg.append(S('rect', {x: 140, y: 120, width: 5, height: 30, fill: '#2a201a'}));
  svg.append(S('rect', {x: 205, y: 120, width: 5, height: 30, fill: '#2a201a'}));
  const changed = kind => later && puzzle.changes.some(c => c.kind === kind);
  const lampOn = !changed('lampOff');
  if (lampOn) svg.append(S('ellipse', {cx: 160, cy: 120, rx: 120, ry: 60, fill: 'rgba(226,194,122,.10)'}));

  const j = id => puzzle.layout[id].jitter;
  // door
  {
    const [x, y] = POS.door;
    svg.append(S('rect', {x: x - 16, y: y - 70, width: 34, height: 72, fill: '#1a120c', stroke: '#5a4636', 'stroke-width': 2}));
    if (changed('doorOpen')) svg.append(S('polygon', {points: (x - 14) + ',' + (y - 68) + ' ' + (x + 8) + ',' + (y - 60) + ' ' + (x + 8) + ',' + (y - 6) + ' ' + (x - 14) + ',' + (y + 0), fill: '#02060d'}));
    else svg.append(S('rect', {x: x - 13, y: y - 67, width: 28, height: 66, fill: '#4a3626'}));
    svg.append(S('circle', {cx: changed('doorOpen') ? x + 4 : x + 9, cy: y - 34, r: 2, fill: '#e2c27a'}));
  }
  // window
  {
    const [x, y] = POS.window;
    svg.append(S('rect', {x: x - 24, y: y - 20, width: 48, height: 40, fill: changed('windowOpen') ? '#02060d' : '#1d3a55', stroke: '#6b7f95', 'stroke-width': 2}));
    if (changed('windowOpen')) svg.append(S('polygon', {points: (x + 24) + ',' + (y - 20) + ' ' + (x + 40) + ',' + (y - 12) + ' ' + (x + 40) + ',' + (y + 28) + ' ' + (x + 24) + ',' + (y + 20), fill: '#274866', stroke: '#6b7f95'}));
    else { svg.append(S('line', {x1: x, y1: y - 20, x2: x, y2: y + 20, stroke: '#6b7f95'})); svg.append(S('line', {x1: x - 24, y1: y, x2: x + 24, y2: y, stroke: '#6b7f95'})); }
  }
  // lamp
  {
    const [x, y] = POS.lamp;
    svg.append(S('line', {x1: x, y1: 0, x2: x, y2: y - 8, stroke: '#6b7f95'}));
    svg.append(S('polygon', {points: (x - 14) + ',' + y + ' ' + (x + 14) + ',' + y + ' ' + (x + 8) + ',' + (y - 10) + ' ' + (x - 8) + ',' + (y - 10), fill: lampOn ? '#e2c27a' : '#4b5563'}));
    if (lampOn) svg.append(S('circle', {cx: x, cy: y + 4, r: 16, fill: 'rgba(226,194,122,.18)'}));
  }
  // clock
  {
    const [x, y] = POS.clock;
    svg.append(S('circle', {cx: x, cy: y, r: 15, fill: '#e8eef3', stroke: '#6b7f95', 'stroke-width': 2}));
    const hour = puzzle.hour % 12, minute = later && changed('clockLater') ? puzzle.minute + 25 : puzzle.minute;
    const ha = ((hour + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const ma = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    svg.append(S('line', {x1: x, y1: y, x2: x + Math.cos(ha) * 7, y2: y + Math.sin(ha) * 7, stroke: '#0b1624', 'stroke-width': 2}));
    svg.append(S('line', {x1: x, y1: y, x2: x + Math.cos(ma) * 11, y2: y + Math.sin(ma) * 11, stroke: '#0b1624', 'stroke-width': 1.5}));
  }
  // picture
  {
    const [x, y] = POS.frame;
    const g = S('g', changed('frameTilt') ? {transform: 'rotate(14 ' + x + ' ' + y + ')'} : {});
    g.append(S('rect', {x: x - 14, y: y - 18, width: 28, height: 36, fill: '#23364c', stroke: '#b59a62', 'stroke-width': 2}));
    g.append(S('polygon', {points: (x - 10) + ',' + (y + 12) + ' ' + (x - 2) + ',' + (y - 4) + ' ' + (x + 4) + ',' + (y + 4) + ' ' + (x + 10) + ',' + (y - 8) + ' ' + (x + 10) + ',' + (y + 12), fill: '#4f7396'}));
    svg.append(g);
  }
  // coat
  {
    const [x, y] = POS.coat;
    svg.append(S('line', {x1: x - 6, y1: y - 8, x2: x + 6, y2: y - 8, stroke: '#6b7f95', 'stroke-width': 2}));
    if (!changed('coatGone')) svg.append(S('path', {d: 'M' + (x - 10) + ',' + (y - 4) + ' L' + (x + 10) + ',' + (y - 4) + ' L' + (x + 13) + ',' + (y + 40) + ' L' + (x - 13) + ',' + (y + 40) + ' Z', fill: '#2b2f3a', stroke: '#4b5563'}));
  }
  // chair
  {
    let [x, y] = POS.chair; x += j('chair');
    if (changed('chairMoved')) { x += 34; }
    const g = S('g', changed('chairMoved') ? {transform: 'rotate(70 ' + x + ' ' + y + ')'} : {});
    g.append(S('rect', {x: x - 12, y: y - 30, width: 4, height: 30, fill: '#6b4a32'}));
    g.append(S('rect', {x: x - 12, y: y - 4, width: 26, height: 4, fill: '#7a5638'}));
    g.append(S('rect', {x: x - 11, y: y, width: 3, height: 16, fill: '#6b4a32'}));
    g.append(S('rect', {x: x + 9, y: y, width: 3, height: 16, fill: '#6b4a32'}));
    svg.append(g);
  }
  // box
  {
    const [x, y] = POS.box;
    if (!changed('boxGone')) {
      svg.append(S('rect', {x: x - 16, y: y - 22, width: 32, height: 24, fill: '#8a6a45', stroke: '#4a3626', 'stroke-width': 2}));
      svg.append(S('line', {x1: x, y1: y - 22, x2: x, y2: y + 2, stroke: '#c9b28a', 'stroke-width': 2}));
    } else {
      svg.append(S('rect', {x: x - 16, y: y - 22, width: 32, height: 24, fill: 'none', stroke: '#2a3c52', 'stroke-dasharray': '3 3'}));
    }
  }
  // cup
  {
    let [x, y] = POS.cup;
    if (changed('cupMoved')) x += 32;
    svg.append(S('rect', {x: x - 5, y: y - 10, width: 10, height: 10, rx: 2, fill: '#e8eef3'}));
    svg.append(S('path', {d: 'M' + (x + 5) + ',' + (y - 8) + ' q6,3 0,6', fill: 'none', stroke: '#e8eef3'}));
  }
  // plant
  {
    const [x, y] = POS.plant;
    const g = S('g', changed('plantTipped') ? {transform: 'rotate(80 ' + x + ' ' + y + ')'} : {});
    g.append(S('polygon', {points: (x - 10) + ',' + (y - 14) + ' ' + (x + 10) + ',' + (y - 14) + ' ' + (x + 7) + ',' + y + ' ' + (x - 7) + ',' + y, fill: '#8a4b32'}));
    g.append(S('ellipse', {cx: x - 6, cy: y - 24, rx: 5, ry: 12, fill: '#4f7f5a'}));
    g.append(S('ellipse', {cx: x + 6, cy: y - 26, rx: 5, ry: 13, fill: '#5d9168'}));
    g.append(S('ellipse', {cx: x, cy: y - 30, rx: 4, ry: 14, fill: '#3f6b4a'}));
    svg.append(g);
  }
  // CCTV scan lines
  for (let y = 2; y < 200; y += 4) svg.append(S('line', {x1: 0, y1: y, x2: 320, y2: y, stroke: '#000', opacity: .12}));
  const stamp = S('text', {x: 8, y: 194, fill: '#b2d8eb', 'font-size': 10, 'font-family': 'monospace'});
  const mm = later ? puzzle.minute + 25 : puzzle.minute;
  const hh = puzzle.hour + Math.floor(mm / 60);
  stamp.textContent = 'CAM 02  ' + String(hh).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0');
  svg.append(stamp);
  return svg;
}

function objectName(id, t) { const o = OBJECTS.find(x => x.id === id); return t(o.ar, o.en); }

function render(view) {
  const {root, t, puzzle, state, phase} = view;
  const total = puzzle.changedObjects.length;
  root.append(element('p', state.stage === 'find'
    ? t('قارن اللقطتين. حدّد كل غرض تغيّر بين اللقطة الأولى والثانية. التغييرات المطلوبة: ' + total + '.', 'Compare the two frames. Mark every object that changed between the first and the second frame. Changes to find: ' + total + '.')
    : t('وجدت كل التغييرات. الآن اختر التفسير الذي تدعمه هذه التغييرات معًا.', 'You found every change. Now choose the explanation that these changes support together.')));

  const frames = group('cc-frames');
  frames.dir = 'ltr';
  for (const later of [false, true]) {
    const fig = element('figure', null, 'cc-fig');
    fig.append(drawFrame(puzzle, later, t));
    const cap = element('figcaption', later ? t('اللقطة الثانية', 'Second frame') : t('اللقطة الأولى', 'First frame'));
    cap.dir = document.documentElement.dir;
    fig.append(cap);
    frames.append(fig);
  }
  root.append(frames);
  root.append(element('p', t('في هذه الغرفة ساعة الحائط متوقفة عادةً؛ تغيّر عقاربها يعني أن أحدهم حرّكها.', 'The wall clock in this room is usually stopped; if its hands changed, someone moved them.'), 'my-note'));

  const picker = group('my-panel cc-objects');
  picker.append(element('h3', t('الأغراض في الغرفة', 'Objects in the room') + ' · ' + state.found.length + '/' + total));
  const grid = group('cc-grid');
  for (const o of OBJECTS) {
    const found = state.found.includes(o.id);
    const b = button(t(o.ar, o.en), () => {
      if (phase !== 'play' || state.stage !== 'find' || found) return;
      if (puzzle.changedObjects.includes(o.id)) {
        const foundNext = [...state.found, o.id];
        const next = {...state, found: foundNext, marks: [...state.marks, o.id]};
        if (foundNext.length === total) view.update({...next, stage: 'explain'}, 'cc-opt-0', t('وجدت كل التغييرات. اختر التفسير.', 'All changes found. Choose the explanation.'));
        else view.update(next, 'cc-obj-' + o.id, t('صحيح، هذا الغرض تغيّر.', 'Correct, this object changed.'));
      } else {
        view.mistake({...state, marks: [...state.marks, o.id]}, 'cc-obj-' + o.id, t('هذا الغرض لم يتغيّر بين اللقطتين.', 'This object did not change between the frames.'));
      }
    }, 'my-choice cc-obj');
    b.dataset.focusKey = 'cc-obj-' + o.id;
    b.dataset.object = o.id;
    b.setAttribute('aria-pressed', String(found));
    b.disabled = phase !== 'play' || state.stage !== 'find' || found;
    if (found) b.append(element('span', ' ✓', 'my-tag'));
    grid.append(b);
  }
  picker.append(grid);
  if (state.found.length) {
    const ul = element('ul', null, 'cc-found');
    for (const c of puzzle.changes) if (state.found.includes(c.obj)) ul.append(element('li', objectName(c.obj, t) + ': ' + t(...changeText(c.kind))));
    picker.append(ul);
  }
  root.append(picker);

  if (state.stage === 'explain' || phase !== 'play') {
    const panel = group('my-panel cc-explain');
    panel.append(element('h3', t('ما التفسير الأرجح؟', 'Which explanation fits best?')));
    const opts = group('cc-options');
    opts.setAttribute('role', 'radiogroup');
    puzzle.options.forEach((o, i) => {
      const b = button(t(o.ar, o.en), () => { if (phase === 'play') view.update({...state, explained: i}, 'cc-opt-' + i); }, 'my-choice cc-option');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(state.explained === i));
      b.dataset.focusKey = 'cc-opt-' + i;
      b.disabled = phase !== 'play';
      if (phase !== 'play' && o.truth) b.dataset.truth = 'true';
      opts.append(b);
    });
    panel.append(opts);
    if (phase === 'play') {
      panel.append(group('my-controls', button(t('اعتمد التفسير', 'Submit explanation'), () => {
        if (state.explained === null) { view.announce(t('اختر تفسيرًا أولًا.', 'Choose an explanation first.')); return; }
        if (state.explained === puzzle.answer) view.win({...state, solved: true}, t('التفسير يطابق التغييرات.', 'The explanation matches the changes.'));
        else view.mistake(null, 'cc-submit', t('هذا التفسير يذكر شيئًا لم يحدث في اللقطات.', 'That explanation mentions something the frames do not show.'));
      }, 'my-primary', 'cc-submit')));
    } else {
      const truth = puzzle.options[puzzle.answer];
      panel.append(element('p', t('التفسير المدعوم: ', 'Supported explanation: ') + t(truth.ar, truth.en), 'cc-answer'));
    }
    root.append(panel);
  }
}

function hint(game, puzzle, n) {
  if (game.stage === 'find') {
    const missing = puzzle.changes.find(c => !game.found.includes(c.obj));
    if (missing) {
      const o = OBJECTS.find(x => x.id === missing.obj);
      return {game, note: ['انظر جيدًا إلى ' + o.ar + '.', 'Look closely at the ' + o.en + '.']};
    }
  }
  const wrong = puzzle.options.map((o, i) => i).filter(i => i !== puzzle.answer);
  const i = wrong[Math.min(n, wrong.length - 1)];
  const o = puzzle.options[i];
  return {game, note: ['استبعد هذا التفسير: ' + o.ar, 'Rule out this explanation: ' + o.en]};
}

startGame({
  id: 'cctv-lens',
  title: ['عينٌ لا تنام', 'The Eye That Never Sleeps'],
  intro: ['لقطتان من كاميرا غرفة واحدة في وقتين مختلفين. جد ما تغيّر، ثم فسّره.', 'Two frames from one room camera at different times. Find what changed, then explain it.'],
  rules: [
    ['قارن اللقطة الأولى بالثانية: قد يتحرك غرض أو يختفي أو يتغير حاله.', 'Compare the first frame with the second: an object may move, disappear or change state.'],
    ['اختر من قائمة الأغراض كل غرض تغيّر. اختيار غرض لم يتغير يُحسب خطأ.', 'From the list of objects, choose each one that changed. Choosing an unchanged object counts as a mistake.'],
    ['بعد إيجاد كل التغييرات، اختر التفسير الذي تدعمه التغييرات معًا.', 'After finding every change, choose the explanation that the changes together support.'],
  ],
  create, fresh, valid, render, hint,
});
