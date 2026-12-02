// Two rivals, three rounds before the ten o'clock show. A plan keeps the decisions; every reading replays them.
// Rayya holds what the show needs; Fahad holds the only roof. Each will help only for a deal or a favour returned.
export const rounds = [0, 1, 2];
export const clock = ['21:00', '21:20', '21:40'];
export const pacts = ['lamp-frame', 'case-frame', 'crowd-half'];
export const moves = {fahad:['case', 'frame', 'ready', 'wait'], rayya:['case', 'frame', 'crowd', 'wait']};
export const gifts = ['lamp', 'can'];
export const finals = ['split', 'keep'];
const framePact = id => id === 'lamp-frame' || id === 'case-frame';

export function start() {
  return {lamp:'rayya', can:'rayya', case:'ferry', frame:'quay', crowd:'quay', ready:false,
    fahadHelped:false, rayyaHelped:false, betrayed:false, pacts:[]};
}
// What an agreement settles for the round in which it is made.
export function forced(pact) {
  if (pact === 'case-frame') return {fahad:'case', rayya:'case', gifts:[]};
  if (pact === 'lamp-frame') return {gifts:['lamp', 'can']};
  return {gifts:[]};
}
const owesFrame = state => state.pacts.some(p => framePact(p.id) && p.status === 'pending');

// Each refusal is a reason a person would give; null means the choice is open.
export function pactRefusal(state, r, id) {
  if (id === 'none') return null;
  if (!pacts.includes(id)) return 'unknown';
  if (state.betrayed) return 'betrayed';
  if (state.pacts.some(p => p.id === id)) return 'made';
  if (framePact(id)) {
    if (state.frame === 'shelter') return 'frame-done';
    if (state.frame === 'soaked') return 'frame-soaked';
    if (r > 0) return 'too-late';
    if (id === 'case-frame' && state.case === 'booth') return 'case-done';
  }
  if (id === 'crowd-half' && state.crowd === 'cinema') return 'crowd-done';
  return null;
}
export function giftRefusal(state, pact, id) {
  if (!gifts.includes(id)) return 'unknown';
  if (state[id] === 'fahad') return id + '-done';
  if (forced(pact).gifts.includes(id)) return null;
  if (state.betrayed) return 'betrayed';
  return state.fahadHelped ? null : 'gift-grudge';
}
export function moveRefusal(state, r, pact, who, id, giving = []) {
  const fixed = forced(pact)[who];
  if (fixed && fixed !== id) return 'agreed';
  if (!moves[who]?.includes(id)) return 'unknown';
  if (id === 'wait') return null;
  if (id === 'case') {
    if (state.case === 'booth') return 'case-done';
    if (who === 'fahad') return null;
    if (state.betrayed) return 'betrayed';
    return pact === 'case-frame' || state.fahadHelped ? null : 'case-grudge';
  }
  if (id === 'frame') {
    if (state.frame !== 'quay') return state.frame === 'shelter' ? 'frame-done' : 'frame-soaked';
    if (who === 'rayya') return null;
    return framePact(pact) || owesFrame(state) || state.rayyaHelped ? null : 'frame-grudge';
  }
  if (id === 'crowd') {
    if (state.crowd === 'cinema') return 'crowd-done';
    if (state.betrayed) return 'betrayed';
    return pact === 'crowd-half' || state.pacts.some(p => p.id === 'crowd-half') ? null : 'crowd-grudge';
  }
  if (state.ready) return 'ready-done';
  const has = g => state[g] === 'fahad' || giving.includes(g);
  return has('lamp') && has('can') ? null : 'missing';
}

function exactKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) return false;
  const proto = Object.getPrototypeOf(object);
  return (proto === Object.prototype || proto === null) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}
export function legal(state, r, d) {
  if (!exactKeys(d, ['pact', 'fahad', 'rayya', 'gifts']) || !Array.isArray(d.gifts)) return false;
  if (typeof d.pact !== 'string' || pactRefusal(state, r, d.pact)) return false;
  if (d.gifts.length > gifts.length || !d.gifts.every((g, i) => typeof g === 'string' && d.gifts.indexOf(g) === i && !giftRefusal(state, d.pact, g))) return false;
  if (!forced(d.pact).gifts.every(g => d.gifts.includes(g))) return false;
  return !moveRefusal(state, r, d.pact, 'fahad', d.fahad, d.gifts) && !moveRefusal(state, r, d.pact, 'rayya', d.rayya, d.gifts);
}

