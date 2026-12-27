import {button, clock, copy, date, day, details, download, el, grid, input, label, line, link, live, note, panel, paper, publicUrl, read, row, select, stamp, textbox, week, write} from './ui.js';
import {editions, programs} from './catalog.js';

export function schedule(id) {
  const title = programs[id-76].title;
  const key='event-'+id;
  const defaults=new Date();
  defaults.setHours(21,0,0,0);
  defaults.setDate(defaults.getDate() + (5-defaults.getDay()+7)%7);
  if (defaults.getTime()<Date.now()) defaults.setDate(defaults.getDate()+7);
  const saved=read(key,{when:day(defaults)+'T21:00',where:''});
  const when=input({type:'datetime-local',value:saved.when});
  const where=input({type:'url',dir:'ltr',placeholder:'https://…',value:saved.where,maxlength:300});
  const feedback=live();
  const dateOf=()=>new Date(when.value);
  function valid(){
    if (isNaN(+dateOf()) || (where.value && !publicUrl(where.value))) {
      feedback.textContent='حدّد وقتًا صالحًا ورابط https اختياريًا.';return false;
    }
    return true;
  }
  const local = () => dateOf().toLocaleString('ar-EG-u-nu-latn',{weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const invite = () => valid() ? ['RAVEN · '+title,local()+' · '+zone,where.value].filter(Boolean).join('\n') : '';
  const save=button('حفظ الموعد',()=>{
    if (!valid()) return;
    write(key,{when:when.value,where:where.value});
    feedback.textContent='موعدك المقترح · '+local();
  });
  const calendar=button('تنزيل للتقويم',()=>{
    if (!valid()) return;
    const utc = d => d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const list=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//RAVEN//Community//AR','BEGIN:VEVENT',
      'UID:raven-club-'+id+'-'+utc(dateOf())+'@iid7oom21.github.io','DTSTAMP:'+utc(new Date()),
      'DTSTART:'+utc(dateOf()),'DURATION:PT1H','SUMMARY:RAVEN · '+title];
    if(id===76) list.push('RRULE:FREQ=WEEKLY');
    if(where.value) list.push('URL:'+new URL(where.value).href);
    download('raven-session-'+id+'.ics',list.concat('END:VEVENT','END:VCALENDAR','').join('\r\n'),'text/calendar;charset=utf-8');
  });
  return details('تنسيق موعد البث والدعوة',
    note('اختر موعدًا مقترحًا بتوقيت جهازك · '+zone+'. أضف رابط بثّك وشارك الدعوة بنفسك. مدّة التقويم ساعة'+(id===76?' تتكرّر أسبوعيًا':'')+'.'),
    grid(label('التاريخ والوقت',when),label('رابط البث الاختياري',where)),row(save,calendar,copy(invite,'نسخ الدعوة')),feedback);
}

function sessionClock(dispose) {
  const display=el('strong',{dir:'ltr',class:'rclub-clock'},'00:00');
  let elapsed=0,started=0,job;
  const seconds=()=>elapsed+(started ? (performance.now()-started)/1000:0);
  const watch=()=>{display.textContent=clock(seconds());};
  const toggle=button('بدء الجلسة',()=>{
    if (started) {
      elapsed=seconds(); started=0; clearInterval(job); toggle.textContent='متابعة الجلسة';
    } else {
      started=performance.now();job=setInterval(watch,300);toggle.textContent='إيقاف مؤقت';
    }
    watch();
  },'rclub-primary');
  dispose.push(()=>clearInterval(job));
  return row(display,toggle,button('تصفير',()=>{started=elapsed=0;clearInterval(job);toggle.textContent='بدء الجلسة';watch();}));
}
export function investigation(dispose) {
  const key='votes-'+week();
  let poll=read(key,{values:[0,0,0],ended:false});
  const names=['نتفحّص الهامش','نقارن التوقيعات','نستمع إلى الشاهد'];
  const votes=el('div',{class:'rclub-stack'});
  const summary=live();
  function render(){
    const total=poll.values.reduce((a,b)=>a+b,0);
    const best=Math.max(...poll.values);
    const winners=names.filter((_,i)=>poll.values[i]===best);
    summary.textContent=(poll.ended?'أغلق التصويت':'الأصوات المدخلة')+' · '+total+
      (total && poll.ended?' · '+(winners.length===1 ? winners[0] : 'تعادل بين '+winners.join(' و')):'');
    const cards=names.map((name,i)=>{
      const count=input({type:'number',min:0,max:1000000,value:poll.values[i],disabled:poll.ended});
      count.onchange=()=>{
        if(count.value==='' || !count.validity.valid) count.value=poll.values[i];
        poll.values[i]=Number(count.value);save();
      };
      const increment=button('صوت إضافي',()=>{poll.values[i]=Math.min(1000000,poll.values[i]+1);save();});
      increment.disabled=poll.ended;
      return el('div',{class:'rclub-choice'},label(name,count),increment,el('progress',{value:poll.values[i],max:total||1,'aria-label':name}));
    });
    votes.replaceChildren(...cards,row(button(poll.ended?'استئناف التصويت':'إغلاق التصويت',()=>{poll.ended=!poll.ended;save();}),
      button('جولة جديدة',()=>{if(confirm('تصفير أصوات هذه الجولة؟')) {poll={values:[0,0,0],ended:false};save();}}),
      copy(()=>[summary.textContent,...names.map((n,i)=>n+' · '+poll.values[i])].join('\n'),'نسخ الحصيلة')));
  }
  function save(){write(key,poll);render();}
  render();
  return panel('تحقيق الأسبوع',row(link('فتح اللغز 03 في تبويب جديد','#case-3',{target:'_blank',rel:'noopener'}),link('لوحة الشرف','#club-77')),
    sessionClock(dispose),note('اسأل جمهور بثّك عن وجهة التحقيق. أدخل مجموع كل خيار من الشات يدويًا أو أضف صوتًا لكل رد. يبدأ سجل جديد كل جمعة.'),
    votes,summary,schedule(76));
}

export function annotate(dispose){
  const picker=select(editions.map(([i,time])=>'الحلقة '+i+' · '+time));
  const player=el('video',{class:'rclub-episode',controls:true,playsinline:true,preload:'none'});
  const fallback=link('المشاهدة في المكتبة ↗','../episodes/',{target:'_blank',rel:'noopener'});
  const prompt=live(), status=live();
  const field=textbox('اكتب تعليقًا يقرؤه مقدم الجلسة');
  const topic=select(['تفاصيل الخلفية','الصوت','حركة الكاميرا']);
  const rows=el('div',{class:'rclub-stack'});
  const seconds=input({type:'number',min:0,value:0});
  let list=[],key='';
  function render(){
    write(key,list);
    rows.replaceChildren(...list.map((item,i)=>row(button(clock(item.time),()=>{
      seconds.value=item.time;
      player.currentTime=item.time;
    }),line(item.topic+' · '+item.text),button('حذف',()=>{list.splice(i,1);render();}))));
  }
  function change(){
    const [id,duration,asset,question]=editions[picker.selectedIndex];
    const [minutes,secs]=duration.split(':').map(Number);
    seconds.max=minutes*60+secs;seconds.value=0;
    player.poster='../assets/home/episode-'+id+'.webp';
    player.src='https://res.cloudinary.com/du88n6b83/video/upload/v'+asset+'/raven17/episode-'+id+'.mp4';
    fallback.href='../episodes/?episode='+id;
    prompt.textContent=question;status.textContent='';
    key='comments-'+id;list=read(key,[]);render();
  }
  player.ontimeupdate=()=>{if (document.activeElement!==seconds) seconds.value=Math.floor(player.currentTime);};
  player.onerror=()=>{status.textContent='تعذّر تحميل الفيلم. استخدم المكتبة وحدّد الثانية يدويًا.';};
  dispose.push(()=>{player.pause();player.removeAttribute('src');player.load();});
  const save=button('إضافة تعليق',()=>{
    if (!field.value.trim()||!seconds.value||!seconds.validity.valid) {status.textContent='أضف تعليقًا وثانية ضمن مدة الحلقة.';return;}
    list.push({topic:topic.value,time:Number(seconds.value),text:field.value.trim()});
    list.sort((a,b)=>a.time-b.time);
    field.value='';status.textContent='حُفظ التعليق في سجل الحلقة.';render();
  });
  picker.onchange=change;
  change();
  return panel('طاولة المشاهدة',label('اختر الحلقة',picker),player,row(fallback),prompt,
    note('شارك شاشتك عبر أداة بثّك. اكتب الملاحظة أثناء العرض أو أدخل توقيتها يدويًا. المس التوقيت لإعادة اللقطة.'),
    grid(label('الثانية',seconds),label('مسار التعليق',topic)),label('التعليق',field),row(save,
      copy(()=>list.map(c=>clock(c.time)+' · '+c.topic+' · '+c.text).join('\n'),'نسخ التعليقات')),status,rows,schedule(85));
}
export function stories(dispose) {
  const path=el('div',{class:'rclub-stack'});
  const branches=[
    ['من وضع المفتاح هنا؟','«لم أقل إنه مفتاح.» يطوي الحارس الكيس ويغلق النافذة.','الاستعجال في تسمية الغرض يغيّر ما يرويه الشاهد.'],
    ['أيّ صوت سمعته أولًا؟','«احتكاك معدن، ثم وقع حذاءين مختلفين.» يشير الحارس إلى الرصيف.','السؤال المفتوح يكشف تفصيلًا سمعيًا قبل تفسيره.']
  ];
  const log=textbox('ماذا افترضنا في السؤال الأول؟');
  log.value=read('story-review','');
  const compare=()=>path.replaceChildren(...branches.map(([q,a,lesson])=>paper(q,a+'\n'+lesson)));
  const feedback=live();
  return panel('محطّة لم تغادرها القطارات',sessionClock(dispose),
    line('مشهد تدريبي. عاد الحارس وفي يده كيس مختوم. اطلب من الحضور اختيار سؤال واحد ثم اقرأ ردّ الحارس.'),
    row(branches.map(([q,a])=>button(q,()=>path.replaceChildren(paper(q,a))))),path,
    row(button('مقارنة المسارين',compare),link('جرّب لعبة «غرفة تدور» ↗','../#game-1',{target:'_blank',rel:'noopener'}),
      link('جرّب الحوار في ثلاثة أسئلة ↗','#case-17',{target:'_blank',rel:'noopener'})),
    label('خلاصة النقاش',log),row(button('حفظ الخلاصة',()=>{write('story-review',log.value);feedback.textContent='حُفظت على هذا الجهاز.';}),copy(()=>log.value)),feedback,schedule(89));
}

const hints=['أمشي معك بلا خطى','أطول حين تميل الشمس','أقصر عند الظهيرة','أظهر على الجدار بلا حبر','قد يسبقني صاحبي وقد أسبقه','يفصلني عن الضوء جسم','أختفي في الظلام التام'];
export function sevenDays(){
  const weekpanel=el('div',{class:'rclub-stack'});
  const summary=live();
  const start=input({type:'date',value:read('campaign-day',week())});
  const channel=['تيك توك','يوتيوب','الموقع'];
  const fields=el('div',{class:'rclub-stack'});
  function render(){
    const base=Date.parse(start.value+'T00:00');
    if(!Number.isFinite(base)) return;
    write('campaign-day',start.value);
    const key='clues-'+start.value;
    const found=new Set(read(key,[]));
    const now=Date.now();
    const posts=hints.map((hint,i)=>{
      const scheduled=new Date(base);
      const ms=scheduled.setDate(scheduled.getDate()+i);
      const source=channel[i%3];
      const title='اليوم '+(i+1)+' · '+source;
      const localDay = date(ms);
      const post=title+' · '+localDay+'\n'+hint+'\n#RAVEN';
      return {title,post,hint,ms,localDay};
    });
    const all=()=>posts.map(p=>p.post).join('\n\n');
    fields.replaceChildren(...posts.map(({post})=>row(line(post),copy(()=>post,'نسخ المنشور'))),button('تنزيل خطة الأيام السبعة',()=>download('raven-week.txt',all())));
    summary.textContent='التلميحات المجموعة · '+found.size+' / 7';
    weekpanel.replaceChildren(...posts.map(({ms,title,hint,localDay},i)=>{
      const record=button(found.has(i)?'جُمِع':'اجمع التلميح',()=>{found.add(i);write(key,[...found]);render();});
      record.disabled=ms>now || found.has(i);
      return el('article',{class:'rclub-paper'},stamp(title),ms>now?note('يتاح في '+localDay):line(hint),record);
    }));
    if(found.size===7) weekpanel.append(paper('دفتر المحطة',hints.join('\n')));
  }
  start.onchange=render;
  render();
  return panel('دفتر الأيام السبعة',note('نقطة البداية الجمعة. افتح النسخة المحلية من تلميح كل يوم، ثم جرّب إجابتك في المحطة.'),
    summary,weekpanel,link('أدخل الإجابة في المحطة','#terminal'),
    details('خطة المنسّق · تشمل التلميحات كلها',label('تاريخ أول منشور',start),
      note('المواعيد بتوقيت جهازك. انسخ النصوص وانشرها بنفسك على القنوات المختارة.'),fields));
}
