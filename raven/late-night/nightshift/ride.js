import {mount, element as el, action} from '../night-shell.js';
import {download} from '../night-store.js';
import {stretches, facts, clock, briefs, play, options, arrive, recordBriefs, validPlan, validDraft} from './ride-rules.js';
import * as S from './ride-script.js';

const activity = 'nightshift-ride', type = 'ride-log';
let moves = [], phase = 'choose', found = [], view = 'board', kept = false, savedId = null;
let status = null, brokenDraft = false, missingPiece = false, initialised = false, importRequest = 0;

const plan = () => ({version:1, moves:[...moves]});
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
        moves = [...ui.editData.moves]; view = 'result'; kept = true;
      } else missingPiece = true;
    }
    let failedRead = false;
    const noteFailure = event => { if (event.detail?.reason === 'read') failedRead = true; };
    window.addEventListener('night:storage', noteFailure);
    const stored = ui.load();
    window.removeEventListener('night:storage', noteFailure);
    if (validDraft(stored)) {
      found = [...stored.found];
      if (view === 'board') moves = [...stored.moves];
    } else if (stored !== null || failedRead) brokenDraft = true;
  }

  // An unreadable draft is replaced by the first confirmed save.
  function persist() {
    const data = {...plan(), found:[...found]};
    const stored = brokenDraft ? ui.replaceDraft(data) : ui.save(data);
    if (stored) brokenDraft = false;
    return stored;
  }
  function still(key, time) {
    const spec = S.stills[key], figure = el('figure', null, 'seat-photo ride-photo');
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
    const reader = el('article', null, 'seat-reader ride-reader');
    reader.dataset.view = name;
    Object.assign(reader.dataset, extra);
    return reader;
  }
  function statusLine() {
    const message = el('p', status ? t(...status) : '', 'seat-status ride-status');
    message.setAttribute('role', 'status');
    message.dataset.status = '';
    return message;
  }
  function say(message, text) {
    status = text;
    message.textContent = text ? t(...text) : '';
  }
  function paint(focus) {
    const reader = view === 'board' ? board() : view === 'ride' ? riding() : result();
    root.replaceChildren(reader);
    if (focus) root.querySelector(focus)?.focus();
  }
  function begin(fresh) {
    if (fresh) {
      if (kept && savedId) ui.clearSavedNotice(savedId);
      moves = []; kept = false;
      persist();
    }
    view = moves.length < stretches.length ? 'ride' : 'result'; phase = 'choose'; status = null;
    if (view === 'result') { found = recordBriefs(found, arrive(play(moves))); persist(); }
    paint(view === 'ride' ? '[data-view=ride] h2' : '[data-view=result] h2');
  }
  function reset() {
    if (kept && savedId) ui.clearSavedNotice(savedId);
    moves = []; kept = false; view = 'board'; phase = 'choose'; status = null; missingPiece = false;
    persist();
    paint('[data-view=board] h2');
  }
  // The three things to know, as they stand now.
  function needs(run) {
    const section = el('section', null, 'ride-needs'), list = el('ul');
    section.append(el('h3', t(...S.labels.needs)));
    for (const fact of facts) {
      const item = el('li'), record = run?.known[fact];
      item.dataset.fact = fact;
      item.dataset.known = String(Boolean(record));
      item.append(el('strong', t(...S.factNames[fact])), el('span', record ? t(...S.factText[fact]) : t(...S.labels.unknown), 'ride-note'));
      list.append(item);
    }
    section.append(list);
    return section;
  }
  // One exchange: the player's words if any, then Ghazi's.
  function exchangeBlock(line, withTime) {
    const {mine, his} = S.exchange(line), block = el('div', null, 'ride-exchange');
    if (withTime) {
      const time = el('time', clock[line.at], 'ride-time');
      time.dir = 'ltr';
      block.append(time);
    }
    if (mine) {
      const q = el('p', null, 'ride-mine');
      q.append(el('span', t(...S.names.you), 'ride-speaker'), el('span', quoted(t(...mine))));
      block.append(q);
    }
    const a = el('blockquote', null, 'ride-his');
    a.append(el('span', t(...S.names.ghazi), 'ride-speaker'), el('span', quoted(t(...his))));
    block.append(a);
    return block;
  }

  function board() {
    const reader = frame('board'), {figure} = still('platform', clock.depart);
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...S.labels.board));
    heading.tabIndex = -1;
    body.append(heading);
    if (missingPiece) body.append(el('p', t(...S.labels.missingPiece), 'seat-status'));
    if (brokenDraft) body.append(el('p', t(...S.labels.brokenDraft), 'seat-status'));
    for (const row of S.setting) body.append(el('p', t(...row)));
    body.append(el('p', t(...S.need), 'ride-need'), el('p', t(...S.brief), 'ride-brief'), needs(moves.length ? play(moves) : null));
    const message = statusLine(), row = el('div', null, 'seat-row');
    if (!moves.length) row.append(control(t(...S.labels.start), () => begin(true), 'start', '', 'night-cta'));
    else {
      row.append(moves.length < stretches.length
        ? control(S.labels.resume(S.spoken[stretches[moves.length]], t), () => begin(false), 'resume', '', 'night-cta')
        : control(t(...S.labels.seeResult), () => begin(false), 'seeResult', '', 'night-cta'),
      control(t(...S.labels.reset), reset, 'reset'));
    }
    body.append(message, row, files(message));
    reader.append(figure, body);
    return reader;
  }

  function riding() {
    const run = play(moves), index = phase === 'choose' ? moves.length : moves.length - 1, at = stretches[index];
    const reader = frame('ride', {stretch:at, phase});
    const {figure} = still(at, clock[at]);
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...S.sights[at].title));
    heading.tabIndex = -1;
    body.append(el('p', S.labels.stretch(S.spoken[at], number(index + 1), number(stretches.length), t), 'ride-progress'), heading,
      el('p', t(...S.sights[at].seen), 'ride-seen'));
    if (phase === 'choose') {
      const allowed = options(run), message = statusLine();
      const choice = el('section', null, 'ride-choice'), head = el('h3', t(...S.labels.choose));
      head.id = 'ride-choice-head';
      const group = el('div', null, 'ride-options');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', head.id);
      const move = id => () => {
        if (!allowed.includes(id)) return;
        moves.push(id); phase = 'reply';
        persist();
        paint('[data-reply]');
      };
      const ask = control(quoted(t(...S.asked[at].q)), move('ask'), 'move', 'ask');
      ask.prepend(el('span', t(...S.labels.window), 'ride-kind'));
      group.append(ask, control(t(...S.quiet), move('quiet'), 'move', 'quiet'));
      choice.append(head, group);
      // Everything said so far, with a way back to each line that mentions something still unknown.
      const log = el('section', null, 'ride-log'), list = el('ol');
      log.append(el('h3', t(...S.labels.log)));
      if (!run.lines.length) log.append(el('p', t(...S.labels.logEmpty), 'ride-note'));
      for (const line of run.lines) {
        const item = el('li');
        item.dataset.line = line.at;
        item.append(exchangeBlock(line, true));
        if (line.lead) {
          const id = 'follow:' + line.at, back = control(t(...S.labels.returnTo), move(id), 'move', id, 'ride-back');
          if (!allowed.includes(id)) {
            // Visible and focusable, so the reason there is nothing to go back for can be read.
            back.setAttribute('aria-disabled', 'true');
            const reason = S.labels.alreadyKnown(S.factNames[line.lead], t);
            back.append(el('span', reason, 'ride-why'));
            back.addEventListener('click', () => { message.textContent = reason; });
          }
          item.append(back);
        }
        list.append(item);
      }
      log.append(list);
      body.append(choice, message, log, needs(run));
    } else {
      const line = run.lines[index], reply = exchangeBlock(line, false);
      reply.tabIndex = -1;
      reply.dataset.reply = '';
      body.append(reply);
      if (line.gives) {
        const note = el('p', S.labels.learned(S.factNames[line.gives], t), 'ride-learned');
        note.dataset.learned = line.gives;
        body.append(note);
      } else if (line.repeats) body.append(el('p', t(...S.labels.confirms), 'ride-note'));
      const last = index === stretches.length - 1, row = el('div', null, 'seat-row');
      row.append(last
        ? control(t(...S.labels.getOff), () => {
          found = recordBriefs(found, arrive(run));
          view = 'result'; status = null;
          persist();
          paint('[data-view=result] h2');
        }, 'getOff', '', 'night-cta')
        : control(t(...S.labels.next), () => { phase = 'choose'; paint('[data-view=ride] h2'); }, 'next', '', 'night-cta'));
      body.append(needs(run), row);
    }
    reader.append(figure, body);
    return reader;
  }

  function result() {
    const data = plan(), run = play(data.moves), end = arrive(run);
    const reader = frame('result', {ending:end.ending, minute:String(end.minute)});
    const {figure, img} = still('cinema', end.minute < 60 ? '21:' + String(end.minute).padStart(2, '0') : '22:' + String(end.minute - 60).padStart(2, '0'));
    const body = el('div', null, 'seat-text'), heading = el('h2', t(...S.endings[end.ending]));
    heading.tabIndex = -1;
    body.append(el('p', t(...S.labels.arrived), 'ride-progress'), heading, el('p', S.arrival(end, t), 'ride-arrival'));
    for (const fact of end.missing) {
      const note = el('p', t(...S.consequence[fact]), 'ride-cost');
      note.dataset.consequence = fact;
      body.append(note);
    }
    const knownSection = el('section', null, 'seat-artifact ride-known'), knownList = el('ul');
    knownSection.append(el('h3', t(...S.labels.known)));
    for (const fact of facts) {
      const item = el('li'), record = run.known[fact];
      item.dataset.fact = fact;
      item.dataset.how = record?.how || 'unknown';
      item.append(el('strong', t(...S.factNames[fact])),
        el('span', record ? t(...S.factText[fact]) : t(...S.labels.unknown)),
        ...(record ? [el('span', S.how(record, t), 'ride-note')] : []));
      knownList.append(item);
    }
    knownSection.append(knownList);
    const missedSection = el('section', null, 'seat-artifact ride-missed');
    missedSection.append(el('h3', t(...S.labels.missed)));
    if (!run.missed.length) missedSection.append(el('p', t(...S.labels.noneMissed)));
    for (const entry of run.missed) {
      const recovered = run.known[entry.fact]?.how === 'recovered', note = el('p', S.missedText(entry, recovered, t));
      note.dataset.missed = entry.at;
      note.dataset.recovered = String(recovered);
      missedSection.append(note);
    }
    const logSection = el('section', null, 'seat-artifact ride-log ride-full'), logList = el('ol');
    logSection.append(el('h3', t(...S.labels.fullLog)));
    for (const line of run.lines) {
      const item = el('li');
      item.dataset.line = line.at;
      item.append(exchangeBlock(line, true));
      logList.append(item);
    }
    logSection.append(logList);
    const tally = el('section', null, 'seat-artifact ride-briefs'), goals = el('ul');
    tally.append(el('h3', t(...S.labels.briefs)), el('p', S.labels.found(number(found.length), number(briefs.length), t)));
    for (const id of briefs) {
      const item = el('li'), now = end.met.includes(id), done = found.includes(id);
      item.dataset.brief = id;
      item.dataset.found = String(done);
      item.dataset.now = String(now);
      const note = now ? '✓ ' + t(...S.labels.thisRide) : done ? '✓ ' + t(...S.labels.earlier) : t(...S.labels.notYet);
      item.append(el('span', t(...S.briefText[id])), el('span', note, 'ride-note'));
      goals.append(item);
    }
    tally.append(goals);
    const message = statusLine();
    body.append(knownSection, missedSection, logSection, tally, message);
    const keep = control(t(...(kept ? S.labels.kept : S.labels.keep)), () => {
      if (kept || !validPlan(data)) return;
      const piece = {title:t(...S.title) + ' · ' + t(...S.endings[end.ending]), type, data};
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
    row.append(keep, control(t(...S.labels.again), () => begin(true), 'again'), control(t(...S.labels.reset), reset, 'reset'));
    body.append(row, files(message));
    reader.append(figure, body);
    return reader;
  }

  // The portable file keeps the six moves; opening it replays the ride to its end.
  function files(message) {
    const section = el('section', null, 'ride-files');
    section.append(el('h3', t(...S.labels.files)));
    const row = el('div', null, 'ride-file-row');
    if (view === 'result') {
      const exporter = control(t(...S.labels.export), async () => {
        try {
          const {portableWork} = await import('../work-file.js');
          const file = portableWork({activity, type, title:t(...S.title) + ' · ' + t(...S.endings[arrive(play(moves)).ending]), data:plan()});
          if (!file) throw new Error('settings');
          download('raven-ride.json', file);
          say(message, S.labels.exportDone);
        } catch {
          say(message, S.labels.exportFailed);
        }
      }, 'export');
      row.append(exporter);
    }
    const pick = el('div', null, 'ride-pick'), picker = el('input'), label = el('label', t(...S.labels.import));
    picker.type = 'file'; picker.accept = '.json,application/json'; picker.id = 'ride-import'; picker.dataset.import = '';
    label.htmlFor = picker.id;
    picker.addEventListener('change', async () => {
      const request = ++importRequest, file = picker.files?.[0];
      if (!file) return;
      picker.value = '';
      let piece = null;
      try {
        const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
        if (file.size <= MAX_FILE_BYTES) piece = readWork(await file.text());
      } catch { /* An unreadable file leaves the current ride in place. */ }
      if (request !== importRequest) return;
      if (piece?.activity !== activity || piece.type !== type || !validPlan(piece.data)) {
        status = S.labels.importFailed;
        if (message.isConnected) say(message, status); else paint();
        return;
      }
      moves = [...piece.data.moves]; kept = false; missingPiece = false; view = 'result'; status = S.labels.importDone;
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
