// الغرفة المقلوبة / The Inverted Room
import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, boardAt, find, slide, turnPos, startPos, quarterTurnSolution} from './inverted-room-rules.js';

const MAX_FALLS = 3;
const GRAVITY_NAMES = [['أسفل', 'down'], ['اليسار', 'left'], ['أعلى', 'up'], ['اليمين', 'right']];

// Replay the move history to find where the piece is and the path of the last slide.
// Replay the move history in displayed coordinates: each rotation turns the piece with the room, then it slides down.
export function replay(puzzle, history) {
  let pos = startPos(puzzle);
  let rot = 0, lastPath = [];
  for (const dir of history) {
    pos = turnPos(pos, (dir - rot + 4) % 4, puzzle.size);
    rot = dir;
    const rows = boardAt(puzzle, rot);
    const before = pos;
    const res = slide(rows, pos, 0);
    lastPath = trace(rows, before, res.pos);
    pos = res.pos;
  }
  return {pos, lastPath};
}
function trace(rows, from, to) {
  const path = [];
  let {r, c} = from;
  const dr = Math.sign(to.r - from.r), dc = Math.sign(to.c - from.c);
  while (r !== to.r || c !== to.c) { r += dr; c += dc; path.push({r, c}); }
  return path;
}

function render(view) {
  const {root, t, puzzle, state, fmt} = view;
  const locked = view.phase !== 'play';
  const rows = boardAt(puzzle, state.rot);
  const {pos, lastPath} = replay(puzzle, state.history);
  const n = rows.length;

  const panel = group('my-panel ir-panel');
  panel.append(element('h2', t('الغرفة', 'The room')));
  panel.append(element('p', t('الجاذبية دائمًا نحو أسفل الشاشة. أدر الغرفة فتنزلق القطعة حتى يوقفها جدار أو تصل إلى المخرج.', 'Gravity always pulls toward the bottom of the screen. Rotate the room and the piece slides until a wall stops it or it reaches the exit.'), 'my-small'));
  const board = element('div', null, 'ir-board');
  board.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
  board.setAttribute('role', 'img');
  const describe = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const ch = rows[r][c];
    const cell = element('div', null, 'ir-cell');
    const isPiece = pos.r === r && pos.c === c;
    if (ch === '#') cell.classList.add('ir-wall');
    else if (ch === 'O') cell.classList.add('ir-pit');
    else if (ch === 'E') cell.classList.add('ir-exit');
    else if (ch === 'S') cell.classList.add('ir-start');
    if (lastPath.some(p => p.r === r && p.c === c) && !isPiece) cell.classList.add('ir-trail');
    if (isPiece) {
      cell.classList.add('ir-piece');
      const dot = element('span', null, 'ir-dot');
      if (!view.reducedMotion) dot.classList.add('ir-drop');
      cell.append(dot);
    } else if (ch === 'E') cell.append(element('span', t('مخرج', 'Exit'), 'ir-label'));
    else if (ch === 'O') cell.append(element('span', '', 'ir-hole'));
    board.append(cell);
  }
  const pieceWhere = t('القطعة في الصف ', 'The piece is in row ') + fmt(pos.r + 1) + t(' والعمود ', ', column ') + fmt(pos.c + 1) + t(' من اليسار.', ' from the left.');
  board.setAttribute('aria-label', t('الغرفة بعد ', 'Room after ') + fmt(state.rot) + t(' دورة. ', ' turns. ') + pieceWhere);
  const frame = group('ir-frame');
  const arrow = element('div', '↓', 'ir-gravity');
  arrow.setAttribute('aria-hidden', 'true');
  frame.append(board, arrow);
  panel.append(frame);
  const status = element('p', pieceWhere + ' ' + t('الحركات: ', 'Moves: ') + fmt(state.moves) + t(' · أفضل حل: ', ' · Best solution: ') + fmt(puzzle.clicks ?? puzzle.par) + t(' · السقطات: ', ' · Falls: ') + fmt(state.fallen) + '/' + fmt(MAX_FALLS), 'ir-status');
  panel.append(status);

  const turn = (delta, key) => {
    const rot = (state.rot + delta + 4) % 4;
    const nextRows = boardAt(puzzle, rot);
    const turned = turnPos(pos, (rot - state.rot + 4) % 4, puzzle.size);
    const res = slide(nextRows, turned, 0);
    const history = [...state.history, rot];
    if (res.result === 'exit') {
      view.win({...state, rot, history, moves: state.moves + 1}, t('وصلت القطعة إلى المخرج.', 'The piece reached the exit.'));
    } else if (res.result === 'pit') {
      const fallen = state.fallen + 1;
      const next = {...state, fallen};
      if (fallen >= MAX_FALLS) view.lose(next, t('سقطت القطعة في الفجوة للمرة الثالثة.', 'The piece fell into a pit for the third time.'));
      else view.mistake(next, key, t('سقطت القطعة في فجوة، فأعيدت إلى مكانها قبل الدوران. السقطات: ', 'The piece fell into a pit and was returned to where it was. Falls: ') + fmt(fallen) + '/' + fmt(MAX_FALLS));
    } else {
      view.update({...state, rot, history, moves: state.moves + 1}, key, t('دارت الغرفة وانزلقت القطعة.', 'The room turned and the piece slid.'));
    }
  };
  const controls = group('my-controls ir-controls');
  const ccw = button(t('↺ عكس عقارب الساعة', '↺ Rotate counter-clockwise'), () => turn(-1, 'ir-ccw'), '', 'ir-ccw');
  const cw = button(t('↻ مع عقارب الساعة', '↻ Rotate clockwise'), () => turn(1, 'ir-cw'), 'my-primary', 'ir-cw');
  const undo = button(t('تراجع', 'Undo'), () => {
    const history = state.history.slice(0, -1);
    const rot = history.length ? history[history.length - 1] : 0;
    view.update({...state, history, rot, moves: Math.max(0, state.moves - 1)}, 'ir-undo', t('تراجعت عن آخر دوران.', 'Last rotation undone.'));
  }, '', 'ir-undo');
  ccw.disabled = locked; cw.disabled = locked; undo.disabled = locked || !state.history.length;
  controls.append(ccw, cw, undo);
  panel.append(controls);
  panel.append(element('p', t('لوحة المفاتيح: السهم الأيسر أو Q للعكس، السهم الأيمن أو E للعقارب، وBackspace للتراجع.', 'Keyboard: Left arrow or Q for counter-clockwise, Right arrow or E for clockwise, Backspace to undo.'), 'my-small'));
  panel.tabIndex = -1;
  panel.addEventListener('keydown', event => {
    if (locked || event.altKey || event.ctrlKey || event.metaKey) return;
    const k = event.key;
    if (k === 'ArrowLeft' || k === 'q' || k === 'Q') { event.preventDefault(); turn(-1, 'ir-ccw'); }
    else if (k === 'ArrowRight' || k === 'e' || k === 'E') { event.preventDefault(); turn(1, 'ir-cw'); }
    else if (k === 'Backspace' && state.history.length) { event.preventDefault(); undo.click(); }
  });
  root.append(panel);
}

