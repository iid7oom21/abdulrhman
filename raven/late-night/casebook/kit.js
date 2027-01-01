import {createCinema} from '../cinema.js';
import stories from './stories.js';
const cinema = createCinema(stories);
// Shell for the batch-4 RAVEN mystery games (custody chain, last call, handless clock, negative, case of the night).
// Self-contained: uses only the Late Night page shell and its local draft store.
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
export const pick = (r, list) => list[randInt(r, list.length)];
export const newSeed = () => (globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] || (Date.now() >>> 0)) >>> 0;

export const LEVELS = 3;
export const LEVEL_BASE = 100;
export const HINT_COST = 20;
export const MISTAKE_COST = 10;
export const levelScore = (hints, mistakes) => Math.max(10, LEVEL_BASE - HINT_COST * hints - MISTAKE_COST * mistakes);

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// config: {id, title, intro, rules:[[ar,en]...], maxHints,
//   create(level, seed) -> puzzle, fresh(puzzle) -> game, valid(game, puzzle) -> bool,
//   render(view), hint(game, puzzle, n) -> {game?, note:[ar,en]},
//   levels?: number, nightly?: {today() -> {key, seed}, label(key, t) -> string}}
export function startGame(config) {
  const maxHints = config.maxHints ?? 3;
  const levels = config.levels ?? LEVELS;
  let run = null, ui = null, saved = null, focusKey = null, liveText = '', lastLang = '';
  const puzzles = new Map();

  const puzzleFor = (level, seed) => {
    const key = level + ':' + seed;
    if (!puzzles.has(key)) puzzles.set(key, config.create(level, seed));
    return puzzles.get(key);
  };
  function freshRun(seed = newSeed(), extra = {}) {
    return {v:1, seed, level:0, phase:'intro', scores:[], hints:0, mistakes:0, hintNotes:[],
      game:config.fresh(puzzleFor(0, seed)), ...extra};
  }
  function validRun(value) {
    try {
      if (!value || typeof value !== 'object' || value.v !== 1) return false;
      if (!Number.isInteger(value.seed) || value.seed < 0) return false;
      if (!Number.isInteger(value.level) || value.level < 0 || value.level >= levels) return false;
      if (!['intro','play','won','lost','done'].includes(value.phase)) return false;
      if (!Array.isArray(value.scores) || value.scores.length > levels || !value.scores.every(n => Number.isInteger(n) && n >= 0 && n <= LEVEL_BASE)) return false;
      if (!Number.isInteger(value.hints) || value.hints < 0 || value.hints > maxHints) return false;
      if (!Number.isInteger(value.mistakes) || value.mistakes < 0 || value.mistakes > 999) return false;
      if (!Array.isArray(value.hintNotes) || !value.hintNotes.every(n => Array.isArray(n) && n.length === 2)) return false;
      if (config.nightly && typeof value.night !== 'string') return false;
      return config.valid(value.game, puzzleFor(value.level, value.seed));
    } catch { return false; }
  }
  const clone = v => JSON.parse(JSON.stringify(v));
  function practiceRun() {
    const official = run?.practice ? run.official : run ? clone(run) : null;
    return freshRun(newSeed(), {night: config.nightly.today().key, practice:true, official: official || null});
  }
  function returnToOfficial() {
    const official = run?.practice ? run.official : null;
    if (official && validRun(official) && official.night === config.nightly.today().key) run = clone(official);
    else startFresh();
  }
  function persist() { saved = ui.save(clone(run)) === true; }
  const fmt = (n, lang) => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en').format(n);

  function startFresh() {
    if (config.nightly) {
      const today = config.nightly.today();
      run = freshRun(today.seed, {night: today.key, practice:false});
    } else run = freshRun();
  }

  function draw() {
    const {root, t, lang} = ui;
    root.replaceChildren();
    const wrap = group('b4-game');
    wrap.dataset.game = config.id;
    wrap.dataset.phase = run.phase;
    wrap.dataset.level = String(run.level + 1);
    wrap.dataset.seed = String(run.seed);
    if (config.nightly) { wrap.dataset.night = run.night; wrap.dataset.practice = String(!!run.practice); }
    root.append(wrap);

    if (config.nightly) wrap.append(nightBar(t));

    if (run.phase === 'intro') {
      const card = group('b4-intro');
      card.append(element('h2', t('طريقة اللعب', 'How to play')));
      const list = element('ul', null, 'b4-rules');
      for (const rule of config.rules) list.append(element('li', t(...rule)));
      card.append(list);
      card.append(element('p', t('كل تلميح يخصم ' + fmt(HINT_COST, 'ar') + ' نقطة، وكل محاولة خاطئة تخصم ' + fmt(MISTAKE_COST, 'ar') + ' نقاط.',
        'Each hint costs ' + HINT_COST + ' points and each wrong attempt costs ' + MISTAKE_COST + ' points.'), 'b4-note'));
      card.append(button(t('ابدأ اللعب', 'Start playing'), () => { run.phase = 'play'; liveText = ''; persist(); focusKey = 'b4-stage'; redraw(); }, 'b4-primary', 'b4-start'));
      wrap.append(card);
    } else if (run.phase === 'done') {
      wrap.append(results(t, lang));
    } else {
      wrap.append(hud(t, lang));
      const stage = group('b4-stage');
      stage.tabIndex = -1; stage.dataset.focusKey = 'b4-stage';
      wrap.append(stage);
      const puzzle = puzzleFor(run.level, run.seed);
      const view = {
        root: stage, t, lang, puzzle, level: run.level, state: run.game,
        phase: run.phase, hints: run.hints, mistakes: run.mistakes, fmt: n => fmt(n, lang),
        reducedMotion: reducedMotion(), run,
        update(next, key, message) {
          if (run.phase !== 'play') return;
          run.game = next; if (message) liveText = message;
          persist(); focusKey = key ?? null; redraw();
        },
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
          persist(); focusKey = 'b4-next'; redraw();
        },
        lose(next, message) {
          if (run.phase !== 'play') return;
          if (next) run.game = next;
          run.scores[run.level] = 0;
          run.phase = 'lost';
          liveText = message || t('انتهت المحاولات في هذه المرحلة.', 'No attempts left in this level.');
          persist(); focusKey = 'b4-next'; redraw();
        },
        announce(message) { liveText = message; wrap.querySelector('.b4-live').textContent = message; },
      };
      config.render(view);
      if (run.hintNotes.length) {
        const notes = group('b4-hints');
        notes.setAttribute('aria-label', t('التلميحات', 'Hints'));
        run.hintNotes.forEach((note, i) => notes.append(element('p', fmt(i + 1, lang) + '. ' + t(...note))));
        wrap.append(notes);
      }
      const controls = group('b4-controls');
      if (run.phase === 'play') {
        const hint = button(run.hints < maxHints
          ? t('تلميح (−', 'Hint (−') + fmt(HINT_COST, lang) + ') · ' + fmt(run.hints, lang) + '/' + fmt(maxHints, lang)
          : t('لا مزيد من التلميحات', 'No more hints'), () => useHint(), '', 'b4-hint');
        hint.disabled = run.hints >= maxHints;
        controls.append(hint);
      } else {
        controls.append(levelEnd(t, lang));
      }
      controls.append(button(t('إعادة هذه الجولة', 'Restart this run'), () => confirmNew(), '', 'b4-new'));
      wrap.append(controls);
    }

    const live = element('p', liveText, 'b4-live');
    live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    wrap.append(live);
    const store = element('p', saved === false
      ? t('لم يتأكد الحفظ على هذا الجهاز؛ تقدر تكمل اللعب هنا.', 'Saving on this device was not confirmed; you can keep playing here.')
      : t('يُحفظ تقدمك محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Your progress is saved locally in this browser, on this device only.'), 'b4-store');
    wrap.append(store);

    cinema.decorate(root, config.id, run, t);

    if (focusKey) {
      const target = [...root.querySelectorAll('[data-focus-key]')].find(n => n.dataset.focusKey === focusKey && !n.disabled);
      (target || root.querySelector('[data-focus-key="b4-stage"]'))?.focus({preventScroll:true});
      focusKey = null;
    }
  }
  const redraw = () => draw();

  function nightBar(t) {
    const bar = group('b4-night');
    const today = config.nightly.today();
    const stale = !run.practice && run.night !== today.key;
    bar.append(element('p', run.practice
      ? t('جولة تدريب مولّدة · قضية الليلة الرسمية: ', 'Generated practice round · tonight’s official case: ') + config.nightly.label(today.key, t)
      : t('قضية الليلة الرسمية · ', 'Official case of the night · ') + config.nightly.label(run.night, t), 'b4-night-label'));
    if (stale) {
      bar.append(element('p', t('بدأت ليلة جديدة بتوقيت الرياض، وصارت هناك قضية جديدة.', 'A new night has started on Riyadh time, with a new case.'), 'b4-note'));
      bar.append(button(t('افتح قضية الليلة الجديدة', 'Open the new case of the night'), () => { startFresh(); persist(); redraw(); }, 'b4-primary', 'b4-tonight'));
    }
    const controls = group('b4-controls');
    if (run.practice) controls.append(button(t('ارجع لقضية الليلة', 'Back to tonight’s case'), () => { returnToOfficial(); persist(); redraw(); }, '', 'b4-tonight'));
    else controls.append(button(t('جولة تدريب جديدة', 'New practice round'), () => {
      run = practiceRun(); run.phase = 'play'; liveText = ''; persist(); focusKey = 'b4-stage'; redraw();
    }, '', 'b4-practice'));
    bar.append(controls);
    return bar;
  }

  function hud(t, lang) {
    const bar = group('b4-hud');
    const total = run.scores.reduce((a, b) => a + (b || 0), 0);
    const items = [
      [levels > 1 ? t('المرحلة', 'Level') : t('القضية', 'Case'), levels > 1 ? fmt(run.level + 1, lang) + '/' + fmt(levels, lang) : fmt(1, lang)],
      [t('النقاط', 'Score'), fmt(total, lang)],
      [t('الأخطاء', 'Mistakes'), fmt(run.mistakes, lang)],
    ];
    for (const [label, value] of items) {
      const item = group('b4-stat');
      item.append(element('span', label, 'b4-stat-label'), element('strong', value));
      bar.append(item);
    }
    bar.setAttribute('aria-label', t('حالة الجولة', 'Run status'));
    return bar;
  }

  function levelEnd(t, lang) {
    const box = group('b4-level-end');
    box.dataset.outcome = run.phase;
    const won = run.phase === 'won';
    box.append(element('h2', won ? t('أحسنت، اكتملت المرحلة.', 'Well done, level complete.') : t('لم تكتمل المرحلة.', 'Level not completed.')));
    box.append(element('p', t('نقاط هذه المرحلة: ', 'Points for this level: ') + fmt(run.scores[run.level] || 0, lang)));
    if (config.explain) {
      const text = config.explain(puzzleFor(run.level, run.seed), run.game, t, lang);
      if (text) box.append(element('p', text, 'b4-explain'));
    }
    const last = run.level === levels - 1;
    box.append(button(last ? t('اعرض النتيجة', 'Show results') : t('المرحلة التالية', 'Next level'), () => {
      if (last) run.phase = 'done';
      else {
        run.level++; run.hints = 0; run.mistakes = 0; run.hintNotes = [];
        run.game = config.fresh(puzzleFor(run.level, run.seed));
        run.phase = 'play';
      }
      liveText = '';
      persist(); focusKey = last ? 'b4-results' : 'b4-stage'; redraw();
    }, 'b4-primary', 'b4-next'));
    return box;
  }

  function results(t, lang) {
    const box = group('b4-results');
    box.tabIndex = -1; box.dataset.focusKey = 'b4-results';
    const total = run.scores.reduce((a, b) => a + (b || 0), 0);
    const max = levels * LEVEL_BASE;
    box.append(element('h2', t('النتيجة', 'Results')));
    if (levels > 1) {
      const list = element('ol', null, 'b4-score-list');
      for (let i = 0; i < levels; i++) list.append(element('li', t('المرحلة ', 'Level ') + fmt(i + 1, lang) + ': ' + fmt(run.scores[i] || 0, lang)));
      box.append(list);
    }
    box.append(element('p', t('المجموع: ', 'Total: ') + fmt(total, lang) + ' / ' + fmt(max, lang), 'b4-total'));
    const rank = total >= max * 0.9 ? t('محقق بارع', 'Master investigator') : total >= max * 0.6 ? t('محقق يقظ', 'Sharp investigator') : t('محقق متدرّب', 'Trainee investigator');
    box.append(element('p', t('التقدير: ', 'Rank: ') + rank, 'b4-rank'));
    box.append(button(config.nightly ? t('جولة تدريب جديدة', 'New practice round') : t('جولة جديدة بألغاز جديدة', 'New run with new puzzles'), () => {
      if (config.nightly) run = practiceRun();
      else run = freshRun();
      run.phase = 'play'; liveText = ''; persist(); focusKey = 'b4-stage'; redraw();
    }, 'b4-primary', 'b4-again'));
    return box;
  }

  function useHint() {
    if (run.phase !== 'play' || run.hints >= maxHints) return;
    const puzzle = puzzleFor(run.level, run.seed);
    const out = config.hint(clone(run.game), puzzle, run.hints, run);
    if (!out) return;
    run.game = out.game ?? run.game;
    run.hintNotes.push(out.note);
    run.hints++;
    if (out.win) {
      run.game.solved = true;
      run.scores[run.level] = levelScore(run.hints, run.mistakes);
      run.phase = 'won';
    }
    liveText = ui.t('تلميح: ', 'Hint: ') + ui.t(...out.note);
    persist(); focusKey = run.phase === 'play' ? 'b4-hint' : 'b4-next'; redraw();
  }

  let dialog = null;
  function confirmNew() {
    dialog?.remove();
    const t = ui.t;
    dialog = element('dialog', null, 'b4-dialog');
    const h = element('h2', t('نعيد هذه الجولة؟', 'Restart this run?'));
    h.id = 'b4-dialog-title'; dialog.setAttribute('aria-labelledby', h.id);
    dialog.append(h, element('p', t('تُستبدل جولة هذه اللعبة فقط.', 'Only this game’s run is replaced.')));
    dialog.append(group('b4-controls',
      button(t('احتفظ بالجولة', 'Keep this run'), () => dialog.close()),
      button(t('ابدأ من جديد', 'Start again'), () => {
        dialog.close();
        if (config.nightly && !run.practice) { startFresh(); }
        else if (config.nightly) run = practiceRun();
        else run = freshRun();
        run.phase = 'play'; liveText = ''; persist(); focusKey = 'b4-stage'; redraw();
      }, 'b4-primary')));
    ui.root.append(dialog);
    dialog.showModal();
  }

  mount({id: config.id, title: config.title, intro: config.intro, render(context) {
    ui = context;
    if (!run) {
      const stored = ui.load();
      if (validRun(stored)) run = clone(stored);
      else startFresh();
      if (config.nightly && !run.practice && run.night !== config.nightly.today().key && run.phase === 'intro') startFresh();
      if (config.nightly) {
        const checkNight = () => {
          if (!ui) return;
          const key = config.nightly.today().key;
          if (key === lastNight) return;
          lastNight = key;
          if (!dialog?.open) {
            const focused = document.activeElement?.dataset?.focusKey;
            if (focused) focusKey = focused;
            draw();
          }
        };
        let lastNight = config.nightly.today().key;
        setInterval(checkNight, 30000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) checkNight(); });
      }
    }
    if (lastLang && lastLang !== context.lang) liveText = '';
    lastLang = context.lang;
    draw();
  }});
}
