import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import * as rules from '../raven/late-night/microcases/floor-13-rules.mjs';

const {initialState, validateState, selectVoice, selectSuspect, selectReason, canSubmit, evaluate, VOICE_IDS, REASON_IDS, CASE_FACTS} = rules;
const clone = value => JSON.parse(JSON.stringify(value));

function permutations(items) {
  if (items.length === 0) return [[]];
  return items.flatMap((item, index) => permutations(items.filter((_, i) => i !== index)).map(rest => [item, ...rest]));
}

function answer(suspect = 'guard', reason = 'manual-station') {
  return selectReason(selectSuspect(initialState(), suspect), reason);
}

test('initial state is strict, independently allocated and JSON-round-trip safe', () => {
  const a = initialState(), b = initialState();
  assert.equal(validateState(a), true);
  assert.equal(canSubmit(a), false);
  assert.deepEqual(a, clone(a));
  assert.notEqual(a, b);
  assert.notEqual(a.readVoices, b.readVoices);
  a.readVoices.push('visitor');
  assert.deepEqual(b.readVoices, ['guard']);
});

test('the fair-play correct path follows a manual R1 command and exclusive guard custody', () => {
  let state = initialState();
  state = selectVoice(state, 'maintenance');
  state = selectVoice(state, 'visitor');
  state = selectSuspect(state, 'guard');
  state = selectReason(state, 'manual-station');
  assert.equal(canSubmit(state), true);
  assert.equal(validateState(state), true);
  const result = evaluate(state);
  assert.equal(result.complete, true);
  assert.equal(result.correct, true);
  assert.equal(CASE_FACTS.stationOwners[CASE_FACTS.source], 'guard');
  for (const text of result.explanation) {
    for (const fact of ['R1', 'K-R1', '23:42:16', '230']) assert.ok(text.includes(fact));
  }
  assert.match(result.explanation[1], /three continuous seconds/);
  assert.match(result.explanation[1], /does not establish a motive/);
  assert.deepEqual(evaluate(clone(state)), result);
});

test('exactly one of every suspect/reason combination succeeds', () => {
  const successes = [];
  for (const suspect of VOICE_IDS) {
    for (const reason of REASON_IDS) {
      const result = evaluate(answer(suspect, reason));
      assert.equal(result.complete, true);
      if (result.correct) successes.push([suspect, reason]);
      else assert.match(result.explanation[1], /does not establish the conclusion/);
    }
  }
  assert.deepEqual(successes, [['guard', 'manual-station']]);
});

test('a correct suspect without the corroborating reason is not a correct conclusion', () => {
  assert.equal(evaluate(answer('guard', 'door-sound')).correct, false);
  assert.equal(evaluate(answer('maintenance', 'manual-station')).correct, false);
  assert.equal(evaluate(selectSuspect(initialState(), 'guard')).complete, false);
  assert.equal(evaluate(selectReason(initialState(), 'manual-station')).complete, false);
  assert.equal(evaluate(initialState()).complete, false);
});

test('every voice-reading permutation preserves the answer and bounded unique read list', () => {
  for (const order of permutations(VOICE_IDS)) {
    let state = answer();
    for (const id of order) state = selectVoice(state, id);
    assert.equal(validateState(state), true);
    assert.equal(state.readVoices.length, 3);
    assert.deepEqual([...state.readVoices].sort(), [...VOICE_IDS].sort());
    assert.equal(evaluate(state).correct, true);
    for (let i = 0; i < 150; i++) state = selectVoice(state, order[i % 3]);
    assert.equal(state.readVoices.length, 3);
    assert.equal(evaluate(state).correct, true);
    assert.equal(state.suspect, 'guard');
    assert.equal(state.reason, 'manual-station');
  }
});

test('domain operations are immutable and rejection does not mutate input', () => {
  const state = initialState();
  const before = clone(state);
  Object.freeze(state.readVoices); Object.freeze(state);
  for (const next of [selectVoice(state, 'visitor'), selectSuspect(state, 'guard'), selectReason(state, 'manual-station')]) {
    assert.notEqual(next, state);
    assert.notEqual(next.readVoices, state.readVoices);
    assert.equal(validateState(next), true);
  }
  assert.throws(() => selectVoice(state, 'intruder'), RangeError);
  assert.throws(() => selectSuspect(state, 'intruder'), RangeError);
  assert.throws(() => selectReason(state, 'intruder'), RangeError);
  assert.throws(() => selectVoice(state, null), RangeError);
  assert.deepEqual(state, before);
  assert.equal(selectReason(answer(), null).reason, null);
  assert.equal(selectSuspect(answer(), null).suspect, null);
});

