import {action, element, link, mount} from '../night-shell.js';
import {download} from '../night-store.js';
import {newApologyPage, playApology, validApologyPage} from './apology-rules.js';
import {artDescriptions, endingText, eventText, intro, names, panels, relayOptions, title, witnessOptions} from './apology-script.js';

const activity = 'ink-apology';
const type = 'apology-page';
const artFiles = {desk: 'folio-letter-desk.webp', window: 'folio-letter-window.webp', room: 'folio-letter-room.webp'};
let page, played = false, draftProblem = false, importedTitle = '';
let status = null;

function stamp(node, id) {
  node.id = 'apology-' + id;
  return node;
}

function photograph(source, ui) {
  const frame = element('div', null, 'apology-still');
  const image = element('img'), fallback = element('div', null, 'apology-still-fallback');
  image.alt = ui.t(...artDescriptions[source]);
  image.width = 960;
  image.height = 540;
  image.decoding = 'async';
  const path = new URL('../assets/' + artFiles[source], import.meta.url);
  const retry = action(ui.t('أعد تحميل الصورة', 'Retry image'), () => {
    const next = new URL(path);
    next.searchParams.set('retry', String(Date.now()));
    image.src = next.href;
  });
  fallback.append(element('p', image.alt), retry);
  image.onload = () => {fallback.hidden = true; image.hidden = false;};
  image.onerror = () => {image.hidden = true; fallback.hidden = false;};
  fallback.hidden = true;
  image.src = path.href;
  frame.append(image, fallback);
  return frame;
}

