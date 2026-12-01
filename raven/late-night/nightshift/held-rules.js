// A plan keeps only the four choices. Each reading rebuilds the scene from them.
// Nobody may speak a line that is untrue at its minute: the plan refuses it.
export const beats = ['window', 'aisle', 'first', 'last'];
export const clock = {window:'19:50', aisle:'19:54', first:'19:58', last:'20:00'};
export const ways = ['ask', 'read', 'told', 'released'];

// claim: what a spoken line asserts. gives: what Badr learns about the seat from it.
// The hold on the aisle seat lasts until the last bell. Nobody knows whether the deckhand will arrive.
const catalogue = {
  window: [
    {id:'held', by:'clerk', claim:'held', gives:'held'},
    {id:'for', by:'clerk', claim:'kept-for', gives:'held'},
    {id:'terms', by:'clerk', claim:'terms', gives:'terms'},
    {id:'wont', by:'clerk', claim:'no-show', gives:'free'},
  ],
  aisle: [
    {id:'ask', by:'both', claim:'terms', gives:'terms', way:'ask'},
    {id:'read', by:'visitor', gives:'terms', way:'read'},
    {id:'middle', by:'visitor', sits:'middle'},
    {id:'boat', by:'visitor', claim:'own-plan'},
  ],
  first: [
    {id:'still', by:'clerk', claim:'held', gives:'held'},
    {id:'maybe', by:'both', claim:'may-miss', gives:'maybe'},
    {id:'aloud', by:'clerk', claim:'terms', gives:'terms', way:'told'},
    {id:'free', by:'clerk', claim:'free', gives:'free'},
  ],
  last: [
    {id:'release', by:'clerk', claim:'free', gives:'free', way:'released'},
    {id:'signal', by:'clerk'},
    {id:'count', by:'clerk'},
    {id:'still', by:'clerk', claim:'held', gives:'held'},
  ],
};
export const options = Object.fromEntries(beats.map(beat => [beat, catalogue[beat].map(row => row.id)]));

// 'true', 'false' or 'unknown': whether a claim matches the world at that beat.
export function truthAt(claim, beat) {
  const afterBell = beat === 'last';
  switch (claim) {
    case 'held': return afterBell ? 'false' : 'true';
    case 'free': return afterBell ? 'true' : 'false';
    case 'terms': case 'kept-for': case 'own-plan': case 'may-miss': return 'true';
    case 'no-show': return 'unknown';
    default: return 'unknown';
  }
}
export function option(beat, id) {
  return catalogue[beat]?.find(row => row.id === id) || null;
}
// An action, or a line that is true at its minute.
export function sayable(beat, id) {
  const row = option(beat, id);
  return Boolean(row) && (!row.claim || truthAt(row.claim, beat) === 'true');
}
// Why a line cannot be spoken here: 'unknown', 'not-yet' or 'no-longer'.
export function refusal(beat, id) {
  const row = option(beat, id);
  if (!row || !row.claim) return null;
  const value = truthAt(row.claim, beat);
  if (value === 'true') return null;
  if (value === 'unknown') return 'unknown';
  return beat === 'last' ? 'no-longer' : 'not-yet';
}

function exactKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) return false;
  const proto = Object.getPrototypeOf(object);
  return (proto === Object.prototype || proto === null) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}
export function newPlan() {
  return {version:1, choices:{}};
}
export function validPlan(data) {
  return exactKeys(data, ['version', 'choices']) && data.version === 1 &&
    exactKeys(data.choices, beats) && beats.every(beat => sayable(beat, data.choices[beat]));
}
// A draft may be unfinished. It also remembers the ways of clearing the mix-up found so far.
export function validDraft(data) {
  if (!exactKeys(data, ['version', 'choices', 'found']) || data.version !== 1) return false;
  const {choices, found} = data;
  if (!choices || typeof choices !== 'object' || Array.isArray(choices) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(choices)) ||
      !Object.keys(choices).every(beat => beats.includes(beat) && sayable(beat, choices[beat]))) return false;
  return Array.isArray(found) && found.length <= ways.length &&
    found.every((way, i) => ways.includes(way) && found.indexOf(way) === i);
}

// Badr's reading of the seat: 'unknown', 'all' (held for the whole film), 'bell' or 'free'.
export function playScene(data) {
  if (!validPlan(data)) throw new TypeError('Unsupported held-seat plan');
  let belief = 'unknown', seat = 'standing', mixup = null, cleared = null, uncertain = false, toldNeed = false;
  const steps = beats.map(beat => {
    const row = option(beat, data.choices[beat]);
    const before = belief;
    const step = {beat, id:row.id, by:row.by, before};
    // The bell ends the hold for everyone. Only someone who knows the condition can tell.
    if (beat === 'last' && belief === 'bell') {
      belief = 'free';
      step.bell = true;
    }
    if (row.gives === 'held' && belief === 'unknown') belief = 'all';
    if (row.gives === 'terms') belief = 'bell';
    if (row.gives === 'free') belief = 'free';
    if (row.gives === 'maybe') uncertain = true;
    if (row.id === 'boat') toldNeed = true;
    if (row.sits) seat = row.sits;
    if (row.claim) step.truth = {claim:row.claim, value:truthAt(row.claim, beat)};
    if (belief === 'all' && !mixup) mixup = {beat, id:row.id};
    if (mixup && !cleared && before === 'all' && (belief === 'bell' || belief === 'free'))
      cleared = {beat, id:row.id, way:row.way};
    step.belief = belief;
    return step;
  });
  const from = seat;
  if (belief === 'free') seat = 'aisle';
  else if (seat === 'standing') seat = 'back';
  const ending = !mixup ? 'clear' : cleared ? 'cleared' : 'stuck';
  return {steps, mixup, cleared, ending, seat, from, uncertain, toldNeed};
}

// Lines that are true at their minute and false two minutes later.
export function expiring(data) {
  return beats.filter(beat => {
    const row = option(beat, data.choices[beat]);
    return beat !== 'last' && row?.claim && truthAt(row.claim, 'last') !== truthAt(row.claim, beat);
  });
}
export function recordWay(found, run) {
  const way = run.cleared?.way;
  return way && !found.includes(way) ? ways.filter(w => w === way || found.includes(w)) : [...found];
}
