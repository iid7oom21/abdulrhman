import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {
  REPORT, EVIDENCE, VERDICTS, HINTS, MISLEADING_IDS, SOLUTION_VERDICT,
  initialState, validateState, toggleParagraph, chooseVerdict, canSubmit, evaluate,
} from '../raven/late-night/microcases/lying-detective-rules.mjs';

const rulesUrl = new URL('../raven/late-night/microcases/lying-detective-rules.mjs', import.meta.url);
const scriptUrl = new URL('../raven/late-night/microcases/lying-detective.js', import.meta.url);
const htmlUrl = new URL('../raven/late-night/lying-detective.html', import.meta.url);
const cssUrl = new URL('../raven/late-night/microcases/lying-detective.css', import.meta.url);
const select = (ids, verdict = SOLUTION_VERDICT) => chooseVerdict(ids.reduce(toggleParagraph, initialState()), verdict);
const permutations = items => items.length === 0 ? [[]] : items.flatMap((item, index) =>
  permutations(items.filter((_, childIndex) => childIndex !== index)).map(rest => [item, ...rest]));

// DOM-only fixture: no browser, no screenshot, no network and no common.js dependency.
class FixtureNode {
  constructor(tag, text = null, cls = '') {
    this.tagName = tag;
    this.textContent = text ?? '';
    this.className = cls;
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.disabled = false;
    this.classList = {add: (...classes) => { this.className += ' ' + classes.join(' '); }};
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = [...children]; }
  setAttribute(key, value) { this.attributes[key] = String(value); }
  click() { if (!this.disabled) this.callback?.(); }
}
const helperSource = `
  const fixture = globalThis.__lyingDetectiveFixture;
  export function element(tag, text, cls) { return new fixture.Node(tag, text, cls); }
  export function group(cls, ...children) { const node = element('div', null, cls); node.append(...children); return node; }
  export function action(text, callback, cls) { const node = element('button', text, cls); node.callback = callback; return node; }
  export function sceneImage(id, caption) { return group('scene-image', element('img'), element('figcaption', caption)); }
  export function mountMicrocase(config) { fixture.config = config; }
`;
const dataUrl = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
let fixtureModule;
async function loadFixture() {
  if (fixtureModule) return fixtureModule;
  const source = await readFile(scriptUrl, 'utf8');
  globalThis.__lyingDetectiveFixture = {Node: FixtureNode};
  const transformed = source.replace("from './common.js'", `from '${dataUrl(helperSource)}'`)
    .replace("from './lying-detective-rules.mjs'", `from '${rulesUrl.href}'`);
  fixtureModule = await import(dataUrl(transformed));
  return fixtureModule;
}
function descendants(node) { return [node, ...node.children.flatMap(descendants)]; }
function controls(ctx) { return descendants(ctx.root).filter(node => node.tagName === 'button'); }
function control(ctx, focusKey) {
  const found = controls(ctx).find(node => node.dataset.focusKey === focusKey);
  assert.ok(found, `Missing control ${focusKey}`);
  return found;
}
function fixtureContext(render, lang = 'ar', state = initialState(), finished = false) {
  const ctx = {root: new FixtureNode('div'), lang, state, finished, updates: [], outcome: null};
  ctx.t = (ar, en) => ctx.lang === 'en' ? en : ar;
  ctx.paint = () => {
    ctx.root.replaceChildren();
    const priorDocument = globalThis.document;
    globalThis.document = {createTextNode: text => new FixtureNode('#text', text)};
    try { ctx.cleanup = render(ctx); } finally {
      if (priorDocument === undefined) delete globalThis.document; else globalThis.document = priorDocument;
    }
  };
  ctx.update = (next, focusKey) => {
    assert.equal(validateState(next), true);
    assert.notEqual(next, ctx.state);
    ctx.state = next;
    ctx.updates.push(focusKey);
    ctx.paint();
    assert.ok(control(ctx, focusKey), 'Focus restoration key survives repaint');
  };
  ctx.finish = result => {
    assert.equal(ctx.finished, false);
    ctx.finished = true;
    ctx.outcome = result;
    ctx.paint();
  };
  ctx.paint();
  return ctx;
}

test('fresh state is strict, independent, serializable and incomplete', () => {
  const a = initialState();
  const b = initialState();
  assert.ok(validateState(a));
  a.selected.push('p1');
  assert.deepEqual(b, {schemaVersion: 1, selected: [], verdict: null});
  assert.ok(validateState(JSON.parse(JSON.stringify(a))));
  assert.equal(canSubmit(b), false);
  assert.equal(evaluate(b).ready, false);
  assert.equal(evaluate(b).correct, false);
});

