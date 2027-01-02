import {reels} from './reels.js';
export function openGame(id, label, scene=()=>{}) {
  const byId = key => document.getElementById(key);
  const value = key => Number(byId(key).value);
  const message = (ar,en,mood='step',fx) => { label(byId('msg'),ar,en);scene(mood,fx); };
  const on = (name,fn) => document.querySelectorAll('[data-action="'+name+'"]').forEach(button =>
    button.addEventListener('click', () => fn(Number(button.dataset.value))));
  const answer = (name,index,yes,no) => on(name,n => message(...(n===index ? yes : no),n===index?'win':'danger'));
  reels(id,label,on,message,scene);

  if (id===1) {
    const shots = [
      {id:'exterior', ar:'واجهة المبنى', en:'Exterior', duration:5},
      {id:'hand', ar:'يد تضع الظرف', en:'Hand placing the envelope', duration:4},
      {id:'envelope', ar:'الظرف على الطاولة', en:'Envelope on the table', duration:3},
      {id:'lamp', ar:'المصباح', en:'Lamp', duration:6}
    ];
    const slots=[byId('t0'),byId('t1'),byId('t2')], history=[];
    let cut=[null,null,null], selected=null, timer, nextFrame, remaining, started;
    function pause() {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (performance.now() - started));
    }
    function resume() {
      if (document.hidden || timer !== undefined || !nextFrame) return;
      started = performance.now();
      timer = setTimeout(() => {
        timer = undefined;
        const advance = nextFrame;
        nextFrame = null;
        advance();
      }, remaining);
    }
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    function draw() {
      slots.forEach((button,i) => {
        label(button,cut[i]?.ar || 'خانة '+(i+1),cut[i]?.en || 'Slot '+(i+1));
        if(cut[i])button.style.setProperty('--shot','url(../after-show/assets/'+cut[i].id+'.webp)');
        else button.style.removeProperty('--shot');
      });
    }
    function stop() { pause();nextFrame=null;byId('stage').replaceChildren(); }
    for (const shot of shots) {
      const button=document.createElement('button');
      button.type='button';button.className='shot';button.style.setProperty('--shot','url(../after-show/assets/'+shot.id+'.webp)');button.setAttribute('aria-pressed','false');
      label(button,shot.ar+' · '+shot.duration+' ث',shot.en+' · '+shot.duration+' s');
      button.addEventListener('click',() => {
        selected=shot;
        for(const item of byId('lib').children) item.setAttribute('aria-pressed',String(item===button));
        message('اختر خانة للقطة '+shot.ar,'Choose a slot for '+shot.en+'.');
      });
      byId('lib').append(button);
    }
    slots.forEach((button,i) => button.addEventListener('click',() => {
      if(!selected) return message('اختر لقطة أولًا.','Choose a shot first.');
      stop();history.push([...cut]);
      const previous=cut.indexOf(selected);
      if(previous!==-1) cut[previous]=cut[i];
      cut[i]=selected;draw();
    }));
    on('undo',() => { if(history.length){stop();cut=history.pop();draw();message('تراجعت عن آخر تعديل.','Undid the last edit.');} });
    on('play',() => {
      if(cut.includes(null)) return message('ركّب ثلاث لقطات أولًا.','Place all three shots first.');
      stop();
      const total=cut.reduce((sum,shot) => sum+shot.duration,0);
      const sequential=cut.every((shot,i) => shot===shots[i]);
      message('نسختك '+total+' ثانية. '+(total>12?'تجاوزت المهلة.':sequential?'بدأت بالمكان وانتهيت بأثر الفعل.':'تغيّر ترتيب المكان والفعل والأثر.'),
        'Your cut runs '+total+' seconds. '+(total>12?'It exceeds the brief.':sequential?'The place, action and effect follow in sequence.':'The place, action and effect appear in a different order.'),sequential?'win':'danger');
      const snapshot=[...cut];
      function frame(i) {
        const shot=snapshot[i],caption=document.createElement('p'),image=new Image();
        label(caption,shot.ar+' · '+shot.duration+' ث',shot.en+' · '+shot.duration+' s');
        image.alt='';image.width=440;image.height=248;
        image.addEventListener('error',() => image.remove(),{once:true});
        image.src='../after-show/assets/'+shot.id+'.webp';
        byId('stage').replaceChildren(image,caption);
        remaining = shot.duration * 1000;
        nextFrame = () => {
          if (i+1 < snapshot.length) frame(i+1);
          else label(caption,'انتهى العرض · '+total+' ث','End of cut · '+total+' s');
        };
        resume();
      }
      frame(0);
    });
    draw();
  }

  if (id===2) on('run',() => {
    const minutes = input => input.valueAsNumber/60000;
    const a=minutes(byId('a')), b=minutes(byId('b'));
    if(!Number.isFinite(a+b)||Math.min(a,b)<1194) return message('تبدأ الفحوص من 19:54.','Checks start at 19:54.','danger');
    if(a+4>b && b+3>a) return message('الفحصان يحتاجان الشاشة في الوقت نفسه.','Both checks are using the screen at the same time.','danger');
    const last=Math.max(a+4,b+3), clock=String(Math.floor(last/60)%24).padStart(2,'0')+':'+String(last%60).padStart(2,'0');
    if(last===1201) message('جاهزين '+clock+'. كسبت كل دقيقة، نبّه الجمهور بتأخّر العرض دقيقة.','Ready at '+clock+'. Best possible. Announce a one-minute delay.','win');
    else message('جاهزين '+clock+'. تقدر تختصر '+(last-1201)+' دقيقة بين الفحوص.','Ready at '+clock+'. You can save '+(last-1201)+' min.','step');
  });
  if (id===3) {
    const canvas=document.createElement('canvas');canvas.width=480;canvas.height=96;
    const preview=byId('pv');preview.append(canvas);
    const c=canvas.getContext('2d');
    function draw() {
      if(!c) return;
      const a=value('p')/100*Math.PI, spread=.05+value('w')/120, exposure=.65+value('e')/85;
      const dx=Math.cos(a)*205,dy=Math.sin(a)*43;
      const grad=c.createLinearGradient(240-dx,48-dy,240+dx,48+dy);
      grad.addColorStop(0,'#fbefcf');grad.addColorStop(Math.min(.95,spread),'#888876');grad.addColorStop(1,'#30332e');
      c.filter='brightness('+exposure+')';c.fillStyle=grad;c.fillRect(0,0,480,96);
    }
    document.querySelectorAll('input').forEach(el => el.addEventListener('input',draw));draw();
    on('chk',() => message(...(value('w')>30&&value('w')<70&&value('e')>30&&value('e')<75 ?
      ['تظهر تفاصيل الملمس.','The surface detail is visible.','win']:['جرّب وسط المجال للاتساع والتعريض.','Try bringing width and exposure towards the middle.','danger'])));
  }
  if (id===5) answer('ans',2,['رقم الإصدار ناقص.','The version number is missing.'],['راجع خانة الإصدار.','Check the version field.']);
  if (id===6) answer('ans',1,['تغيّر الدفتر والإضاءة.','Both the notebook and the light changed.'],['بقي الكوب على اليمين.','The cup stayed on the right.']);
  if (id===7) {
    const chosen=new Set();
    const items=[['mic',4,'ميكروفون','Microphone'],['place',3,'مكان','Location'],['light',4,'إضاءة','Lighting'],['music',2,'موسيقى','Music']];
    let left=10;
    for(const [key,cost,ar,en] of items) {
      const button=document.createElement('button');button.type='button';button.className='ghost';button.setAttribute('aria-pressed','false');
      label(button,ar+' · '+cost,en+' · '+cost);
      button.addEventListener('click',() => {
        if(chosen.has(key)){chosen.delete(key);left+=cost;}
        else if(left>=cost){chosen.add(key);left-=cost;}
        else return message('الرصيد المتبقي أقل من الكلفة.','There are too few units remaining.','danger');
        button.setAttribute('aria-pressed',String(chosen.has(key)));byId('l').textContent=left;
        message(...(chosen.has('mic')&&chosen.has('place')?['غطّيت الحوار والمكان بكلفة '+(10-left)+'.','Dialogue and location are covered for '+(10-left)+' units.','win']:
          ['تحتاج إلى ميكروفون ومكان.','You still need a microphone and location.']));
      });
      byId('o').append(button);
    }
  }
  if (id===14) answer('a',1,['صحيح. الفحص أربع دقائق.','The check takes four minutes.'],['راجع مدة فحص الترجمة.','Review the subtitle check duration.']);
  if (id===19) answer('a',1,['الظل على يسار الجسم.','The shadow is on the left.'],['الظل في الجهة المقابلة للضوء.','The shadow falls opposite the light.']);
  if (id===21) answer('a',2,['ينقص الشحنة وصف اللغة.','The language field is missing.'],['تحقق من لغة الشحنة.','Check the delivery language.']);
  if (id===22) answer('a',0,['يُفحص الصوت أولًا.','Sound is checked first.'],['افحص الصوت قبل الفيلم.','Check the sound before the screening.']);
}
