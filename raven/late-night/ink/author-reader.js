import {action, element, link} from '../night-shell.js';
import {newApologyPage, playApology, validApologyPage} from './apology-rules.js';
import {briefs, eventText, names, panels, relayOptions, witnessOptions} from './apology-script.js';

const key = 'raven.late-night.v1.tab.author-reader';
const marker = 'ravenReaderPhase';
const readings = {
  letter: ['تابعتُ الظرف من يد إلى يد.', 'I followed the envelope from hand to hand.'],
  presence: ['لاحظتُ مَن كان حاضرًا حين قيل الاعتذار.', 'I noticed who was present when the apology was spoken.'],
  order: ['غيّر توقيت القراءة معنى الكلام عندي.', 'When the letter was read shaped how I understood the apology.'],
};
const fields = {intended: names, tray: names, reader: names, relay: relayOptions, target: names, witness: witnessOptions};
let session, temporary = false, unreadable = false, focusToRestore = null;

function fresh() {
  return {version: 1, phase: 'author', page: newApologyPage(), intent: '', reading: '', note: ''};
}
function valid(value) {
  return value && Object.keys(value).length === 6 && value.version === 1 && validApologyPage(value.page) &&
    ['author','handoff','reader','reveal'].includes(value.phase) &&
    (Object.hasOwn(briefs, value.intent) || (value.phase === 'author' && value.intent === '')) &&
    (value.reading === '' || Object.hasOwn(readings, value.reading)) && typeof value.note === 'string' && value.note.length <= 220 &&
    (value.phase !== 'reveal' || Boolean(value.reading || value.note.trim()));
}
function restore() {
  let stored = null;
  unreadable = false;
  try {
    const raw = sessionStorage.getItem(key);
    if (raw !== null) {
      if (raw.length > 6000) throw new Error('size');
      stored = JSON.parse(raw);
      if (!valid(stored)) throw new Error('record');
    }
    temporary = false;
  } catch {
    // A blocked store still permits a new in-memory round. Damaged bytes stay intact.
    try { unreadable = sessionStorage.getItem(key) !== null; } catch { /* blocked */ }
    temporary = true;
    stored = null;
  }
  // No private content enters browser history. This latch protects a failed save
  // from restoring the old author screen on a subsequent reload after handoff.
  if (history.state?.[marker] === 'sealed' && (!stored || stored.phase === 'author')) unreadable = true;
  if (stored?.phase === 'author' && history.state?.[marker] !== 'author') {
    // Only the author's own history entry may restore an unsealed private draft.
    stored = {...stored, intent: ''};
  }
  session = stored || fresh();
}
function persist() {
  try {
    const encoded = JSON.stringify(session);
    sessionStorage.setItem(key, encoded);
    temporary = sessionStorage.getItem(key) !== encoded;
  } catch { temporary = true; }
  let sealed = false;
  try {
    const phase = session.phase === 'author' ? 'author' : 'sealed';
    if (history.state?.[marker] !== phase) history.replaceState({...history.state, [marker]: phase}, '');
    sealed = history.state?.[marker] === 'sealed';
  } catch { /* An embedded page may have no History API permission. */ }
  if (temporary && session.phase !== 'author') {
    // Keep the last confirmed reader copy. An older author copy needs to be
    // removed so another history entry cannot reopen it after the handoff.
    try {
      const raw = sessionStorage.getItem(key);
      if (raw && (!sealed || JSON.parse(raw).phase === 'author')) sessionStorage.removeItem(key);
    } catch { /* The content-free history latch also protects this entry. */ }
  }
}
function control(id, label, fn, primary = false) {
  const button = action(label, fn, primary ? 'primary' : '');
  button.dataset.duo = id;
  return button;
}

