// These short activities keep the original routes, budgets, cue windows and prompts.
export function openGame(id, label) {
  const byId = key => document.getElementById(key);
  const value = key => Number(byId(key).value);
  const message = (ar,en) => label(byId('msg'),ar,en);
  const on = (name,fn) => document.querySelectorAll('[data-action="'+name+'"]').forEach(button =>
    button.addEventListener('click', () => fn(Number(button.dataset.value))));
  const answer = (name,index,yes,no) => on(name,n => message(...(n===index ? yes : no)));
  const fixed = (name,ar,en) => on(name,() => message(ar,en));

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
      slots.forEach((button,i) => label(button,cut[i]?.ar || 'خانة '+(i+1),cut[i]?.en || 'Slot '+(i+1)));
    }
    function stop() { pause();nextFrame=null;byId('stage').replaceChildren(); }
    for (const shot of shots) {
      const button=document.createElement('button');
      button.type='button';button.className='shot';button.setAttribute('aria-pressed','false');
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
        'Your cut runs '+total+' seconds. '+(total>12?'It exceeds the brief.':sequential?'The place, action and effect follow in sequence.':'The place, action and effect appear in a different order.'));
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
    if(!Number.isFinite(a+b)||Math.min(a,b)<1194) return message('تبدأ الفحوص من 19:54.','Checks start at 19:54.');
    if(a+4>b && b+3>a) return message('الفحصان يحتاجان الشاشة في الوقت نفسه.','Both checks are using the screen at the same time.');
    const last=Math.max(a+4,b+3), clock=Math.floor(last/60)+':'+String(last%60).padStart(2,'0');
    message('الشاشة جاهزة '+clock,'Screen ready at '+clock+'.');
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
      ['تظهر تفاصيل الملمس.','The surface detail is visible.']:['جرّب وسط المجال للاتساع والتعريض.','Try bringing width and exposure towards the middle.'])));
  }
  if (id===4) {
    byId('t').addEventListener('input',() => {byId('v').textContent=value('t').toFixed(1);});
    on('tst',() => {
      const difference=Math.abs(value('t')-2);
      message(...(difference<=.25?['متزامن مع الورقة.','In sync with the paper.']:
        ['الفارق '+difference.toFixed(1)+' ثانية.','The cue is '+difference.toFixed(1)+' seconds off.']));
    });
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
        else return message('الرصيد المتبقي أقل من الكلفة.','There are too few units remaining.');
        button.setAttribute('aria-pressed',String(chosen.has(key)));byId('l').textContent=left;
        message(...(chosen.has('mic')&&chosen.has('place')?['غطّيت الحوار والمكان بكلفة '+(10-left)+'.','Dialogue and location are covered for '+(10-left)+' units.']:
          ['تحتاج إلى ميكروفون ومكان.','You still need a microphone and location.']));
      });
      byId('o').append(button);
    }
  }
  if (id===8) on('m',() => message('سلّم الجهاز للمونتير.','Pass the device to the editor.'));
  if (id===9) {
    const date=new Date().toISOString().slice(0,10);
    label(byId('d'),'اليوم '+date,'Today · '+date);
    const briefs=[['مكان ثم فعل ثم أثر','Place, action, effect'],['اضغط المشهد إلى 12 ثانية','Cut the scene to twelve seconds'],['حافظ على الاستمرارية','Match the continuity']];
    const brief=briefs[[...date].reduce((sum,char)=>sum+char.charCodeAt(0),0)%3];
    on('go',()=>message(...brief));
  }
  if (id===10) {
    const done=new Set();
    on('f',n=>{done.add(n);message(...(done.size===3?['اكتملت ليلة العرض.','Screening night is complete.']:['أكملت '+done.size+' من 3 فصول.','Completed '+done.size+' of 3 chapters.']));});
  }
  if (id===11) fixed('g','تكليف محلي من القوالب. ابدأ بالمكان ثم الفعل ثم الأثر.','Local template brief. Start with place, then action, then effect.');
  if (id===12) fixed('s','جرّب نقل المكان إلى البداية وقارن النسختين.','Move the place to the opening and compare the cuts.');
  if (id===13) on('b',() => {
    byId('c').replaceChildren();
    for (const [ar,en] of [['واجهة · 5 ث','Exterior · 5 s'],['يد · 4 ث','Hand · 4 s'],['ظرف · 3 ث','Envelope · 3 s']]) {
      const card=document.createElement('p');label(card,ar,en);byId('c').append(card);
    }
    message('ثلاث بطاقات جاهزة.','Three shot cards are ready.');
  });
  if (id===14) answer('a',1,['صحيح. الفحص أربع دقائق.','The check takes four minutes.'],['راجع مدة فحص الترجمة.','Review the subtitle check duration.']);
  if (id===15) on('m',() => message(...(value('a')>value('b')+10?['الحوار واضح.','Dialogue is clear.']:['ارفع الحوار فوق الموسيقى.','Raise the dialogue above the music.'])));
  if (id===16) {
    let remaining=30;
    const timer=setInterval(()=>{if(document.hidden)return;byId('t').textContent=--remaining;if(remaining===0){clearInterval(timer);message('انتهى الوقت.','Time is up.');}},1000);
    on('ok',()=>{clearInterval(timer);if(remaining>0)message('أنهيت المونتاج وبقي '+remaining+' ثانية.','You finished with '+remaining+' seconds left.');});
    window.addEventListener('pagehide',event=>{if(!event.persisted)clearInterval(timer);});
  }
  if (id===17) fixed('h','واجهة، يد، ظرف.','Exterior, hand, envelope.');
  if (id===18) {let n=0;on('h',()=>{n++;message(n+'/5'+(n>=5?' · ثابت':''),n+'/5'+(n>=5?' · steady':''));});}
  if (id===19) answer('a',1,['الظل على يسار الجسم.','The shadow is on the left.'],['الظل في الجهة المقابلة للضوء.','The shadow falls opposite the light.']);
  if (id===20) on('s',()=>message('وضعت المؤثر عند '+value('t')+' ث.','Cue placed at '+value('t')+' s.'));
  if (id===21) answer('a',2,['ينقص الشحنة وصف اللغة.','The language field is missing.'],['تحقق من لغة الشحنة.','Check the delivery language.']);
  if (id===22) answer('a',0,['يُفحص الصوت أولًا.','Sound is checked first.'],['افحص الصوت قبل الفيلم.','Check the sound before the screening.']);
  if (id===23) fixed('g','الردهة، المونتاج، الضوء، الصوت، ثم العرض.','Lobby, editing, light, sound, then screening.');
  if (id===24) fixed('e','أُسدلت الستارة. نسختك جاهزة.','The curtain is down. Your cut is ready.');
  if (id===25) {
    fixed('a','جرّب عين الاستمرارية.','Try Continuity Eye.');
    fixed('b','جرّب طاولة الضوء.','Try Light Table.');
    fixed('c','جرّب المخرج والمونتير.','Try Director and Editor.');
  }
}