test('malformed saves, future schema, unknown fields and duplicate identifiers are rejected', () => {
  const bad = [null, undefined, 4, 'state', [], {}, {schemaVersion: 1},
    {...initialState(), schemaVersion: 0}, {...initialState(), schemaVersion: 2},
    {...initialState(), schemaVersion: '1'}, {...initialState(), schemaVersion: NaN},
    {...initialState(), futureFeature: true}, {...initialState(), activeVoice: 'intruder'},
    {...initialState(), activeVoice: null}, {...initialState(), readVoices: null},
    {...initialState(), readVoices: []}, {...initialState(), readVoices: ['guard', 'guard']},
    {...initialState(), readVoices: ['visitor']}, {...initialState(), readVoices: ['guard', 'future']},
    {...initialState(), readVoices: ['guard', null]},
    {...initialState(), readVoices: ['guard', 'visitor', 'maintenance', 'guard']},
    {...initialState(), suspect: []}, {...initialState(), suspect: 'future'},
    {...initialState(), reason: false}, {...initialState(), reason: 'future'},
    {...initialState(), readVoices: ['guard', , 'visitor']},
  ];
  const missing = initialState(); delete missing.reason; bad.push(missing);
  for (const state of bad) {
    assert.equal(validateState(state), false, `Unexpected valid save: ${JSON.stringify(state)}`);
    assert.equal(canSubmit(state), false);
    assert.throws(() => evaluate(state), TypeError);
    assert.throws(() => selectVoice(state, 'guard'), TypeError);
  }
});

// A tiny source-level DOM contract stub; this is not a browser/rendered accessibility test.
class StubNode {
  constructor(tag, text = null, cls = '') {
    this.tag = tag; this.text = text ?? ''; this.className = cls;
    this.children = []; this.attributes = {}; this.dataset = {}; this.events = {};
    this.disabled = false;
  }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(key, value) { this.attributes[key] = value; }
  addEventListener(type, fn) { this.events[type] = fn; }
  querySelector(tag) { return walk(this).find(node => node.tag === tag) || null; }
}
function walk(node) { return [node, ...node.children.filter(child => child instanceof StubNode).flatMap(walk)]; }
function words(node) { return walk(node).map(item => item.text).join('\n'); }
const sourceURL = new URL('../raven/late-night/microcases/floor-13.js', import.meta.url);
const source = await readFile(sourceURL, 'utf8');
let config;
const helperElement = (tag, text, cls) => new StubNode(tag, text, cls);
vm.runInNewContext(source.replace(/^import .*;\n/gm, ''), {
  ...rules,
  mountMicrocase: value => { config = value; },
  element: helperElement,
  action: (text, fn, cls) => { const button = helperElement('button', text, cls); button.events.click = fn; return button; },
  group: (cls, ...children) => { const div = helperElement('div', null, cls); div.append(...children); return div; },
  sceneImage: (id, caption) => { const figure = helperElement('figure'); figure.append(helperElement('img'), helperElement('figcaption', caption)); return figure; },
});

function render(state = initialState(), lang = 'en', finished = false) {
  const ctx = {
    root: helperElement('div'), state, lang, finished,
    t: (ar, en) => lang === 'ar' ? ar : en,
    url: path => path,
    updates: [], results: [],
    update(next, focusKey) { assert.equal(validateState(next), true); this.updates.push([next, focusKey]); },
    finish(result) { this.results.push(result); },
  };
  const cleanup = config.render(ctx);
  assert.equal(typeof cleanup, 'function'); cleanup();
  return {ctx, nodes: walk(ctx.root)};
}

