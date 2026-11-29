// The loading-room stencil and its architectural plate share the same 6 × 4 plan.
export const COLUMNS = 6;
export const ROWS = 4;
export const ENTRANCE = 18;
export const EXIT = 5;
export const LAYOUT = 'box-office';
export const PROPS = [
  {id:'rack', cells:[0,1], name:['رفّ القوالب','the stencil rack']},
  {id:'trolley', cells:[10], name:['عربة المصباح','the lamp trolley']},
  {id:'stool', cells:[13], name:['كرسي الرسم','the drawing stool']},
  {id:'table', cells:[15,21], name:['طاولة الرسم','the drawing table']}
];
const cells = COLUMNS * ROWS;
const validCell = value => Number.isInteger(value) && value >= 0 && value < cells;
export const obstacleAt = index => PROPS.find(prop=>prop.cells.includes(index));
export const complete = plan => plan.path.at(-1) === EXIT;
export function newRoom() {
  return {version:1,layout:LAYOUT,painted:[ENTRANCE],path:[ENTRANCE]};
}
function adjacent(a,b) {
  return Math.abs(a%COLUMNS-b%COLUMNS) + Math.abs(Math.floor(a/COLUMNS)-Math.floor(b/COLUMNS)) === 1;
}
export function paint(plan,cell) {
  if (!validCell(cell) || plan.painted.includes(cell)) return plan;
  return {...plan,painted:[...plan.painted,cell]};
}
export function step(plan,cell) {
  if (complete(plan)) return {kind:'finished',plan};
  if (!validCell(cell) || !adjacent(plan.path.at(-1),cell)) return {kind:'distant',plan};
  if (!plan.painted.includes(cell)) return {kind:'unseen',plan};
  const obstacle = obstacleAt(cell);
  if (obstacle) return {kind:'blocked',prop:obstacle.id,plan};
  if (plan.path.includes(cell)) return {kind:'visited',plan};
  return {kind:cell===EXIT ? 'complete' : 'step',plan:{...plan,path:[...plan.path,cell]}};
}
export function undo(plan,mode) {
  if (mode==='route') return plan.path.length>1 ? {...plan,path:plan.path.slice(0,-1)} : plan;
  const last = plan.painted.at(-1);
  if (plan.painted.length<2 || plan.path.includes(last)) return plan;
  return {...plan,painted:plan.painted.slice(0,-1)};
}
function exactKeys(value,keys) {
  return value && typeof value==='object' && !Array.isArray(value)
    && Object.keys(value).length===keys.length && keys.every(key=>Object.hasOwn(value,key));
}
function cellSequence(values) {
  return Array.isArray(values) && values.length>0 && values.length<=cells && values[0]===ENTRANCE
    && new Set(values).size===values.length && values.every(validCell);
}
export function validPaintPlan(plan) {
  if (!exactKeys(plan,['version','layout','painted','path']) || plan.version!==1 || plan.layout!==LAYOUT
    || !cellSequence(plan.painted) || !cellSequence(plan.path)) return false;
  return plan.path.every((cell,index) => plan.painted.includes(cell) && !obstacleAt(cell)
    && (!index || (plan.path[index-1]!==EXIT && adjacent(plan.path[index-1],cell))));
}


// Portfolio files remain version-1 plans. Only a browser draft also remembers
// the selected tool; existing drafts used the portable plan directly.
export function restorePaintDraft(value) {
  if (validPaintPlan(value)) return {plan:value, mode:value.path.length>1?'route':'brush'};
  if (exactKeys(value,['version','plan','mode']) && value.version===2 &&
    ['brush','route'].includes(value.mode) && validPaintPlan(value.plan)) {
    return {plan:value.plan,mode:value.mode};
  }
  return null;
}
