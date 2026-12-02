import {mount, element as el, action} from '../night-shell.js';
import {download} from '../night-store.js';
import {rounds, clock, pacts, moves, gifts, finals, forced, pactRefusal, moveRefusal, giftRefusal, legal, replay,
  needsFinal, validPlan, validDraft, playNight} from './rivals-rules.js';
import * as S from './rivals-script.js';

const activity = 'nightshift-rivals', type = 'rivals-night';
const blank = () => ({pact:'none', fahad:null, rayya:null, gifts:[]});
let decisions = [], current = blank(), final = null, view = 'round', kept = false, savedId = null;
let status = null, brokenDraft = false, missingPiece = false, initialised = false, importRequest = 0;

const plan = () => ({version:1, rounds:decisions.map(d => structuredClone(d)), final});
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
// Where a night resumes: the next round to plan, the takings, or its result.
function settleView() {
  const run = replay(decisions);
  if (decisions.length < rounds.length) return 'round';
  return needsFinal(run.state) && final === null ? 'final' : 'result';
}

mount({id:activity, title:S.title, intro:S.intro, render(ui) {
  const {t, root} = ui;
  const number = n => new Intl.NumberFormat(ui.lang === 'ar' ? 'ar-u-nu-arab' : 'en').format(n);
  if (!initialised) {
    initialised = true;
    if (new URL(location.href).searchParams.has('piece')) {
      if (validPlan(ui.editData)) {
        decisions = structuredClone(ui.editData.rounds); final = ui.editData.final; view = 'result'; kept = true;
      } else missingPiece = true;
    }
    let failedRead = false;
    const noteFailure = event => { if (event.detail?.reason === 'read') failedRead = true; };
    window.addEventListener('night:storage', noteFailure);
    const stored = ui.load();
    window.removeEventListener('night:storage', noteFailure);
    if (validDraft(stored)) {
      if (!kept) { decisions = structuredClone(stored.rounds); final = stored.final; view = settleView(); }
    } else if (stored !== null || failedRead) brokenDraft = true;
  }

  function persist() {
    const data = {version:1, rounds:decisions.map(d => structuredClone(d)), final};
    const stored = brokenDraft ? ui.replaceDraft(data) : ui.save(data);
    if (stored) brokenDraft = false;
    return stored;
  }
  function changed() {
    if (kept) { kept = false; if (savedId) ui.clearSavedNotice(savedId); }
  }
  function still(key, time) {
    const spec = S.stills[key], figure = el('figure', null, 'seat-photo rivals-photo');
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
    const reader = el('article', null, 'seat-reader rivals-reader');
    reader.dataset.view = name;
    Object.assign(reader.dataset, extra);
    return reader;
  }
  function statusLine() {
    const message = el('p', status ? t(...status) : '', 'seat-status rivals-status');
    message.setAttribute('role', 'status');
    message.dataset.status = '';
    return message;
  }
  function say(message, text) {
    status = text;
    message.textContent = text ? t(...text) : '';
  }
  function paint(focus) {
    const reader = {round, review, final:takings, result}[view]();
    root.replaceChildren(reader);
    if (focus) root.querySelector(focus)?.focus();
  }
  function heading(text) {
    const h = el('h2', text);
    h.tabIndex = -1;
    return h;
  }
  function progress(state) {
    const box = el('section', null, 'rivals-progress');
    box.append(el('h3', t(...S.labels.progress)));
    const list = el('ul');
    const gear = gifts.filter(g => state[g] === 'fahad').length;
    const rows = [['case', state.case, state.case === 'booth'], ['gear', gear === 2 ? 'all' : gear ? 'some' : 'none', gear === 2],
      ['ready', String(state.ready), state.ready], ['frame', state.frame, state.frame === 'shelter'], ['crowd', state.crowd, state.crowd === 'cinema']];
    for (const [key, value, done] of rows) {
      const item = el('li', t(...S.status[key][value]));
      item.dataset.statusKey = key;
      item.dataset.done = String(done);
      if (key === 'frame' && value === 'soaked') item.dataset.done = 'lost';
      list.append(item);
    }
    box.append(list);
    return box;
  }
  // One choice: open choices toggle; refused ones stay readable with their reason.
  function choice(label, refusal, pressed, onPick, data) {
    const button = el('button', null, 'rivals-option');
    button.type = 'button';
    Object.assign(button.dataset, data);
    button.append(el('span', label, 'rivals-words'));
    if (refusal) {
      button.classList.add('is-refused');
      button.setAttribute('aria-disabled', 'true');
      button.append(el('span', t(...S.refusals[refusal]), 'rivals-why'));
      button.addEventListener('click', () => onPick(refusal));
    } else {
      button.setAttribute('aria-pressed', String(pressed));
      button.addEventListener('click', () => onPick(null));
    }
    return button;
  }
  function group(id, title, buttons) {
    const box = el('section', null, 'rivals-group');
    const label = el('h3', title);
    label.id = 'rivals-' + id;
    const list = el('div', null, 'rivals-options');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-labelledby', label.id);
    list.append(...buttons);
    box.append(label, list);
    return box;
  }
  // Keeps every current choice open: a change of agreement can close a move chosen under the last one.
  function tidy(state, r) {
    const fixed = forced(current.pact);
    for (const who of ['fahad', 'rayya']) if (fixed[who]) current[who] = fixed[who];
    current.gifts = gifts.filter(g => (current.gifts.includes(g) || fixed.gifts.includes(g)) && !giftRefusal(state, current.pact, g));
    for (const who of ['fahad', 'rayya'])
      if (current[who] && moveRefusal(state, r, current.pact, who, current[who], current.gifts)) current[who] = null;
  }

  function round() {
    const r = decisions.length, {state} = replay(decisions), text = S.roundsText[r];
    tidy(state, r);
    const reader = frame('round', {round:String(r)}), {figure} = still(text.still, clock[r]);
    const body = el('div', null, 'seat-text');
    body.append(el('p', S.labels.round(number(r + 1), number(rounds.length), t), 'rivals-count'), heading(t(...text.title)));
    const message = statusLine();
    if (missingPiece) body.append(el('p', t(...S.labels.missingPiece), 'seat-status'));
    if (brokenDraft) body.append(el('p', t(...S.labels.brokenDraft), 'seat-status'));
    if (r === 0) {
      for (const row of S.setting) body.append(el('p', t(...row)));
      body.append(el('p', t(...S.brief), 'rivals-brief'));
    }
    body.append(el('p', t(...text.context), 'rivals-context'), progress(state));
    if (state.pacts.some(p => p.status === 'pending' && p.round === r - 1 && p.id !== 'crowd-half'))
      body.append(el('p', t(...S.labels.due), 'rivals-due'));
    const pick = (mutate, focus) => refusal => {
      if (refusal) return say(message, S.refusals[refusal]);
      mutate();
      status = null;
      paint(focus);
    };
    const pactButtons = ['none', ...pacts].map(id => choice(t(...S.pactText[id]), pactRefusal(state, r, id), current.pact === id,
      pick(() => { const before = forced(current.pact); current.pact = id;
        for (const who of ['fahad', 'rayya']) if (before[who] && !forced(id)[who]) current[who] = null;
        current.gifts = current.gifts.filter(g => !before.gifts.includes(g) || forced(id).gifts.includes(g)); },
      '[data-pact="' + id + '"]'), {pact:id}));
    body.append(group('pact', t(...S.labels.pact), pactButtons));
    for (const who of ['fahad', 'rayya']) {
      const buttons = moves[who].map(id => choice(t(...S.moveText[who][id]), moveRefusal(state, r, current.pact, who, id, current.gifts),
        current[who] === id, pick(() => { current[who] = id; }, '[data-move="' + who + ':' + id + '"]'), {move:who + ':' + id}));
      body.append(group(who, t(...S.names[who]), buttons));
    }
    const giftButtons = gifts.map(id => {
      const fixed = forced(current.pact).gifts.includes(id);
      const button = choice(t(...S.giftText[id]), giftRefusal(state, current.pact, id), current.gifts.includes(id),
        pick(() => { if (fixed) return; current.gifts = current.gifts.includes(id) ? current.gifts.filter(g => g !== id) : gifts.filter(g => g === id || current.gifts.includes(g)); },
          '[data-gift="' + id + '"]'), {gift:id});
      if (fixed) button.append(el('span', t(...S.refusals.agreed), 'rivals-why'));
      return button;
    });
    body.append(group('gifts', t(...S.labels.gifts), giftButtons), message);
    const row = el('div', null, 'seat-row');
    row.append(control(t(...S.labels.end), () => {
      const decision = {pact:current.pact, fahad:current.fahad, rayya:current.rayya, gifts:[...current.gifts]};
      if (!decision.fahad || !decision.rayya || !legal(state, r, decision)) return say(message, S.labels.incomplete);
      decisions.push(decision);
      current = blank(); view = 'review'; status = null; missingPiece = false;
      changed(); persist();
      paint('[data-view=review] h2');
    }, 'end', '', 'night-cta'));
    if (r > 0) row.append(control(t(...S.labels.undo), undo, 'undo'));
    body.append(row);
    if (r === 0) body.append(files(message));
    reader.append(figure, body);
    return reader;
  }
  function undo() {
    if (view === 'result' && final !== null) { final = null; view = 'final'; }
    else if (decisions.length) { current = structuredClone(decisions.pop()); view = 'round'; }
    status = null;
    changed(); persist();
    paint('[data-view=' + view + '] h2');
  }
  function ledgerFor(events) {
    const box = el('div', null, 'rivals-ledger');
    for (const [key, part] of Object.entries(S.ledger)) {
      const rows = events.filter(e => part.kinds.includes(e.kind));
      if (!rows.length && !part.none) continue;
      const section = el('section', null, 'rivals-ledger-part');
      section.dataset.ledger = key;
      section.append(el('h4', t(...part.title)));
      const list = el('ul');
      if (!rows.length) list.append(el('li', t(...part.none), 'is-none'));
      for (const e of rows) {
        const item = el('li', S.eventText(e, t));
        item.dataset.event = e.kind;
        list.append(item);
      }
      section.append(list);
      box.append(section);
    }
    return box;
  }

  function review() {
    const r = decisions.length - 1, run = replay(decisions), row = run.log[r];
    const reader = frame('review', {round:String(r)}), {figure} = still(S.roundsText[r].still, clock[r]);
    const body = el('div', null, 'seat-text');
    body.append(heading(S.labels.review(number(r + 1), t)), ledgerFor(row.events), progress(row.after));
    const buttons = el('div', null, 'seat-row');
    const last = r === rounds.length - 1;
    buttons.append(control(t(...(last ? S.labels.toTen : S.labels.next)), () => {
      view = last ? settleView() : 'round'; status = null;
      if (view === 'result') { persist(); }
      paint('[data-view=' + view + '] h2');
    }, last ? 'toTen' : 'next', '', 'night-cta'), control(t(...S.labels.undo), undo, 'undo'));
    body.append(buttons);
    reader.append(figure, body);
    return reader;
  }

  function takings() {
    const reader = frame('final'), {figure} = still('house', '22:00');
    const body = el('div', null, 'seat-text');
    body.append(heading(t(...S.finalText.prompt)));
    const options = finals.map(id => {
      const button = control(t(...S.finalText[id]), () => {
        final = id; view = 'result'; status = null;
        changed(); persist();
        paint('[data-view=result] h2');
      }, 'final', id, id === 'split' ? 'night-cta' : '');
      return button;
    });
    const row = el('div', null, 'seat-row');
    row.append(...options, control(t(...S.labels.undo), undo, 'undo'));
    body.append(row);
    reader.append(figure, body);
    return reader;
  }

  function result() {
    const data = plan(), night = playNight(data);
    const reader = frame('result', {ending:night.ending, full:String(night.full)});
    const {figure, img} = still('house', '22:00');
    const body = el('div', null, 'seat-text');
    body.append(heading(t(...S.endings[night.ending])));
    for (const row of S.outcome(night, t)) body.append(el('p', row));
    const recap = el('section', null, 'seat-artifact rivals-night');
    recap.append(el('h3', t(...S.labels.night)));
    const totals = el('p', S.labels.totals(Object.fromEntries(Object.entries(night.totals).map(([k, v]) => [k, number(v)])), t), 'rivals-totals');
    totals.dataset.totals = [night.totals.help, night.totals.shared, night.totals.kept, night.totals.broken].join(',');
    recap.append(totals);
    for (const row of night.log) {
      const part = el('section', null, 'rivals-night-round');
      part.dataset.round = String(row.round);
      const time = el('time', clock[row.round]);
      time.dir = 'ltr';
      const title = el('h4');
      title.append(time, document.createTextNode(' ' + t(...S.roundsText[row.round].title)));
      part.append(title, ledgerFor(row.events));
      recap.append(part);
    }
    if (night.final.length) {
      const part = el('section', null, 'rivals-night-round');
      part.dataset.round = 'final';
      part.append(el('h4', t(...S.finalText.prompt)), ledgerFor(night.final));
      recap.append(part);
    }
    const message = statusLine();
    body.append(recap, message);
    const keep = control(t(...(kept ? S.labels.kept : S.labels.keep)), () => {
      if (kept || !validPlan(data)) return;
      const piece = {title:t(...S.title) + ' · ' + t(...S.endings[night.ending]), type, data};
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
    row.append(keep, control(t(...S.labels.back), undo, 'back'), control(t(...S.labels.again), () => {
      decisions = []; current = blank(); final = null; view = 'round'; status = null; missingPiece = false;
      changed(); persist();
      paint('[data-view=round] h2');
    }, 'again'));
    body.append(row, files(message));
    reader.append(figure, body);
    return reader;
  }

  // The portable file keeps the decisions of each round; opening it replays the night.
  function files(message) {
    const section = el('section', null, 'rivals-files');
    section.append(el('h3', t(...S.labels.files)));
    const row = el('div', null, 'rivals-file-row');
    if (view === 'result') {
      row.append(control(t(...S.labels.export), async () => {
        try {
          const {portableWork} = await import('../work-file.js');
          const night = playNight(plan());
          const file = portableWork({activity, type, title:t(...S.title) + ' · ' + t(...S.endings[night.ending]), data:plan()});
          if (!file) throw new Error('settings');
          download('raven-rivals-night.json', file);
          say(message, S.labels.exportDone);
        } catch {
          say(message, S.labels.exportFailed);
        }
      }, 'export'));
    }
    const pick = el('div', null, 'rivals-pick'), picker = el('input'), label = el('label', t(...S.labels.import));
    picker.type = 'file'; picker.accept = '.json,application/json'; picker.id = 'rivals-import'; picker.dataset.import = '';
    label.htmlFor = picker.id;
    picker.addEventListener('change', async () => {
      const request = ++importRequest, file = picker.files?.[0];
      if (!file) return;
      picker.value = '';
      let piece = null;
      try {
        const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
        if (file.size <= MAX_FILE_BYTES) piece = readWork(await file.text());
      } catch { /* An unreadable file leaves the current night in place. */ }
      if (request !== importRequest) return;
      if (piece?.activity !== activity || piece.type !== type || !validPlan(piece.data)) {
        status = S.labels.importFailed;
        if (message.isConnected) say(message, status); else paint();
        return;
      }
      decisions = structuredClone(piece.data.rounds); final = piece.data.final; current = blank();
      kept = false; missingPiece = false; view = 'result'; status = S.labels.importDone;
      paint('[data-view=result] h2');
    });
    pick.append(label, picker);
    row.append(pick);
    section.append(row);
    return section;
  }

  if (!replay(decisions)) { decisions = []; final = null; view = 'round'; }
  paint();
  return () => { importRequest++; };
}});