test('exactly eight bilingual single-sentence factual paragraphs and three independent contradictions', () => {
  assert.equal(REPORT.length, 8);
  assert.equal(new Set(REPORT.map(item => item.id)).size, 8);
  assert.equal(MISLEADING_IDS.length, 3);
  assert.equal(new Set(MISLEADING_IDS).size, 3);
  const evidenceIds = new Set(EVIDENCE.map(item => item.id));
  assert.equal(evidenceIds.size, EVIDENCE.length);
  for (const item of REPORT) {
    assert.ok(evidenceIds.has(item.evidenceId));
    for (const text of item.text) {
      assert.equal((text.match(/[.!?؟]/gu) ?? []).length, 1, item.id + ': exactly one sentence');
      assert.ok(text.endsWith('.'));
      assert.ok(text.length > 30);
    }
    assert.match(item.text[0], /[\u0600-\u06ff]/u);
    assert.match(item.text[1], /[A-Za-z]/u);
  }
  assert.deepEqual(MISLEADING_IDS.map(id => REPORT.find(item => item.id === id).evidenceId), ['power', 'keys', 'camera']);
  assert.equal(HINTS.length, 3);
  assert.ok(HINTS.every(hint => hint.length === 2 && hint.every(Boolean)));
});

test('all six selection-order permutations produce the same complete, correct verdict', () => {
  for (const order of permutations([...MISLEADING_IDS])) {
    const state = select(order);
    assert.ok(canSubmit(state));
    assert.ok(validateState(state));
    const result = evaluate(state);
    assert.equal(result.ready, true);
    assert.equal(result.correct, true);
    assert.match(result.explanation[0], /2 و4 و7/u);
    assert.match(result.explanation[1], /Paragraphs 2, 4 and 7/u);
    assert.match(result.explanation[1], /Only Salma|only Salma/u);
  }
});

test('every three-paragraph subset and verdict has exactly one successful combination', () => {
  let successful = 0;
  let checked = 0;
  for (let a = 0; a < REPORT.length; a++) {
    for (let b = a + 1; b < REPORT.length; b++) {
      for (let c = b + 1; c < REPORT.length; c++) {
        for (const verdict of VERDICTS) {
          const state = select([REPORT[a].id, REPORT[b].id, REPORT[c].id], verdict.id);
          const result = evaluate(state);
          assert.equal(result.ready, true);
          checked++;
          if (result.correct) successful++;
        }
      }
    }
  }
  assert.equal(checked, 168);
  assert.equal(successful, 1);
});

test('wrong paragraphs, wrong conclusion and incomplete submissions are deterministic', () => {
  assert.equal(evaluate(select(['p1', 'p2', 'p3'])).correct, false);
  assert.equal(evaluate(select([...MISLEADING_IDS], 'forced-entry')).correct, false);
  assert.equal(evaluate(select([...MISLEADING_IDS], 'never-present')).correct, false);
  const partial = chooseVerdict(toggleParagraph(initialState(), 'p2'), SOLUTION_VERDICT);
  assert.equal(canSubmit(partial), false);
  assert.equal(evaluate(partial).ready, false);
  const noVerdict = MISLEADING_IDS.reduce(toggleParagraph, initialState());
  assert.equal(canSubmit(noVerdict), false);
  const state = select([...MISLEADING_IDS]);
  assert.deepEqual(evaluate(state), evaluate(JSON.parse(JSON.stringify(state))));
});

test('three-selection resource cap, replacement and operations do not mutate state', () => {
  const state = select([...MISLEADING_IDS]);
  const snapshot = JSON.stringify(state);
  assert.equal(toggleParagraph(state, 'p8'), state);
  assert.equal(JSON.stringify(state), snapshot);
  const removed = toggleParagraph(state, 'p4');
  assert.deepEqual(removed.selected, ['p2', 'p7']);
  assert.equal(removed.verdict, SOLUTION_VERDICT);
  const changed = toggleParagraph(removed, 'p5');
  assert.deepEqual(changed.selected, ['p2', 'p7', 'p5']);
  assert.equal(evaluate(changed).correct, false);
  assert.equal(JSON.stringify(state), snapshot);
  assert.throws(() => toggleParagraph(state, 'p9'), RangeError);
  assert.throws(() => chooseVerdict(state, 'director-guilty'), RangeError);
});

test('malformed saves, duplicate IDs, excess selections and future schema are rejected', () => {
  const base = initialState();
  const malformed = [
    null, undefined, false, [], 'state', 1, new Date(),
    {}, {schemaVersion: 1}, {...base, schemaVersion: 2}, {...base, schemaVersion: '1'},
    {...base, extra: true}, {...base, selected: ['p2', 'p2']}, {...base, selected: ['p0']},
    {...base, selected: [1]}, {...base, selected: [null]}, {...base, selected: 'p2'},
    {...base, selected: ['p1', 'p2', 'p3', 'p4']}, {...base, selected: Array(2)},
    {...base, verdict: 'guilty'}, {...base, verdict: undefined}, {...base, verdict: []},
    Object.assign(Object.create({schemaVersion: 1}), {selected: [], verdict: null}),
    {...base, selected: Object.assign([], {extra: 1})},
    {...base, [Symbol('unknown')]: 1},
  ];
  for (const value of malformed) {
    assert.equal(validateState(value), false);
    assert.equal(canSubmit(value), false);
    assert.throws(() => evaluate(value), TypeError);
    assert.throws(() => toggleParagraph(value, 'p1'), TypeError);
    assert.throws(() => chooseVerdict(value, SOLUTION_VERDICT), TypeError);
  }
  assert.ok(validateState(Object.assign(Object.create(null), base)));
});

