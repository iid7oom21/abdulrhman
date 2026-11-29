import {action, choice, desk, element, focusOn, uniqueIds} from './desk-ui.js';

// Each field covers one word or time value. Context stays visible and readable.
const strips = [
  {id:'place', label:['خانة نقطة التسليم','Handover point'],
    context:[['نقطة استلام بكرة الختام هي ','الشباك','، بحسب تعديل الوردية.'],['The revised handover point for the closing reel is the ','counter','.']]},
  {id:'map', label:['مرجع الخريطة','Map reference'],
    context:[['علامة نقطة الاستلام الجديدة على خريطة المرفأ هي «','ب','».'],['The new handover point on the harbour map is marked “','B','”.']]},
  {id:'time', label:['خانة الموعد','Booked time'],
    context:[['حُجز التسليم في النسخة الثانية عند الساعة ','٢٠:١٠',' مساءً.'],['The second edition books the handover for ','20:10','.']]},
  {id:'cue', label:['إشارة البروفة','Rehearsal cue'],
    context:[['ينتظر الساعي ','عشر',' دقائق بعد نهاية بروفة الضوء، ثم يسلّم البكرة.'],['The runner waits ','ten',' minutes after the lighting rehearsal ends before handing over the reel.']]},
  {id:'seal', label:['قرار الوردية','Shift decision'],
    context:[['قرار منسّقة الوردية بشأن تعديل النسخة الثانية: «','معتمَد','».'],['Shift coordinator’s decision on the second edition: “','approved','”.']]},
  {id:'envelope', label:['إيصال المراسلات','Dispatch receipt'],
    context:[['غادر الساعي رصيف البريد عند ١٩:٤٠ حاملًا ','الظرف',' وحده.'],['The runner left the mail pier at 19:40 carrying only the ','envelope','.']]},
];
const stripIds = strips.map(({id}) => id);
const places = {pier:['رصيف البريد','Mail pier'], counter:['الشباك الداخلي','Indoor counter']};
const times = {early:['١٩:٤٠','19:40'], late:['٢٠:١٠','20:10']};
export const newPaper = () => ({v:1, open:[], place:'', time:'', decision:''});

export function restorePaper(raw) {
  if (!raw || raw.v !== 1 || typeof raw.place !== 'string' || typeof raw.time !== 'string' ||
      !uniqueIds(raw.open, stripIds, 3) ||
      !(raw.place === '' || Object.hasOwn(places, raw.place)) ||
      !(raw.time === '' || Object.hasOwn(times, raw.time)) ||
      !['','send','hold'].includes(raw.decision)) return newPaper();
  if (raw.decision && (raw.open.length !== 3 || (raw.decision === 'send' && (!raw.place || !raw.time)))) return newPaper();
  return {v:1, open:[...raw.open], place:raw.place, time:raw.time, decision:raw.decision};
}

export function revealStrip(state, id) {
  if (state.decision || state.open.length >= 3 || state.open.includes(id) || !stripIds.includes(id)) return state;
  return {...state, open:[...state.open,id]};
}

// The map key and rehearsal end time are printed on the public margin.
export function assessPaper(state) {
  const known = {
    place:state.open.some(id => id === 'place' || id === 'map'),
    time:state.open.some(id => id === 'time' || id === 'cue'),
    seal:state.open.includes('seal'),
  };
  const complete = Object.values(known).every(Boolean);
  const conflict = (known.place && state.place !== 'counter') || (known.time && state.time !== 'late');
  let result = 'reading';
  if (state.decision === 'hold') result = complete ? 'held-ready' : 'held-open';
  if (state.decision === 'send') result = conflict ? 'conflict' : complete ? 'confirmed' : 'unverified';
  return {known, result};
}

const endings = {
  confirmed:['وصلت البكرة إلى الشباك في الموعد المعتمد.','The reel reached the counter in its approved slot.'],
  conflict:['أوقفت منسّقة العرض التعليمات عند المطابقة.','The coordinator stopped the dispatch during the cross-check.'],
  unverified:['بقي أمر النقل بانتظار التحقق.','The dispatch order is waiting for verification.'],
  'held-ready':['بقيت البكرة في المخزن رغم اكتمال أمر النقل.','The reel stayed in storage with a complete dispatch order.'],
  'held-open':['بقيت البكرة في المخزن حتى تصل المعلومة الناقصة.','The reel stayed in storage pending the missing information.'],
};

