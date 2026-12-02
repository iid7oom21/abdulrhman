import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as rules from '../raven/late-night/microcases/instant-camera-rules.mjs';

const {
  FILM_LIMIT, VIEWPOINTS, CONCLUSIONS, REQUIRED_VIEWS, initialState, validateState,
  remainingFilm, canCapture, selectViewpoint, capture, advanceDevelopment,
  canConclude, chooseConclusion, observation, evaluate, resultExplanation,
} = rules;
const clone = state => JSON.parse(JSON.stringify(state));
function album(views, immediate = true) {
  let state = initialState();
  for (const view of views) {
    state = capture(selectViewpoint(state, view), immediate);
    if (!immediate) {
      state = advanceDevelopment(state, view);
      state = advanceDevelopment(state, view);
    }
  }
  return state;
}
function* permutations(values, size = values.length) {
  if (size === 0) { yield []; return; }
  for (const value of values) {
    for (const tail of permutations(values.filter(entry => entry !== value), size - 1)) yield [value, ...tail];
  }
}

test('fresh state has exactly four exposures and six meaningful selectable viewpoints', () => {
  const state = initialState();
  assert.equal(validateState(state), true);
  assert.equal(remainingFilm(state), 4);
  assert.equal(FILM_LIMIT, 4);
  assert.equal(VIEWPOINTS.length, 6);
  assert.equal(new Set(VIEWPOINTS.map(view => view.id)).size, 6);
  assert.equal(state.conclusion, null);
  assert.equal(evaluate(state).ready, false);
  assert.equal(observation(state, 'archive-case'), null);
  for (const view of VIEWPOINTS) {
    assert.equal(canCapture(state, view.id), true);
    for (const pair of [view.name, view.preview, view.partial, view.clue]) {
      assert.equal(pair.length, 2);
      assert.ok(pair.every(text => typeof text === 'string' && text.trim().length > 0));
    }
  }
});

test('deterministic successful path develops textual evidence then earns a justified conclusion', () => {
  const gradual = album(REQUIRED_VIEWS, false);
  const instant = album(REQUIRED_VIEWS, true);
  assert.deepEqual(gradual, instant);
  const state = chooseConclusion(gradual, 'maha-transfer');
  assert.deepEqual(evaluate(state), {ready: true, correct: true, reason: 'supported', earnedViews: [...REQUIRED_VIEWS]});
  assert.ok(resultExplanation(state)[1].includes('A transfer, not a theft'));
  assert.ok(resultExplanation(state)[0].includes('لا السرقة'));
  assert.equal(remainingFilm(state), 0);
  assert.equal(canConclude(state), true);
});

test('all 24 correct shot orders yield the same solution with accurate earned print numbers', () => {
  let count = 0;
  for (const order of permutations(REQUIRED_VIEWS)) {
    const state = chooseConclusion(album(order), 'maha-transfer');
    assert.equal(evaluate(state).correct, true);
    assert.ok(resultExplanation(state)[1].includes(`Print ${order.indexOf('front-seal') + 1} rules out`));
    assert.ok(resultExplanation(state)[1].includes(`Print ${order.indexOf('archive-case') + 1} shows R-06`));
    count++;
  }
  assert.equal(count, 24);
});

test('all 360 four-of-six permutations finish; only evidence-complete albums support the right account', () => {
  let paths = 0;
  let successes = 0;
  for (const order of permutations(VIEWPOINTS.map(view => view.id), FILM_LIMIT)) {
    const base = album(order);
    const expected = REQUIRED_VIEWS.every(id => order.includes(id));
    for (const choice of CONCLUSIONS) {
      const state = chooseConclusion(base, choice.id);
      const result = evaluate(state);
      assert.equal(result.ready, true);
      assert.equal(result.correct, expected && choice.id === 'maha-transfer');
      assert.equal(resultExplanation(state).length, 2);
      assert.equal(remainingFilm(state), 0);
    }
    if (expected) successes++;
    paths++;
  }
  assert.equal(paths, 360);
  assert.equal(successes, 24);
});