startGame({
  id: 'inverted-room',
  title: ['السقف تحت قدميك', 'The Ceiling Beneath Your Feet'],
  intro: ['أدر الغرفة وتحكم في الجاذبية لتوصل القطعة إلى المخرج دون أن تسقط في الفجوات.', 'Rotate the room and use gravity to guide the piece to the exit without falling into pits.'],
  rules: [
    ['القطعة تنزلق دائمًا نحو أسفل الشاشة حتى يوقفها جدار.', 'The piece always slides toward the bottom of the screen until a wall stops it.'],
    ['كل دوران بربع دورة يغيّر اتجاه الانزلاق داخل الغرفة.', 'Each quarter turn changes the direction the piece slides inside the room.'],
    ['الفجوة تبتلع القطعة: تُحسب خطأ وتعود القطعة لمكانها. ثلاث سقطات تُنهي المرحلة.', 'A pit swallows the piece: it counts as a mistake and the piece returns. Three falls end the level.'],
    ['خطط للمسار قبل أن تدير؛ يمكنك التراجع عن الدوران.', 'Plan the route before turning; you can undo a rotation.'],
  ],
  create, fresh, valid, render,
  hint(game, puzzle, n) {
    // Solve from the current position.
    const {pos} = replay(puzzle, game.history);
    const path = solveFrom(puzzle, pos, game.rot);
    if (!path || !path.length) return {note: ['لا يوجد مسار من هنا؛ تراجع خطوة.', 'No route from here; undo a step.']};
    const delta = path[0];
    const how = delta === 1 ? ['الدوران التالي: مع عقارب الساعة.', 'Next rotation: clockwise.'] : ['الدوران التالي: عكس عقارب الساعة.', 'Next rotation: counter-clockwise.'];
    return {note: how};
  },
});

// Shortest remaining quarter turns from the current displayed position.
function solveFrom(puzzle, start, rot) {
  return quarterTurnSolution(puzzle, start, rot);
}
