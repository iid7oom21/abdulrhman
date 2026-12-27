import {categories, programs} from './catalog.js';
import {button, el, grid, image, input, line, link, live, note, panel, paper, row, stamp, week} from './ui.js';
import {desk} from './moderation.js';
import {investigation, sevenDays, annotate, stories} from './sessions.js';
import {trailer, duet, behindScenes, noir, viewingGuide, wallpapers} from './studio.js';
import {annual, journal, member, memo, pitch, vault} from './campaigns.js';

const artwork = item => ({
  78:'../assets/atmosphere-v1/archive-opening.webp',
  85:'../assets/home/episode-2.webp',
  91:'../assets/home/raven17-840.webp'
}[item.id] || image(item.photo));

function gallery(){
  const cards=el('nav',{class:'rclub-cards','aria-label':'برامج النادي'});
  const tabs=el('div',{class:'rclub-tabs',role:'group','aria-label':'تصفية البرامج'});
  const search=input({type:'search',placeholder:'اسم النشاط أو رقمه','aria-label':'البحث في المجتمع'});
  const count=live();
  let active=0;
  const normalize=s=>s.replace(/[أإآ]/g,'ا').replace(/[ً-ّْ]/g,'').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).trim().toLowerCase();
  const links=programs.map(item=>el('a',{href:'#club-'+item.id},
    el('div',{},el('img',{src:artwork(item),alt:'',loading:'lazy'}),stamp(item.id)),
    el('strong',{},item.title),el('small',{},categories[item.category])));
  function filter(){
    const term=normalize(search.value);
    const matches=links.filter((_,i)=>{
      const {id,category,title,intro}=programs[i];
      return (!active||active===category) && (String(id)===term || normalize(title+' '+intro).includes(term));
    });
    count.textContent=matches.length?'النتائج · '+matches.length:'لم نجد نشاطًا بهذا الاسم. جرّب كلمة أخرى.';
    cards.replaceChildren(...matches);
    [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===active)));
  }
  search.oninput=filter;
  categories.forEach((name,i)=>tabs.append(button(name,()=>{active=i;filter();})));
  filter();
  return [el('header',{class:'rclub-heading'},el('div',{},stamp('RAVEN  /  76 – 100'),
    el('h1',{},'مجتمع رايفن'),note('نظّم أمسية، اصنع مقطعك أو شارك باسم مستعار.')),search),
    tabs,count,cards];
}

function content(id,dispose){
  const board=()=>desk(id,dispose);
  switch(id){
    case 76:return [investigation(dispose)];
    case 77:return [panel('الأسبوع الذي يبدأ في '+week(),line('أكمل الملف 03 على جهازك. يراجع منسّق الجلسة إثباتات الحل ويعتمد الأوائل حسب أوقات المشاركة المسجّلة على أجهزة أصحابها.'),
      row(link('فتح ملف الأسبوع','#case-3'),link('جلسة التحقيق','#club-76'))),board()];
    case 78:return [trailer(dispose),board()];
    case 79:return [paper('مشهد تمرين','توقّف المصعد بين طابقين. سمعت الشاهدة وقع خطوات من خارج الباب، ثم ساد الصمت. أضف ما لم تقله في إفادتها. النصوص خيالية مستقلة.'),board()];
    case 80:return [memo()];
    case 81:return [member()];
    case 82:return [note('أدخل اسمًا واحدًا لكل مشارك. بعد المراجعة، سجّل أصوات الحضور يدويًا لاختيار الاسم المتصدّر.'),board()];
    case 83:return [noir(dispose)];
    case 84:return [sevenDays()];
    case 85:return [annotate(dispose)];
    case 86:return [note('دوّن التوقعات ثم أغلق باب الاستقبال من مكتب التنسيق قبل اعتماد النتيجة.'),board(),link('خزانة النظريات','#club-87')];
    case 87:return [note('أضف نظرية أو استورد التوقعات من مكتب التنسيق على هذا الجهاز.'),board()];
    case 88:return [note('استخدم نصًا عامًا فقط. يراجع المحرّر معنى الجملة وأسماء الأشياء ويوقّع النسخة الإنجليزية في مكتب التنسيق.'),board()];
    case 89:return [stories(dispose)];
    case 90:return [behindScenes()];
    case 91:return [viewingGuide()];
    case 92:return [wallpapers()];
    case 93:return [board()];
    case 94:return [journal()];
    case 95:return [duet(),board()];
    case 96:return [note('اكتب خطوات يمكن تجربتها بلا بيانات خاصة. يمنح المنسّق الوسام بعد إعادة التجربة وإضافة التصحيح المنشور.'),board()];
    case 97:return [board(),annual()];
    case 98:return [grid([
      [90,'الضوء الجانبي','كيف يغيّر دفء الخلفية شعورك بالمسافة؟'],
      [85,'صوت خارج الكادر','متى صنع الصوت مكانًا لم نرَه؟'],
      [89,'الحوار المتفرّع','متى يشجّع السؤال شاهدًا على تغيير إجابته؟']
    ].map(([to,title,q])=>el('article',{class:'rclub-paper'},link(title,'#club-'+to),line(q)))),board()];
    case 99:return [vault()];
    case 100:return [pitch()];
  }
}

export function mountCommunity(root,id=0){
  const item=programs.find(p=>p.id===Number(id));
  const dispose=[];
  const page=el('div',{class:'rclub rclub-stack',dir:'rtl',lang:'ar'});
  const policy=el('p',{class:'rclub-note rclub-storage',role:'status'},
    'المشاركات والاختيارات على هذا الجهاز فقط. النشر والبث وإرسال الدعوات تتم يدويًا.');
  if(!item) page.append(...gallery(),policy);
  else {
    const hero=el('header',{class:'rclub-hero'},
      el('div',{},stamp(categories[item.category]+'  /  '+item.id),el('h1',{},item.title),line(item.intro)),
      el('img',{src:artwork(item),alt:''}));
    const nav=row(link('كلّ الأنشطة','#community'),
      item.id>76 && link('السابق','#club-'+(item.id-1)),item.id<100 && link('التالي','#club-'+(item.id+1)));
    page.classList.add('rclub-detail');
    page.append(nav,hero,...content(item.id,dispose),policy);
  }
  root.replaceChildren(page);
  return ()=>{
    dispose.splice(0).forEach(fn=>fn());
    page.querySelectorAll('video,audio').forEach(media=>media.pause());
  };
}
