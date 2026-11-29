// Only the edit decisions travel with a page. Each reading reconstructs the visible events.
export const people = ['hala', 'nadim'];
export const panelIds = ['place', 'read', 'relay', 'apology'];
const options = {
  intended: people, tray: people, reader: people, relay: ['keep', 'pass', 'aloud'],
  target: people, witness: ['alone', 'both'],
};
const other = id => id === 'hala' ? 'nadim' : 'hala';

export function newApologyPage() {
  return {
    version: 1, order: [...panelIds],
    choices: { intended: 'hala', tray: 'nadim', reader: 'nadim', relay: 'keep', target: 'nadim', witness: 'alone' },
  };
}

function exactKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) return false;
  const proto = Object.getPrototypeOf(object);
  return (proto === Object.prototype || proto === null) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}

export function validApologyPage(data) {
  if (!exactKeys(data, ['version', 'order', 'choices']) || data.version !== 1) return false;
  if (!Array.isArray(data.order) || data.order.length !== panelIds.length ||
      !panelIds.every(id => data.order.includes(id)) || Object.keys(data.order).length !== panelIds.length) return false;
  return exactKeys(data.choices, Object.keys(options)) &&
    Object.entries(options).every(([key, values]) => values.includes(data.choices[key]));
}

function blankMemory() {
  return {knows: null, read: null, saw: null};
}

export function playApology(data) {
  if (!validApologyPage(data)) throw new TypeError('Unsupported apology page');
  const {intended, tray, reader, relay, target, witness} = data.choices;
  const knowledge = {hala: blankMemory(), nadim: blankMemory()};
  let holder = null;
  const events = data.order.map((panel, index) => {
    const step = index + 1;
    const event = {panel, step};
    if (panel === 'place') {
      holder = tray;
      return {...event, kind: 'placed', holder};
    }
    if (panel === 'read') {
      if (holder !== reader) return {...event, kind: 'empty-tray', reader, holder};
      knowledge[reader].read = {step, intended};
      knowledge[reader].knows ??= {step, via: 'read', intended};
      return {...event, kind: 'read', reader, intended};
    }
    if (panel === 'relay') {
      if (!holder) return {...event, kind: 'empty-counter'};
      const from = holder;
      const to = other(from);
      if (relay === 'pass') {
        holder = to;
        return {...event, kind: 'passed', from, to};
      }
      if (relay === 'keep') return {...event, kind: 'kept', holder};
      if (!knowledge[from].knows) return {...event, kind: 'name-unread', holder};
      knowledge[to].knows ??= {step, via: 'heard', from, intended};
      return {...event, kind: 'told', from, to, intended};
    }
    const witnesses = witness === 'both' ? [target, other(target)] : [target];
    for (const id of witnesses) knowledge[id].saw = {step, target};
    return {...event, kind: 'spoken', target, witnesses};
  });

  const addressee = knowledge[intended];
  let ending;
  if (intended === target) ending = addressee.knows ? 'reached' : 'heard-only';
  else if (!addressee.saw) ending = 'wrong-unseen';
  else ending = addressee.knows ? 'wrong-known' : 'wrong-unread';
  return {events, knowledge, ending};
}
