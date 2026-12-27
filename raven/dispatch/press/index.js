import {el,p,title,note,stamp,photo,group,row,card,grid,button,link,field,input,select,fold,file,actions} from './ui.js';
import {work,stills,bio,statement,prompts,chapter,evidence} from './editorial.js';
import {media,roadmap,watchNight} from './studio.js';
import {terminal} from './sample.js';

const source='https://github.com/iid7oom21/abdulrhman/';
const sounds = [
  ['rain','مطر'],['bell','جرس'],['steps','خطوات'],['door','باب'],
  ['train','قطار'],['typewriter','آلة كاتبة'],['wind','رياح'],
  ['paper','فتح ملف'],['clock','ساعة'],['radio','راديو قديم']
];

function language(root,api,draw) {
  const body=group('body');
  let en=api.en;
  const toggle=button('',()=>{en=!en;update();api.done()});
  function update() {
    body.dir=en?'ltr':'rtl';body.lang=en?'en':'ar';
    toggle.textContent=en?'العربية':'English';
    body.replaceChildren(...draw(+en));
  }
  root.append(toggle,body);update();
}

function screening(root,api) {
  document.body.classList.add('press-screening');
  const exit=link('العودة إلى الفهرس  /  Return','#dunes');
  const {copy}=actions(api);
  root.append(row(stamp('RAVEN    /    SELECTED WORK'),exit));
  language(root,api,i=>[
    title(['مختارات رايفن','Selected works'][i]),
    group('works',work.map(w=>el('a',{href:w[4],onclick:api.done},photo(w[5],w[i]),title(w[i]),p(w[2+i])))),
    p(bio[i]),row(copy('نسخ رابط العرض',()=>api.url(189)),link(['الحقيبة الصحفية','Press kit'][i],'#entry-182'),
      link(['للتواصل','Contact'][i],'https://www.instagram.com/iid7oom211/'))
  ]);
  return ()=>document.body.classList.remove('press-screening');
}

function sound(root,api,id) {
  const {download}=actions(api);
  const players=[];
  function clip(key,label) {
    const src='./soundlab/audio/'+key+'.mp3';
    const audio=el('audio',{src,controls:'',preload:'none','aria-label':label});
    players.push(audio);
    const sync=()=>api.hold(players.some(a=>!a.paused));
    audio.onplay=()=>{
      for (const other of players) if(audio!==other)other.pause();
      sync();
    };
    audio.onpause=audio.onerror=sync;
    audio.onended=()=>{sync();api.done()};
    return group('sound',title(label),audio,download('تنزيل '+label,src));
  }
  if(id===185)root.append(row(download('الأصوات العشرة · ZIP',file('room-tones.zip')),stamp('MP3   /   32 kHz   /   STEREO')),
    note('مؤثرات صُنعت رقميًا لهذه المكتبة. تواصل مع رايفن للاتفاق على حقوق الاستخدام.'), ...sounds.map(pair=>clip(...pair)));
  else root.append(clip('chapter','الدقائق الثلاث'),note('قراءة عربية بصوت اصطناعي عبر Piper · ar_JO-kareem-medium · ١:١٣'),
    group('reading',stamp('03:13   —   03:17'),title('الدقائق الثلاث'),chapter.map(s=>p(s)),link('العودة إلى القضية ١٢','#case-12')));
  return ()=>{players.forEach(a=>{a.onplay=a.onpause=a.onerror=a.onended=null;a.pause()});api.hold(false)};
}

function promptbook(root,api) {
  const {download,copy,exportText}=actions(api);
  const scene=input('text',{value:'مسافر يترك ظرفًا على مقعد المحطة.'});
  const choices=[0,3,6].map(offset=>select(prompts.slice(offset,offset+3).map(r=>r[1])));
  const preview=group('reading');
  const lines=()=>[scene.value.trim(),...choices.map((s,i)=>prompts[3*i + Number(s.value)][2])].filter(Boolean);
  const text=()=>lines().join('\n\n');
  function draw(){preview.replaceChildren(...lines().map(line=>p(line)))}
  for(const element of [scene,...choices])element.oninput=draw;
  root.append(row(download('تسعة قوالب وورقة عمل · PDF',file('promptbook.pdf'))),
    field('مشهدك',scene),grid(choices.map((s,i)=>field(prompts[3*i][0],s))),preview,
    row(copy('نسخ وصف اللقطة',text),exportText('تنزيل الوصفة','raven-shot.txt',text)));
  draw();
}