test('common contract configuration and bilingual authoritative clues are present', () => {
  assert.equal(config.id, 'floor-13');
  assert.equal(config.initialState, initialState);
  assert.equal(config.validateState, validateState);
  assert.equal(config.hints.length, 3);
  for (const hint of config.hints) assert.equal(hint.length, 2);
  for (const lang of ['ar', 'en']) {
    const {ctx, nodes} = render(initialState(), lang);
    const text = words(ctx.root);
    for (const fact of ['R1', 'M2', 'K-R1', 'K-M2', 'HOLD', '23:42:16', '230']) assert.ok(text.includes(fact));
    assert.match(text, lang === 'ar' ? /لا ملفات صوتية ولا تسجيلات/ : /not audio files or recordings/);
    assert.match(text, lang === 'ar' ? /لا توجد نسخ/ : /no copies/);
    assert.equal(nodes.filter(node => node.tag === 'input').length, 7);
    assert.equal(nodes.filter(node => node.tag === 'table').length, 1);
    assert.equal(nodes.find(node => node.dataset.focusKey === 'f13-submit').disabled, true);
    for (const input of nodes.filter(node => node.tag === 'input')) {
      assert.equal(input.type, 'radio');
      assert.ok(nodes.some(node => node.tag === 'label' && node.htmlFor === input.id));
      assert.ok(input.dataset.focusKey);
    }
    const ids = nodes.map(node => node.id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test('voice buttons preserve selection, use focus keys and update full validated state', () => {
  const {ctx, nodes} = render(answer());
  nodes.find(node => node.dataset.focusKey === 'f13-line-visitor').events.click();
  assert.equal(ctx.updates.length, 1);
  const [next, focusKey] = ctx.updates[0];
  assert.equal(next.activeVoice, 'visitor');
  assert.equal(next.suspect, 'guard'); assert.equal(next.reason, 'manual-station');
  assert.equal(focusKey, 'f13-line-visitor');
  const {nodes: nextNodes} = render(next, 'ar');
  assert.equal(nextNodes.find(node => node.id === 'f13-suspect-guard').checked, true);
  assert.equal(nextNodes.find(node => node.id === 'f13-reason-manual-station').checked, true);
});

test('radio change and conclusion handlers use the deterministic rules', () => {
  const {ctx, nodes} = render(initialState());
  const input = nodes.find(node => node.id === 'f13-suspect-maintenance');
  input.checked = true; input.events.change();
  assert.equal(ctx.updates[0][0].suspect, 'maintenance');
  assert.equal(ctx.updates[0][1], input.id);
  for (const [state, correct] of [[answer(), true], [answer('visitor'), false]]) {
    const rendered = render(state);
    const submit = rendered.nodes.find(node => node.dataset.focusKey === 'f13-submit');
    assert.equal(submit.disabled, false);
    submit.events.click();
    assert.equal(rendered.ctx.results.length, 1);
    assert.equal(rendered.ctx.results[0].correct, correct);
    assert.equal(rendered.ctx.results[0].explanation.length, 2);
  }
  nodes.find(node => node.dataset.focusKey === 'f13-submit').events.click();
  assert.equal(ctx.results.length, 0);
});

test('finished state shows all three statements, locks edits and cannot submit again', () => {
  const {ctx, nodes} = render(answer(), 'en', true);
  assert.equal(nodes.filter(node => node.tag === 'article').length, 3);
  assert.ok(nodes.filter(node => node.tag === 'fieldset').every(node => node.disabled));
  assert.equal(nodes.some(node => node.dataset.focusKey?.startsWith('f13-line-')), false);
  const submit = nodes.find(node => node.dataset.focusKey === 'f13-submit');
  assert.equal(submit.disabled, true); submit.events.click();
  const radio = nodes.find(node => node.tag === 'input');
  radio.checked = true; radio.events.change();
  assert.equal(ctx.results.length, 0); assert.equal(ctx.updates.length, 0);
  assert.match(words(ctx.root), /Maintenance/); assert.match(words(ctx.root), /Visitor/);
});

test('source entry and styles respect scoped ownership, no audio, no timers and reduced motion', async () => {
  const html = await readFile(new URL('../raven/late-night/floor-13.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../raven/late-night/microcases/floor-13.css', import.meta.url), 'utf8');
  assert.match(html, /lang="ar" dir="rtl"/);
  assert.match(html, /data-activity="floor-13"/);
  for (const file of ['boot.js', 'night-shell.css', 'microcases/games.css', 'microcases/floor-13.css', 'microcases/floor-13.js']) assert.ok(html.includes(file));
  assert.match(source, /sceneImage\('floor-13'/);
  assert.doesNotMatch(source, /innerHTML|localStorage|savePiece|setInterval|setTimeout|fetch\(|new Audio|scrollIntoView/);
  assert.match(css, /\.mc-floor-13/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /max-width: 760px/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /focus-visible/);
});
