// Shared shell for the batch-2 RAVEN mystery games (6-10) in ./mystery-b2/.
// Uses the Late Night page shell (language toggle, header, footer) and its local draft store.
import {createCinema} from '../cinema.js';
import stories from './stories.js';
const cinema = createCinema(stories);

import {mount, element, action} from '../night-shell.js?v=polish-1';

export {element, action};

export function group(cls, ...children) {
  const node = element('div', null, cls);
  node.append(...children.filter(Boolean));
  return node;
}

export function button(text, fn, cls, key) {
  const b = action(text, fn, cls);
  if (key) b.dataset.focusKey = key;
  return b;
}

// Seeded generator so a saved run rebuilds the same puzzles after reload.
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randInt = (r, n) => Math.floor(r() * n);
export function shuffle(r, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(r, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const newSeed = () => (globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] || (Date.now() >>> 0)) >>> 0;

export const LEVELS = 3;
export const LEVEL_BASE = 100;
export const HINT_COST = 20;
export const MISTAKE_COST = 10;
export const levelScore = (hints, mistakes) => Math.max(10, LEVEL_BASE - HINT_COST * hints - MISTAKE_COST * mistakes);

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// config: {id, title, intro, rules:[[ar,en]...], maxHints, create(level, seed) -> puzzle,
//   fresh(puzzle) -> game state, valid(game, puzzle) -> bool, render(view), hint(game, puzzle, n) -> {game?, note},
//   settings?: {fresh(), valid(s), render(box, view)}  (kept across levels and reloads)}
export function startGame(config) {
  const maxHints = config.maxHints ?? 3;
  let run = null, ui = null, saved = null, focusKey = null, liveText = '';
  const puzzles = new Map();

  const puzzleFor = (level, seed) => {
    const key = level + ':' + seed;
    if (!puzzles.has(key)) puzzles.set(key, config.create(level, seed));
    return puzzles.get(key);
  };
  const freshRun = (settings) => {
    const seed = newSeed();
    return {v:1, seed, level:0, phase:'intro', scores:[], hints:0, mistakes:0, hintNotes:[], game:config.fresh(puzzleFor(0, seed)),
      settings: settings ?? (config.settings ? config.settings.fresh() : null)};
  };
  function validRun(value) {
    try {
      if (!value || typeof value !== 'object' || value.v !== 1) return false;
      if (!Number.isInteger(value.seed) || value.seed < 0) return false;
      if (!Number.isInteger(value.level) || value.level < 0 || value.level >= LEVELS) return false;
      if (!['intro','play','won','lost','done'].includes(value.phase)) return false;
      if (!Array.isArray(value.scores) || value.scores.length > LEVELS || !value.scores.every(n => Number.isInteger(n) && n >= 0 && n <= LEVEL_BASE)) return false;
      if (!Number.isInteger(value.hints) || value.hints < 0 || value.hints > maxHints) return false;
      if (!Number.isInteger(value.mistakes) || value.mistakes < 0 || value.mistakes > 99) return false;
      if (!Array.isArray(value.hintNotes)) return false;
      if (config.settings && !config.settings.valid(value.settings)) return false;
      return config.valid(value.game, puzzleFor(value.level, value.seed));
    } catch { return false; }
  }
  const clone = v => JSON.parse(JSON.stringify(v));
  function persist() { saved = ui.save(clone(run)) === true; }

  const fmt = (n, lang) => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en').format(n);

  function draw() {
    const {root, t, lang} = ui;
    root.replaceChildren();
    const wrap = group('my-game');
    wrap.dataset.game = config.id;
    wrap.dataset.phase = run.phase;
    wrap.dataset.level = String(run.level + 1);
    wrap.dataset.seed = String(run.seed);
    root.append(wrap);

    if (config.settings) {
      const box = group('my-settings');
      config.settings.render(box, {t, lang, settings: run.settings, phase: run.phase, fmt: n => fmt(n, lang),
        set(next, key) { run.settings = next; persist(); focusKey = key ?? null; redraw(); },
        announce(message) { liveText = message; root.querySelector('.my-live')?.replaceChildren(message); }});
      wrap.append(box);
    }

    if (run.phase === 'intro') {
      const card = group('my-intro');
      card.append(element('h2', t('طريقة اللعب', 'How to play')));
      const list = element('ul', null, 'my-rules');
      for (const rule of config.rules) list.append(element('li', t(...rule)));
      card.append(list);
      card.append(element('p', t('ثلاث مراحل تتصاعد في الصعوبة. كل تلميح يخصم ' + fmt(HINT_COST, 'ar') + ' نقطة، وكل محاولة خاطئة تخصم ' + fmt(MISTAKE_COST, 'ar') + '.',
        'Three levels of rising difficulty. Each hint costs ' + HINT_COST + ' points and each wrong attempt costs ' + MISTAKE_COST + '.'), 'my-note'));
      card.append(button(t('ابدأ اللعب', 'Start playing'), () => { run.phase = 'play'; liveText = ''; persist(); focusKey = 'my-stage'; redraw(); }, 'my-primary', 'my-start'));
      wrap.append(card);
    } else if (run.phase === 'done') {
      wrap.append(results(t, lang));
    } else {
      wrap.append(hud(t, lang));
      const stage = group('my-stage');
      stage.tabIndex = -1; stage.dataset.focusKey = 'my-stage';
      wrap.append(stage);
      const puzzle = puzzleFor(run.level, run.seed);
      const view = {
        root: stage, t, lang, puzzle, level: run.level, state: run.game, settings: run.settings,
        phase: run.phase, hints: run.hints, mistakes: run.mistakes, fmt: n => fmt(n, lang),
        reducedMotion: reducedMotion(),
        update(next, key, message) {
          if (run.phase !== 'play') return;
          run.game = next; if (message) liveText = message;
          persist(); focusKey = key ?? null; redraw();
        },
        setSettings(next) { run.settings = next; persist(); },
        mistake(next, key, message) {
          if (run.phase !== 'play') return;
          run.mistakes++;
          if (next) run.game = next;
          liveText = cinema.mistake(config.id, message || t('محاولة غير صحيحة.', 'Not quite right.'), t);
          persist(); focusKey = key ?? null; redraw();
        },
        win(next, message) {
          if (run.phase !== 'play') return;
          if (next) run.game = next;
          run.scores[run.level] = levelScore(run.hints, run.mistakes);
          run.phase = 'won';
          liveText = message || t('مرحلة مكتملة.', 'Level complete.');
          persist(); focusKey = 'my-next'; redraw();
        },
        lose(next, message) {
          if (run.phase !== 'play') return;
          if (next) run.game = next;
          run.scores[run.level] = 0;
          run.phase = 'lost';
          liveText = message || t('انتهت المحاولات في هذه المرحلة.', 'No attempts left in this level.');
          persist(); focusKey = 'my-next'; redraw();
        },
        announce(message) { liveText = message; const live = root.querySelector('.my-live'); if (live) live.textContent = message; },
      };
      config.render(view);
      if (run.hintNotes.length) {
        const notes = group('my-hints');
        notes.setAttribute('aria-label', t('التلميحات', 'Hints'));
        run.hintNotes.forEach((note, i) => notes.append(element('p', fmt(i + 1, lang) + '. ' + t(...note))));
        wrap.append(notes);
      }
      const controls = group('my-controls');
      if (run.phase === 'play') {
        const hint = button(run.hints < maxHints
          ? t('تلميح (−', 'Hint (−') + fmt(HINT_COST, lang) + ') · ' + fmt(run.hints, lang) + '/' + fmt(maxHints, lang)
          : t('لا مزيد من التلميحات', 'No more hints'), () => useHint(), '', 'my-hint');
        hint.disabled = run.hints >= maxHints;
        controls.append(hint);
      } else {
        controls.append(levelEnd(t, lang));
      }
      controls.append(button(t('جولة جديدة', 'New run'), () => confirmNew(), '', 'my-new'));
      wrap.append(controls);
    }

    const live = element('p', liveText, 'my-live');
    live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    wrap.append(live);
    const store = element('p', saved === false
      ? t('لم يتأكد الحفظ على هذا الجهاز؛ تقدر تكمل اللعب هنا.', 'Saving on this device was not confirmed; you can keep playing here.')
      : t('يُحفظ تقدمك محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Your progress is saved locally in this browser, on this device only.'), 'my-store');
    wrap.append(store);

    cinema.decorate(root, config.id, run, t);

    if (focusKey) {
      const target = [...root.querySelectorAll('[data-focus-key]')].find(n => n.dataset.focusKey === focusKey && !n.disabled);
      (target || root.querySelector('[data-focus-key="my-stage"]'))?.focus({preventScroll:true});
      focusKey = null;
    }
  }
  function redraw() { draw(); }

  function hud(t, lang) {
    const bar = group('my-hud');
    const total = run.scores.reduce((a, b) => a + (b || 0), 0);
    const items = [
      [t('المرحلة', 'Level'), fmt(run.level + 1, lang) + '/' + fmt(LEVELS, lang)],
      [t('النقاط', 'Score'), fmt(total, lang)],
      [t('أخطاء المرحلة', 'Level mistakes'), fmt(run.mistakes, lang)],
    ];
    for (const [label, value] of items) {
      const item = group('my-stat');
      item.append(element('span', label, 'my-stat-label'), element('strong', value));
      bar.append(item);
    }
    bar.setAttribute('aria-label', t('حالة الجولة', 'Run status'));
    return bar;
  }

  function levelEnd(t, lang) {
    const box = group('my-level-end');
    box.dataset.outcome = run.phase;
    const won = run.phase === 'won';
    box.append(element('h2', won ? t('أحسنت، المرحلة مكتملة.', 'Well done, level complete.') : t('لم تكتمل المرحلة.', 'Level not completed.')));
    box.append(element('p', t('نقاط هذه المرحلة: ', 'Points for this level: ') + fmt(run.scores[run.level] || 0, lang)));
    const last = run.level === LEVELS - 1;
    box.append(button(last ? t('اعرض النتيجة', 'Show results') : t('المرحلة التالية', 'Next level'), () => {
      if (last) { run.phase = 'done'; }
      else {
        run.level++; run.hints = 0; run.mistakes = 0; run.hintNotes = [];
        run.game = config.fresh(puzzleFor(run.level, run.seed));
        run.phase = 'play';
      }
      liveText = '';
      persist(); focusKey = last ? 'my-again' : 'my-stage'; redraw();
    }, 'my-primary', 'my-next'));
    return box;
  }

  function results(t, lang) {
    const box = group('my-results');
    box.tabIndex = -1; box.dataset.focusKey = 'my-again';
    const total = run.scores.reduce((a, b) => a + (b || 0), 0);
    const max = LEVELS * LEVEL_BASE;
    box.append(element('h2', t('النتيجة', 'Results')));
    const list = element('ol', null, 'my-score-list');
    for (let i = 0; i < LEVELS; i++) list.append(element('li', t('المرحلة ', 'Level ') + fmt(i + 1, lang) + ': ' + fmt(run.scores[i] || 0, lang)));
    box.append(list);
    box.append(element('p', t('المجموع: ', 'Total: ') + fmt(total, lang) + ' / ' + fmt(max, lang), 'my-total'));
    const rank = total >= max * 0.9 ? t('محقق بارع', 'Master investigator') : total >= max * 0.6 ? t('محقق يقظ', 'Sharp investigator') : t('محقق متدرّب', 'Trainee investigator');
    box.append(element('p', t('التقدير: ', 'Rank: ') + rank, 'my-rank'));
    box.append(button(t('جولة جديدة بألغاز جديدة', 'New run with new puzzles'), () => {
      run = freshRun(run.settings); run.phase = 'play'; liveText = ''; persist(); focusKey = 'my-stage'; redraw();
    }, 'my-primary', 'my-again'));
    return box;
  }

  function useHint() {
    if (run.phase !== 'play' || run.hints >= maxHints) return;
    const puzzle = puzzleFor(run.level, run.seed);
    const n = run.hints;
    const out = config.hint(clone(run.game), puzzle, n, run);
    if (!out) return;
    run.game = out.game ?? run.game;
    run.hintNotes.push(out.note);
    run.hints++;
    liveText = ui.t('تلميح: ', 'Hint: ') + ui.t(...out.note);
    persist(); focusKey = 'my-hint'; redraw();
  }

  let dialog = null;
  function confirmNew() {
    dialog?.remove();
    const t = ui.t;
    dialog = element('dialog', null, 'my-dialog');
    const h = element('h2', t('نبدأ جولة جديدة؟', 'Start a new run?'));
    h.id = 'my-dialog-title'; dialog.setAttribute('aria-labelledby', h.id);
    dialog.append(h, element('p', t('تُستبدل جولة هذه اللعبة فقط بألغاز جديدة.', 'Only this game’s run is replaced, with new puzzles.')));
    dialog.append(group('my-controls',
      button(t('احتفظ بالجولة', 'Keep this run'), () => dialog.close()),
      button(t('ابدأ من جديد', 'Start again'), () => { dialog.close(); run = freshRun(run.settings); run.phase = 'play'; liveText = ''; persist(); focusKey = 'my-stage'; redraw(); }, 'my-primary')));
    ui.root.append(dialog);
    dialog.showModal();
  }

  mount({id: config.id, title: config.title, intro: config.intro, render(context) {
    liveText = '';
    ui = context;
    if (!run) {
      const stored = ui.load();
      run = validRun(stored) ? clone(stored) : freshRun();
    }
    draw();
  }});
}