export default function mount(ctx) {
  const {t} = ctx;
  let state = restorePaper(ctx.load(ctx.route, null));
  const labels = ctx.lang === 'ar' ? new Intl.NumberFormat('ar') : new Intl.NumberFormat('en');
  function save(next) { state = next; ctx.save(ctx.route, state); }
  function draw(focus = '') {
    const {paper, console} = desk(ctx, t('الوثيقة المطموسة','The Redacted Memo'),
      t('وصل تعديل لنقل بكرة الختام. اكشف ثلاث كلمات مغطّاة في النسخة الثانية، ثم قرر أين ترسل البكرة ومتى.','A revised transfer order arrived for the closing reel. Uncover three hidden words in the second edition, then decide where and when to send it.'),
      t('من أرشيف مهرجان السور البحري الخيالي','From the fictional Seawall Festival archive'));
    paper.append(element('p',t('مهرجان السور البحري · مكتب التسليم','Seawall Festival · Handover desk'),'desk-imprint'),
      element('h2', t('تعديل استلام بكرة الختام','Closing reel handover amendment')),
      element('p',t('النسخة الأولى: رصيف البريد، ١٩:٤٠. لا يسري التعديل حتى تعتمده منسّقة الوردية.','First edition: mail pier, 19:40. The revision takes effect only with the shift coordinator’s approval.')),
      element('p',t('مفتاح الخريطة: أ = رصيف البريد، ب = الشباك الداخلي. تنتهي بروفة الضوء الساعة ٢٠:٠٠.','Map key: A = mail pier, B = indoor counter. The lighting rehearsal ends at 20:00.'),'desk-margin'));
    const rows = element('ol',null,'desk-strips');
    const count = element('p',t('الكلمات المكشوفة','Words uncovered')+' · '+labels.format(state.open.length)+' / '+labels.format(3),'desk-counter');
    paper.append(count, rows);
    let target;
    for (const strip of strips) {
      const row = element('li');
      const title = t(...strip.label);
      const [before,term,after] = strip.context[ctx.lang === 'en' ? 1 : 0];
      const sentence = element('p',null,'desk-sentence');
      sentence.append(before);
      if (state.open.includes(strip.id)) {
        row.className = 'desk-uncovered';
        sentence.append(element('mark',term,'desk-restored'));
        if (focus === strip.id) target = row;
      } else {
        const button = action('reveal-'+strip.id, null, () => {
          save(revealStrip(state, strip.id)); draw(strip.id);
        });
        button.className = 'desk-ink';
        button.setAttribute('aria-label',t('اكشف الكلمة المغطاة في ','Uncover the hidden word in ')+title);
        button.disabled = state.open.length === 3;
        const ink = element('span', null, 'desk-redaction');
        ink.setAttribute('aria-hidden','true');
        button.append(ink);
        sentence.append(button);
      }
      sentence.append(after);
      row.append(element('strong',title), sentence);
      rows.append(row);
    }
    const outcome = element('h2',t('أمر النقل','Dispatch order'));
    console.append(outcome);
    if (state.decision) {
      const {result, known} = assessPaper(state);
      const heading = element('h3',t(...endings[result]));
      heading.dataset.ending = result;
      console.append(heading);
      if (state.decision === 'send') {
        console.append(element('p', t('أرسلت البكرة إلى ','You dispatched the reel to ')+t(...places[state.place])+' · '+t(...times[state.time])+'.'));
      }
      const review = element('ul', null, 'desk-review');
      const proof = [
        known.place ? (state.open.includes('place') ? ['خانة نقطة التسليم تسمي الشباك الداخلي.','The handover field names the indoor counter.'] : ['مرجع الخريطة يشير إلى «ب»، أي الشباك الداخلي.','The map reference gives B, the indoor counter.']) : ['لم تكشف سطرًا يثبت المكان الجديد.','None of the lines you uncovered establishes the new location.'],
        known.time ? (state.open.includes('time') ? ['خانة الموعد تثبت الساعة ٢٠:١٠.','The booked time field establishes 20:10.'] : ['إشارة البروفة تؤخر التسليم عشر دقائق بعد ٢٠:٠٠، فيكون الموعد ٢٠:١٠.','The rehearsal cue adds ten minutes to 20:00, giving a 20:10 handover.']) : ['لم تكشف موعد التسليم أو إشارة تسمح بحسابه.','You uncovered neither the handover time nor a cue for calculating it.'],
        known.seal ? ['يحمل سطر الاعتماد موافقة المنسّقة على التعديل.','The shift approval line confirms the coordinator authorised the revision.'] : ['اعتماد النسخة الثانية ما زال مغطى.','Approval of the second edition is still covered.'],
      ];
      if (state.open.includes('envelope')) proof.push(['إيصال الظرف يخص الورقة التي وصلت إليك. لا يسجّل نقل البكرة.','The envelope receipt tracks the paper you received. It records no reel movement.']);
      for (const item of proof) review.append(element('li',t(...item)));
      console.append(review,action('retry',t('اقرأ نسخة جديدة من المذكرة','Read a fresh copy of the memo'),()=>{save(newPaper());draw('start');}));
      if (focus === 'ending') target = heading;
    } else if (state.open.length < 3) {
      console.append(element('p',t('اضغط على أحد الأشرطة لكشف الكلمة تحته. بعد الكشف الثالث يصبح أمر النقل بين يديك.','Press a redaction to read the word beneath it. The dispatch order opens after your third reveal.')));
    } else {
      console.append(element('p',t('اختر مكانًا وموعدًا من قراءتك، أو علّق الأمر إذا بقي جزء أساسي غير مؤكد.','Select the place and time supported by your reading, or hold the order if something essential remains unconfirmed.')));
      const send = action('send',t('أرسل البكرة','Dispatch the reel'),()=>{save({...state,decision:'send'});draw('ending');},true);
      function setField(field,value) {save({...state,[field]:value});send.disabled=!state.place||!state.time;}
      const options = (items,placeholder) => [['',placeholder],...Object.entries(items).map(([id,pair])=>[id,t(...pair)])];
      console.append(choice('place',t('مكان الاستلام','Handover point'),options(places,t('اختر المكان','Choose a place')),state.place,v=>setField('place',v)),
        choice('time',t('موعد الاستلام','Handover time'),options(times,t('اختر الموعد','Choose a time')),state.time,v=>setField('time',v)),
        send,action('hold',t('علّق التسليم','Hold the order'),()=>{save({...state,decision:'hold'});draw('ending');}));
      send.disabled = !state.place || !state.time;
    }
    if (focus === 'start') paper.querySelector('button')?.focus();
    if (target) focusOn(target);
  }
  draw();
}
