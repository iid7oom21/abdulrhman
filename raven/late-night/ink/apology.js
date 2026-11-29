import {action, element, link, mount} from '../night-shell.js';
import {download} from '../night-store.js';
import {newApologyPage, validApologyPage, witnessTake, otherWitnessCut, briefMet} from './apology-rules.js';
import {artDescriptions, briefs, endingText, eventText, handoverText, intro, names, panels, relayOptions, title, witnessOptions} from './apology-script.js';

const activity = 'ink-apology';
const duo = new URLSearchParams(location.search).get('mode') === 'author-reader';
let sharedRound;
if (duo) {
  try { sharedRound = await import('./author-reader.js'); } catch { /* The mode can be retried below. */ }
}
const type = 'apology-page';
const artFiles = {desk: 'folio-letter-desk.webp', window: 'folio-letter-window.webp', room: 'folio-letter-room.webp'};
let page, played = false, draftProblem = false, importedTitle = '';
let status = null, brief = '', comparing = false, replay = null;
const undoHistory = [];
const visitingPiece = new URLSearchParams(location.search).has('piece');
function rememberEdit() {
  undoHistory.push({page: structuredClone(page), title: importedTitle});
  if (undoHistory.length > 24) undoHistory.shift();
}
function artFor(event) {
  if (event.kind === 'empty-tray' || event.kind === 'empty-counter') return 'window';
  if (['read', 'kept', 'passed', 'name-unread'].includes(event.kind)) return 'desk';
  if (event.kind === 'told' || event.witnesses?.length === 2) return 'room';
  if (event.kind === 'spoken') return 'window';
  return panels[event.panel].art;
}

function stamp(node, id) {
  node.id = 'apology-' + id;
  return node;
}

