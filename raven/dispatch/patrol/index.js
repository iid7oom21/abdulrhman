import {node,text,action,mono,row,picture} from './ui.js';
import {receiver} from './receiver.js';
import {souvenir} from './souvenir.js';

const key='raven.patrol.v1';
const fresh=()=>({step:0,seen:[],order:[],dial:938,found:false,proof:false,ending:0});
const subset=(a,n)=>[...new Set(Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<n):[])];
function resume(){
  try{
    const p=JSON.parse(localStorage.getItem(key));
    if(![0,1,2,3].includes(p?.step))return fresh();
    const ending=[1,2].includes(p.ending)?p.ending:0;
    const found=!!p.found&&p.step>=2;
    return {step:Math.min(p.step,ending&&found?3:2),ending,found,proof:found&&!!p.proof,
      seen:subset(p.seen,3),order:subset(p.order,4),
      dial:Number.isInteger(p.dial)&&p.dial>=880&&p.dial<=1080?p.dial:938};
  }catch{return fresh()}
}
const pad=n=>String(n).padStart(2,'0');

export function mount(root,{en=false,signal,hold=()=>{}}){
  const t=(ar,eng)=>en?eng:ar;
  const p=resume();
  const title=t('الوردية الأخيرة','The Last Shift');
  const chapters=[t('المضخّة','Pumps'),t('السجلّ','Logbook'),t('الاتصال','Call')];
  const page=node('article','game');
  page.setAttribute('dir',en?'ltr':'rtl');
  page.lang=en?'en':'ar';
  const status=node('small','storage');
  const heading=node('h1','title',title);
  const reset=action(t('ابدأ من جديد','Restart'),()=>{
    confirm.hidden=false;
    cancel.focus();
  },'sub');
  const cancel=action(t('إلغاء','Cancel'),()=>{confirm.hidden=true;reset.focus()});
  const confirm=node('div','confirm',text(t('تمسح تقدّمك في الوردية فقط؟','Clear just your shift progress?')),
    row(cancel,action(t('امسح التقدّم','Clear progress'),()=>{
      confirm.hidden=true;
      Object.assign(p,fresh());
      save();
      render(true);
    },'main')));
  confirm.hidden=true;
  const path=node('ol','steps');
  const scene=node('section','scene');
  const message=node('p','message');
  message.setAttribute('role','status');
  const head=node('div','head',node('div','brand',mono('RAVEN  /  N° 06'),heading),
    node('span','side',t('لعبة جانبية','Side story')));
  page.append(head,path,confirm,scene,message,node('footer','foot',status,reset));
  root.replaceChildren(page);
  function save(){
    try{
      localStorage.setItem(key,JSON.stringify(p));
      status.textContent=t('حُفظ تقدّمك على هذا الجهاز','Progress saved on this device');
    }catch{status.textContent=t('التخزين غير متاح. تقدّمك مؤقّت.','Storage unavailable. This session only.')}
  }
  function say(s){message.textContent=s}
  function next(){p.step++;save();render(true,true)}
  let dispose;
  function render(focus=false,advanced=false){
    dispose?.();dispose=null;
    say('');scene.replaceChildren();
    path.replaceChildren(...chapters.map((name,i)=>{
      const item=node('li',i<p.step?'passed':i===p.step?'here':'later',mono(i<p.step?'✓':pad(i+1)),name);
      if(i===p.step)item.setAttribute('aria-current','step');
      return item;
    }));
    const ctx={scene,p,save,en,t,next,hold,say,signal,title};
    dispose=[station,logbook,receiver,souvenir][p.step](ctx);
    window.RavenCheckpoint?.({id:'patrol', slot:scene, stage:p.step,
      state:p.step===3?'finished':'playing',
      award:advanced?'patrol-'+p.step:null, step:p.step<3?p.step:null,
      title:p.step===3?title:chapters[p.step-1], tier:['','bronze','silver','gold'][p.step]});
    if(focus){
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      page.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  save();render();
  const cleanup=()=>{dispose?.();dispose=null};
  signal.addEventListener('abort',cleanup,{once:true});
  return cleanup;
}

function station({scene,p,t,save,next,say}){
  const labels=[t('الكشك','Kiosk'),t('المضخّة اليسرى','Left pump'),t('المضخّة اليمنى','Right pump')];
  const coords=[[79,60],[36,64],[51,63]];
  const codes=['1 · 3 · 2','1 · 2 · 3','1 · 3 · 2'];
  const pictureText=t('مضخّتان تحت ضوء أحمر. الكشك إلى اليمين.','Two pumps under a red light. A kiosk stands to their right.');
  const field=node('div','photo',picture(5,pictureText),node('span','cam',mono('CAM  04  /  02:25')));
  const lens=node('div','lens');
  lens.hidden=true;
  lens.setAttribute('aria-hidden','true');
  field.append(lens);
  const clues=node('div','clues');
  const hints=node('div','inspect');
  const prompt=text(t('قال الحارس «سلّمت الصندوق لصاحب المفتاح». بعد ساعة اتصل صاحبه من بيته. لم يأتِ إلى المحطة أصلًا.',
    '“I handed the box to the key holder,” the guard said. An hour later its owner called from home. He had never been to the station.'));
  const task=text(t('افحص الكشك والمضخّتين. طابِق ثقوب قصاصة الحارس مع نسخة الإيصال في إحدى المضخّتين.',
    'Inspect the kiosk and both pumps. Match the holes in the guard’s receipt to a pump copy.'));
  const choose=node('div','match',node('h3','question',t('أين جرى التسليم؟','Where was the handover?')),
    row(...[1,2].map(i=>action(labels[i],()=>{
      if(i===1)return say(t('انظر إلى المجموعة الوسطى. في قصاصة الحارس ثلاثة ثقوب.','Count the middle cluster. The guard’s slip has three holes.'));
      next();
    }))));
  const pins=[];
  let selected;
  function select(i){
    if(!p.seen.includes(i)){p.seen.push(i);save()}
    selected=i;draw();say('');
  }
  coords.forEach(([x,y],i)=>{
    const pin=action(pad(i+1),()=>select(i),'pin');
    pin.setAttribute('aria-label',labels[i]);
    Object.assign(pin.style,{left:x+'%',top:y+'%'});
    pins.push(pin);field.append(pin);
  });
  function draw(){
    const i=selected;
    lens.hidden=i==null;
    if(i!=null){
      const [x,y]=coords[i];
      lens.style.left=x+'%';lens.style.top=y+'%';
      lens.style.backgroundPosition=(50+(x-50)*1.18)+'% '+(50+(y-50)*1.30)+'%';
      hints.replaceChildren(mono(i===0?'DESK / 01':i===1?'M–5 / 02:21':'M–6 / 02:25'),
        node('strong','',[
          t('قصاصة الحارس · نصف تردّد المسجّل 9_._','Guard’s slip · recorder frequency 9_._'),
          t('نسخة باهتة · أسفلها حبر أزرق','Faded copy · blue ink at the foot'),
          t('نسخة ممزّقة · بقي من التردّد _7.6','Torn copy · frequency fragment _7.6')
        ][i]));
    }else hints.replaceChildren(text(t('المس الدوائر في الصورة أو استخدم الأزرار أدناه.','Tap a numbered marker or use the buttons below.')));
    pins.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.textContent=p.seen.includes(j)?'✓':pad(j+1)});
    clues.replaceChildren(...labels.map((label,j)=>{
      const read=p.seen.includes(j);
      const holes=node('span','punch');
      holes.setAttribute('aria-hidden','true');
      if(read)for(const n of codes[j].split(' · '))holes.append(node('span','',...'•'.repeat(+n)));
      const sample=action([node('span','',label),read?holes:mono(pad(j+1)),read?mono(codes[j]):null],()=>{select(j);clues.children[j].focus({preventScroll:true})},'slip');
      sample.setAttribute('aria-pressed',String(i===j));
      return sample;
    }));
    choose.hidden=p.seen.length<3;
  }
  hints.setAttribute('aria-live','polite');
  selected=p.seen.at(-1);
  draw();
  scene.append(node('div','lead',prompt,field),node('div','work',task,clues,hints,choose));
}

