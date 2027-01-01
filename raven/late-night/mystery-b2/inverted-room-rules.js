// الغرفة المقلوبة / The Inverted Room — rules (no DOM).
// Grid chars: '#' wall, '.' floor, 'O' pit, 'E' exit, 'S' start.
import {rng, randInt} from './kit.js';

export const DIRS = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // screen gravity after 0..3 clockwise rotations: down, left, up, right

export function rotateCW(rows) {
  const h = rows.length, w = rows[0].length;
  const out = [];
  for (let r = 0; r < w; r++) {
    let line = '';
    for (let c = 0; c < h; c++) line += rows[h - 1 - c][r];
    out.push(line);
  }
  return out;
}

export function find(rows, ch) {
  for (let r = 0; r < rows.length; r++) { const c = rows[r].indexOf(ch); if (c >= 0) return {r, c}; }
  return null;
}

// Slide from pos with gravity dir. Returns {pos, result: 'stop'|'exit'|'pit'}.
export function slide(rows, pos, dir) {
  const [dc, dr] = DIRS[dir];
  let {r, c} = pos;
  const h = rows.length, w = rows[0].length;
  for (let step = 0; step < h * w + 1; step++) {
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= h || nc >= w || rows[nr][nc] === '#') return {pos: {r, c}, result: 'stop'};
    r = nr; c = nc;
    if (rows[r][c] === 'E') return {pos: {r, c}, result: 'exit'};
    if (rows[r][c] === 'O') return {pos: {r, c}, result: 'pit'};
  }
  return {pos: {r, c}, result: 'stop'};
}

// Shortest rotation sequence (as absolute orientations) from the start. null if unsolvable.
export function solve(puzzle) {
  const start = startPos(puzzle);
  const boards = [puzzle.base];
  for (let i = 1; i < 4; i++) boards.push(rotateCW(boards[i - 1]));
  const startKey = p => p.r + ',' + p.c;
  // positions are stored in base coordinates; simulate in base by mapping gravity.
  const seen = new Set([startKey(start)]);
  let frontier = [{pos: start, path: []}];
  while (frontier.length) {
    const next = [];
    for (const node of frontier) {
      for (let d = 0; d < 4; d++) {
        const res = slide(puzzle.base, node.pos, d);
        if (res.result === 'pit') continue;
        const path = [...node.path, d];
        if (res.result === 'exit') return path;
        const k = startKey(res.pos);
        if (seen.has(k)) continue;
        seen.add(k); next.push({pos: res.pos, path});
      }
    }
    frontier = next;
  }
  return null;
}

const SPEC = [
  {size: 6, walls: 4, pits: 1, min: 3, max: 5},
  {size: 7, walls: 7, pits: 2, min: 5, max: 8},
  {size: 8, walls: 10, pits: 4, min: 7, max: 12},
];

// Gravity acts before the first turn too: the piece starts settled under downward gravity.
export function startPos(puzzle) {
  return slide(puzzle.base, find(puzzle.base, 'S'), 0).pos;
}

export function create(level, seed) {
  const spec = SPEC[level];
  const r = rng((seed ^ Math.imul(level + 3, 0xc2b2ae35)) >>> 0);
  const n = spec.size;
  for (let attempt = 0; attempt < 20000; attempt++) {
    const g = Array.from({length: n}, (_, rr) => Array.from({length: n}, (_, cc) => (rr === 0 || cc === 0 || rr === n - 1 || cc === n - 1) ? '#' : '.'));
    const open = [];
    for (let rr = 1; rr < n - 1; rr++) for (let cc = 1; cc < n - 1; cc++) open.push([rr, cc]);
    const pick = () => open.splice(randInt(r, open.length), 1)[0];
    const [sr, sc] = pick(), [er, ec] = pick();
    g[sr][sc] = 'S'; g[er][ec] = 'E';
    for (let i = 0; i < spec.walls && open.length; i++) { const [a, b] = pick(); g[a][b] = '#'; }
    for (let i = 0; i < spec.pits && open.length; i++) { const [a, b] = pick(); g[a][b] = 'O'; }
    const base = g.map(row => row.join(''));
    const puzzle = {level, base, size: n};
    const drop = slide(base, find(base, 'S'), 0);
    if (drop.result !== 'stop') continue;
    const path = solve(puzzle);
    if (!path || path.length < spec.min) continue;
    const clicks = quarterTurnSolution(puzzle, startPos(puzzle), 0);
    if (!clicks) continue;
    puzzle.clicks = clicks.length;
    // The piece must not already be able to fall straight into the exit or a pit without thought: require the first move not to be trivial only.
    puzzle.par = path.length;
    puzzle.solution = path;
    return puzzle;
  }
  throw new Error('room generation failed');
}