function photograph(source, ui) {
  const frame = element('div', null, 'apology-still');
  const image = element('img'), fallback = element('div', null, 'apology-still-fallback');
  image.alt = ui.t(...artDescriptions[source]);
  image.width = 960;
  image.height = 476;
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

mount({id: activity, title: duo ? ['مؤلف وقارئ في دورين','Author and reader'] : title,
  intro: duo ? ['حكاية من أربع لوحات لشخصين على جوال واحد.','A four-panel story for two people sharing a device.'] : intro, render(ui) {
  const {t} = ui;
  if (duo) {
    if (sharedRound) return sharedRound.renderAuthorReader(ui,{artFor,photograph});
    ui.root.append(element('p',t('تعذّر تحميل جولة المؤلف والقارئ.','The author and reader round could not load.')),
      action(t('أعد تحميل الجولة','Reload this round'),()=>location.reload()),
      link(t('ارجع إلى اللعب الفردي','Return to solo play'),ui.url('ink-apology.html')));
    return;
  }
  if (!page) {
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
    comparing = false;
    replay = null;
    result.hidden = true;
    result.replaceChildren();
    delete result.dataset.ending;
  }
  function changed() {
    importRequest++;
    clearReading();
    undo.disabled = !undoHistory.length;
    if (!draftProblem && !visitingPiece) ui.save(page);
  }
  const layout = element('div', null, 'apology-layout');
  const lead = element('aside', null, 'apology-contact');
  const card = element('div', null, 'apology-prompt');
  card.append(element('p', t('هالة تصوّر المرفأ. نديم يشغّل آلة العرض. لكلّ منهما درج للطبعات.',
    'Hala photographs the harbour. Nadim runs the projector. Each has a print tray.')));
  const play = stamp(action(t('اقرأ لوحاتي الأربع', 'Read my four panels'), () => {
    played = true;
    comparing = false;
    replay = null;
    drawReading();
    result.focus();
    announce(['','']);
  }, 'primary'), 'play');
  const openingChoice = buildField('intended', ['لمن كتبت الاعتذار؟', 'Who is your apology for?']);
  const firstActions = element('div', null, 'apology-first-actions');
  firstActions.append(openingChoice, play);
  card.append(firstActions);
  card.append(link(t('مؤلف وقارئ في دورين','Author and reader'), ui.url('ink-apology.html?mode=author-reader')));
  const assignment = element('details', null, 'apology-brief');
  assignment.append(element('summary', t('جرّب تكليفًا', 'Try a story brief')));
  const briefLabel = element('label', t('تكليف القراءة', 'Reading brief'));
  const briefMenu = stamp(element('select'), 'brief');
  briefLabel.htmlFor = briefMenu.id;
  const free = element('option', t('قراءة حرّة', 'Free reading'));
  free.value = '';briefMenu.append(free);
  const briefNames = {reunite:['إلى صاحب الاسم','To the addressee'],overhear:['شاهد عند الباب','Witness at the door'],'closed-pass':['ظرف من يد إلى يد','The envelope changes hands']};
  for (const [id, label] of Object.entries(briefNames)) {
    const option = element('option', t(...label));option.value = id;briefMenu.append(option);
  }
  briefMenu.value = brief;
  assignment.open = Boolean(brief);
  const request = element('p',brief ? t(...briefs[brief]) : '');
  briefMenu.onchange = () => {
    brief = briefMenu.value;request.textContent = brief ? t(...briefs[brief]) : '';
    if (played) drawReading();
  };
  assignment.append(briefLabel,briefMenu,request);
  lead.append(photograph('room', ui), card, assignment);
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
  const undo = stamp(action(t('تراجع عن آخر تعديل','Undo last edit'), () => {
    const previous = undoHistory.pop();
    if (!previous) return;
    page = previous.page;
    importedTitle = previous.title;
    changed();drawEditor();
    announce(['استعدت ترتيبك واختياراتك السابقة.','Your previous panel order and choices are back.']);
    if (undo.disabled) editorHeading.focus();
  }), 'undo');
  undo.disabled = !undoHistory.length;
  const editingActions = element('div',null,'apology-actions');
  editingActions.append(action(t('اقرأ هذا الترتيب', 'Read this sequence'), () => play.click(), 'primary'),undo);
  editor.append(editorHeading, list, editingActions);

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
      if (page.choices[key] === select.value) return;
      rememberEdit();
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
          rememberEdit();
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
    const current = witnessTake(page), run = current.run;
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
      figure.append(photograph(artFor(event), ui), caption);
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
    if (brief) {
      const met = briefMet(brief,run);
      const feedback = stamp(element('p',t(...briefs[brief])+' '+(met
        ? t('حقّقت هذه القراءة التكليف.','This reading meets the brief.')
        : t('جرّب تعديل لوحة ثم اقرأ ما تغيّر.','Edit a panel and read what changes.'))),'brief-result');
      feedback.dataset.met = String(met);
      outcome.append(feedback);
    }
    const approach = stamp(action(t('قارن حضور الشاهد وغيابه','Compare with and without the witness'), () => {
      comparing = !comparing;
      replay = null;
      drawReading();
      document.getElementById(comparing ? 'apology-comparison' : 'apology-compare').focus();
    }),'compare');
    approach.setAttribute('aria-expanded',String(comparing));
    outcome.append(cast, approach, actions);
    result.append(heading, spread, outcome);
    if (comparing) drawComparison(current);
  }

  function drawComparison(current) {
    const candidate = otherWitnessCut(page), alternative = witnessTake(candidate);
    const comparison = stamp(element('section',null,'apology-comparison'),'comparison');
    comparison.tabIndex = -1;
    const name = t(...names[current.person]);
    const heading = stamp(element('h3',t('في سجل الوردية التالية','In the handover book')),'comparison-title');
    comparison.setAttribute('aria-labelledby',heading.id);
    comparison.append(heading,element('p',t('بدّل حضور '+name+' عند الاعتذار. يحتفظ كل شخص بما عرفه من الرسالة.',
      'Change whether '+name+' hears the apology. Each person keeps what they learned from the letter.')));
    const cuts = element('div',null,'apology-takes');
    const takes = {current,alternative};
    const readButtons = {};
    for (const [id,take] of Object.entries(takes)) {
      const card = element('article');
      card.dataset.take = id;card.dataset.followup = take.followup;
      const label = take.run.knowledge[take.person].saw ? t('بحضور '+name,'With '+name) : t('في غياب '+name,'Without '+name);
      const speech = take.run.events.find(e => e.kind === 'spoken');
      card.append(photograph(artFor(speech),ui),element('h4',label),element('p',handoverText(take,t,number)));
      const read = action(id==='current'?t('أعد قراءة نسختي','Replay my cut'):t('اقرأ النسخة الأخرى','Replay the alternate cut'),()=>{
        replay = {id,index:0};drawFrame();reader.focus();
      });
      readButtons[id] = read;card.append(read);cuts.append(card);
    }
    const reader = stamp(element('section',null,'apology-replay'),'replay');
    reader.tabIndex = -1;
    const frame = stamp(element('figure'),'replay-frame');
    const caption = element('figcaption');
    caption.setAttribute('aria-live','polite');caption.setAttribute('aria-atomic','true');
    const controls = element('div',null,'apology-actions');
    const back = stamp(action(t('اللوحة السابقة','Previous panel'),()=>{
      if (replay.index>0){replay.index--;drawFrame();if(back.disabled)next.focus();}
    }),'replay-prev');
    const next = stamp(action(t('اللوحة التالية','Next panel'),()=>{
      if (replay.index<3){replay.index++;drawFrame();if(next.disabled)back.focus();}
    }),'replay-next');
    const close = stamp(action(t('ارجع للمقارنة','Back to comparison'),()=>{
      const {id}=replay;replay=null;drawFrame();readButtons[id].focus();
    }),'replay-close');
    controls.append(back,next,close);reader.append(frame,controls);
    function drawFrame() {
      reader.hidden = !replay;
      if (!replay) return;
      const take = takes[replay.id], event = take.run.events[replay.index];
      frame.dataset.step = String(event.step);frame.dataset.event = event.kind;
      frame.dataset.witnessCount = String(event.witnesses?.length||0);
      caption.textContent=number(event.step)+' / '+number(4)+' · '+t(...panels[event.panel].title)+' — '+eventText(event,t);
      frame.replaceChildren(photograph(artFor(event),ui),caption);
      back.disabled=replay.index===0;next.disabled=replay.index===3;
    }
    drawFrame();
    const adopt = stamp(action(t('اعتمد النسخة الأخرى','Use the alternate cut'),()=>{
      rememberEdit();page=candidate;changed();drawEditor();
      played=true;drawReading();result.focus();
      announce(['اعتُمد اختيارك للشاهد في هذه الصفحة. يمكنك التراجع عن التعديل.','Your page now uses this witness choice. You can undo the edit.']);
    }),'adopt');
    comparison.append(cuts,reader,adopt);
    result.append(comparison);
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
  const importHint = stamp(element('p',t('فتح الملف يعرض صفحة أخرى هنا. يمكنك التراجع لاستعادة الصفحة المفتوحة.',
    'Opening a file replaces the page on screen. Undo brings your current page back.')),'import-hint');
  picker.setAttribute('aria-describedby',importHint.id);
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
    rememberEdit();
    undo.disabled = false;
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
  choose.append(pickLabel, importHint, picker);
  fileInputs.append(exportButton, choose);
  files.append(fileTitle, fileInputs);
  if (draftProblem && visitingPiece) {
    files.prepend(element('p',t('تعذّر فتح القطعة المحددة. يمكنك تجربة هذه الصفحة وحفظها كقطعة جديدة.',
      'This saved piece could not be opened. You can edit this page and keep it as a new piece.')));
  }
  if (draftProblem && !visitingPiece) {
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