test('bad film choice can finish wrong or unresolved, then start a clean replay', () => {
  const state = album(['key-board', 'front-seal', 'programme', 'ceiling-clock']);
  assert.equal(canConclude(state), true);
  const guess = chooseConclusion(state, 'maha-transfer');
  assert.equal(evaluate(guess).reason, 'insufficient-evidence');
  const explanation = resultExplanation(guess)[1];
  assert.ok(!explanation.includes('R-06 is in A7'));
  assert.ok(!explanation.includes('inspection wax establish'));
  assert.equal(evaluate(chooseConclusion(state, 'unresolved')).reason, 'unresolved');
  assert.equal(remainingFilm(initialState()), 4);
  assert.equal(initialState().prints.length, 0);
  const wrong = chooseConclusion(album(REQUIRED_VIEWS), 'rami-theft');
  assert.equal(evaluate(wrong).reason, 'contradicted');
  assert.equal(evaluate(chooseConclusion(album(REQUIRED_VIEWS), 'noor-swap')).correct, false);
});

test('viewpoint selection, JSON repaint and duplicate development cannot consume film', () => {
  const original = initialState();
  const selected = selectViewpoint(original, 'rear-hatch');
  assert.equal(remainingFilm(selected), 4);
  assert.equal(original.viewpoint, 'key-board');
  const shot = capture(selected);
  assert.equal(remainingFilm(shot), 3);
  assert.equal(shot.prints[0].stage, 0);
  assert.ok(!observation(shot, 'rear-hatch')[1].includes('Inspection wax'));
  const partial = advanceDevelopment(clone(shot), 'rear-hatch');
  assert.equal(partial.prints[0].stage, 1);
  assert.deepEqual(observation(partial, 'rear-hatch'), VIEWPOINTS.find(view => view.id === 'rear-hatch').partial);
  const full = advanceDevelopment(partial, 'rear-hatch');
  assert.equal(full.prints[0].stage, 2);
  assert.deepEqual(observation(full, 'rear-hatch'), VIEWPOINTS.find(view => view.id === 'rear-hatch').clue);
  assert.deepEqual(advanceDevelopment(full, 'rear-hatch'), full);
  assert.deepEqual(advanceDevelopment(full, 'rear-hatch', true), full);
  assert.equal(remainingFilm(full), 3);
  assert.deepEqual(shot.prints, [{viewpoint: 'rear-hatch', stage: 0}]);
  assert.equal(validateState(clone(full)), true);
});

test('resource and development guards prevent duplicate shots, fifth exposure, early conclusion or unearned clue', () => {
  let state = capture(initialState());
  assert.throws(() => capture(state), RangeError);
  assert.throws(() => capture(selectViewpoint(state, 'front-seal')), RangeError);
  assert.throws(() => advanceDevelopment(state, 'archive-case'), RangeError);
  assert.throws(() => chooseConclusion(state, 'maha-transfer'), RangeError);
  assert.throws(() => resultExplanation(state), RangeError);
  state = advanceDevelopment(state, 'key-board', true);
  assert.throws(() => capture(state), RangeError);
  const complete = album(REQUIRED_VIEWS);
  assert.equal(canCapture(complete, 'programme'), false);
  assert.throws(() => capture(selectViewpoint(complete, 'programme')), RangeError);
  assert.throws(() => selectViewpoint(initialState(), 'future-view'), RangeError);
  assert.throws(() => chooseConclusion(complete, 'future-answer'), RangeError);
  assert.throws(() => capture(initialState(), 'true'), TypeError);
});

test('strict validator rejects malformed, duplicate and future saves', () => {
  const valid = album(REQUIRED_VIEWS);
  const badStates = [null, false, [], {}, {...initialState(), version: 2}, {...initialState(), version: '1'},
    {...initialState(), extra: true}, {...initialState(), viewpoint: 'unknown'},
    {...initialState(), prints: {}}, {...initialState(), prints: [null]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: 3}]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: -1}]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: 1.2}]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: '2'}]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: 2, clue: 'forged'}]},
    {...initialState(), prints: [{viewpoint: 'missing', stage: 2}]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: 2}, {viewpoint: 'key-board', stage: 2}]},
    {...initialState(), prints: [{viewpoint: 'key-board', stage: 0}, {viewpoint: 'front-seal', stage: 0}]},
    {...valid, prints: [...valid.prints, {viewpoint: 'programme', stage: 2}]},
    {...initialState(), conclusion: 'maha-transfer'}, {...valid, conclusion: 'fake'},
    {...valid, prints: [...valid.prints.slice(0, 3), {viewpoint: 'archive-case', stage: 1}], conclusion: 'maha-transfer'},
    {...initialState(), prints: new Array(1)}, Object.create(null),
    {...initialState(), prints: Object.assign([], {extra: true})},
    Object.assign(initialState(), {[Symbol('unknown')]: true}),
  ];
  for (const bad of badStates) {
    assert.equal(validateState(bad), false, JSON.stringify(bad));
    assert.throws(() => evaluate(bad), TypeError);
  }
  assert.equal(validateState(valid), true);
  assert.equal(validateState(chooseConclusion(valid, 'unresolved')), true);
});