export function playRound(state, r, d) {
  const s = structuredClone(state), events = [];
  if (d.pact !== 'none') {
    s.pacts.push({id:d.pact, round:r, status:'pending'});
    events.push({kind:'pact', id:d.pact});
  }
  const given = gifts.filter(g => d.gifts.includes(g) && s[g] === 'rayya');
  for (const g of given) s[g] = 'fahad';
  if (given.length) { s.rayyaHelped = true; events.push({kind:'share', gifts:given}); }
  for (const job of ['case', 'frame']) {
    const both = d.fahad === job && d.rayya === job, one = d.fahad === job ? 'fahad' : d.rayya === job ? 'rayya' : null;
    if (both) {
      s[job] = job === 'case' ? 'booth' : 'shelter';
      if (job === 'case') s.rayyaHelped = true; else s.fahadHelped = true;
      events.push({kind:'help', id:job});
    } else if (one) events.push({kind:'alone', id:job, who:one});
  }
  if (d.rayya === 'crowd') { s.crowd = 'cinema'; s.rayyaHelped = true; events.push({kind:'help', id:'crowd'}); }
  if (d.fahad === 'ready') { s.ready = true; events.push({kind:'ready'}); }
  // A frame promise is kept when Fahad turns up to carry it, in the round it was made or the next.
  for (const p of s.pacts) {
    if (!framePact(p.id) || p.status !== 'pending') continue;
    if (d.fahad === 'frame') { p.status = 'kept'; events.push({kind:'kept', id:p.id}); }
    else if (r === p.round + 1) { p.status = 'broken'; s.betrayed = true; events.push({kind:'broken', id:p.id}); }
    else events.push({kind:'pending', id:p.id});
  }
  for (const p of s.pacts) if (p.id === 'crowd-half' && p.status === 'pending') events.push({kind:'pending', id:p.id});
  // The rain reaches the quay at 21:40.
  if (r === 1 && s.frame === 'quay') { s.frame = 'soaked'; events.push({kind:'rain'}); }
  return {state:s, events};
}

const screened = state => state.case === 'booth' && state.ready;
// Only a show that ran, with Rayya's audience in the house, has takings to divide.
export const needsFinal = state => state.pacts.some(p => p.id === 'crowd-half') && state.crowd === 'cinema' && screened(state);
export function settle(state, final) {
  const s = structuredClone(state), events = [];
  const half = s.pacts.find(p => p.id === 'crowd-half');
  if (half && needsFinal(s)) {
    half.status = final === 'split' ? 'kept' : 'broken';
    if (final !== 'split') s.betrayed = true;
    events.push({kind:half.status, id:half.id});
  } else if (half) {
    half.status = 'lapsed';
    events.push({kind:'lapsed', id:half.id, why:screened(s) ? 'no-crowd' : 'no-show'});
  }
  return {state:s, events};
}

// Replays a sequence of rounds. Returns null at the first round that was not open to them.
export function replay(decisions) {
  if (!Array.isArray(decisions) || decisions.length > rounds.length) return null;
  let state = start();
  const log = [];
  for (const [r, d] of decisions.entries()) {
    if (!legal(state, r, d)) return null;
    const {state:after, events} = playRound(state, r, d);
    log.push({round:r, decision:d, before:state, after, events});
    state = after;
  }
  return {state, log};
}
export function validPlan(data) {
  if (!exactKeys(data, ['version', 'rounds', 'final']) || data.version !== 1 || !Array.isArray(data.rounds) || data.rounds.length !== rounds.length) return false;
  const run = replay(data.rounds);
  if (!run) return false;
  return needsFinal(run.state) ? finals.includes(data.final) : data.final === null;
}
// A draft may stop before the last round. It cannot hold a final answer the night has not reached.
export function validDraft(data) {
  if (!exactKeys(data, ['version', 'rounds', 'final']) || data.version !== 1) return false;
  const run = replay(data.rounds);
  if (!run) return false;
  if (data.final === null) return true;
  return data.rounds.length === rounds.length && needsFinal(run.state) && finals.includes(data.final);
}

export function playNight(plan) {
  if (!validPlan(plan)) throw new TypeError('Unsupported rivals plan');
  const {state, log} = replay(plan.rounds);
  const end = settle(state, plan.final), last = end.state;
  const statuses = last.pacts.map(p => p.status);
  const shown = screened(last), broken = statuses.includes('broken');
  const ending = !shown ? 'dark' : last.frame === 'shelter' && !broken ? 'together' : 'cost';
  const count = kind => log.reduce((n, row) => n + row.events.filter(e => e.kind === kind).length, 0);
  return {log, final:end.events, state:last, ending, screened:shown, full:last.crowd === 'cinema',
    totals:{help:count('help'), shared:log.reduce((n, row) => n + (row.events.find(e => e.kind === 'share')?.gifts.length || 0), 0),
      kept:statuses.filter(s => s === 'kept').length, broken:statuses.filter(s => s === 'broken').length, made:last.pacts.length}};
}
