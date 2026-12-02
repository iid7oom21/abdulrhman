// One train ride between two stations, six stretches, one exchange in each. What can be asked depends on
// what is in the window at that moment; what was said stays in the log and can be followed up later.
export const stretches = ['pier', 'light', 'tower', 'bridge', 'banner', 'windows'];
export const facts = ['door', 'stairs', 'time'];
export const clock = {depart:'21:40', pier:'21:41', light:'21:43', tower:'21:45', bridge:'21:47', banner:'21:49', windows:'21:51', arrive:'21:52'};
// Asking about what is in the window: the fact the answer gives, or the one it only mentions in passing.
export const asks = {
  pier:{gives:null, lead:'door'}, light:{gives:null, lead:'time'}, tower:{gives:'time', lead:null},
  bridge:{gives:'stairs', lead:null}, banner:{gives:'door', lead:null}, windows:{gives:null, lead:'stairs'}
};
// What Ghazi says when nobody asks: each remark mentions one fact in passing, except the last.
export const remarks = {pier:'door', light:'stairs', tower:'time', bridge:'stairs', banner:'door', windows:null};
// From Harbour Station to the booth takes two minutes; each fact not known costs more. The cue is at 21:55.
export const WALK = 2, ARRIVE = 52, CUE = 55;
export const cost = {door:3, stairs:4, time:2};
export const briefs = ['asked', 'recovered'];

// Plays the moves made so far, or returns null if one is not allowed where it is made.
// A move is 'ask', 'quiet', or 'follow:<stretch>' to return to what was said in that earlier stretch.
export function play(moves) {
  if (!Array.isArray(moves) || moves.length > stretches.length) return null;
  const known = {}, lines = [], missed = [];
  for (const [i, move] of moves.entries()) {
    const at = stretches[i], {gives, lead} = asks[at];
    if (move === 'ask') {
      const fresh = Boolean(gives && !known[gives]);
      if (fresh) known[gives] = {how:'asked', at, from:at};
      lines.push({at, kind:'ask', gives:fresh ? gives : null, repeats:gives && !fresh ? gives : null, lead});
    } else if (move === 'quiet') {
      lines.push({at, kind:'quiet', gives:null, repeats:null, lead:remarks[at]});
    } else if (typeof move === 'string' && move.startsWith('follow:')) {
      const from = move.slice(7), source = lines.find(line => line.at === from);
      if (!source?.lead || known[source.lead]) return null;
      known[source.lead] = {how:'recovered', at, from};
      lines.push({at, kind:'follow', from, fromKind:source.kind, gives:source.lead, repeats:null, lead:null});
    } else return null;
    // The window showed what would have answered it, and the moment passed with the fact still unknown.
    if (gives && !known[gives]) missed.push({at, fact:gives});
  }
  return {lines, known, missed};
}
// Earlier lines that mention a fact still unknown, so they can be followed up now.
export const leads = run => run.lines.filter(line => line.lead && !run.known[line.lead]);
// Moves allowed at the next stretch.
export function options(run) {
  if (run.lines.length >= stretches.length) return [];
  return ['ask', 'quiet', ...leads(run).map(line => 'follow:' + line.at)];
}

export function arrive(run) {
  const missing = facts.filter(fact => !run.known[fact]);
  const minute = ARRIVE + WALK + missing.reduce((sum, fact) => sum + cost[fact], 0), late = Math.max(0, minute - CUE);
  const ending = late === 0 ? 'ontime' : late <= 3 ? 'late' : 'verylate';
  const ways = facts.map(fact => run.known[fact]?.how).filter(Boolean);
  const met = ending !== 'ontime' ? [] : briefs.filter(id => id === 'asked' ? ways.every(how => how === 'asked') : ways.includes('recovered'));
  return {missing, minute, late, ending, met};
}
export const recordBriefs = (found, result) => briefs.filter(id => found.includes(id) || result.met.includes(id));

function exactKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) return false;
  const proto = Object.getPrototypeOf(object);
  return (proto === Object.prototype || proto === null) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}
const validMoves = moves => Array.isArray(moves) && moves.every(move => typeof move === 'string') && play(moves) !== null;
// A kept ride is a whole ride; a draft may stop at any stretch and remembers the briefs met so far.
export function validPlan(data) {
  return exactKeys(data, ['version', 'moves']) && data.version === 1 && validMoves(data.moves) && data.moves.length === stretches.length;
}
export function validDraft(data) {
  return exactKeys(data, ['version', 'moves', 'found']) && data.version === 1 && validMoves(data.moves) &&
    Array.isArray(data.found) && data.found.length <= briefs.length && data.found.every((id, i) => briefs.includes(id) && data.found.indexOf(id) === i);
}