export function renderAuthorReader(ui, {artFor, photograph}) {
  if (!session) restore();
  const {root,t} = ui;
  const number = n => new Intl.NumberFormat(ui.lang).format(n);
  let receipt = null;
  const solo = () => link(t('ارجع إلى اللعب الفردي', 'Return to solo play'), ui.url('ink-apology.html'));
  function select(parent, id, label, values, value, change) {
    const field = element('label', label), menu = element('select');
    menu.dataset.duo = id;
    menu.id = 'duo-' + id;
    field.htmlFor = menu.id;
    for (const [v, pair] of Object.entries(values)) {
      const option = element('option', t(...pair)); option.value = v; menu.append(option);
    }
    menu.value = value;
    menu.onchange = () => change(menu.value);
    parent.append(field, menu);
    return menu;
  }
  function notice() {
    if (receipt) receipt.textContent = temporary ? t('هذه الجولة مؤقتة في التبويب. أكملها قبل إعادة تحميل الصفحة.', 'This run is temporary in this tab. Finish before reloading.') : '';
  }
  function save() { persist(); notice(); }
  function phase(next) { session.phase = next; save(); draw(true); }
  function author(section) {
    section.append(element('p', t('اختر ما تريد للقارئ أن يلاحظه، ثم رتّب أربع لوحات ليقرأها وحده.', 'Choose what you want the reader to notice, then arrange four panels for them to read.')));
    const field = element('div', null, 'duo-field');
    const hand = control('pass', t('غطِّ الشاشة وسلّم الجوال', 'Cover the screen and pass the device'), () => phase('handoff'), true);
    hand.disabled = !session.intent;
    const selected = element('p', session.intent ? t(...briefs[session.intent]) : '');
    selected.hidden = !session.intent;
    select(field, 'intent', t('تكليف المؤلف الخاص', 'Author’s private brief'), {'':['اختر التكليف','Choose a brief'], ...briefs}, session.intent, value => {
      session.intent = value; hand.disabled = !value;
      selected.textContent = value ? t(...briefs[value]) : ''; selected.hidden = !value; save();
    });
    field.append(selected);
    section.append(field);
    const list = element('ol', null, 'apology-panels');
    for (const [i, id] of session.page.order.entries()) {
      const spec = panels[id], row = element('li', null, 'apology-edit-panel');
      const header = element('div', null, 'apology-panel-head'), moves = element('div', null, 'apology-moves');
      header.append(element('h3', number(i + 1) + ' · ' + t(...spec.title)));
      for (const [offset, name, label] of [[-1,'earlier',t('قدّم','Move earlier')], [1,'later',t('أخّر','Move later')]]) {
        const index = i + offset;
        const move = control(id+'-'+name, offset < 0 ? '−' : '+', () => {
          const order = session.page.order;
          [order[i], order[index]] = [order[index],order[i]];
          save(); draw(false);
          const next = root.querySelector('[data-duo="'+id+'-'+name+'"]:enabled') || root.querySelector('[data-duo^="'+id+'-"]:enabled');
          next?.focus();
        });
        move.setAttribute('aria-label', label + ' · ' + t(...spec.title));
        move.disabled = index < 0 || index > 3; moves.append(move);
      }
      header.append(moves);row.append(header);
      const choices = element('div', null, 'apology-fields');
      for (const [name, pair] of spec.fields) {
        const wrap = element('div');
        select(wrap, name, t(...pair), fields[name], session.page.choices[name], value => { session.page.choices[name] = value; save(); });
        choices.append(wrap);
      }
      row.append(choices);list.append(row);
    }
    section.append(list, hand);
  }
  function spread(section) {
    const list = element('ol', null, 'apology-spread');
    for (const event of playApology(session.page).events) {
      const row = element('li'), figure = element('figure'), caption = element('figcaption');
      caption.append(element('h3', number(event.step)+' · '+t(...panels[event.panel].title)), element('p', eventText(event,t)));
      // A handoff connects the two desks; use their shared wide shot.
      const shot = event.kind === 'passed' ? 'room' : artFor(event);
      figure.append(photograph(shot,ui),caption);row.append(figure);list.append(row);
    }
    section.append(list);
  }
  function reader(section) {
    spread(section);
    const field = element('div', null, 'duo-field');
    const reveal = control('reveal', t('اكشف التكليف وقارن القراءتين', 'Reveal the brief and compare readings'), () => phase('reveal'), true);
    function update() { reveal.disabled = !(session.reading || session.note.trim()); }
    select(field, 'reading', t('ما الذي لفت انتباهك؟', 'What caught your attention?'), {'':['اختر قراءة أو اكتب قراءتك','Choose a reading or write your own'], ...readings}, session.reading, value => { session.reading=value;update();save(); });
    const label=element('label', t('قراءتي بكلماتي', 'My reading, in my own words')), note=element('textarea');
    label.htmlFor=note.id='duo-note';note.dataset.duo='note';note.rows=3;note.maxLength=220;note.value=session.note;
    note.oninput=()=>{session.note=note.value;update();save();};
    field.append(label,note);update();section.append(field,reveal);
  }
  function result(section) {
    const pair=element('div',null,'duo-pair');
    const intent=element('article'), read=element('article');
    intent.append(element('h3',t('قصد المؤلف','The author’s intention')),element('p',t(...briefs[session.intent])));
    read.append(element('h3',t('ما قرأه القارئ','The reader’s interpretation')));
    if(session.reading)read.append(element('p',t(...readings[session.reading])));
    if(session.note.trim())read.append(element('p',session.note.trim()));
    pair.append(intent,read);section.append(pair);
    const cue = {letter:'relay',presence:'apology',order:'read'}[session.reading];
    const run = playApology(session.page);
    const event = run.events.find(item=>item.panel===cue) || run.events.at(-1);
    section.append(element('h3',t('من اللوحة ','From panel ')+number(event.step)),element('p',eventText(event,t)));
    const replay=element('details');replay.append(element('summary',t('راجع اللوحات التي قرأتماها','Revisit the panels you read')));spread(replay);
    section.append(replay, control('swap',t('تبادلا الدورين وابدآ حكاية أخرى','Swap roles and start another story'),()=>{session=fresh();save();draw(true);},true));
    section.append(control('again',t('سلّم اللوحات نفسها لقارئ آخر','Give the same panels to another reader'),()=>{
      session.reading='';session.note='';phase('handoff');
    }));
    const keep=control('keep', t('احفظ ترتيب اللوحات في دفتري','Save the panel arrangement to my portfolio'),()=>{
      ui.savePiece({title:t('لوحات المؤلف والقارئ','The author and reader’s panels'),type:'apology-page',data:structuredClone(session.page)});
    });
    section.append(keep);
  }
  function draw(focus = false) {
    root.replaceChildren();
    const section=element('section',null,'duo-room');
    const names={author:['دور المؤلف','Author’s turn'],handoff:['سلّم الجوال إلى القارئ','Pass the device to the reader'],reader:['دور القارئ','Reader’s turn'],reveal:['الحكاية بينكما','Two readings of one story']};
    const heading=element('h2',unreadable?t('تعذّرت استعادة الجولة','This run could not be restored'):t(...names[session.phase]));
    heading.id='duo-stage';heading.tabIndex=-1;section.setAttribute('aria-labelledby',heading.id);section.append(heading);
    if(unreadable){
      section.append(element('p',t('يمكنكما بدء جولة جديدة على هذا الجوال.', 'You can start a new round on this device.')),
        control('new',t('ابدآ جولة جديدة','Start a new round'),()=>{unreadable=false;session=fresh();save();draw(true);}));
    }else{
      section.dataset.duoPhase=session.phase;
      if(session.phase==='author')author(section);
      if(session.phase==='handoff')section.append(element('p',t('يفتح القارئ اللوحات عندما يصبح الجوال بيده.','Open the panels once the reader has the device.')),
        control('accept',t('أنا القارئ · افتح اللوحات','I am the reader · Open the panels'),()=>phase('reader'),true));
      if(session.phase==='reader')reader(section);
      if(session.phase==='reveal')result(section);
    }
    receipt=element('p',null,'apology-status');receipt.setAttribute('role','status');notice();
    root.append(section,receipt,solo());
    if(focus)heading.focus();
  }
  function hide(){root.replaceChildren();}
  function wake(event){if(event.persisted){if(!temporary)restore();draw(true);}}
  window.addEventListener('pagehide',hide);window.addEventListener('pageshow',wake);
  draw();
  if (focusToRestore && document.activeElement === document.body) {
    root.querySelector('[data-duo="'+CSS.escape(focusToRestore)+'"]')?.focus({preventScroll:true});
  }
  focusToRestore=null;
  return ()=>{
    if(root.contains(document.activeElement))focusToRestore=document.activeElement.dataset.duo || null;
    window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',wake);
  };
}
