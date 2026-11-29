import {action, choice, desk, element, focusOn, uniqueIds} from './desk-ui.js';

const counterPhoto = new URL('../../late-night/assets/photo/director-cinema.webp', import.meta.url).href;

const records = {
  plan:{name:['برنامج المساء','Evening schedule'], text:['الثامنة مساءً: الموعد المخطط لتسليم بكرة العناوين رقم ٤. فتح الأبواب ٢٠:٣٠.','20:00: planned handover of title reel 4. Doors open at 20:30.']},
  gate:{name:['سجل بوابة المخزن','Storeroom gate log'], text:['مسح قارئ الخروج بكرة العناوين رقم ٤ عند مغادرتها مخزن الرصيف الساعة ٢٠:٠٧. المسافة إلى غرفة العرض تستغرق عدة دقائق.','The exit scanner registered title reel 4 leaving the pier storeroom at 20:07. The walk to the projection booth takes several minutes.']},
  receipt:{name:['وصل غرفة العرض','Projection booth receipt'], text:['دوّن عامل العرض عند استلام بكرة العناوين رقم ٤: وصلت إلى يدي الساعة ٢٠:١٢.','On receiving title reel 4 the projectionist wrote: it reached my hands at 20:12.']},
};
const recordIds = Object.keys(records);
const lines = {
  ask:['كيف تابعتِ التسليم من مكتبك؟','How did you follow the handover from your desk?'],
  challenge:['نراجع قولك على ضوء هذا السجل.','Let’s check your account against this record.'],
  press:['أنتِ تعمّدتِ تعطيل التسليم.','You deliberately held up the handover.'],
};
const closing = {
  received:['استلم عامل العرض البكرة عند ٢٠:١٢.','The projectionist received the reel at 20:12.'],
  after:['غادرت البكرة المخزن بعد الثامنة.','The reel left the storeroom after eight.'],
  unverified:['أترك موعد الوصول مفتوحًا في المحضر.','Leave the arrival time open in the minutes.'],
};
const MAX_TURNS = 4;
export const newInterview = () => ({v:1, open:[], selected:'', turns:[], finding:''});

export function withdrew(turns) {
  return turns.filter(turn => turn.kind === 'press').length >= 2;
}

export function addTurn(state, kind, source = '') {
  if (state.finding || withdrew(state.turns) || state.turns.length >= MAX_TURNS || !Object.hasOwn(lines, kind)) return state;
  if (kind === 'challenge' ? !state.open.includes(source) : source !== '') return state;
  return {...state, turns:[...state.turns,{kind,source}]};
}

export function restoreInterview(raw) {
  if (!raw || raw.v !== 1 || typeof raw.finding !== 'string' || !uniqueIds(raw.open, recordIds, recordIds.length) ||
      !(raw.open.length ? raw.open.includes(raw.selected) : raw.selected === '') ||
      !Array.isArray(raw.turns) || raw.turns.length > MAX_TURNS ||
      !(raw.finding === '' || Object.hasOwn(closing, raw.finding))) return newInterview();
  let state = {...newInterview(),open:[...raw.open],selected:raw.selected};
  for (const item of raw.turns) {
    if (!item || typeof item.kind !== 'string' || typeof item.source !== 'string') return newInterview();
    const next = addTurn(state, item.kind, item.source);
    if (next === state) return newInterview();
    state = next;
  }
  if (raw.finding && (!state.turns.length || withdrew(state.turns))) return newInterview();
  return {...state,finding:raw.finding};
}

const cited = (turns, id) => turns.some(turn => turn.kind === 'challenge' && turn.source === id);

export function interviewPressure(turns) {
  return ['gate','receipt'].filter(id => cited(turns,id)).length;
}

export function evaluateInterview(state) {
  if (withdrew(state.turns)) return 'withdrawn';
  if (!state.finding) return 'open';
  if (state.finding === 'received') return cited(state.turns,'receipt') ? 'confirmed' : 'unsupported';
  if (state.finding === 'after') return cited(state.turns,'gate') ? 'bounded' : 'unsupported';
  return cited(state.turns,'receipt') ? 'left-open' : 'qualified';
}

