// Cells run west to east, then north to south. The quay lies beyond the north edge.
export const WIDTH = 5;
export const HEIGHT = 4;
export const CINEMA = 15;
export const SQUARE = 14;
const COUNT = WIDTH * HEIGHT;
// The square's lantern faces north along the axis of the mooring buoy.
export const squareEye = {x: SQUARE % WIDTH + .5, y: Math.floor(SQUARE / WIDTH) + .5, z: .42};
export const seaMarks = [
  {id:'light', x:2.1, y:-1.5, z:1.65},
  {id:'buoy', x:squareEye.x, y:-1.5, z:.42},
  {id:'sail', x:7.0, y:-2.0, z:.42}
];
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
      !['quay', 'roof', 'square'].includes(plan.camera) || !['free', 'commission', 'sea-view'].includes(plan.mode)) return false;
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

// These dimensions are shared by the street elevation and its line-of-sight test.
export function houseBounds(cell, storeys) {
  const x = cell % WIDTH, y = Math.floor(cell / WIDTH);
  return {left:x+.09, right:x+.91, north:y+.08, south:y+.89, top:.8*storeys};
}

function intersection(eye, target, bounds) {
  let enter=0, leave=1;
  const slabs = [
    [eye.x, target.x-eye.x, bounds.left, bounds.right],
    [eye.y, target.y-eye.y, bounds.north, bounds.south],
    [eye.z, target.z-eye.z, 0, bounds.top]
  ];
  for (const [start, delta, min, max] of slabs) {
    if (Math.abs(delta)<1e-8) {
      if (start<min || start>max) return null;
    } else {
      const a=(min-start)/delta, b=(max-start)/delta;
      enter=Math.max(enter, Math.min(a,b));
      leave=Math.min(leave, Math.max(a,b));
      if (enter>leave) return null;
    }
  }
  return enter;
}

export function blockerFromSquare(plan, target, omitCell = -1) {
  let nearest=Infinity, blocker=null;
  for (let cell=0;cell<plan.cells.length;cell++) {
    if (!plan.cells[cell] || cell===omitCell) continue;
    const hit=intersection(squareEye,target,houseBounds(cell,plan.cells[cell]));
    if (hit!==null && hit<nearest) {nearest=hit;blocker=cell;}
  }
  return blocker;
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
  const views=seaMarks.map(mark=>({id:mark.id, blocker:blockerFromSquare(plan,mark)}));
  const blockedSight=views.find(view=>view.id==='buoy').blocker;
  const sightline=[];
  for (let cell=SQUARE-WIDTH;cell>=0;cell-=WIDTH) sightline.push(cell);
  return {houses, upstairs, balconies, bridges, route, sightline, views, blockedSight,
    seaComplete: houses>=2 && route.length>0 && blockedSight===null,
    complete: bridges.length > 0 && route.length > 0 && blockedSight === null};
}