// Tiny synchronous DOM contract harness: no browser, layout, screenshots, or external packages.
class StubNode {
  constructor(tag, text = '', cls = '') {
    this.tagName = tag;
    this.textContent = text ?? '';
    this.className = cls;
    this.dataset = {};
    this.attributes = {};
    this.children = [];
    this.listeners = {};
    this.disabled = false;
    this.classList = {add: (...names) => { this.className += ' ' + names.join(' '); }};
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = [...children]; }
  setAttribute(key, value) { this.attributes[key] = String(value); }
  getAttribute(key) { return key === 'data-focus-key' ? this.dataset.focusKey : this.attributes[key]; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type, event = {}) { for (const fn of this.listeners[type] || []) fn(event); }
}
const nodes = root => [root, ...root.children.flatMap(child => child instanceof StubNode ? nodes(child) : [])];
const textOf = root => nodes(root).map(node => node.textContent).join('\n');
const source = fs.readFileSync(new URL('../raven/late-night/microcases/instant-camera.js', import.meta.url), 'utf8');
function harness({reduced = false} = {}) {
  let config;
  let cleanup;
  let lang = 'ar';
  let state = initialState();
  let finished = false;
  let updates = 0;
  let result;
  let nextTimer = 0;
  const timers = new Map();
  const motionListeners = new Set();
  const root = new StubNode('div');
  const document = {activeElement: null};
  const motion = {matches: reduced, addEventListener: (_, fn) => motionListeners.add(fn), removeEventListener: (_, fn) => motionListeners.delete(fn)};
  const context = {
    ...rules, document,
    element: (tag, text, cls) => new StubNode(tag, text, cls),
    action: (text, fn, cls) => { const button = new StubNode('button', text, cls); button.type = 'button'; button.addEventListener('click', fn); return button; },
    group: (cls, ...children) => { const node = new StubNode('div', '', cls); node.append(...children); return node; },
    sceneImage: (id, caption) => { const node = new StubNode('figure'); node.append(new StubNode('img'), new StubNode('figcaption', caption)); return node; },
    mountMicrocase: options => { config = options; },
    window: {matchMedia: () => motion, setTimeout: (fn, delay) => { const id = ++nextTimer; timers.set(id, {fn, delay}); return id; }, clearTimeout: id => timers.delete(id)},
  };
  // Only imports are replaced with the exact tested rules/helper contract above.
  vm.runInNewContext(source.replace(/^import\s+[\s\S]*?from\s+'[^']+';\s*/gm, ''), context, {filename: 'instant-camera.js'});
  function paint(nextLang = lang) {
    cleanup?.();
    lang = nextLang;
    root.replaceChildren();
    cleanup = config.render({root, state, finished, lang, t: (ar, en) => lang === 'en' ? en : ar,
      update: (next, key) => { assert.equal(validateState(next), true); state = next; updates++; paint(); document.activeElement = find(key) || null; },
      finish: next => { result = next; finished = true; paint(); },
    });
  }
  function find(key) { return nodes(root).find(node => node.dataset.focusKey === key); }
  function click(key) {
    const node = find(key);
    assert.ok(node, `Missing control ${key}`);
    assert.equal(node.disabled, false, `Disabled control ${key}`);
    document.activeElement = node;
    node.dispatch('click');
  }
  function tick() {
    const [id, timer] = timers.entries().next().value || [];
    assert.ok(timer, 'Expected a pending development timer');
    timers.delete(id);
    timer.fn();
  }
  paint();
  return {root, config, motion, timers, paint, find, click, tick,
    state: () => state, updates: () => updates, result: () => result,
    reduce: () => { motion.matches = true; for (const fn of [...motionListeners]) fn({matches: true}); },
    finishAs: choice => {
      const radio = find('conclusion-' + choice);
      radio.checked = true;
      radio.dispatch('change');
      nodes(root).find(node => node.tagName === 'form').dispatch('submit', {preventDefault() {}});
    },
  };
}

test('DOM contract: language repaint cancels timers and never consumes an exposure; skip is safe', () => {
  const ui = harness();
  assert.equal(ui.updates(), 0);
  ui.click('capture');
  assert.equal(ui.state().prints.length, 1);
  const staleSkip = ui.find('develop-key-board');
  const staleTimer = [...ui.timers.values()][0].fn;
  assert.equal(ui.state().prints[0].stage, 0);
  ui.paint('en');
  assert.equal(ui.timers.size, 1);
  staleTimer();
  staleSkip.dispatch('click');
  assert.equal(ui.state().prints[0].stage, 0);
  assert.equal(ui.state().prints.length, 1);
  ui.tick();
  assert.equal(ui.state().prints[0].stage, 1);
  assert.ok(textOf(ui.root).includes('Three names emerge'));
  ui.paint('ar');
  ui.click('develop-key-board');
  assert.equal(ui.state().prints[0].stage, 2);
  assert.equal(ui.state().prints.length, 1);
  assert.equal(ui.timers.size, 0);
  assert.ok(textOf(ui.root).includes(VIEWPOINTS[0].clue[0]));
  ui.paint('en');
  assert.ok(textOf(ui.root).includes(VIEWPOINTS[0].clue[1]));
  assert.equal(ui.find('view-key-board').disabled, true);
});

test('DOM contract: reduced motion reveals immediately on capture and on preference change', () => {
  const ui = harness({reduced: true});
  ui.click('capture');
  assert.equal(ui.state().prints[0].stage, 2);
  assert.equal(ui.timers.size, 0);
  const pending = harness();
  pending.click('capture');
  pending.reduce();
  assert.equal(pending.state().prints[0].stage, 2);
  assert.equal(pending.state().prints.length, 1);
  assert.equal(pending.timers.size, 0);
});

test('DOM contract: correct and bad-film runs submit and finished UI prevents further editing', () => {
  for (const [order, choice, expected] of [[REQUIRED_VIEWS, 'maha-transfer', true],
    [['key-board', 'front-seal', 'programme', 'ceiling-clock'], 'unresolved', false]]) {
    const ui = harness({reduced: true});
    for (const id of order) {
      ui.click('view-' + id);
      ui.click('capture');
    }
    assert.equal(ui.state().prints.length, 4);
    assert.equal(ui.find('capture').disabled, true);
    ui.finishAs(choice);
    assert.equal(ui.result().correct, expected);
    assert.equal(ui.result().explanation.length, 2);
    assert.equal(ui.find('submit-conclusion').disabled, true);
    assert.ok(nodes(ui.root).find(node => node.tagName === 'fieldset').disabled);
    assert.ok(nodes(ui.root).filter(node => node.tagName === 'button').every(button => button.disabled));
    ui.paint('en');
    assert.equal(ui.state().prints.length, 4);
    assert.equal(ui.timers.size, 0);
  }
});

test('entry and scoped styles follow owned integration contract', () => {
  const html = fs.readFileSync(new URL('../raven/late-night/instant-camera.html', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../raven/late-night/microcases/instant-camera.css', import.meta.url), 'utf8');
  assert.match(html, /<html lang="ar" dir="rtl">/);
  assert.match(html, /data-activity="instant-camera"/);
  assert.match(html, /src="\.\/boot\.js"/);
  assert.match(html, /href="\.\/night-shell\.css/);
  assert.match(html, /href="\.\/microcases\/games\.css"/);
  assert.match(html, /src="\.\/microcases\/instant-camera\.js"/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /focus-visible/);
  assert.match(source, /return \(\) =>/);
  assert.ok(!source.includes('localStorage'));
  assert.ok(!source.includes('fetch('));
  assert.ok(!source.includes('innerHTML'));
});
