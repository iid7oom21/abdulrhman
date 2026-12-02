import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {
  FRAGMENTS, FRAGMENT_IDS, AUTHENTIC_SEQUENCE, FORGED_ID, EVIDENCE,
  initialState, validateState, moveFragment, selectForgedFragment, authenticOrder, evaluate,
} from '../raven/late-night/microcases/torn-confession-rules.mjs';

function* permutations(items) {
  if (items.length === 0) { yield []; return; }
  for (let index = 0; index < items.length; index++) {
    const remaining = items.filter((_, position) => position !== index);
    for (const rest of permutations(remaining)) yield [items[index], ...rest];
  }
}

function solvedState() {
  return {schemaVersion: 1, order: [...AUTHENTIC_SEQUENCE, FORGED_ID], forgedId: FORGED_ID};
}

function frozenState(state) {
  return Object.freeze({...state, order: Object.freeze([...state.order])});
}

test('six unique original bilingual fragments: five authentic and exactly one forged', () => {
  assert.equal(FRAGMENTS.length, 6);
  assert.equal(new Set(FRAGMENT_IDS).size, 6);
  assert.equal(AUTHENTIC_SEQUENCE.length, 5);
  assert.equal(new Set(AUTHENTIC_SEQUENCE).size, 5);
  assert.deepEqual(FRAGMENT_IDS.filter(id => !AUTHENTIC_SEQUENCE.includes(id)), [FORGED_ID]);
  for (const fragment of FRAGMENTS) {
    assert.equal(fragment.text.length, 2);
    assert.equal(fragment.observation.length, 2);
    assert.match(fragment.text[0], /[\u0600-\u06ff]/u);
    assert.match(fragment.text[1], /[A-Za-z]/u);
    assert.ok(fragment.text.every(text => text.length > 150));
    assert.ok(fragment.observation.every(text => text.length > 30));
  }
  assert.equal(EVIDENCE.length, 2);
  assert.ok(EVIDENCE.every(pair => pair.length === 2 && pair.every(text => text.length > 100)));
  assert.match(EVIDENCE[1][1], /cream laid paper.*brown/iu);
  assert.match(FRAGMENTS.find(fragment => fragment.id === FORGED_ID).observation[1], /white.*blue/iu);
});

test('fresh load is a complete unsolved permutation and calls do not share mutable state', () => {
  const first = initialState();
  const second = initialState();
  assert.equal(validateState(first), true);
  assert.equal(first.forgedId, null);
  assert.notDeepEqual(first.order.filter(id => id !== FORGED_ID), AUTHENTIC_SEQUENCE);
  assert.notEqual(first, second);
  assert.notEqual(first.order, second.order);
  first.order.reverse();
  assert.deepEqual(second, initialState());
  assert.equal(validateState(JSON.parse(JSON.stringify(second))), true);
});

test('successful deterministic path through only public domain operations', () => {
  let state = initialState();
  for (let target = 0; target < AUTHENTIC_SEQUENCE.length; target++) {
    const id = AUTHENTIC_SEQUENCE[target];
    while (state.order.indexOf(id) > target) state = moveFragment(state, id, -1);
  }
  state = selectForgedFragment(state, FORGED_ID);
  assert.deepEqual(authenticOrder(state), AUTHENTIC_SEQUENCE);
  assert.equal(evaluate(state).correct, true);
  assert.deepEqual(evaluate(state), evaluate(JSON.parse(JSON.stringify(state))));
  assert.match(evaluate(state).explanation[0], /C ثم A ثم E ثم B ثم D/u);
  assert.match(evaluate(state).explanation[1], /C, A, E, B, D/u);
});

test('correct forgery but wrong authentic order fails; correct ordering with wrong exclusion fails', () => {
  const wrongOrder = moveFragment(solvedState(), 'A', -1);
  assert.equal(evaluate(wrongOrder).correct, false);
  const wrongForgery = selectForgedFragment(solvedState(), 'A');
  assert.equal(evaluate(wrongForgery).correct, false);
  const noForgery = selectForgedFragment(solvedState(), null);
  assert.equal(evaluate(noForgery).correct, false);
  assert.match(evaluate(noForgery).explanation[1], /No fragment has been excluded/u);
  assert.equal(evaluate(selectForgedFragment(initialState(), FORGED_ID)).correct, false);
});

