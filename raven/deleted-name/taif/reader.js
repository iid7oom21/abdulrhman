// Follow one published page at a time. Only the public entrance is known
// initially. File requests carry no notes, choices, cookies or reading keys.
const slots = ['first', 'second', 'supportFirst', 'supportSecond'];
const encode = new TextEncoder();
const decode = new TextDecoder();
const digest = bytes => crypto.subtle.digest('SHA-256', bytes);
const pageKey = values => digest(encode.encode(JSON.stringify(values)));
const requireValid = value => {
  if (!value) throw new Error('choice_unavailable');
};

async function openPage(key, bytes) {
  const aes = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt(
    {name: 'AES-GCM', iv: bytes.slice(0, 12)}, aes, bytes.slice(12)
  );
  return JSON.parse(decode.decode(plain));
}

function mask(tests, state) {
  const active = name => name === 'full'
    ? slots.every(field => state.chosen[field])
    : state.marks[name] > 0;
  return tests.map(group => Number(group.every(test => active(test.slice(1)) === (test[0] === '+')))).join('');
}

// A signature or review opens a link using the player's own submitted values.
// Ordinary misses never issue a network request for a guessed ending.
async function unseal(nonce, values, links) {
  const key = await pageKey([nonce, ...values]);
  for (const link of links) {
    const bytes = Uint8Array.from(atob(link), c => c.charCodeAt(0));
    try {
      return await openPage(key, bytes);
    } catch (error) {
      if (error.name !== 'OperationError') throw error;
    }
  }
}

async function follow(action, state, text) {
  if (action.sign) {
    const value = (text || '').normalize('NFKC').trim().replace(/[\u064B-\u065F\u0640]/gu, '');
    const [nonce, link] = action.sign;
    const next = await unseal(nonce, [value], [link]);
    if (!next) throw new Error('check_spelling');
    return next;
  }
  if (action.form) {
    requireValid(slots.every(field => state.chosen[field]));
    for (const [fields, links] of action.form.buttons) {
      const next = await unseal(action.form.nonce, fields.map(field => state.chosen[field]), links);
      if (next) return next;
    }
    throw new Error('choice_unavailable');
  }
  return action.to;
}

export function initial(edition) {
  return { edition, rev: 0, doubt: null, echo: null, checkpoint: null, extra: null, endings: [] };
}

export function menu(save) {
  return {
    rev: save.rev,
    menu: {
      doubt: save.doubt?.summary || null,
      echo: save.echo?.summary || null,
      unlocked: !!save.extra,
      echoTitle: save.extra?.[0],
      endings: save.endings
    }
  };
}

function newRecord(point) {
  return {
    point, marks: {}, applied: [], notes: [], journal: [],
    chosen: { first: '', second: '', supportFirst: '', supportSecond: '' }
  };
}

function apply(state, exit) {
  if (state.applied.includes(exit.mark)) return;
  state.applied.push(exit.mark);
  for (const name of exit.set) state.marks[name] = 1;
  if (exit.adjust) {
    const [name, delta] = exit.adjust;
    state.marks[name] = (state.marks[name] || 0) + delta;
  }
}

function present(save, route, page, added) {
  const state = save[route];
  const { notes, journal, chosen } = state;
  const actions = page.exits.map(({ mark, button }) => ({ ...button, seen: state.applied.includes(mark) }));
  const scene = { ...page.frame, actions, resolved: !!(page.frame.ending && page.unlock), canRestore: !!(page.canReturn && save.checkpoint) };
  if (page.tone) {
    const [name, tones] = page.tone;
    scene.relation = tones[1 + Math.sign(state.marks[name] || 0)];
  }
  const result = { ...menu(save), route, notes, journal, added, scene };
  if (page.ledger) result.report = { ...page.ledger, chosen };
  return result;
}

export function createReader(invitation, fetchBytes) {
  const cache = new Map();
  async function read(state) {
    const [address, tests] = state.point;
    const bits = mask(tests, state);
    const locator = address + ':' + bits;
    if (cache.has(locator)) return cache.get(locator);
    const key = await pageKey([address, bits]);
    const name = [...new Uint8Array(await digest(key), 0, 16)]
      .map(b => b.toString(16).padStart(2, '0')).join('');
    const page = await openPage(key, await fetchBytes(name));
    if (cache.size >= 40) cache.delete(cache.keys().next().value);
    cache.set(locator, page);
    return page;
  }

  // Work on a copy until the entire next page is ready. An interrupted load
  // leaves both the save and the previous scene usable for a retry.
  return async function transition(old, request) {
    const { op, route, confirm, text, id, source, key, value } = request;
    if (request.rev !== old.rev) throw new Error('revision_conflict');
    requireValid(route === 'doubt' || (route === 'echo' && old.extra));
    if (op === 'resume') {
      requireValid(old[route]);
      return { save: old, view: present(old, route, await read(old[route]), []) };
    }
    const save = structuredClone(old);
    const last = save[route];
    if (op === 'begin') {
      requireValid(!last || confirm === true);
      save[route] = newRecord(route === 'doubt' ? invitation : save.extra[1]);
      if (route === 'doubt') save.checkpoint = null;
    } else {
      requireValid(last);
      const page = await read(last);
      if (op === 'restore') {
        requireValid(route === 'doubt' && page.canReturn && save.checkpoint && confirm === true);
        save.doubt = structuredClone(save.checkpoint);
      } else if (op === 'note') {
        requireValid(last.notes.some(n => n.key === source) && last.journal.length < 100);
        requireValid(typeof text === 'string' && text.trim() && text.length <= 600);
        last.journal.push({sourceId: source, text: text.trim()});
      } else if (op === 'pick') {
        requireValid(page.frame.panel === 'report' && slots.includes(key));
        const options = key.startsWith('support') ? last.notes : page.ledger.candidates;
        requireValid(value === '' || options.some(item => item.key === value));
        last.chosen[key] = value;
      } else {
        const action = page.exits.find(exit => exit.button.id === id);
        requireValid(op === 'choose' && action);
        const next = await follow(action, last, text);
        apply(last, action);
        last.point = next;
      }
    }
    const state = save[route];
    const page = await read(state);
    const added = [];
    for (const [mark, note] of page.receive) {
      if (!state.notes.some(entry => entry.key === note.key)) {
        state.marks[mark] = 1;
        state.notes.push(note);
        added.push(note.key);
      }
    }
    const {chapter, part, ending, complete} = page.frame;
    state.summary = { chapter, title: part, finished: !!(ending || complete) };
    if (ending && !save.endings.includes(ending)) save.endings.push(ending);
    if (page.unlock) save.extra = page.unlock;
    if (page.checkpoint) save.checkpoint = structuredClone(state);
    save.rev++;
    return { save, view: present(save, route, page, added) };
  };
}
