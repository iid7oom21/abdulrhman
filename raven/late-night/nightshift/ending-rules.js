// The ending is fixed: the Pier Cinema reopens to a full house. The player supplies the causes.
// A chain holds when every event comes after what it needs and the ending's conditions are all established.
export const SLOTS = 8;
export const goal = ['safe', 'licence', 'projector', 'film', 'word'];
export const events = {
  keys:{requires:[], gives:['keys']},
  repairs:{requires:['keys'], gives:['repaired']},
  inspect:{requires:['repaired'], gives:['safe']},
  licence:{requires:['safe'], gives:['licence']},
  'own-projector':{requires:['keys'], gives:['projector']},
  'lent-projector':{requires:['licence'], gives:['projector']},
  'archive-film':{requires:[], gives:['film']},
  'festival-film':{requires:['licence'], gives:['film']},
  radio:{requires:['licence'], gives:['word']},
  posters:{requires:['film'], gives:['word']},
  door:{requires:[], gives:[]},
  cafe:{requires:[], gives:[]}
};
// The deck is dealt in this order, which is not an order that works.
export const deck = ['radio', 'licence', 'cafe', 'archive-film', 'inspect', 'lent-projector', 'keys', 'posters', 'door', 'festival-film', 'repairs', 'own-projector'];
export const routes = 8;

export function validChain(chain, {min = 0} = {}) {
  return Array.isArray(chain) && chain.length >= min && chain.length <= SLOTS &&
    chain.every((id, i) => typeof id === 'string' && Object.hasOwn(events, id) && chain.indexOf(id) === i);
}
function exactKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) return false;
  const proto = Object.getPrototypeOf(object);
  return (proto === Object.prototype || proto === null) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}
export const validPlan = data => exactKeys(data, ['version', 'chain']) && data.version === 1 && validChain(data.chain, {min:1});
export const validDraft = data => exactKeys(data, ['version', 'chain', 'found']) && data.version === 1 && validChain(data.chain) &&
  Array.isArray(data.found) && data.found.length <= routes && data.found.every((key, i) => typeof key === 'string' && /^[a-z-]+\|[a-z-]+\|[a-z-]+$/.test(key) && data.found.indexOf(key) === i);

// Walks the chain in order. It stops at the first event whose need nothing earlier has met.
export function check(chain) {
  if (!validChain(chain, {min:1})) throw new TypeError('Unsupported chain');
  const known = new Set(), first = {}, links = [];
  for (const [at, id] of chain.entries()) {
    const event = events[id], missing = event.requires.filter(fact => !known.has(fact));
    if (missing.length) {
      links.push({at, id, status:'broken', missing});
      return {holds:false, at, id, missing, links};
    }
    for (const fact of event.gives) if (!known.has(fact)) { known.add(fact); first[fact] = at; }
    links.push({at, id, status:'ok', after:event.requires.map(fact => first[fact])});
  }
  const missing = goal.filter(fact => !known.has(fact));
  if (missing.length) return {holds:false, at:'end', missing, links};
  // An event explains the ending when what it established is needed, directly or through a later event.
  const used = new Set(), needed = [...goal];
  while (needed.length) {
    const at = first[needed.pop()];
    if (used.has(at)) continue;
    used.add(at);
    needed.push(...events[chain[at]].requires);
  }
  for (const link of links) if (!used.has(link.at))
    Object.assign(link, {status:'idle', why:events[link.id].gives.length ? 'already' : 'nothing'});
  const provider = fact => chain[first[fact]];
  return {holds:true, links, route:[provider('projector'), provider('film'), provider('word')].join('|')};
}
export function recordRoute(found, result) {
  return result.holds && !found.includes(result.route) ? [...found, result.route] : [...found];
}