test('all 720 complete permutations are valid saves; only the exact authentic relative order wins', () => {
  let count = 0;
  const successes = new Map(FRAGMENT_IDS.map(id => [id, 0]));
  for (const order of permutations(FRAGMENT_IDS)) {
    count++;
    for (const id of [null, ...FRAGMENT_IDS]) {
      const state = {schemaVersion: 1, order, forgedId: id};
      assert.equal(validateState(state), true);
      const expectedOrder = order.filter(fragmentId => fragmentId !== id);
      assert.deepEqual(authenticOrder(state), expectedOrder);
      const result = evaluate(state);
      const shouldPass = id === FORGED_ID && expectedOrder.join('') === AUTHENTIC_SEQUENCE.join('');
      assert.equal(result.correct, shouldPass);
      if (result.correct) successes.set(id, successes.get(id) + 1);
    }
  }
  assert.equal(count, 720);
  // F may occupy any of six slots because an excluded fragment has no letter position.
  assert.equal(successes.get(FORGED_ID), 6);
  assert.equal([...successes.values()].reduce((total, value) => total + value, 0), 6);
});

test('all single-step moves preserve unique six-fragment permutations without mutating saves', () => {
  for (const order of permutations(FRAGMENT_IDS)) {
    const state = frozenState({schemaVersion: 1, order, forgedId: FORGED_ID});
    for (const id of FRAGMENT_IDS) {
      for (const direction of [-1, 1]) {
        const next = moveFragment(state, id, direction);
        assert.equal(validateState(next), true);
        assert.notEqual(next, state);
        assert.notEqual(next.order, state.order);
        assert.equal(next.forgedId, FORGED_ID);
        assert.deepEqual(state.order, order);
        const index = order.indexOf(id);
        const target = index + direction;
        assert.equal(next.order.indexOf(id), target < 0 || target > 5 ? index : target);
      }
    }
  }
});

test('forgery selection replaces one choice without removing any fragment or mutating input', () => {
  const state = frozenState(initialState());
  for (const id of FRAGMENT_IDS) {
    const next = selectForgedFragment(state, id);
    assert.equal(validateState(next), true);
    assert.equal(next.forgedId, id);
    assert.deepEqual(next.order, state.order);
    assert.notEqual(next.order, state.order);
    assert.equal(state.forgedId, null);
    const clear = selectForgedFragment(next, null);
    assert.equal(clear.forgedId, null);
    assert.equal(authenticOrder(clear).length, 6);
    assert.equal(authenticOrder(next).length, 5);
  }
});

test('reject malformed, truncated, duplicate, unknown and future-version saves', () => {
  const valid = initialState();
  const invalid = [
    null, undefined, false, 1, 'state', [], new Date(), {},
    {...valid, schemaVersion: 2}, {...valid, schemaVersion: 0}, {...valid, schemaVersion: '1'},
    {...valid, schemaVersion: NaN}, {...valid, unknown: true},
    {schemaVersion: 1, order: valid.order},
    {...valid, order: 'ABCDEF'}, {...valid, order: null},
    {...valid, order: valid.order.slice(1)}, {...valid, order: [...valid.order, 'A']},
    {...valid, order: ['A', 'A', 'C', 'D', 'E', 'F']},
    {...valid, order: ['A', 'B', 'C', 'D', 'E', 'unknown']},
    {...valid, order: ['A', 'B', 'C', 'D', 'E', 1]},
    {...valid, order: Array(6)}, {...valid, order: ['A', 'B', 'C', 'D', 'E', undefined]},
    {...valid, forgedId: 'unknown'}, {...valid, forgedId: ''},
    {...valid, forgedId: ['F']}, {...valid, forgedId: 1}, {...valid, forgedId: undefined},
  ];
  for (const state of invalid) {
    assert.equal(validateState(state), false);
    assert.throws(() => evaluate(state), TypeError);
    assert.throws(() => moveFragment(state, 'A', 1), TypeError);
    assert.throws(() => selectForgedFragment(state, 'F'), TypeError);
    assert.throws(() => authenticOrder(state), TypeError);
  }
  const symbolState = {...valid, [Symbol('extra')]: 1};
  assert.equal(validateState(symbolState), false);
  const decoratedOrder = [...valid.order];
  decoratedOrder.extra = 'not a saved fragment';
  assert.equal(validateState({...valid, order: decoratedOrder}), false);
  const symbolOrder = [...valid.order];
  symbolOrder[Symbol('extra')] = true;
  assert.equal(validateState({...valid, order: symbolOrder}), false);
});

test('reject invalid operation ids/directions, and preserve both list boundaries', () => {
  const state = initialState();
  for (const direction of [0, 2, -2, '1', null, undefined]) {
    assert.throws(() => moveFragment(state, 'A', direction), TypeError);
  }
  for (const id of ['G', 0, '', undefined, null]) {
    assert.throws(() => moveFragment(state, id, 1), TypeError);
  }
  for (const id of ['G', 0, '', undefined]) {
    assert.throws(() => selectForgedFragment(state, id), TypeError);
  }
  assert.deepEqual(moveFragment(state, state.order[0], -1), state);
  assert.deepEqual(moveFragment(state, state.order[5], 1), state);
});

