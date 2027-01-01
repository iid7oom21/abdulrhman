// سونار الميناء — Black Box style: fire sonar rays and read where they leave.
import {rng, shuffle} from '../kit.js';

const LEVELS = [
  {size: 5, objects: 2, probes: 10},
  {size: 6, objects: 3, probes: 12},
  {size: 7, objects: 4, probes: 14},
];

export function create(level, seed) {
  const spec = LEVELS[level];
  const r = rng(seed);
  const cells = [];
  for (let i = 0; i < spec.size * spec.size; i++) cells.push(i);
  const objects = shuffle(r, cells).slice(0, spec.objects).sort((a, b) => a - b);
  return {level, size: spec.size, objects, probes: spec.probes};
}

// Ports are numbered clockwise from the top-left corner of the top edge, in a fixed
// left-to-right / top-to-bottom screen order: top row, right column, bottom row, left column.
export function ports(size) {
  const list = [];
  for (let c = 0; c < size; c++) list.push({side: 'top', x: c, y: -1, dx: 0, dy: 1});
  for (let r = 0; r < size; r++) list.push({side: 'right', x: size, y: r, dx: -1, dy: 0});
  for (let c = size - 1; c >= 0; c--) list.push({side: 'bottom', x: c, y: size, dx: 0, dy: -1});
  for (let r = size - 1; r >= 0; r--) list.push({side: 'left', x: -1, y: r, dx: 1, dy: 0});
  return list;
}

function portAt(list, x, y) {
  return list.findIndex(p => p.x === x && p.y === y);
}

// Returns {kind:'hit'} | {kind:'reflect'} | {kind:'exit', port}
export function fire(puzzle, portIndex) {
  const size = puzzle.size;
  const list = ports(size);
  const p = list[portIndex];
  const has = (x, y) => x >= 0 && y >= 0 && x < size && y < size && puzzle.objects.includes(y * size + x);
  let {x, y, dx, dy} = p;
  const entry = portIndex;
  for (let guard = 0; guard < 400; guard++) {
    const nx = x + dx, ny = y + dy;
    // Leaving the grid: the exit port is the cell just outside.
    if (nx < -1 || ny < -1 || nx > size || ny > size) break;
    if (nx < 0 || ny < 0 || nx >= size || ny >= size) {
      const out = portAt(list, nx, ny);
      if (out === entry) return {kind: 'reflect'};
      return {kind: 'exit', port: out};
    }
    if (has(nx, ny)) return {kind: 'hit'};
    // Deflection: an object diagonally ahead bends the ray before it enters the next cell.
    const lx = dy, ly = -dx;   // the cell to the left of travel (screen coordinates)
    const rx = -dy, ry = dx;
    const left = has(nx + lx, ny + ly);
    const right = has(nx + rx, ny + ry);
    if (left || right) {
      if (left && right) { dx = -dx; dy = -dy; }
      else if (left) { const t = dx; dx = -dy; dy = t; }       // object on the left: bend to the right
      else { const t = dx; dx = dy; dy = -t; }                 // object on the right: bend to the left
      // Bent before entering the grid: the ray leaves again beside its entry, a reflection.
      const outside = x < 0 || y < 0 || x >= size || y >= size;
      if (outside && (x + dx < 0 || y + dy < 0 || x + dx >= size || y + dy >= size)) return {kind: 'reflect'};
      continue;
    }
    x = nx; y = ny;
  }
  return {kind: 'reflect'};
}
