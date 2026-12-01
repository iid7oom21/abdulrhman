// Cells run west to east, then north to south. The quay lies beyond the north edge.
export const WIDTH = 5;
export const HEIGHT = 4;
export const CINEMA = 15;
export const SQUARE = 14;
const COUNT = WIDTH * HEIGHT;
const SIGHTLINE = [SQUARE - WIDTH, SQUARE - 2 * WIDTH];
const PLAN_KEYS = ['version', 'cells', 'name', 'camera', 'mode'];
const OPTIONS = ['name', 'camera', 'mode'];
const DIRECTIONS = [[1, 0], [0, -1], [-1, 0], [0, 1]];
const HISTORY_LIMIT = 80;
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    [null, Object.prototype].includes(Object.getPrototypeOf(value));
}

export function createPlan() {
  return {version: 1, cells: Array(COUNT).fill(0), name: '', camera: 'quay', mode: 'free'};
}

export function validAlleyPlan(plan) {
  if (!record(plan) || Reflect.ownKeys(plan).length !== PLAN_KEYS.length ||
      !PLAN_KEYS.every(key => has(plan, key)) || plan.version !== 1) return false;
  if (typeof plan.name !== 'string' || plan.name.length > 60 || /[\u0000-\u001f\u007f-\u009f]/u.test(plan.name) ||
      !['quay', 'roof'].includes(plan.camera) || !['free', 'commission'].includes(plan.mode)) return false;
  const cells = plan.cells;
  if (!Array.isArray(cells) || cells.length !== COUNT || Reflect.ownKeys(cells).length !== COUNT + 1) return false;
  for (let index = 0; index < COUNT; index++) {
    if (!has(cells, index) || ![0, 1, 2].includes(cells[index])) return false;
  }
  return cells[CINEMA] === 0 && cells[SQUARE] === 0;
}

function requirePlan(plan) {
  if (!validAlleyPlan(plan)) throw new TypeError('Invalid alley plan');
}

// Call on the current plan for a non-destructive preview, or use edit() to record an undo point.
export function setHouse(plan, cell, height) {
  requirePlan(plan);
  if (!Number.isInteger(cell) || cell < 0 || cell >= COUNT || cell === CINEMA || cell === SQUARE ||
      ![0, 1, 2].includes(height) || plan.cells[cell] === height) return plan;
  const cells = plan.cells.slice();
  cells[cell] = height;
  return {...plan, cells};
}

export function createSession(plan = createPlan()) {
  requirePlan(plan);
  return {plan: {...plan, cells: plan.cells.slice()}, history: []};
}

function remember(session, plan) {
  if (plan === session.plan) return session;
  return {plan, history: [...session.history.slice(1 - HISTORY_LIMIT), session.plan]};
}

export function openPlan(session, plan) {
  return remember(session, createSession(plan).plan);
}

export function edit(session, cell, height) {
  return remember(session, setHouse(session.plan, cell, height));
}

export function configure(session, patch) {
  if (!record(patch)) return session;
  const keys = Reflect.ownKeys(patch);
  if (!keys.every(key => OPTIONS.includes(key)) || keys.every(key => patch[key] === session.plan[key])) return session;
  const next = {...session.plan, ...patch};
  return validAlleyPlan(next) ? remember(session, next) : session;
}

export function undo(session) {
  if (!session.history.length) return session;
  return {plan: session.history.at(-1), history: session.history.slice(0, -1)};
}

function adjacent(cell, dx, dy) {
  const x = cell % WIDTH + dx;
  const y = Math.floor(cell / WIDTH) + dy;
  return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT ? y * WIDTH + x : -1;
}

function publicRoute(cells) {
  const queue = [CINEMA];
  const parent = new Map([[CINEMA, null]]);
  for (let head = 0; head < queue.length && !parent.has(SQUARE); head++) {
    const current = queue[head];
    for (const [dx, dy] of DIRECTIONS) {
      const next = adjacent(current, dx, dy);
      if (next < 0 || cells[next] !== 0 || parent.has(next)) continue;
      parent.set(next, current);
      queue.push(next);
    }
  }
  if (!parent.has(SQUARE)) return [];
  const route = [];
  for (let cell = SQUARE; cell !== null; cell = parent.get(cell)) route.push(cell);
  return route.reverse();
}

export function inspectPlan(plan) {
  requirePlan(plan);
  const {cells} = plan;
  const balconies = [];
  const bridges = [];
  let houses = 0;
  let upstairs = 0;
  for (let cell = 0; cell < COUNT; cell++) {
    if (cells[cell] === 0) continue;
    houses++;
    if (cells[cell] !== 2) continue;
    upstairs++;
    // The joiner fits a balcony only over an open frontage inside the plan.
    const front = adjacent(cell, 0, 1);
    if (front !== -1 && cells[front] === 0) balconies.push({cell, front});
    // Each pair is listed once. The upper bridge leaves its middle cell open to walkers below.
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const over = adjacent(cell, dx, dy);
      if (over < 0 || cells[over] !== 0) continue;
      const to = adjacent(over, dx, dy);
      if (to !== -1 && cells[to] === 2) bridges.push({from: cell, over, to});
    }
  }
  const route = publicRoute(cells);
  const blockedSight = SIGHTLINE.find(cell => cells[cell] !== 0) ?? null;
  return {houses, upstairs, balconies, bridges, route, sightline: [...SIGHTLINE], blockedSight,
    complete: bridges.length > 0 && route.length > 0 && blockedSight === null};
}