function history(root,api) {
  const months=[
    ['NOV   /   2026','حين خرج الفيلم من الصفحة',
      'في أقدم لقطة محفوظة تبدأ الزيارة من البوابة. في ٢٥ نوفمبر تغيّر السؤال من «أين زر التشغيل؟» إلى «ماذا ينبغي أن يبقى حين يبدأ الفيلم؟». انتقلت المشاهدة إلى قاعة مستقلّة فصار للعودة إلى الواجهة معنى أوضح.',
      [['04','e1e20ba','البوابة المحفوظة'],['25','587cea6','قاعة العرض المستقلّة']]],
    ['DEC   /   2026','مئة وأربع تجارب في مكان واحد',
      'في مطلع الشهر دخلت أربع قضايا قصيرة باللغتين. ومع زيادة الاختيارات صارت العودة إلى موضع اللعب مشكلة تصميم. جمعت المكتبة البحث والتقدّم والعودة من الألعاب في الصفحة نفسها. وفي نهاية الشهر وصل أرشيف منتصف الليل بمقاطع ومجتمع ومكتب صوت واحد.',
      [['02','75cbb26','الملفات القصيرة'],['27','679becf','جمع ١٠٤ ألعاب'],['27','951b3d5','أرشيف منتصف الليل']]]
  ];
  root.append(note('من سجلّ تطوير الموقع. التواريخ لتغييرات الشيفرة وقد تختلف عن مواعيد النشر.'),
    ...months.map(([date,label,text,events])=>group('reading',stamp(date),title(label),p(text),
      events.map(([day,ref,name])=>row(stamp(day),p(name),el('a',{href:source+'commit/'+ref,onclick:api.done},ref))))),
    link('قارن الواجهتين','#entry-198'));
}

function tools(root,api) {
  const steps=[
    ['النص','JavaScript · UTF-8','تسكن الأسئلة والعناوين في ملفات بيانات منفصلة. يقرأ دفتر التوطين النص العربي من سجلّ القضايا والألعاب ويقرنه بوصف إنجليزي لكل تجربة.','#entry-194'],
    ['الصورة','SVG · CSS','في ملصق الحلقة الثالثة تتكرّر خطوط الحفر داخل مساحات محدّدة. يبقى الملفّ المتّجهي واضحًا عند تكبيره.','#entry-192'],
    ['المؤثرات','NumPy · MP3','تُركّب نبضات وضجيج وطبقات متغيرة الشدّة لتكوين صوت المكان. لدى المتصفّح عشر عينات جاهزة للاستماع المنفرد.','#entry-185'],
    ['القراءة','Piper · ar_JO-kareem-medium','قُرئ الفصل اصطناعيًا بالعربية. يجد المستمع النصّ كاملًا تحت مشغّل الصوت.','#entry-188'],
    ['الطباعة','ReportLab · Playwright · Chromium','تتحوّل روابط القضايا إلى رموز QR. تضبط قواعد الطباعة أبعاد الورق، ويخرج المتصفح الملف بصيغة PDF. فُحصت الرموز بعد الطباعة الرقمية.','#entry-186'],
    ['النشر','Git · GitHub Pages','يحفظ سجلّ Git مراحل البناء. يقدّم الموقع ملفات ثابتة ووسائط، وتبقى مسوّدات الزائر في متصفّحه.','#entry-191']
  ];
  root.append(note('أدوات موثّقة من صناعة هذه الملفات وواجهة الموقع.'),grid(steps.map(([name,tool,body,url],i)=>
    card(stamp('0'+(i+1)+'   /   '+tool),title(name),p(body),el('a',{href:url,onclick:api.done},'شاهد النتيجة')))));
}