function logbook({scene,p,t,save,next,say}){
  const events=[
    [t('توقيع تسلّم الصندوق','Box signed out'),'02:25',t('ساعة المضخّة تسبق بثماني دقائق','Pump clock runs 8 min fast'),'02:17'],
    [t('إنكار المالك','Owner denies receipt'),'03:17',t('توقيت الشبكة دقيق','Network time is exact'),'03:17'],
    [t('فتح شباك التسليم','Hatch opens'),'02:16',t('ساعة الكشك دقيقة','Kiosk clock is exact'),'02:16'],
    [t('سحب المفتاح الوحيد','Only key withdrawn'),'02:14',t('ساعة الخزنة تتأخّر خمس دقائق','Safe clock runs 5 min slow'),'02:19']
  ];
  const sorted=[2,0,3,1];
  const board=node('div','records');
  const instruction=text(t('يقول الحارس إنه رأى المفتاح بيد المستلم. صحّح فروق الساعات ذهنيًا، ثم اختر الأحداث من الأقدم إلى الأحدث.',
    'The guard says he saw the key in the recipient’s hand. Correct the clocks in your head, then tap events from earliest to latest.'));
  const strip=node('div','strip');
  const hint=node('p','text',t('اضغط حدثًا محدّدًا لإزالته من الترتيب.','Tap a selected event to remove it.'));
  const submit=action(t('طابق السجلّ','Reconcile log'),()=>{
    const wrong=p.order.findIndex((id,i)=>id!==sorted[i]);
    if(wrong!==-1){
      const [title,,,time]=events[p.order[wrong]];
      say(t('راجع الموضع '+(wrong+1)+'. التوقيت الصحيح لحدث «'+title+'» هو '+time+'.',
        'Check position '+(wrong+1)+'. The corrected time for “'+title+'” is '+time+'.'));
      return;
    }
    next();
  },'main');
  events.forEach(([title,at,note],i)=>{
    const button=action([node('span','slot'),node('span','detail',node('strong','',title),node('small','',note)),mono(at)],()=>{
      p.order=p.order.includes(i)?p.order.filter(n=>n!==i):[...p.order,i];
      save();draw();say('');
    },'event');
    board.append(button);
  });
  function draw(){
    strip.replaceChildren(...sorted.map((_,i)=>mono(p.order[i]==null?'—':events[p.order[i]][1])));
    [...board.children].forEach((b,i)=>{
      const index=p.order.indexOf(i);
      b.setAttribute('aria-pressed',String(index!==-1));
      b.firstElementChild.textContent=index===-1?'+':pad(index+1);
    });
    submit.disabled=p.order.length!==4;
  }
  const clear=action(t('أعد الترتيب','Clear order'),()=>{p.order=[];draw();save();say('')});
  const plate=node('div','watch',picture(12),node('span','cam',mono('M–6   /   02:25')));
  scene.append(node('div','lead',plate,instruction),
    node('div','work',board,strip,hint,row(submit,clear)));
  draw();
}