function reply(turn, before) {
  if (turn.kind === 'ask') return before.some(t=>t.kind==='ask')
    ? ['كنت في مكتب التذاكر طوال الوقت. إذا عندك ورقة تخص البكرة، نقرأها معًا.','I stayed at the ticket desk. If you have a record for that reel, let’s read it together.']
    : ['اتصلتُ من شباك التذاكر. أمامي برنامج المساء، لكنني لم أقف عند باب غرفة العرض.','I called from the ticket desk. I had the evening schedule in front of me, but I wasn’t at the projection booth door.'];
  if (turn.kind === 'press') return before.some(t=>t.kind==='press')
    ? ['سأغادر الآن. يمكنكم الرجوع إلى ما ناقشناه من سجلات.','I’m leaving now. You still have the records we discussed.']
    : ['على أي سجل بنيت هذا الاتهام؟ أراجع الأوقات معك، وإذا كررت الاتهام من دون سند سأنهي المقابلة.','Which record supports that accusation? I’ll review the times, but if you repeat an unsupported charge, I’ll end the interview.'];
  if (cited(before,turn.source)) return ['هذا السجل نفسه الذي راجعناه. إعادته لا تضيف وقتًا أو واقعة جديدة.','We already reviewed this record. Reading it twice adds neither a time nor a new event.'];
  if (turn.source === 'receipt') return ['أصحّح قولي: خلطت موعد البرنامج بالتسليم. العامل سجّل استلام البكرة في يده عند ٢٠:١٢.','I’ll correct my account. I mixed up the schedule and the handover. The projectionist recorded receiving the reel at 20:12.'];
  if (turn.source === 'gate') return cited(before,'receipt')
    ? ['هذا ينسجم مع الوصل الذي قرأناه: غادرت المخزن ٢٠:٠٧ وسُجّل وصولها ٢٠:١٢.','That fits the receipt we reviewed: out through the gate at 20:07, received at 20:12.']
    : ['معك حق في الاعتراض. ما دامت البكرة في المخزن إلى ٢٠:٠٧، فلا يمكن أن تكون سُلّمت عند الثامنة. لا أستطيع تحديد دقيقة الوصول من البوابة.','That does contradict me. If the reel was in the storeroom until 20:07, it couldn’t have been handed over at eight. The gate log can’t give me the minute of arrival.'];
  return ['هذه الثامنة التي رأيتها على مكتبي. هي موعد الخطة فقط. هل لديك سجل من البوابة أو من عامل العرض؟','That’s the eight o’clock I saw at my desk. It’s only the scheduled time. Do you have a record from the gate or the projectionist?'];
}

const outcomes = {
  withdrawn:['أنهت ميّ المقابلة بعد الاتهام الثاني.','May ended the interview after the second accusation.'],
  confirmed:['صُحح وقت الاستلام في محضر البروفة.','The rehearsal minutes now carry the corrected handover time.'],
  bounded:['أُثبت وقت خروج البكرة من المخزن.','The reel’s departure from storage is on record.'],
  unsupported:['بقي الاستنتاج بانتظار سجل يسنده.','The finding is waiting for a supporting record.'],
  qualified:['أُغلق المحضر مع ترك وقت الوصول مفتوحًا.','The minutes close with the arrival time still open.'],
  'left-open':['تركت موعد الوصول مفتوحًا رغم وجود وصل مُناقش.','You left the arrival open after discussing a receipt.'],
};