mount({id: activity, title, intro, render(ui) {
  const {t} = ui;
  if (!page) {
    const visitingPiece = new URLSearchParams(location.search).has('piece');
    let failedRead = false;
    const noteFailure = event => {if (event.detail?.reason === 'read') failedRead = true;};
    window.addEventListener('night:storage', noteFailure);
    const candidate = visitingPiece ? ui.editData : ui.load();
    window.removeEventListener('night:storage', noteFailure);
    page = validApologyPage(candidate) ? structuredClone(candidate) : newApologyPage();
    draftProblem = failedRead || Boolean((visitingPiece || candidate !== null) && !validApologyPage(candidate));
  }
  const fieldOptions = {intended: names, tray: names, reader: names, relay: relayOptions, target: names, witness: witnessOptions};
  const number = value => new Intl.NumberFormat(ui.lang).format(value);
  const announce = messages => {
    status = messages;
    message.textContent = t(...messages);
  };
  function clearReading() {
    played = false;
    result.hidden = true;
    result.replaceChildren();
    delete result.dataset.ending;
  }
  function changed() {
    clearReading();
    if (!draftProblem) ui.save(page);
  }
  const layout = element('div', null, 'apology-layout');
  const lead = element('aside', null, 'apology-contact');
  const card = element('div', null, 'apology-prompt');
  card.append(element('p', t('هالة تصوّر المرفأ. نديم يشغّل آلة العرض. لكلّ منهما درج للطبعات.',
    'Hala photographs the harbour. Nadim runs the projector. Each has a print tray.')));
  const play = stamp(action(t('اقرأ لوحاتي الأربع', 'Read my four panels'), () => {
    played = true;
    drawReading();
    result.focus();
  }, 'primary'), 'play');
  const openingChoice = buildField('intended', ['لمن كتبت الاعتذار؟', 'Who is your apology for?']);
  const firstActions = element('div', null, 'apology-first-actions');
  firstActions.append(openingChoice, play);
  card.append(firstActions);
  lead.append(photograph('room', ui), card);
  const message = stamp(element('p', status ? t(...status) : '', 'apology-status'), 'status');
  message.setAttribute('role', 'status');
  const result = stamp(element('section', null, 'apology-reading'), 'result');
  result.tabIndex = -1;
  result.hidden = !played;
  const editor = element('section', null, 'apology-editor');
  const editorHeading = stamp(element('h2', t('رتّب المشهد', 'Arrange the scene')), 'editor-heading');
  editorHeading.tabIndex = -1;
  editor.setAttribute('aria-labelledby', editorHeading.id);
  const list = element('ol', null, 'apology-panels');
  editor.append(editorHeading, list, action(t('اقرأ هذا الترتيب', 'Read this sequence'), () => play.click(), 'primary'));

  function buildField(key, copy) {
    const label = element('label', t(...copy));
    const select = stamp(element('select'), key);
    label.htmlFor = select.id;
    for (const [value, pair] of Object.entries(fieldOptions[key])) {
      const option = element('option', t(...pair));
      option.value = value;
      select.append(option);
    }
    select.value = page.choices[key];
    select.onchange = () => {
      page.choices[key] = select.value;
      changed();
      announce(['تغيّرت اللوحة. اقرأ الصفحة لترى أثر اختيارك.', 'Panel changed. Read the page to see what happens.']);
    };
    const field = element('div');
    field.append(label, select);
    return field;
  }

  function drawEditor(focus) {
    openingChoice.querySelector('select').value = page.choices.intended;
    list.replaceChildren();
    page.order.forEach((id, i) => {
      const spec = panels[id];
      const row = element('li', null, 'apology-edit-panel');
      row.dataset.panel = id;
      const header = element('div', null, 'apology-panel-head');
      const caption = element('h3', number(i + 1) + ' · ' + t(...spec.title));
      header.append(caption);
      const moves = element('div', null, 'apology-moves');
      for (const [step, direction, short, label] of [
        [-1, 'earlier', '−', t('قدّم', 'Move earlier')],
        [1, 'later', '+', t('أخّر', 'Move later')],
      ]) {
        const move = action(short, () => {
          const next = i + step;
          if (next < 0 || next >= page.order.length) return;
          [page.order[next], page.order[i]] = [id, page.order[next]];
          changed();
          drawEditor({id, direction});
          announce(['انتقلت لوحة «' + spec.title[0] + '» إلى الموضع ' + number(next + 1) + '.',
            '“' + spec.title[1] + '” moved to position ' + (next + 1) + '.']);
        });
        move.dataset.shift = direction;
        move.setAttribute('aria-label', label + ' · ' + t(...spec.title));
        move.title = move.getAttribute('aria-label');
        move.disabled = i + step < 0 || i + step >= page.order.length;
        moves.append(move);
      }
      header.append(moves);
      const fields = element('div', null, 'apology-fields');
      for (const [key, copy] of spec.fields) {
        if (key !== 'intended') fields.append(buildField(key, copy));
      }
      row.append(header, fields);
      list.append(row);
    });
    if (focus) {
      const row = list.querySelector('[data-panel="' + focus.id + '"]');
      const button = row.querySelector('[data-shift="' + focus.direction + '"]:enabled') || row.querySelector('button:enabled');
      (button || editorHeading).focus();
    }
  }

  function memory(person, state) {
    const item = element('article');
    item.dataset.person = person;
    item.append(element('h4', t(...names[person])));
    const facts = element('ul');
    const he = person === 'nadim';
    for (const [key, fact] of Object.entries(state)) {
      if (!fact) continue;
      const who = t(...names[fact.intended || fact.target]);
      let words;
      if (key === 'read') words = t((he ? 'قرأ' : 'قرأت') + ' الرسالة بيده' + (he ? '.' : 'ا.'), 'Read the letter in person.');
      if (key === 'knows') words = fact.via === 'read'
        ? t('وجد' + (he ? '' : 'ت') + ' اسم ' + who + ' داخل الطيّة.', 'Saw ' + who + '’s name inside the fold.')
        : t('سمع' + (he ? '' : 'ت') + ' من ' + t(...names[fact.from]) + ' أن الرسالة باسم ' + who + '.',
          'Heard from ' + t(...names[fact.from]) + ' that the letter was addressed to ' + who + '.');
      if (key === 'saw') words = t('شهد' + (he ? '' : 'ت') + ' الاعتذار الموجّه إلى ' + who + '.', 'Witnessed the apology being addressed to ' + who + '.');
      const li = element('li', t('لوحة ', 'Panel ') + number(fact.step) + ' · ' + words);
      li.dataset.fact = key;
      li.dataset.step = fact.step;
      facts.append(li);
    }
    if (facts.children.length) item.append(facts);
    else item.append(element('p', t('بقي الاسم داخل الرسالة، وجاء الاعتذار في غيابه' + (he ? '.' : 'ا.'),
      'The name inside the letter stayed unknown, and the spoken apology happened elsewhere.')));
    return item;
  }
  function drawReading() {
    const run = playApology(page);
    result.replaceChildren();
    result.hidden = false;
    result.dataset.ending = run.ending;
    const heading = element('h2', t('صفحتك', 'Your page'));
    const spread = element('ol', null, 'apology-spread');
    for (const event of run.events) {
      const spec = panels[event.panel];
      const panel = element('li');
      panel.dataset.storyPanel = event.panel;
      panel.dataset.event = event.kind;
      const figure = element('figure'), caption = element('figcaption');
      caption.append(element('h3', number(event.step) + ' · ' + t(...spec.title)), element('p', eventText(event, t)));
      let scene = spec.art;
      if (event.kind === 'empty-tray' || event.kind === 'empty-counter') scene = 'window';
      if (['read', 'kept', 'passed', 'name-unread'].includes(event.kind)) scene = 'desk';
      if (event.kind === 'told' || event.witnesses?.length === 2) scene = 'room';
      if (event.kind === 'spoken' && event.witnesses.length === 1) scene = 'window';
      figure.append(photograph(scene, ui), caption);
      panel.append(figure);
      spread.append(panel);
    }
    const outcome = element('section', null, 'apology-outcome');
    outcome.append(element('h3', t('آخر الوردية', 'At the end of the shift')), element('p', endingText(run.ending, page.choices.intended, page.choices.target, t)));
    const cast = element('div', null, 'apology-memory');
    for (const [person, state] of Object.entries(run.knowledge)) cast.append(memory(person, state));
    const again = stamp(action(t('عدّل لوحة وأعد القراءة', 'Edit a panel and read again'), () => {
      clearReading();
      editorHeading.focus();
    }), 'again');
    const save = stamp(action(t('احفظ الصفحة في دفتري', 'Save page to my portfolio'), () => {
      const item = ui.savePiece({title: importedTitle || t(...title), type, data: structuredClone(page)});
      if (!item) announce(['تعذّر تأكيد حفظ الصفحة. تقدر تنزّل نسختك هنا.', 'Saving could not be confirmed. You can download your page here.']);
      else announce(['حُفظت هذه القراءة في دفتر أعمالك.', 'This reading was saved in your portfolio.']);
    }, 'primary'), 'save');
    const actions = element('div', null, 'apology-actions');
    actions.append(again, save);
    outcome.append(cast, actions);
    result.append(heading, spread, outcome);
  }

  const files = element('section', null, 'apology-files');
  const fileTitle = element('h2', t('ملف الصفحة', 'Page file'));
  const exportButton = stamp(action(t('نزّل الصفحة بصيغة JSON', 'Download page as JSON'), async () => {
    try {
      const {portableWork} = await import('../work-file.js');
      if (!exportButton.isConnected) return;
      const file = portableWork({activity, type, title: importedTitle || t(...title), data: page});
      if (!file) throw new Error('settings');
      download('raven-apology.json', file);
      announce(['جُهّز ملف الصفحة وإعداداتها للتنزيل.', 'Your page settings are ready to download.']);
    } catch {
      if (exportButton.isConnected) announce(['تعذّر تجهيز ملف الصفحة. حاول التنزيل مجددًا.', 'The page file could not be prepared. Try the download again.']);
    }
  }), 'download');
  const picker = stamp(element('input'), 'import');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  const pickLabel = element('label', t('افتح ملف صفحة من جهازك', 'Open a page file from your device'));
  pickLabel.htmlFor = picker.id;
  let importRequest = 0;
  picker.onchange = async () => {
    const request = ++importRequest;
    const file = picker.files?.[0];
    if (!file) return;
    picker.value = '';
    let piece;
    try {
      const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
      if (file.size <= MAX_FILE_BYTES) piece = readWork(await file.text());
    } catch { /* Unreadable files leave the current page intact. */ }
    if (request !== importRequest) return;
    if (piece?.activity !== activity || piece.type !== type || !validApologyPage(piece.data)) {
      announce(['تعذّر فتح هذا الملف. اختر ملف JSON صالحًا من هذه الورشة. إعداداتك الحالية محفوظة في الشاشة.',
        'This file could not be opened. Choose a valid JSON page from this workshop. Your current settings are still here.']);
      return;
    }
    page = piece.data;
    importedTitle = piece.title;
    // Import is a preview. The existing draft stays available until the visitor edits or saves.
    clearReading();
    drawEditor();
    announce(['فُتح ملف الصفحة للقراءة والتعديل. تقدر تحفظ نسخة في دفترك.', 'Page opened for reading and editing. You can save a copy in your portfolio.']);
    play.focus();
  };
  const fileInputs = element('div', null, 'apology-actions');
  const choose = element('div', null, 'apology-pick');
  choose.append(pickLabel, picker);
  fileInputs.append(exportButton, choose);
  files.append(fileTitle, fileInputs);
  if (draftProblem) {
    const recovery = element('div', null, 'apology-recovery');
    recovery.append(element('p', t('تعذّر فتح النسخة السابقة. تقدر تجرّب الترتيب هنا أو تبدأ مسودة جديدة.', 'Your previous page could not be opened. You can try this layout or start a fresh draft.')),
      stamp(action(t('ابدأ مسودة بهذا الترتيب', 'Start a draft with this layout'), () => {
        if (ui.replaceDraft(page)) {
          draftProblem = false;
          recovery.remove();
          announce(['حُفظ الترتيب الحالي في مسودة جديدة.', 'Your current layout was saved in a new draft.']);
          play.focus();
        }
      }), 'recover'));
    files.prepend(recovery);
  }
  drawEditor();
  if (played) drawReading();
  layout.append(lead, editor);
  ui.root.append(layout, result, message, files, link(t('ليالي الحبر', 'Ink Nights'), ui.url('ink-studio.html')));
  return () => { importRequest++; };
}});