export const fresh = () => ({rot: 0, moves: 0, history: [], fallen: 0});

export function valid(game) {
  return Boolean(game) && Number.isInteger(game.rot) && game.rot >= 0 && game.rot < 4 && Number.isInteger(game.moves) && game.moves >= 0
    && Array.isArray(game.history) && game.history.every(h => Number.isInteger(h) && h >= 0 && h < 4) && Number.isInteger(game.fallen) && game.fallen >= 0;
}

export function boardAt(puzzle, rot) {
  let b = puzzle.base;
  let rows = b.slice();
  for (let i = 0; i < rot; i++) rows = rotateCW(rows);
  return rows;
}

// Position of a base cell after k clockwise quarter turns of an n×n board.
export function turnPos(pos, k, n) {
  let {r, c} = pos;
  for (let i = 0; i < k; i++) { const nr = c, nc = n - 1 - r; r = nr; c = nc; }
  return {r, c};
}

// Shortest solution as displayed orientations, tracking displayed positions.
export function solveDisplayed(puzzle) {
  const start = startPos(puzzle);
  const key = (p, rot) => p.r + ',' + p.c;
  const seen = new Set([key(start)]);
  let frontier = [{pos: start, rot: 0, path: []}];
  while (frontier.length) {
    const next = [];
    for (const node of frontier) for (let d = 0; d < 4; d++) {
      const rows = boardAt(puzzle, d);
      const res = slide(rows, turnPos(node.pos, (d - node.rot + 4) % 4, puzzle.size), 0);
      if (res.result === 'pit') continue;
      const path = [...node.path, d];
      if (res.result === 'exit') return path;
      const k = key(turnPos(res.pos, (4 - d) % 4, puzzle.size));
      if (seen.has(k)) continue;
      seen.add(k); next.push({pos: res.pos, rot: d, path});
    }
    frontier = next;
  }
  return null;
}

// Shortest sequence of single quarter turns (+1 clockwise, -1 counter-clockwise) from a displayed
// position and orientation. Every quarter turn applies gravity, including the middle of a half turn.
// wantPit: stop at the first turn that drops the piece into a pit instead of the exit.
export function quarterTurnSolution(puzzle, pos, rot, wantPit = false) {
  const key = (p, o) => p.r + ',' + p.c + ',' + o;
  const seen = new Set([key(pos, rot)]);
  let frontier = [{pos, rot, path: []}];
  while (frontier.length) {
    const next = [];
    for (const node of frontier) for (const delta of [1, -1]) {
      const nr = (node.rot + delta + 4) % 4;
      const res = slide(boardAt(puzzle, nr), turnPos(node.pos, (nr - node.rot + 4) % 4, puzzle.size), 0);
      const path = [...node.path, delta];
      if (wantPit ? res.result === 'pit' : res.result === 'exit') return path;
      if (res.result !== 'stop') continue;
      const k = key(res.pos, nr);
      if (seen.has(k)) continue;
      seen.add(k);
      next.push({pos: res.pos, rot: nr, path});
    }
    frontier = next;
  }
  return null;
}