export default function mount(ctx) {
  const {t} = ctx;
  let state = restoreInterview(ctx.load(ctx.route,null));
  const numbers = new Intl.NumberFormat(ctx.lang==='ar'?'ar':'en');
  function save(next) {state=next;ctx.save(ctx.route,state);}
  function speak(kind,source='') {
    const next=addTurn(state,kind,source);
    if(next===state)return;
    save(next);draw(withdrew(state.turns)?'ending':'reply');
  }
  function draw(focus='') {
    const {paper,console}=desk(ctx,t('استجواب تحت الضغط','Under Pressure'),
      t('ميّ، منسّقة المسرح في مهرجان السور البحري، تتابع تسليم البكرات. أمامك أربع مداخلات لتراجع توقيت التسليم معها، ثم تكتب ما يثبته الحوار.','May, the Seawall Festival’s stage coordinator, oversees reel transfers. You have four turns to check the handover time with her, then record what the interview supports.'),
      t('بروفة خيالية · ممثلة محلية بردود مكتوبة','Fictional rehearsal · Local actor with scripted responses'));
    const result = evaluateInterview(state);
    let target;
    paper.append(element('p',t('ملف الوردية · بكرة العناوين ٤','Shift file · Title reel 4'),'desk-imprint'),
      element('h2',t('السجلات المتاحة','Available records')),
      element('p',t('افتح سجلًا لقراءته. لإدخاله في المحضر، واجه ميّ بمحتواه خلال دورك.','Open a record to read it. To enter it in the minutes, discuss it with May on your turn.')));
    const archive=element('div',null,'desk-records');
    paper.append(archive);
    for (const id of recordIds) {
      const card=element('section',null,'desk-record');
      if (state.open.includes(id)) {
        card.append(element('h3',t(...records[id].name)), element('p',t(...records[id].text)));
        if(cited(state.turns,id)) card.append(element('small',t('نوقش في المقابلة','Discussed in the interview')));
        if(focus===id)target=card;
      } else {
        const open=action('read-'+id,t(...records[id].name),()=>{
          save({...state,open:[...state.open,id],selected:id});draw(id);
        });
        open.setAttribute('aria-label',t('اقرأ: ','Read: ')+t(...records[id].name));
        card.append(open);
      }
      archive.append(card);
    }
    const title = element('h2',t('محضر المقابلة','Interview minutes'));
    const photo = element('img',null,'desk-counter-photo');
    photo.src=counterPhoto;
    photo.width=764; photo.height=430;
    photo.alt=t('شباك التذاكر المضاء في سينما السور بعد حلول الليل','The Seawall Cinema ticket counter lit up after dark');
    photo.addEventListener('error',()=>photo.remove(),{once:true});
    console.append(photo,title,element('p',t('ميّ، منسّقة التسليم','May, transfer coordinator'),'desk-speaker'),
      element('blockquote',t('«كنت أتتبع التسليم. استلم عامل العرض بكرة العناوين عند الثامنة تمامًا.»','“I was following the transfer. The projectionist received the title reel at eight o’clock sharp.”')));
    const pressure = interviewPressure(state.turns);
    const gauge = element('section',null,'desk-pressure');
    const gaugeTitles = [
      ['ضغط المقابلة: البداية هادئة','Interview pressure: calm'],
      ['ضغط المقابلة: تواجه ميّ تناقضًا موثّقًا','Interview pressure: May faces a documented contradiction'],
      ['ضغط المقابلة: سجلّان يناقضان التوقيت الأول','Interview pressure: two records contradict the opening time'],
    ];
    const gaugeTitle = t(...gaugeTitles[pressure]);
    const indicator = element('meter');
    indicator.min=0; indicator.max=2; indicator.value=pressure;
    indicator.setAttribute('aria-label',t('سجلات مناقضة نوقشت','Discussed records contradicting the account'));
    gauge.append(element('strong',gaugeTitle),indicator);
    if(pressure) gauge.append(element('p',pressure===1
      ? t('تتوقف ميّ عن تكرار موعد البرنامج وتراجع سطر التوقيت أمامك.','May stops repeating the scheduled time and checks the timestamp in front of you.')
      : t('تضع ميّ سجل الخروج والوصل جنبًا إلى جنب، ثم تعيد قراءة التوقيتين.','May lays the gate log beside the receipt and reads the two times again.')));
    if(state.turns.filter(turn=>turn.kind==='press').length===1) gauge.append(element('p',t('نبّهتك ميّ إلى أنها ستغادر إذا تكرر اتهام التعمد دون سند.','May warned that she would leave if another unsupported accusation followed.')));
    console.append(gauge);
    const log = element('ol',null,'desk-transcript');
    for(const [i,turn] of state.turns.entries()) {
      const entry=element('li');
      const prompt = t(...lines[turn.kind])+(turn.kind==='challenge'?' — '+t(...records[turn.source].name):'');
      entry.append(element('strong',t('أنت','You')+' · '+prompt),
        element('p',t('ميّ','May')+' · '+t(...reply(turn,state.turns.slice(0,i)))));
      log.append(entry);
      if(i===state.turns.length-1 && focus==='reply')target=entry;
    }
    if(log.childNodes.length)console.append(log);
    if(result!=='open') {
      const ending=element('h3',t(...outcomes[result]));
      ending.dataset.ending=result;
      console.append(ending);
      if(state.finding)console.append(element('p',t('كتبت في المحضر: ','Your finding: ')+t(...closing[state.finding])));
      if(result==='withdrawn')console.append(element('p',t('كررت اتهام التعمد مرتين. لم يربط أي سجل بين وقت البكرة ونية ميّ.','You twice alleged deliberate delay. None of the records links a timestamp to May’s intentions.')));
      const reviewed=element('ul',null,'desk-review');
      for(const id of recordIds.filter(id=>cited(state.turns,id))) reviewed.append(element('li',t(...records[id].name)+' — '+t(...records[id].text)));
      if(reviewed.childNodes.length)console.append(reviewed);
      else console.append(element('p',t('لم تُدخل أي سجل في الحوار. بقي قول ميّ الأول دون مطابقة.','You introduced no records in the interview. May’s opening account was never checked.')));
      if(result==='unsupported'){
        const missing=state.finding==='received'?records.receipt:records.gate;
        console.append(element('p',t('السجل اللازم لهذا الاستنتاج لم يُناقش: ','The record needed for this finding was not discussed: ')+t(...missing.name)+'.'));
      }
      console.append(action('retry',t('أعد المقابلة','Restart interview'),()=>{save(newInterview());draw('start');}));
      if(focus==='ending')target=ending;
    } else {
      const remaining=MAX_TURNS-state.turns.length;
      console.append(element('p',t('المداخلات المتبقية','Turns remaining')+' · '+numbers.format(remaining),'desk-counter'));
      if(remaining>0) {
        const ask=action('ask',t(...lines.ask),()=>speak('ask'));
        console.append(ask);
        if(focus==='start')target=ask;
        if(state.open.length) {
          console.append(choice('record',t('سجل للمواجهة','Record to discuss'),state.open.map(id=>[id,t(...records[id].name)]),state.selected,id=>save({...state,selected:id})),
            action('challenge',t('واجهها بالسجل المختار','Discuss the selected record'),()=>speak('challenge',state.selected),true));
        }
        console.append(action('press',t(...lines.press),()=>speak('press')));
      }
      if(state.turns.length) {
        const finish=element('fieldset',null,'desk-findings');
        finish.append(element('legend',t('اختم المقابلة باستنتاج','Close the interview with a finding')));
        for(const [value,label] of Object.entries(closing)) finish.append(action('finish-'+value,t(...label),()=>{save({...state,finding:value});draw('ending');}));
        console.append(finish);
      }
    }
    if(target)focusOn(target);
  }
  draw();
}
