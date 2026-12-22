import {mount, element as el, action} from '../night-shell.js';
import {download} from '../night-store.js';
import {timeline, briefs, validPlan, validDraft, playPath, recordBriefs} from './gift-rules.js';
import * as S from './gift-script.js';

const activity = 'nightshift-gift', type = 'gift-path';
const clock = {board:'22:50', handovers:['23:10', '23:25'], result:'23:40'};
let first = null, chosen = [], told = false, found = [], view = 'board', step = 0, kept = false, savedId = null;
let status = null, brokenDraft = false, missingPiece = false, initialised = false, importRequest = 0;

// Events are always kept oldest first, so the same choices make the same plan.
const plan = () => ({version:1, first, events:timeline.filter(id => chosen.includes(id)), told});
function adopt(data) { first = data.first; chosen = [...data.events]; told = data.told; }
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
        adopt(ui.editData); view = 'result'; kept = true;
      } else missingPiece = true;
    }
    let failedRead = false;
    const noteFailure = event => { if (event.detail?.reason === 'read') failedRead = true; };
    window.addEventListener('night:storage', noteFailure);
    const stored = ui.load();
    window.removeEventListener('night:storage', noteFailure);
    if (validDraft(stored)) {
      found = [...stored.found];
      if (view === 'board') adopt(stored);
    } else if (stored !== null || failedRead) brokenDraft = true;
  }

  // An unreadable draft is replaced by the first confirmed save.
  function persist() {
    const data = {...plan(), found:[...found]};
    const stored = brokenDraft ? ui.replaceDraft(data) : ui.save(data);
    if (stored) brokenDraft = false;
    return stored;
  }
  // Any change to what happened makes a kept path out of date.
  function changed() {
    if (kept) { kept = false; if (savedId) ui.clearSavedNotice(savedId); }
    missingPiece = false;
    persist();
  }
  function still(key, time) {
    const spec = S.stills[key], figure = el('figure', null, 'seat-photo gift-photo');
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
    const reader = el('article', null, 'seat-reader gift-reader');
    reader.dataset.view = name;
    Object.assign(reader.dataset, extra);
    return reader;
  }
  function statusLine() {
    const message = el('p', status ? t(...status) : '', 'seat-status gift-status');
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
    first = null; chosen = []; told = false; kept = false; view = 'board'; status = null; missingPiece = false;
    persist();
    paint('[data-view=board] h2');
  }
  function replay() {
    view = 'play'; step = 0; status = null;
    paint('[data-view=play] h2');
  }
  // Two buttons that behave as one choice; the pressed one is the current answer.
  function pair(id, heading, entries, isOn, choose, message) {
    const section = el('section', null, 'gift-choice'), head = el('h3', t(...heading));
    head.id = 'gift-' + id + '-head';
    const group = el('div', null, 'gift-options');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-labelledby', head.id);
    for (const [value, text] of entries) {
      const button = el('button', text, 'gift-option');
      button.type = 'button';
      button.dataset[id] = String(value);
      button.setAttribute('aria-pressed', String(isOn(value)));
      button.addEventListener('click', () => {
        if (!isOn(value)) { choose(value); changed(); }
        for (const other of group.querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === button));
        say(message, null);
      });
      group.append(button);
    }
    section.append(head, group);
    return section;
  }

  function board() {
    const reader = frame('board'), {figure} = still('shelf', clock.board);
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...S.labels.board));
    heading.tabIndex = -1;
    body.append(heading);
    const message = statusLine();
    if (missingPiece) body.append(el('p', t(...S.labels.missingPiece), 'seat-status'));
    if (brokenDraft) body.append(el('p', t(...S.labels.brokenDraft), 'seat-status'));
    for (const row of S.setting) body.append(el('p', t(...row)));
    body.append(el('p', t(...S.brief), 'gift-brief'));
    const past = el('section', null, 'gift-past'), pastHead = el('h3', t(...S.labels.past));
    pastHead.id = 'gift-past-head';
    const list = el('ul', null, 'gift-events');
    list.setAttribute('aria-labelledby', pastHead.id);
    for (const id of timeline) {
      const item = el('li'), button = el('button', t(...S.events[id]), 'gift-event');
      button.type = 'button';
      button.dataset.event = id;
      button.setAttribute('aria-pressed', String(chosen.includes(id)));
      button.addEventListener('click', () => {
        chosen = chosen.includes(id) ? chosen.filter(other => other !== id) : timeline.filter(other => other === id || chosen.includes(other));
        button.setAttribute('aria-pressed', String(chosen.includes(id)));
        changed();
        say(message, null);
      });
      item.append(button);
      list.append(item);
    }
    past.append(pastHead, el('p', t(...S.labels.pastHint), 'gift-hint'), list);
    const route = who => S.labels.route(t(...S.names[who]), t(...S.names[who === 'majid' ? 'afaf' : 'majid']), t);
    body.append(past,
      pair('first', S.labels.path, [['majid', route('majid')], ['afaf', route('afaf')]], value => first === value, value => { first = value; }, message),
      pair('told', S.labels.told, [[true, t(...S.labels.tell)], [false, t(...S.labels.silent)]], value => told === value, value => { told = value; }, message),
      message);
    const row = el('div', null, 'seat-row');
    row.append(control(t(...S.labels.play), () => {
      if (!first) return say(message, S.labels.pickFirst);
      replay();
    }, 'play', '', 'night-cta'), control(t(...S.labels.reset), reset, 'reset'));
    body.append(row, files(message));
    reader.append(figure, body);
    return reader;
  }

  function playback() {
    const run = playPath(plan()), moment = run.steps[step];
    const reader = frame('play', {step:String(step + 1), meaning:moment.meaning});
    const {figure} = still('counter', clock.handovers[step]);
    const body = el('div', null, 'seat-text'), heading = el('h2', S.pathStep(moment, t));
    heading.tabIndex = -1;
    body.append(el('p', S.labels.step(number(step + 1), number(run.steps.length), t), 'gift-progress'), heading);
    if (moment.why.length) {
      const context = el('section', null, 'gift-context'), list = el('ul');
      for (const row of moment.why) {
        const item = el('li', t(...S.events[row.id]));
        item.dataset.reason = row.id;
        list.append(item);
      }
      context.append(el('h3', t(...S.labels.between)), list);
      body.append(context);
    }
    const line = el('blockquote', null, 'gift-line');
    line.append(el('span', t(...S.names[moment.giver]), 'gift-speaker'), el('span', quoted(t(...S.said(moment)))));
    body.append(el('p', S.giving(moment, t), 'gift-narration'), line);
    if (step === 1) body.append(el('p', S.toldText(run, t), 'gift-told'));
    const meaning = el('p', null, 'gift-meaning');
    meaning.dataset.meaning = moment.meaning;
    meaning.append(el('span', S.understands(moment.receiver, t) + ': '), el('strong', S.meaningLabel(moment.meaning, t)));
    body.append(meaning, el('p', S.meaningLine(moment, t)));
    const also = S.alsoLine(moment, t);
    if (also) body.append(el('p', also, 'gift-also'));
    const last = step === run.steps.length - 1, row = el('div', null, 'seat-row');
    row.append(last
      ? control(t(...S.labels.toResult), () => {
        found = recordBriefs(found, run);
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
    const data = plan(), run = playPath(data), last = run.steps[1];
    const reader = frame('result', {meaning:last.meaning, changed:String(run.changed), first:data.first});
    const {figure, img} = still('windows', clock.result);
    const body = el('div', null, 'seat-text'), heading = el('h2', S.headline(run, t));
    heading.tabIndex = -1;
    body.append(heading);
    for (const row of S.knowledge(run, t)) body.append(el('p', row));
    const path = el('section', null, 'seat-artifact gift-path'), list = el('ol');
    run.steps.forEach((moment, i) => {
      const item = el('li'), text = el('div', null, 'gift-path-text');
      item.dataset.handover = String(i + 1);
      item.dataset.meaning = moment.meaning;
      text.append(el('strong', S.pathStep(moment, t) + ' · ' + S.meaningLabel(moment.meaning, t)), el('span', S.pathReason(moment, t), 'gift-note'));
      if (i === 1) text.append(el('span', S.toldNote(moment.told, t), 'gift-note'));
      item.append(el('span', number(i + 1), 'gift-num'), text);
      list.append(item);
    });
    path.append(el('h3', t(...S.labels.pathTitle)), list);
    const tally = el('section', null, 'seat-artifact gift-briefs'), goals = el('ul');
    tally.append(el('h3', t(...S.labels.briefs)), el('p', S.labels.found(number(found.length), number(briefs.length), t)));
    if (!run.met.length) tally.append(el('p', t(...S.labels.metNone)));
    for (const id of briefs) {
      const item = el('li'), now = run.met.includes(id), done = found.includes(id);
      item.dataset.brief = id;
      item.dataset.found = String(done);
      item.dataset.now = String(now);
      const note = now ? '✓ ' + t(...S.labels.thisPath) : done ? '✓ ' + t(...S.labels.earlier) : t(...S.labels.notYet);
      item.append(el('span', t(...S.briefText[id])), el('span', note, 'gift-note'));
      goals.append(item);
    }
    tally.append(goals);
    const message = statusLine();
    body.append(path, tally, message);
    const keep = control(t(...(kept ? S.labels.kept : S.labels.keep)), () => {
      if (kept || !validPlan(data)) return;
      const piece = {title:t(...S.title) + ' · ' + S.headline(run, t), type, data};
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
    row.append(keep, control(t(...S.labels.replay), replay, 'replay'), control(t(...S.labels.revise), revise, 'revise'),
      control(t(...S.labels.reset), reset, 'reset'));
    body.append(row, files(message));
    reader.append(figure, body);
    return reader;
  }

  // The portable file keeps the choices; opening it replays the path.
  function files(message) {
    const section = el('section', null, 'gift-files');
    section.append(el('h3', t(...S.labels.files)));
    const row = el('div', null, 'gift-file-row');
    if (view === 'result') {
      const exporter = control(t(...S.labels.export), async () => {
        try {
          const {portableWork} = await import('../work-file.js');
          const file = portableWork({activity, type, title:t(...S.title) + ' · ' + S.headline(playPath(plan()), t), data:plan()});
          if (!file) throw new Error('settings');
          download('raven-gift-path.json', file);
          say(message, S.labels.exportDone);
        } catch {
          say(message, S.labels.exportFailed);
        }
      }, 'export');
      row.append(exporter);
    }
    const pick = el('div', null, 'gift-pick'), picker = el('input'), label = el('label', t(...S.labels.import));
    picker.type = 'file'; picker.accept = '.json,application/json'; picker.id = 'gift-import'; picker.dataset.import = '';
    label.htmlFor = picker.id;
    picker.addEventListener('change', async () => {
      const request = ++importRequest, file = picker.files?.[0];
      if (!file) return;
      picker.value = '';
      let piece = null;
      try {
        const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
        if (file.size <= MAX_FILE_BYTES) piece = readWork(await file.text());
      } catch { /* An unreadable file leaves the current path in place. */ }
      if (request !== importRequest) return;
      if (piece?.activity !== activity || piece.type !== type || !validPlan(piece.data)) {
        status = S.labels.importFailed;
        if (message.isConnected) say(message, status); else paint();
        return;
      }
      adopt(piece.data); kept = false; missingPiece = false; view = 'result'; status = S.labels.importDone;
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
