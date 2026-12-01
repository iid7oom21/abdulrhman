import {mount, element as el, action} from '../night-shell.js';
import {download} from '../night-store.js';
import {beats, clock, ways, options, sayable, validPlan, validDraft, playScene, expiring, recordWay} from './held-rules.js';
import * as S from './held-script.js';

const activity = 'nightshift-held', type = 'held-scene';
let choices = {}, found = [], view = 'board', step = 0, kept = false, savedId = null;
let status = null, brokenDraft = false, missingPiece = false, initialised = false, importRequest = 0;

const plan = () => ({version:1, choices:{...choices}});
const complete = () => beats.every(beat => sayable(beat, choices[beat]));
function control(text, handler, key, value = '', cls = '') {
  const button = action(text, handler, cls);
  button.dataset[key] = value;
  return button;
}
function thumbnail(img) {
  if (!img.isConnected || !img.complete || !img.naturalWidth) return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 180;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return canvas.toDataURL('image/jpeg', .72);
  } catch { return null; }
}

mount({id:activity, title:S.title, intro:S.intro, render(ui) {
  const {t, root} = ui;
  const number = n => new Intl.NumberFormat(ui.lang === 'ar' ? 'ar-u-nu-arab' : 'en').format(n);
  const quoted = text => ui.lang === 'ar' ? '«' + text + '»' : '“' + text + '”';
  if (!initialised) {
    initialised = true;
    if (new URL(location.href).searchParams.has('piece')) {
      if (validPlan(ui.editData)) {
        choices = {...ui.editData.choices}; view = 'result'; kept = true;
      } else missingPiece = true;
    }
    let failedRead = false;
    const noteFailure = event => { if (event.detail?.reason === 'read') failedRead = true; };
    window.addEventListener('night:storage', noteFailure);
    const stored = ui.load();
    window.removeEventListener('night:storage', noteFailure);
    if (validDraft(stored)) {
      found = [...stored.found];
      if (view === 'board') choices = {...stored.choices};
    } else if (stored !== null || failedRead) brokenDraft = true;
  }

  // An unreadable draft is replaced by the first confirmed save.
  function persist() {
    const data = {version:1, choices:{...choices}, found:[...found]};
    const stored = brokenDraft ? ui.replaceDraft(data) : ui.save(data);
    if (stored) brokenDraft = false;
    return stored;
  }
  function still(key, time) {
    const spec = S.stills[key], figure = el('figure', null, 'seat-photo held-photo');
    const img = el('img'), caption = el('figcaption', time), description = t(...spec.description);
    const url = new URL(spec.file, import.meta.url);
    caption.dir = 'ltr';
    img.alt = description; img.width = spec.width; img.height = spec.height; img.decoding = 'async';
    const fallback = el('span', description);
    const retry = control(t(...S.labels.retry), () => {
      const next = new URL(url);
      next.searchParams.set('retry', String(Date.now()));
      figure.classList.remove('is-missing');
      figure.replaceChildren(img, caption);
      img.src = next.href;
    }, 'retry');
    img.onerror = () => { figure.classList.add('is-missing'); figure.replaceChildren(fallback, retry, caption); };
    figure.append(img, caption);
    img.src = url.href;
    return {figure, img};
  }
  function frame(name, extra = {}) {
    const reader = el('article', null, 'seat-reader held-reader');
    reader.dataset.view = name;
    Object.assign(reader.dataset, extra);
    return reader;
  }
  function statusLine() {
    const message = el('p', status ? t(...status) : '', 'seat-status held-status');
    message.setAttribute('role', 'status');
    message.dataset.status = '';
    return message;
  }
  function say(message, text) {
    status = text;
    message.textContent = text ? t(...text) : '';
  }
  function paint(focus) {
    const reader = view === 'board' ? board() : view === 'play' ? playback() : result();
    root.replaceChildren(reader);
    if (focus) root.querySelector(focus)?.focus();
  }
  function revise() {
    view = 'board'; status = null;
    paint('[data-view=board] h2');
  }
  function reset() {
    choices = {}; kept = false; view = 'board'; status = null; missingPiece = false;
    persist();
    paint('[data-view=board] h2');
  }
  const speaker = by => by === 'both' ? ['بدر ونوال', 'Badr and Nawal'] : S.names[by];

  function board() {
    const reader = frame('board'), {figure} = still('seat', clock.window + '–' + clock.last);
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...S.labels.board));
    heading.tabIndex = -1;
    body.append(heading);
    const message = statusLine();
    if (missingPiece) body.append(el('p', t(...S.labels.missingPiece), 'seat-status'));
    if (brokenDraft) body.append(el('p', t(...S.labels.brokenDraft), 'seat-status'));
    for (const row of S.setting) body.append(el('p', t(...row)));
    body.append(el('p', t(...S.brief), 'held-brief'));
    const list = el('ol', null, 'held-beats');
    for (const beat of beats) {
      const scene = S.scenes[beat], item = el('li', null, 'held-beat');
      item.dataset.beat = beat;
      const head = el('h3'), time = el('time', clock[beat]);
      time.dir = 'ltr';
      head.append(time, document.createTextNode(' ' + t(...scene.title)));
      const prompt = el('p', t(...scene.prompt), 'held-prompt');
      prompt.id = 'held-prompt-' + beat;
      const group = el('div', null, 'held-options');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', prompt.id);
      for (const id of options[beat]) {
        const button = el('button', null, 'held-option');
        button.type = 'button';
        button.dataset.option = beat + ':' + id;
        button.append(el('span', t(...S.lines[beat][id].label), 'held-words'));
        if (sayable(beat, id)) {
          button.setAttribute('aria-pressed', String(choices[beat] === id));
          button.addEventListener('click', () => {
            if (choices[beat] !== id) {
              choices[beat] = id;
              if (kept) { kept = false; if (savedId) ui.clearSavedNotice(savedId); }
              persist();
            }
            missingPiece = false;
            for (const other of group.querySelectorAll('[aria-pressed]'))
              other.setAttribute('aria-pressed', String(other === button));
            say(message, null);
          });
        } else {
          // Visible and focusable, so the reason a line cannot be spoken can be read.
          button.classList.add('is-untrue');
          button.setAttribute('aria-disabled', 'true');
          button.append(el('span', t(...S.refusals[beat + ':' + id]), 'held-why'));
          button.addEventListener('click', () => say(message, S.refusals[beat + ':' + id]));
        }
        group.append(button);
      }
      item.append(head, el('p', t(...scene.context), 'held-context'), prompt, group);
      list.append(item);
    }
    body.append(list, message);
    const row = el('div', null, 'seat-row');
    row.append(control(t(...S.labels.play), () => {
      if (!complete()) return say(message, S.labels.incomplete);
      view = 'play'; step = 0; status = null;
      paint('[data-view=play] h2');
    }, 'play', '', 'night-cta'), control(t(...S.labels.reset), reset, 'reset'));
    body.append(row, files(message));
    reader.append(figure, body);
    return reader;
  }

  function playback() {
    const run = playScene(plan()), beat = beats[step], moment = run.steps[step], scene = S.scenes[beat];
    const reader = frame('play', {step:beat}), {figure} = still(scene.still, clock[beat]);
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...scene.title));
    heading.tabIndex = -1;
    body.append(el('p', S.labels.moment(number(step + 1), number(beats.length), t), 'held-progress'), heading,
      el('p', t(...scene.context), 'held-context'));
    const chosen = el('blockquote', null, 'held-line');
    chosen.dataset.chosen = beat + ':' + moment.id;
    chosen.append(el('span', t(...speaker(moment.by)), 'held-speaker'), el('span', t(...S.lines[beat][moment.id].label)));
    body.append(chosen, el('p', S.narrate(moment, run, t), 'held-narration'));
    if (moment.truth) body.append(el('p', '✓ ' + t(...S.reasons[moment.truth.claim]), 'held-truth'));
    const knows = el('p', null, 'held-belief');
    knows.dataset.belief = moment.belief;
    knows.append(el('span', t(...S.labels.knows) + ': '), el('strong', t(...S.beliefs[moment.belief])));
    body.append(knows);
    const last = step === beats.length - 1, row = el('div', null, 'seat-row');
    row.append(last
      ? control(t(...S.labels.result), () => {
        found = recordWay(found, run);
        view = 'result'; status = null;
        persist();
        paint('[data-view=result] h2');
      }, 'toResult', '', 'night-cta')
      : control(t(...S.labels.next), () => { step++; paint('[data-view=play] h2'); }, 'next', '', 'night-cta'),
    control(t(...S.labels.revise), revise, 'revise'));
    body.append(row);
    reader.append(figure, body);
    return reader;
  }

  function result() {
    const data = plan(), run = playScene(data);
    const reader = frame('result', {ending:run.ending, way:run.cleared?.way || 'none', seat:run.seat});
    const {figure, img} = still('house', '20:01');
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...S.endings[run.ending]));
    heading.tabIndex = -1;
    body.append(heading);
    for (const row of S.outcome(run, t)) body.append(el('p', row));
    const explain = el('section', null, 'seat-artifact held-explain');
    explain.append(el('h3', t(...S.labels.cleared)));
    for (const row of S.explanation(run, data, t)) explain.append(el('p', row));
    const checks = el('section', null, 'seat-artifact held-checks');
    checks.append(el('h3', t(...S.labels.checked)), el('p', t(...S.labels.checkedLead)));
    const list = el('ul');
    for (const moment of run.steps) {
      if (!moment.truth) continue;
      const line = S.lines[moment.beat][moment.id], item = el('li');
      item.dataset.check = moment.beat;
      const time = el('time', clock[moment.beat]);
      time.dir = 'ltr';
      item.append(time, el('span', t(...S.names[line.speaker]) + ': ' + quoted(t(...line.words))),
        el('span', '✓ ' + t(...S.reasons[moment.truth.claim]), 'held-truth'));
      list.append(item);
    }
    checks.append(list);
    for (const beat of expiring(data)) {
      const note = el('p', S.expiringNote(beat, data.choices[beat], t), 'held-expiring');
      note.dataset.expiring = beat;
      checks.append(note);
    }
    const tally = el('section', null, 'seat-artifact held-ways');
    tally.append(el('h3', t(...S.labels.ways)),
      el('p', found.length ? S.labels.found(number(found.length), number(ways.length), t) : t(...S.labels.noneFound)));
    if (found.length) {
      const names = el('ul');
      for (const way of found) {
        const item = el('li', t(...S.wayNames[way]));
        item.dataset.found = way;
        names.append(item);
      }
      tally.append(names);
      if (found.length > 1) tally.append(el('p', t(...S.labels.manyWays)));
    }
    const message = statusLine();
    body.append(explain, checks, tally, message);
    const keep = control(t(...(kept ? S.labels.kept : S.labels.keep)), () => {
      if (kept || !validPlan(data)) return;
      const piece = {title:t(...S.title) + ' · ' + t(...S.endings[run.ending]), type, data};
      const preview = thumbnail(img);
      if (preview) piece.thumbnail = preview;
      const item = ui.savePiece(piece);
      if (!item) return say(message, S.labels.keepFailed);
      kept = true; savedId = item.id;
      keep.disabled = true;
      keep.textContent = t(...S.labels.kept);
      say(message, null);
    }, 'keep', '', 'night-cta');
    keep.disabled = kept;
    const row = el('div', null, 'seat-row');
    row.append(keep, control(t(...S.labels.revise), revise, 'revise'), control(t(...S.labels.reset), reset, 'reset'));
    body.append(row, files(message));
    reader.append(figure, body);
    return reader;
  }

  // The portable file keeps the four choices; opening it replays the scene.
  function files(message) {
    const section = el('section', null, 'held-files');
    section.append(el('h3', t(...S.labels.files)));
    const row = el('div', null, 'held-file-row');
    if (view === 'result') {
      const exporter = control(t(...S.labels.export), async () => {
        try {
          const {portableWork} = await import('../work-file.js');
          const file = portableWork({activity, type, title:t(...S.title) + ' · ' + t(...S.endings[playScene(plan()).ending]), data:plan()});
          if (!file) throw new Error('settings');
          download('raven-held-seat.json', file);
          say(message, S.labels.exportDone);
        } catch {
          say(message, S.labels.exportFailed);
        }
      }, 'export');
      row.append(exporter);
    }
    const pick = el('div', null, 'held-pick'), picker = el('input'), label = el('label', t(...S.labels.import));
    picker.type = 'file'; picker.accept = '.json,application/json'; picker.id = 'held-import'; picker.dataset.import = '';
    label.htmlFor = picker.id;
    picker.addEventListener('change', async () => {
      const request = ++importRequest, file = picker.files?.[0];
      if (!file) return;
      picker.value = '';
      let piece = null;
      try {
        const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
        if (file.size <= MAX_FILE_BYTES) piece = readWork(await file.text());
      } catch { /* An unreadable file leaves the current scene in place. */ }
      if (request !== importRequest) return;
      if (piece?.activity !== activity || piece.type !== type || !validPlan(piece.data)) {
        status = S.labels.importFailed;
        if (message.isConnected) say(message, status); else paint();
        return;
      }
      choices = {...piece.data.choices}; kept = false; missingPiece = false; view = 'result'; status = S.labels.importDone;
      paint('[data-view=result] h2');
    });
    pick.append(label, picker);
    row.append(pick);
    section.append(row);
    return section;
  }

  paint();
  return () => { importRequest++; };
}});