export async function mount(root,id,api) {
  const {download,copy}=actions(api);
  const pdf=(name,label)=>row(download(label+' · PDF',file(name+'.pdf')),el('a',{href:file(name+'.pdf'),target:'_blank',rel:'noopener',onclick:api.done},'معاينة'));
  switch(id) {
    case 181:
      root.append(pdf('statement','البيان باللغتين'),note('مسوّدة لمراجعة المخرج واعتماده قبل التقديم. لم تُرسل لأي مهرجان.'));
      language(root,api,i=>[group('reading',stamp('RAVEN   /   REVIEW DRAFT'),title(['عبدالرحمن العتيبي','Abdulrahman Alotaibi'][i]),
        el('blockquote',{},statement[i][0]),statement[i].slice(1).map(s=>p(s))),copy('نسخ البيان',()=>statement[i].join('\n\n'))]);
      break;
    case 182:
      root.append(row(download('الحقيبة الكاملة · ZIP',file('press-kit.zip')),download('شعار RAVEN · SVG','../assets/favicon.svg'),copy('نسخ رابط الحقيبة',()=>api.url(182))),
        note('المواد محفوظة الحقوق. اتفق مع صاحب المشروع قبل النشر أو إعادة الاستخدام.'),
        grid(stills.map(([label,size,url])=>card(photo(url,label),stamp(size),download(label,url)))));
      language(root,api,i=>[card(p(bio[i]),work.map(w=>group('snippet',title(link(w[i],w[4])),p(w[i+2]))),
        copy('نسخ السيرة والموجزات',()=>[bio[i],...work.map(w=>w[i]+'\n'+w[i+2])].join('\n\n')))]);
      break;
    case 183:return media(root,api);
    case 184:return promptbook(root,api);
    case 185:case 188:return sound(root,api,id);
    case 186:
      root.append(pdf('qr-cards','٨ بطاقات على صفحة A4'),note('اطبع بالحجم الفعلي على ورق أبيض مطفأ. قصّ بطاقات ٨٧ × ٥٥ مم مع ترك الإطار الأبيض حول الرمز.'),
        grid([12,17].map((n,i)=>{
          const src=file('qr-'+n+'.svg'),name=['التناقض الزمني','ثلاثة أسئلة'][i];
          return group('qr',photo(src,'QR · '+name),group('body',stamp('RAVEN   /   '+n),title(link(name,'#case-'+n)),download('تنزيل الرمز',src)));
        })));
      break;
    case 187:
      root.append(group('cover',photo('../late-night/assets/photo/station-shadow.webp','رصيف المحطة'),
        group('inside',stamp('RAVEN    /    ZINE 01'),title('بين لقطتين'),p('حوار من الرصيف · دراسات في الضوء والذاكرة'),pdf('between-cuts','العدد الأول · ١٢ صفحة'))),
        note('٨٫٣ ميغابايت · يتضمن مقتطفات من الملفين ١٢ و١٧.'),link('استمع إلى فصل من العدد','#entry-188'));
      break;
    case 189:return screening(root,api);
    case 190:
      root.append(pdf('table','بطاقات القضيّة ودليل الميسّر'),card(stamp('2–6 PLAYERS   /   A4'),title('باب على الرصيف'),
        p('هل عبر الزائر قبل أن يُغلق الباب؟ اختاروا ميسّرًا يطوي أسفل الورقة الثانية لإخفاء الحلّ. قصّوا الأوراق الستّ ووزّعوها، ثم قارنوا الشهادات بالتوقيتات.'),
        grid(evidence.map(([label],i)=>row(stamp('0'+(i+1)),label))),note('يمكن لعبها بلا هاتف. يسجّل الميسّر النتيجة من ثلاث نقاط.')),
        link('نسخة اللاعب الفردي','#case-12'));
      break;
    case 191:return history(root,api);
    case 192:{
      const brief='دعوة لرسّام أو رسّامة عربية لتصميم ملصق RAVEN 17، الحلقة الثالثة. نبحث عن معالجة يدوية بطابع ملصق سينما قديم، ونقطة ضوء واحدة، وملمح من الحكاية من دون كشف النهاية. المقاس ٢ إلى ٣. نرجو إرسال رابط أعمال سابقة فقط كبداية. نتفق على المقابل وحقوق الاستخدام ونسبة العمل قبل التنفيذ.';
      root.append(group('posters',card(stamp('01   /   CINEMA'),photo('../terminal-preview/assets/episode-3.jpg','الملصق السينمائي للحلقة الثالثة')),
        card(stamp('02   /   STUDY'),photo(file('episode-03.svg'),'غراب يراقب ظرفًا مختومًا تحت مصباح'))),
        note('دراسة مرسومة رقميًا للاتجاه المقترح. باب التعاون مع رسّام مفتوح.'),p(brief),
        row(download('دراسة الملصق · SVG',file('episode-03.svg')),copy('نسخ الدعوة',()=>brief),link('نموذج التعاون','#club-100')));
      break;
    }
    case 193:case 200:return roadmap(root,api,id===193);
    case 194:case 195:{
      const mod=await import('./desk.js');
      if(!api.signal.aborted)return (id===194?mod.bilingual:mod.report)(root,api);
      break;
    }
    case 196:return tools(root,api);
    case 197:return watchNight(root,api);
    case 198:{
      const before=photo(file('first.jpg'),'البوابة الأولى المحفوظة'),after=photo(file('midnight.jpg'),'أرشيف منتصف الليل');
      const frame=group('compare',before,after),slider=input('range',{min:0,max:100,value:50,dir:'ltr'});
      slider.oninput=()=>{frame.style.setProperty('--reveal',slider.value+'%');api.done()};
      root.append(note('واجهتان من سجلّ الموقع، صُوّرتا محليًا من نسختين محفوظتين. أقدم لقطة متاحة قد لا تكون أول إصدار منشور.'),
        frame,field('حرّك الفاصل بين الواجهتين',slider),
        grid(card(stamp('04 NOV 2026  ·  e1e20ba'),link('البوابة المحفوظة',file('first.jpg'))),
          card(stamp('27 DEC 2026  ·  951b3d5'),link('بوابة منتصف الليل',file('midnight.jpg')))),
        link('تصفّح سجلّ التطوير','#entry-191'));
      break;
    }
    case 199:{
      const demo=group('terminal'),code='export '+terminal.toString();
      terminal(demo);demo.querySelector('form').addEventListener('submit',api.done);
      root.append(note('جرّب TRACE ثم NIGHT. تعمل الأوامر محليًا.'),demo,
        row(download('ملفات التشغيل والشيفرة · ZIP',file('desk-source.zip')),download('تنزيل sample.js · MIT','./press/sample.js')),
        fold('قراءة الشيفرة',el('pre',{dir:'ltr'},code)),
        p('فك الضغط وافتح index.html للعمل بلا اتصال. في مشروع يدعم وحدات JavaScript، استورد terminal من sample.js ومرّر إليه عنصرًا فارغًا.'),
        note('ترخيص MIT يخصّ ملف sample.js المستقل وحده. تظلّ حقوق بقية الموقع والعلامة والوسائط محفوظة.'),link('مستودع المشروع على GitHub',source));
      break;
    }
  }
}