test('material and connective references expose a fair-play solution before any submission', () => {
  const byId = new Map(FRAGMENTS.map(fragment => [fragment.id, fragment]));
  assert.match(byId.get('C').text[1], /I begin at the desk lamp.*Before touching the cabinet key/iu);
  assert.match(byId.get('A').text[1], /After switching off the desk lamp.*after folding that ribbon/iu);
  assert.match(byId.get('E').text[1], /folded the red ribbon.*Only after hiding the envelope/iu);
  assert.match(byId.get('B').text[1], /After hiding the green envelope.*hollow sound.*end of this letter/iu);
  assert.match(byId.get('D').text[1], /That is why the tube sounded hollow.*final paragraph.*Signed/iu);
  for (const id of AUTHENTIC_SEQUENCE) assert.match(byId.get(id).observation[1], /Cream laid paper.*brown ink/iu);
});

test('entry and UI source conform to the shared shell, native controls and focus contract', async () => {
  const base = new URL('../raven/late-night/', import.meta.url);
  const html = await readFile(new URL('torn-confession.html', base), 'utf8');
  const js = await readFile(new URL('microcases/torn-confession.js', base), 'utf8');
  const css = await readFile(new URL('microcases/torn-confession.css', base), 'utf8');
  assert.match(html, /<html lang="ar" dir="rtl">/u);
  assert.match(html, /data-activity="torn-confession"/u);
  for (const path of ['./boot.js', './night-shell.css', './microcases/games.css', './microcases/torn-confession.css', './microcases/torn-confession.js']) {
    assert.ok(html.includes('"' + path + '"'));
  }
  assert.match(js, /import \{mountMicrocase, element, action, group, sceneImage\} from '\.\/common\.js'/u);
  assert.match(js, /ctx\.update\(moveFragment\(state, id, direction\), focusKey\)/u);
  assert.match(js, /button\.dataset\.focusKey = focusKey/u);
  assert.match(js, /button\.disabled = finished;/u);
  assert.match(js, /button\.setAttribute\('aria-disabled', String\(finished \|\| atBoundary\)\)/u);
  assert.match(js, /if \(finished \|\| atBoundary\) return/u);
  assert.match(js, /radio\.type = 'radio'/u);
  assert.match(js, /choice\.htmlFor = 'tc-forged-' \+ id/u);
  assert.match(js, /radio\.disabled = finished/u);
  assert.match(js, /submit\.disabled = finished \|\| state\.forgedId === null/u);
  assert.match(js, /ctx\.finish\(evaluate\(state\)\)/u);
  assert.ok(js.indexOf('root.append(evidence)') < js.indexOf("const form = element('form'"));
  assert.doesNotMatch(js, /localStorage|savePiece|fetch\(|setInterval|setTimeout|innerHTML|scrollIntoView/u);
  assert.match(css, /@media \(max-width: 800px\)/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/u);
  assert.match(css, /min-height: 44px/u);
  assert.match(css, /:focus-visible/u);
  // Every CSS selector is owned by this unit; @rules and comments are not selectors.
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//gu, '');
  for (const match of withoutComments.matchAll(/([^{}]+)\{/gu)) {
    const selector = match[1].trim();
    if (selector.startsWith('@')) continue;
    assert.ok(selector.startsWith('.mc-torn-confession'), 'Unscoped CSS selector: ' + selector);
  }
});

// A small Node-only element double exercises the actual render callbacks. It
// verifies our common.js contract; it does not claim browser/a11y-tree testing.
class TestElement {
  constructor(tag, text = null, cls = '') {
    this.tag = tag;
    this.textContent = text ?? '';
    this.className = cls;
    this.children = [];
    this.dataset = {};
    this.attributes = new Map();
    this.listeners = new Map();
    this.disabled = false;
    this.classList = {add: value => {this.className += ' ' + value;}};
  }
  append(...children) { this.children.push(...children); }
  setAttribute(key, value) { this.attributes.set(key, value); }
  addEventListener(event, callback) { this.listeners.set(event, callback); }
  dispatch(event) { this.listeners.get(event)?.({preventDefault() {}}); }
}

function elements(root) {
  return [root, ...root.children.flatMap(child => child instanceof TestElement ? elements(child) : [])];
}

async function loadRenderContract() {
  const base = new URL('../raven/late-night/microcases/', import.meta.url);
  const source = await readFile(new URL('torn-confession.js', base), 'utf8');
  let config;
  const helperKey = Symbol.for('raven.torn-confession.node-render-contract');
  globalThis[helperKey] = {
    mountMicrocase: value => {config = value;},
    element: (tag, text, cls) => new TestElement(tag, text, cls),
    action: (text, callback, cls) => {
      const button = new TestElement('button', text, cls);
      button.addEventListener('click', callback);
      return button;
    },
    group: (cls, ...children) => {
      const node = new TestElement('div', null, cls);
      node.append(...children);
      return node;
    },
    sceneImage: (id, caption) => {
      const figure = new TestElement('figure');
      figure.append(new TestElement('figcaption', caption));
      figure.dataset.sceneId = id;
      return figure;
    },
  };
  const helperCode = 'const h = globalThis[Symbol.for("raven.torn-confession.node-render-contract")]; export const {mountMicrocase, element, action, group, sceneImage} = h;';
  const helperUrl = 'data:text/javascript;base64,' + Buffer.from(helperCode).toString('base64');
  const entryCode = source
    .replace("'./common.js'", JSON.stringify(helperUrl))
    .replace("'./torn-confession-rules.mjs'", JSON.stringify(new URL('torn-confession-rules.mjs', base).href));
  try {
    await import('data:text/javascript;base64,' + Buffer.from(entryCode).toString('base64'));
  } finally {
    delete globalThis[helperKey];
  }
  return config;
}

test('actual UI callbacks reorder with stable focus keys, preserve language state, and lock after submission (Node contract double)', async () => {
  const config = await loadRenderContract();
  assert.equal(config.id, 'torn-confession');
  assert.equal(config.hints.length, 3);
  assert.ok(config.hints.every(pair => pair.length === 2));
  let state = config.initialState();
  let finished = false;
  let lang = 'ar';
  let root;
  let focusKey = null;
  let updateCount = 0;
  let result = null;
  function paint() {
    root = new TestElement('div');
    config.render({
      root, state, finished, lang,
      t: (ar, en) => lang === 'ar' ? ar : en,
      update(next, key) {
        assert.equal(config.validateState(next), true);
        state = next;
        focusKey = key;
        updateCount++;
        paint();
      },
      finish(next) {result = next; finished = true; paint();},
    });
  }
  const keyed = key => elements(root).find(node => node.dataset.focusKey === key);
  paint();
  assert.equal(elements(root).filter(node => node.tag === 'li').length, 6);
  assert.equal(elements(root).filter(node => node.type === 'radio').length, 6);
  assert.equal(keyed('tc-submit').disabled, true);
  for (let target = 0; target < AUTHENTIC_SEQUENCE.length; target++) {
    const id = AUTHENTIC_SEQUENCE[target];
    while (state.order.indexOf(id) > target) {
      keyed('tc-move-' + id + '-up').dispatch('click');
      assert.equal(focusKey, 'tc-move-' + id + '-up');
      assert.equal(keyed(focusKey).disabled, false);
    }
  }
  assert.equal(keyed('tc-move-C-up').attributes.get('aria-disabled'), 'true');
  const beforeBoundary = updateCount;
  keyed('tc-move-C-up').dispatch('click');
  assert.equal(updateCount, beforeBoundary);
  keyed('tc-forged-F').checked = true;
  keyed('tc-forged-F').dispatch('change');
  assert.equal(state.forgedId, 'F');
  assert.equal(focusKey, 'tc-forged-F');
  assert.equal(keyed('tc-forged-F').checked, true);
  assert.equal(elements(root).filter(node => node.type === 'radio' && node.checked).length, 1);
  const saved = JSON.stringify(state);
  lang = 'en';
  paint();
  assert.equal(JSON.stringify(state), saved);
  assert.ok(elements(root).some(node => node.textContent === 'Before you arrange the paper'));
  assert.equal(keyed('tc-submit').disabled, false);
  elements(root).find(node => node.tag === 'form').dispatch('submit');
  assert.equal(result.correct, true);
  assert.equal(keyed('tc-submit').disabled, true);
  for (const node of elements(root).filter(node => node.tag === 'button' || node.type === 'radio')) {
    assert.equal(node.disabled, true);
  }
  const lockedState = JSON.stringify(state);
  const recordedResult = result;
  keyed('tc-move-C-down').dispatch('click');
  keyed('tc-forged-A').checked = true;
  keyed('tc-forged-A').dispatch('change');
  elements(root).find(node => node.tag === 'form').dispatch('submit');
  assert.equal(JSON.stringify(state), lockedState);
  assert.equal(result, recordedResult);
  assert.ok(elements(root).some(node => node.textContent === FRAGMENTS[0].text[1]));
});