test('Arabic and English render have eight native toggles, all evidence and correct terminal flow', async () => {
  const {renderDetective} = await loadFixture();
  assert.equal(globalThis.__lyingDetectiveFixture.config.id, 'lying-detective');
  for (const lang of ['ar', 'en']) {
    const ctx = fixtureContext(renderDetective, lang);
    const reportControls = controls(ctx).filter(node => node.className === 'mc-ld-redact');
    assert.equal(reportControls.length, 8);
    assert.ok(reportControls.every(node => node.type === 'button' && node.attributes['aria-pressed'] === 'false'));
    assert.equal(descendants(ctx.root).filter(node => node.className === 'mc-ld-card').length, EVIDENCE.length);
    assert.equal(control(ctx, 'ld-submit').disabled, true);
    for (const id of MISLEADING_IDS) control(ctx, `ld-${id}`).click();
    assert.equal(ctx.state.selected.length, 3);
    assert.equal(control(ctx, 'ld-p1').disabled, true);
    assert.equal(control(ctx, 'ld-p2').disabled, false);
    assert.equal(control(ctx, 'ld-p2').attributes['aria-pressed'], 'true');
    control(ctx, 'ld-verdict-salma-only').click();
    assert.equal(control(ctx, 'ld-submit').disabled, false);
    control(ctx, 'ld-submit').click();
    assert.equal(ctx.finished, true);
    assert.equal(ctx.outcome.correct, true);
    assert.equal(ctx.outcome.explanation.length, 2);
    assert.ok(controls(ctx).every(node => node.disabled));
    assert.equal(descendants(ctx.root).filter(node => node.className === 'mc-ld-card').length, EVIDENCE.length);
    const snapshot = JSON.stringify(ctx.state);
    control(ctx, 'ld-p2').click();
    assert.equal(JSON.stringify(ctx.state), snapshot);
    assert.equal(typeof ctx.cleanup, 'function');
    ctx.cleanup();
  }
});

test('language repaint retains redactions and verdict; replacement restores focus keys', async () => {
  const {renderDetective} = await loadFixture();
  const ctx = fixtureContext(renderDetective);
  for (const id of MISLEADING_IDS) control(ctx, `ld-${id}`).click();
  control(ctx, 'ld-verdict-salma-only').click();
  const snapshot = JSON.stringify(ctx.state);
  ctx.lang = 'en';
  ctx.paint();
  assert.equal(JSON.stringify(ctx.state), snapshot);
  assert.equal(control(ctx, 'ld-p2').attributes['aria-pressed'], 'true');
  assert.match(control(ctx, 'ld-p2').textContent, /entire building/u);
  assert.equal(control(ctx, 'ld-verdict-salma-only').attributes['aria-pressed'], 'true');
  control(ctx, 'ld-p4').click();
  assert.equal(control(ctx, 'ld-p1').disabled, false);
  assert.equal(control(ctx, 'ld-submit').disabled, true);
  control(ctx, 'ld-p1').click();
  control(ctx, 'ld-submit').click();
  assert.equal(ctx.outcome.correct, false);
  assert.match(ctx.outcome.explanation[1], /not all selected paragraphs/u);
});

test('page wiring, scoped CSS and source accessibility guarantees', async () => {
  const [html, css, source] = await Promise.all([readFile(htmlUrl, 'utf8'), readFile(cssUrl, 'utf8'), readFile(scriptUrl, 'utf8')]);
  assert.match(html, /<html lang="ar" dir="rtl">/u);
  assert.match(html, /data-activity="lying-detective"/u);
  for (const path of ['./boot.js', './night-shell.css', './microcases/games.css', './microcases/lying-detective.css', './microcases/lying-detective.js']) assert.ok(html.includes(path));
  assert.match(html, /lang="en" dir="ltr"/u);
  assert.match(css, /prefers-reduced-motion/u);
  assert.match(css, /max-width: 760px/u);
  assert.match(css, /min-height: 44px/u);
  assert.match(css, /focus-visible/u);
  // Selector starts in every CSS rule remain owned, including nested media rules.
  const selectors = [...css.matchAll(/(?:^|\})\s*([^{}]+)\{/gu)].map(match => match[1].trim());
  assert.ok(selectors.filter(selector => !selector.startsWith('@') && !selector.startsWith('/*')).every(selector => selector.startsWith('.mc-lying-detective')));
  assert.match(source, /aria-pressed/u);
  assert.match(source, /aria-live/u);
  assert.doesNotMatch(source, /innerHTML|outerHTML|localStorage|savePiece|setInterval|setTimeout|scrollIntoView/u);
});
