// One brass bell, three people, two handovers. What it means at each hand comes from what happened between them before.
// A plan keeps the choices; every replay rebuilds the path from them.
export const people = ['suha', 'majid', 'afaf'];
export const events = {
  'first-night':{kind:'memory', with:['suha', 'afaf']},
  rewind:{kind:'help', from:'majid', to:'suha'},
  shift:{kind:'harm', from:'afaf', to:'majid'},
  blame:{kind:'harm', from:'suha', to:'majid'},
  cover:{kind:'help', from:'afaf', to:'majid'},
  ferry:{kind:'help', from:'majid', to:'afaf'},
  late:{kind:'harm', from:'majid', to:'afaf'},
  retire:{kind:'leaving', who:'suha'}
};
// Oldest first: the order in which a replay recalls them.
export const timeline = Object.keys(events);
export const meanings = ['apology', 'thanks', 'keepsake'];
export const briefs = ['thanks', 'apology', 'keepsake', 'changed'];

// Every reason the bell could mean something from this giver to this receiver, strongest first.
export function readings(giver, receiver, chosen) {
  const rows = [];
  for (const id of timeline) {
    if (!chosen.includes(id)) continue;
    const e = events[id];
    if (e.kind === 'harm' && e.from === giver && e.to === receiver) rows.push({meaning:'apology', id});
    if (e.kind === 'help' && e.from === receiver && e.to === giver) rows.push({meaning:'thanks', id});
    if ((e.kind === 'memory' && e.with.includes(giver) && e.with.includes(receiver)) || (e.kind === 'leaving' && e.who === giver))
      rows.push({meaning:'keepsake', id});
  }
  return rows.sort((a, b) => meanings.indexOf(a.meaning) - meanings.indexOf(b.meaning));
}

function exactKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) return false;
  const proto = Object.getPrototypeOf(object);
  return (proto === Object.prototype || proto === null) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}
const validEvents = list => Array.isArray(list) && list.length <= timeline.length &&
  list.every((id, i) => typeof id === 'string' && Object.hasOwn(events, id) && list.indexOf(id) === i);
export function validPlan(data) {
  return exactKeys(data, ['version', 'first', 'events', 'told']) && data.version === 1 &&
    (data.first === 'majid' || data.first === 'afaf') && validEvents(data.events) && typeof data.told === 'boolean';
}
// A draft may not yet name the first receiver. It also remembers the briefs met so far.
export function validDraft(data) {
  return exactKeys(data, ['version', 'first', 'events', 'told', 'found']) && data.version === 1 &&
    (data.first === null || data.first === 'majid' || data.first === 'afaf') && validEvents(data.events) && typeof data.told === 'boolean' &&
    Array.isArray(data.found) && data.found.length <= briefs.length && data.found.every((id, i) => briefs.includes(id) && data.found.indexOf(id) === i);
}

export function playPath(plan) {
  if (!validPlan(plan)) throw new TypeError('Unsupported gift plan');
  const second = plan.first === 'majid' ? 'afaf' : 'majid';
  const steps = [['suha', plan.first], [plan.first, second]].map(([giver, receiver]) => {
    const why = readings(giver, receiver, plan.events);
    return {giver, receiver, meaning:why[0]?.meaning || 'plain', why};
  });
  steps[1].told = plan.told;
  const [first, last] = steps;
  // The last holder knows what the bell meant from the hand that gave it, and the story before only if it was told.
  const layers = [last.meaning, ...(plan.told ? [first.meaning] : [])].filter(m => m !== 'plain');
  const changed = first.meaning !== 'plain' && last.meaning !== 'plain' && first.meaning !== last.meaning;
  const met = briefs.filter(id => id === 'changed' ? changed : id === 'keepsake' ? layers.includes('keepsake') : last.meaning === id);
  return {path:['suha', plan.first, second], steps, layers, changed, met};
}
export function recordBriefs(found, run) {
  return briefs.filter(id => found.includes(id) || run.met.includes(id));
}
