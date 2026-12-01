import {mount, element as el, action} from '../night-shell.js';
import {download} from '../night-store.js';
import {SLOTS, deck, routes, validPlan, validDraft, check, recordRoute} from './ending-rules.js';
import * as S from './ending-script.js';

const activity = 'nightshift-ending', type = 'ending-chain';
let chain = [], found = [], view = 'build', kept = false, savedId = null;
let status = null, brokenDraft = false, missingPiece = false, initialised = false, importRequest = 0;

const plan = () => ({version:1, chain:[...chain]});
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
  if (!initialised) {
    initialised = true;
    if (new URL(location.href).searchParams.has('piece')) {
      if (validPlan(ui.editData) && check(ui.editData.chain).holds) { chain = [...ui.editData.chain]; view = 'result'; kept = true; }
      else missingPiece = true;
    }
    let failedRead = false;
    const noteFailure = event => { if (event.detail?.reason === 'read') failedRead = true; };
    window.addEventListener('night:storage', noteFailure);
    const stored = ui.load();
    window.removeEventListener('night:storage', noteFailure);
    if (validDraft(stored)) {
      found = [...stored.found];
      if (!kept) chain = [...stored.chain];
    } else if (stored !== null || failedRead) brokenDraft = true;
  }

  function persist() {
    const data = {version:1, chain:[...chain], found:[...found]};
    const stored = brokenDraft ? ui.replaceDraft(data) : ui.save(data);
    if (stored) brokenDraft = false;
    return stored;
  }
  function edited() {
    status = null; missingPiece = false;
    if (kept) { kept = false; if (savedId) ui.clearSavedNotice(savedId); }
    persist();
  }
  function still(key) {
    const spec = S.stills[key], figure = el('figure', null, 'seat-photo ending-photo');
    const img = el('img'), caption = el('figcaption', t(...S.ending.label)), description = t(...spec.description);
    const url = new URL(spec.file, import.meta.url);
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
  function statusLine() {
    const message = el('p', status ? t(...status) : '', 'seat-status ending-status');
    message.setAttribute('role', 'status');
    message.dataset.status = '';
    return message;
  }
  function say(message, text) {
    status = text;
    message.textContent = text ? t(...text) : '';
  }
  function paint(focus) {
    root.replaceChildren(view === 'build' ? build() : result());
    if (focus) (root.querySelector(focus) || root.querySelector('h2'))?.focus();
  }
  function heading(text) {
    const h = el('h2', text);
    h.tabIndex = -1;
    return h;
  }
  function endingCard() {
    const card = el('section', null, 'ending-card');
    card.append(el('p', t(...S.ending.label), 'ending-label'), el('p', t(...S.ending.text), 'ending-text'));
    return card;
  }
  function eventBody(id) {
    const box = el('div', null, 'ending-event');
    box.append(el('span', t(...S.events[id]), 'ending-words'), el('span', t(...S.gives[id]), 'ending-gives'));
    return box;
  }

  function build() {
    const reader = el('article', null, 'seat-reader ending-reader');
    reader.dataset.view = 'build';
    const {figure} = still('open'), body = el('div', null, 'seat-text');
    const message = statusLine();
    body.append(heading(t(...S.title)), endingCard());
    if (missingPiece) body.append(el('p', t(...S.labels.missingPiece), 'seat-status'));
    if (brokenDraft) body.append(el('p', t(...S.labels.brokenDraft), 'seat-status'));
    body.append(el('p', t(...S.prompt)));
    const links = el('section', null, 'ending-chain-box');
    links.append(el('h3', t(...S.labels.chain)), el('p', S.labels.count(number(chain.length), number(SLOTS), t), 'ending-count'));
    if (!chain.length) links.append(el('p', t(...S.labels.empty), 'ending-empty'));
    const list = el('ol', null, 'ending-chain');
    for (const [i, id] of chain.entries()) {
      const item = el('li');
      item.dataset.link = id;
      const tools = el('div', null, 'ending-tools'), words = t(...S.events[id]);
      const move = (key, label, delta) => {
        const button = control(t(...label), () => {
          const j = i + delta;
          if (j < 0 || j >= chain.length) return;
          [chain[i], chain[j]] = [chain[j], chain[i]];
          edited();
          // At either end of the chain that arrow is disabled; keep focus on the same link's other arrow.
          const edge = j === 0 || j === chain.length - 1;
          paint('[data-' + (edge ? (key === 'up' ? 'down' : 'up') : key) + '="' + id + '"]');
        }, key, id);
        button.setAttribute('aria-label', t(...label) + ': ' + words);
        if (i + delta < 0 || i + delta >= chain.length) button.disabled = true;
        return button;
      };
      const remove = control(t(...S.labels.remove), () => {
        chain.splice(i, 1);
        edited();
        paint(chain[i] ? '[data-remove="' + chain[i] + '"]' : '[data-add]');
      }, 'remove', id);
      remove.setAttribute('aria-label', t(...S.labels.remove) + ': ' + words);
      tools.append(move('up', S.labels.up, -1), move('down', S.labels.down, 1), remove);
      item.append(el('span', number(i + 1), 'ending-num'), eventBody(id), tools);
      list.append(item);
    }
    links.append(list);
    const box = el('section', null, 'ending-deck-box');
    box.append(el('h3', t(...S.labels.box)));
    const cards = el('ul', null, 'ending-deck'), rest = deck.filter(id => !chain.includes(id));
    for (const [i, id] of rest.entries()) {
      const item = el('li'), add = el('button', null, 'ending-add');
      add.type = 'button';
      add.dataset.add = id;
      add.append(el('span', t(...S.labels.add)));
      add.setAttribute('aria-label', t(...S.labels.add) + ': ' + t(...S.events[id]));
      if (chain.length >= SLOTS) {
        add.setAttribute('aria-disabled', 'true');
        add.addEventListener('click', () => say(message, S.labels.full));
      } else add.addEventListener('click', () => {
        chain.push(id);
        edited();
        const next = rest[i + 1] || rest[i - 1];
        paint(next && chain.length < SLOTS ? '[data-add="' + next + '"]' : '[data-check-chain]');
      });
      item.append(eventBody(id), add);
      cards.append(item);
    }
    box.append(cards);
    body.append(links, message);
    const row = el('div', null, 'seat-row');
    row.append(control(t(...S.labels.check), () => {
      if (!chain.length) return say(message, S.labels.needOne);
      const verdict = check(chain);
      found = recordRoute(found, verdict);
      view = 'result'; status = null;
      persist();
      paint('[data-view=result] h2');
    }, 'checkChain', '', 'night-cta'), control(t(...S.labels.clear), clear, 'clear'));
    body.append(row, box, files(message));
    reader.append(figure, body);
    return reader;
  }
  function clear() {
    chain = []; view = 'build';
    edited();
    paint('[data-view=build] h2');
  }

  function result() {
    const data = plan(), verdict = check(chain);
    const reader = el('article', null, 'seat-reader ending-reader');
    reader.dataset.view = 'result';
    reader.dataset.holds = String(verdict.holds);
    if (!verdict.holds) { reader.dataset.at = String(verdict.at); reader.dataset.missing = verdict.missing.join(' '); }
    else reader.dataset.route = verdict.route;
    const {figure, img} = still(verdict.holds ? 'open' : 'closed'), body = el('div', null, 'seat-text');
    body.append(heading(t(...(verdict.holds ? S.labels.holds : S.labels.breaks))), endingCard());
    if (verdict.holds) body.append(el('p', t(...S.labels.holdsLead)));
    else {
      const missing = el('section', null, 'seat-artifact ending-missing');
      missing.append(el('h3', t(...S.labels.missingTitle)));
      for (const row of S.breakText(verdict, t, number)) missing.append(el('p', row));
      body.append(missing);
    }
    const linkBox = el('section', null, 'seat-artifact ending-links');
    linkBox.append(el('h3', t(...S.labels.links)));
    const list = el('ol');
    for (const [i, id] of chain.entries()) {
      const link = verdict.links[i], item = el('li');
      item.dataset.state = link ? link.status : 'unchecked';
      item.dataset.link = id;
      item.append(el('span', number(i + 1), 'ending-num'), el('span', t(...S.events[id]), 'ending-words'),
        el('span', link ? S.linkNote(link, chain, t, number) : t(...S.labels.unchecked), 'ending-note'));
      list.append(item);
    }
    linkBox.append(list);
    const tally = el('section', null, 'seat-artifact ending-found');
    tally.append(el('h3', t(...S.labels.routesTitle)),
      el('p', found.length ? S.labels.found(number(found.length), number(routes), t) : t(...S.labels.foundNone)));
    if (found.length) {
      const names = el('ul');
      for (const key of found) {
        const item = el('li', S.routeName(key, t));
        item.dataset.found = key;
        names.append(item);
      }
      tally.append(names);
    }
    const message = statusLine();
    body.append(linkBox, tally, message);
    const row = el('div', null, 'seat-row');
    // Only an explanation that holds can be kept; a broken chain offers the way back to the builder first.
    if (verdict.holds) {
      const keep = el('button', t(...(kept ? S.labels.kept : S.labels.keep)), 'night-cta');
      keep.type = 'button';
      keep.dataset.keep = '';
      keep.disabled = kept;
      keep.addEventListener('click', () => {
        if (kept) return;
        const piece = {title:t(...S.title) + ' · ' + S.routeName(verdict.route, t), type, data};
        const preview = thumbnail(img);
        if (preview) piece.thumbnail = preview;
        const item = ui.savePiece(piece);
        if (!item) return say(message, S.labels.keepFailed);
        kept = true; savedId = item.id;
        keep.disabled = true;
        keep.textContent = t(...S.labels.kept);
        say(message, null);
      });
      row.append(keep);
    }
    row.append(control(t(...S.labels.edit), () => { view = 'build'; status = null; paint('[data-view=build] h2'); }, 'edit', '', verdict.holds ? '' : 'night-cta'),
      control(t(...S.labels.clear), clear, 'clear'));
    body.append(row, files(message, verdict.holds));
    reader.append(figure, body);
    return reader;
  }

  // The portable file keeps the chain in order; opening it checks the chain again.
  function files(message, exportable = false) {
    const section = el('section', null, 'ending-files');
    section.append(el('h3', t(...S.labels.files)));
    const row = el('div', null, 'ending-file-row');
    if (exportable) {
      row.append(control(t(...S.labels.export), async () => {
        try {
          const {portableWork} = await import('../work-file.js');
          const file = portableWork({activity, type, title:t(...S.title) + ' · ' + S.routeName(check(chain).route, t), data:plan()});
          if (!file) throw new Error('settings');
          download('raven-ending-chain.json', file);
          say(message, S.labels.exportDone);
        } catch {
          say(message, S.labels.exportFailed);
        }
      }, 'export'));
    }
    const pick = el('div', null, 'ending-pick'), picker = el('input'), label = el('label', t(...S.labels.import));
    picker.type = 'file'; picker.accept = '.json,application/json'; picker.id = 'ending-import'; picker.dataset.import = '';
    label.htmlFor = picker.id;
    picker.addEventListener('change', async () => {
      const request = ++importRequest, file = picker.files?.[0];
      if (!file) return;
      picker.value = '';
      let piece = null;
      try {
        const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
        if (file.size <= MAX_FILE_BYTES) piece = readWork(await file.text());
      } catch { /* An unreadable file leaves the current chain in place. */ }
      if (request !== importRequest) return;
      if (piece?.activity !== activity || piece.type !== type || !validPlan(piece.data)) {
        status = S.labels.importFailed;
        if (message.isConnected) say(message, status); else paint();
        return;
      }
      chain = [...piece.data.chain]; kept = false; missingPiece = false; view = 'result'; status = S.labels.importDone;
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
