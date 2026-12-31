import { tales } from './catalog.js';
import { nightly, untilNextNight } from './nightly.js';
import { boards } from './boards.js?v=partners-1';
import { openRole } from './duo.js';
import { createJournal, fresh, pickCount, play, points, progressPrefix } from '../raven-upgrades.js';

const $ = id => document.getElementById(id);
const main = $('dossier');
const params = () => new URLSearchParams(location.search);
const english = params().get('lang') === 'en';
const t = (ar,en) => english ? en : ar;
const number = n => String(n).replace(/\d/g, d => t('٠١٢٣٤٥٦٧٨٩'[d],d));
const time = ms => {
  const seconds = Math.floor(ms/1000);
  return Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
};
const name = tale => english ? tale.en : tale.ar;
const kind = board => ({
  pair:t('اربط دليلين','Link two clues'),
  order:t('رتّب الأحداث','Order the events'),
  match:t('طابق المعاني','Match meanings')
})[board.kind];
const href = (query = '') => './?' + (query ? query+'&' : '') + 'lang=' + t('ar','en');
const storyURL = tale => href('story='+tale.id);
const duoURL = (tale,side='a') => href('story='+tale.id+'&side='+side);
const goHome = '../?lang='+t('ar','en')+'#home-arcade';
const heading = t('ألغاز الحكايات','Story puzzles');
const byId = id => tales.find(item => item.id === id);
let storage;
try { storage=window.localStorage; } catch { /* Unavailable even before the first read. */ }
const journal = createJournal(tales, boards, storage);
let roleStore, duo=null;
try { roleStore=window.sessionStorage; } catch { /* Tab storage is optional. */ }
let active = null, practice = null, started = null, busy = false;
let filter = 'all', search = '', view = '', feedback = '';
const state = () => practice ?? journal.get(active.id);
const art = (tale, priority=false) => '<img alt="" width="768" height="512" src="../'+tale.art+'" '+
  (priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')+'>';

// Only authored copy and small validated counters go into templates. The
// optional visitor alias, search input and URL never become HTML or share text.
const paths = {
  arrow:'M19 12H5m6-6-6 6 6 6',
  book:'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',
  users:'M11 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M1 20v-1a6 6 0 0 1 12 0v1M15 4a4 4 0 0 1 0 8M17 14a6 6 0 0 1 5 6',
  star:'M12 2l2.9 6.4 7.1.8-5.2 4.9 1.4 7L12 17.6l-6.2 3.5 1.4-7L2 9.2l7.1-.8z',
  search:'M15.7 15.7 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  medal:'M5 3h14v4a7 7 0 0 1-14 0zM5 5H2v2c0 3 2 5 5 5m12-7h3v2c0 3-2 5-5 5m-5 2v5m-4 2h8',
  check:'M4 12l5 5L20 6',
  link:'m10 14 4-4m-6 1-2 2a4 4 0 1 0 5 5l2-2m3-3 2-2a4 4 0 1 0-5-5l-2 2',
  pair:'M9 16 4 16V5h10v4M10 10h10v10H10z',
  order:'M3 6h4m-4 6h7m-7 6h11m3-14v16m-3-3 3 3 3-3',
  match:'M3 5h5v5H3zm13 9h5v5h-5zM4 17h4m8-10h4M9 7.5c4 0 2 9 7 9',
  mail:'M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-7m13 7-7-7',
  image:'M3 4h18v16H3zM3 17l5-6 5 5 3-3 5 5m-3-10a1.6 1.6 0 1 0-3.2 0 1.6 1.6 0 1 0 3.2 0',
  key:'M13 11a5 5 0 1 0-2-2L3 17v4h4v-3h3v-3l3-3zm4-5 .1-.1',
  clock:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M12 7v5l3 2',
  pen:'M15 5l4 4m-1-7 4 4L8 20l-5 1 1-5zM4 16l4 4',
  light:'M9 17v-1c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8v1zm1 4h4',
  film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4M17 9h4m-4 6h4M7 12h10',
  sound:'M9 18V5l11-2v13M9 18a3.5 2.6 0 1 1-7 0 3.5 2.6 0 0 1 7 0m11-2a3.5 2.6 0 1 1-7 0 3.5 2.6 0 0 1 7 0M9 9l11-2',
  share:'M8 10l8-5M8 14l8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0m0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  next:'m8 5 7 7-7 7',
  reset:'M4 9a8 8 0 1 1 1 8M4 3v6h6',
  paper:'M5 2h9l5 5v15H5zM14 2v5h5M8 11h8m-8 4h8m-8 4h5'
};
function icon(key) {
  return '<svg aria-hidden="true" class="icon i-'+key+'" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
}
function exhibitIcon(label) {
  const types = [[/صورة|عدسة|كاميرا/,'image'],[/مفتاح/,'key'],[/رسالة|ظرف|طابع|دعوة/,'mail'],
    [/ساعة/,'clock'],[/قلم|طباشير/,'pen'],[/فيلم/,'film'],[/شريط|نوتة/,'sound'],
    [/مصباح/,'light'],[/حبل|شبكة/,'link'],[/كتاب|دفتر/,'book'],[/ورقة|تذكرة|بطاقة|خريطة/,'paper']];
  return icon(types.find(([pattern])=>pattern.test(label))?.[1] || 'search');
}
function announce(message) { $('notice').textContent=message; }
function focus(id, scroll = false) {
  const target=$(id);
  if (!target) return;
  target.focus({preventScroll:true});
  if (scroll) target.scrollIntoView({block:'nearest',behavior:'instant'});
}
function status(s) {
  if (s.solved) return 'solved';
  if (s.chapter===4) return 'read';
  return s.lastPlayed ? 'active' : 'new';
}
const statusName = {
  solved:t('حلّيتها','Solved'),read:t('قرأت النهاية','Ending read'),
  active:t('تابع','Continue'),new:t('ما بدأت','Not started')
};
function updateScore() {
  $('score').hidden=Boolean(duo);
  if (duo) {
    $('storage-warning').hidden=true;
    $('tale-footer').querySelector('span').textContent=t('اللعب الثنائي مستقل عن تقييمك الفردي.','Partner play is separate from solo scores.');
    return;
  }
  const stats=journal.stats();
  $('score').innerHTML=icon('star')+'<span>'+number(stats.points)+' '+t('نقطة','pts')+'</span>';
  const notice=$('storage-warning');
  const caption=$('save-caption');
  if (caption && active) {
    caption.textContent=journal.temporary(active.id)
      ? 'تقدّمك مؤقّت هنا. إذا حدّثت الصفحة أو طلعت منها ما راح تلقى التغييرات الأخيرة.'
      : practice ? 'التدريب مؤقّت. نتيجتك الأولى محفوظة مثل ما هي.'
      : 'الحفظ في هذا المتصفح فقط. مسح بيانات الموقع يمسح تقدّمك.';
  }
  $('tale-footer').querySelector('span').hidden=Boolean(journal.warning());
  notice.hidden=!journal.warning();
  notice.textContent= journal.warning()==='unavailable'
    ? t('الحفظ غير متاح. تقدر تلعب هنا، لكن تقدّمك بيضيع إذا طلعت أو حدّثت الصفحة.',
        'Storage is blocked. Your progress will be lost if you leave or reload.')
    : journal.warning() ? t('تعذّر حفظ بعض الحكايات. تقدّمها مؤقّت في هالصفحة، وحفظك السابق باقٍ.',
        'Some stories can only be played in this page. The previous saves were left intact.') : '';
}
function updateNav() {
  $('home').href=goHome;
  $('home').setAttribute('aria-label',t('مكتبة رايفن','RAVEN library'));
  $('doors').setAttribute('aria-label',heading);
  $('all-tales').textContent=t('الحكايات','Stories');
  $('all-tales').href=href();
  $('badges').innerHTML=icon('medal')+t('إنجازاتي','Badges');
  $('badges').href=href('view=badges');
  for (const id of ['all-tales','badges']) {
    const link=$(id);
    if (view==='badges' ? id==='badges' : !active && id==='all-tales') link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  $('byline-start').innerHTML=active || view==='badges'
    ? '<a href="'+href()+'">'+icon('next')+t('كل الحكايات','All stories')+'</a>'
    : '<h1>'+heading+'</h1>';
  $('tale-footer').innerHTML='<a href="'+goHome+'">'+icon('book')+t('مكتبة رايفن','RAVEN library')+'</a>'+
    '<span>'+t('التقدّم على هذا المتصفح فقط. مسح بيانات الموقع يمسحه.','Progress stays in this browser. Clearing site data removes it.')+'</span>';
  updateScore();
}

function cover(tale) {
  const label=status(journal.get(tale.id)), b=boards[tale.id];
  return '<a class="tale" id="tale-'+tale.id+'" data-story="'+tale.id+'" href="'+storyURL(tale)+'">'+
    '<div class="still">'+art(tale)+'<bdi class="num">'+tale.id+'</bdi>'+
    (label==='new' ? '' : '<span class="stamp '+label+'">'+(label==='solved'?icon('check'):'')+statusName[label]+'</span>')+
    '</div><strong>'+name(tale)+'</strong><small>'+icon(b.kind)+kind(b)+'</small></a>';
}
const normalize = value => value.normalize('NFKD').replace(/[\u064b-\u065f\u0670ـ]/g,'')
  .replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).toLowerCase().trim();
function drawShelf() {
  const term=normalize(search);
  const items=tales.filter(item=>{
    const s=status(journal.get(item.id));
    return (filter==='all'|| (filter==='finished' ? ['read','solved'].includes(s) : s===filter)) &&
      normalize([item.id, item.ar, item.en, item.hook].join(' ')).includes(term);
  });
  $('story-list').innerHTML=items.map(cover).join('');
  $('result-count').textContent=number(items.length);
  $('empty').hidden=items.length>0;
  for (const btn of document.querySelectorAll('[data-filter]'))
    btn.setAttribute('aria-pressed',String(filter===btn.dataset.filter));
}
let midnight;
const dateLabel=new Intl.DateTimeFormat(t('ar-EG','en-GB'),{
  day:'numeric',month:'long',timeZone:'Asia/Riyadh'
});
function refreshNight(force=false) {
  clearTimeout(midnight);
  const slot=$('night-pick');
  if(!slot || view!=='shelf') return;
  const now=Date.now();
  const tonight=nightly(now);
  midnight=setTimeout(refreshNight,untilNextNight(now)+50);
  if(!force && slot.dataset.night===tonight.id) return;
  const selected=slot.contains(document.activeElement) ? document.activeElement.id : '';
  const recent=tales.filter(a=>status(journal.get(a.id))==='active')
    .sort((a,b)=>journal.get(b.id).lastPlayed-journal.get(a.id).lastPlayed)[0];
  const resume=recent && recent!==tonight;
  const stateName=status(journal.get(tonight.id));
  const next=stateName==='active' ? t('كمّل من وين وقفت','Resume story') :
    stateName==='new' ? t('ابدأ الحكاية','Start story') : t('راجع الحكاية','Revisit story');
  const label=stateName==='new' ? '' : '<span class="night-state">'+statusName[stateName]+'</span>';
  slot.dataset.night=tonight.id;
  slot.innerHTML='<section class="feature" aria-labelledby="featured-title"><div class="feature-art">'+art(tonight,true)+'</div>'+
    '<div class="feature-copy"><p class="kicker">'+t('لغز الليلة','Tonight’s puzzle')+' · '+dateLabel.format(now)+label+'</p>'+
    '<h2 id="featured-title">'+name(tonight)+'</h2>'+
    '<p class="hook" dir="rtl" lang="ar">'+tonight.hook+'</p>'+
    '<div class="night-actions"><a class="primary" id="'+(resume?'tonight':'featured')+'" href="'+storyURL(tonight)+'">'+next+icon('arrow')+'</a>'+
    '<a class="subtle" id="night-duo" href="'+duoURL(tonight)+'">'+icon('users')+t('مع صديق','With a friend')+'</a></div>'+
    '<p class="night-time">'+t('يتغيّر كل ليلة عند منتصف الليل بتوقيت الرياض.','Changes at midnight in Riyadh. Stories in Arabic.')+'</p>'+
    '</div></section>'+
    (resume ? '<a class="resume-line" id="featured" href="'+storyURL(recent)+'">'+icon('book')+
      '<span>'+t('كمّل من وين وقفت','Keep playing')+'</span><strong>'+name(recent)+'</strong>'+icon('arrow')+'</a>' : '');
  if(selected) focus($(selected)?selected:'featured');
}
function renderShelf() {
  const stats=journal.stats();
  const total=number(tales.length);
  const count=number(stats.solved);
  main.innerHTML='<div id="night-pick"></div>'+
    '<section class="shelf" aria-labelledby="collection-label"><div class="shelf-heading">'+
    '<div><h2 id="collection-label">'+t('كل الحكايات','Story collection')+'</h2>'+
    '<p>'+t('حلّيت '+count+' من '+total,count+' of '+total+' solved')+
    (journal.warning()?'':t(' · تقدّمك على هالمتصفح فقط',' · saved in this browser'))+'</p></div>'+
    '<label class="search">'+icon('search')+'<input id="search" type="search" dir="auto" autocomplete="off" aria-label="'+
    t('ابحث في الحكايات','Search stories')+'" placeholder="'+t('ابحث عن حكاية','Find a story')+'"></label></div>'+
    '<div class="filters" role="group" aria-label="'+t('تصفية الحكايات','Filter stories')+'">'+
    [['all',t('الكل','All')],['active',t('أكمّلها','In progress')],['new',t('ما بدأت','Not started')],['finished',t('أنهيتها','Finished')]]
      .map(([id,text])=>'<button data-filter="'+id+'">'+text+'</button>').join('')+
    '<span class="sr" role="status" id="result-count"></span></div>'+
    '<div id="story-list"></div><div id="empty" hidden><p>'+t('ما فيه حكايات تطابق اختيارك.','No stories match your selection.')+
    '</p><button data-show-all class="subtle">'+t('اعرض الكل','Show all')+'</button></div></section>';
  refreshNight(true);
  $('search').value=search;
  $('search').addEventListener('input',e=>{search=e.target.value; drawShelf()});
  drawShelf();
}

function renderBadges() {
  const s=journal.stats();
  const badges=[
    ['search',t('محقّق مبتدئ','First case'),t('حلّ حكاية واحدة','Solve one story'),s.solved,1],
    ['medal',t('محقّق ذهبي','Golden detective'),t('حلّ حكاية بدون تلميحات','Solve a story without hints'),s.solo,1],
    ['book',t('قارئ الليل','Night reader'),t('العب في ثلاث ليالٍ مختلفة، من ٦ مساءً إلى ٦ صباحًا','Play on three nights from 6 pm to 6 am'),s.nights,3],
    ['light',t('صائد الأدلة','Clue hunter'),t('افتح عشرة تلميحات مختلفة','Open ten different hints'),s.hints,10]
  ];
  const count=n=>'<bdi dir="ltr">'+number(n)+'</bdi>';
  main.innerHTML='<section class="achievements"><h1>'+t('إنجازاتي','Badges')+'</h1><p>'+
    t('حلّيت '+count(s.solved)+' من '+count(tales.length)+'، وقرأت '+count(s.read)+' بدون حلّ.',
      count(s.solved)+' of '+count(tales.length)+' solved. '+count(s.read)+' read without solving.')+
    '</p><div class="medals">'+badges.map(([symbol,title,copy,amount,total])=>{
      const earned=amount>=total;
      return '<article class="badge'+(earned?' earned':'')+'">'+icon(symbol)+
        '<div><h2>'+title+'</h2><p>'+copy+'</p></div><strong>'+
        (earned ? icon('check')+t('حقّقتها','Earned') : '<bdi dir="ltr">'+number(amount)+' / '+number(total)+'</bdi>')+
        '</strong></article>';
    }).join('')+'</div><p class="detail">'+
    t('أول حلّ لكل حكاية يعطيك ٥٠ نقطة و١٠ نقاط للغز، أو ٥ إذا استخدمت تلميح. قراءة النهاية والتدريب ما تضيف نقاط. الإنجازات تخصّ ألغاز الحكايات في هذا المتصفح.',
      'The first solve of each story earns 50 points plus 10 for the puzzle, or 5 with hints. Reading an ending and practising earn no points. Badges are local to this collection in this browser.')+
    '</p><a class="primary" href="'+href()+'">'+t('اختر حكاية','Pick a story')+icon('arrow')+'</a></section>';
}

// Stable across refresh and resume. Neither ordering is used for validation.
const permutations = [[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0],[0,1,2]];
function order(choices) {
  const seed=Number(active.id);
  return choices ? permutations[(seed*3+Math.floor(seed/5)+1)%6] : permutations[(seed*3+2)%5];
}
function stepTitle(text) {
  return '<h2 id="step-title" tabindex="-1">'+text+'</h2>';
}
function action(key, text, style='primary', disabled=false) {
  return '<button class="'+style+'" id="do-'+key+'" data-action="'+key+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
}
function evidence(b,s) {
  return stepTitle('افحص الأدلة الثلاثة')+'<p class="instruction">افتح كل دليل واقرأ ملاحظته. بتحتاجها عشان تربط الخيوط.</p>'+
    '<div class="evidence">'+b.evidence.map(({label,note},i)=>{
      const seen=Boolean(s.seen & 1<<i);
      return '<button id="open-'+i+'" data-action="open" data-i="'+i+'" class="exhibit'+(seen?' opened':'')+'" aria-expanded="'+seen+'"'+
        (seen?' aria-disabled="true"':'')+'>'+exhibitIcon(label)+'<span><strong>'+label+'</strong>'+
        (seen?'<span class="note">'+note+'</span>':'')+'</span>'+icon(seen?'check':'next')+'</button>';
    }).join('')+'</div><div class="step-actions">'+action('connect','اربط الخيوط'+icon('arrow'),'primary',s.seen!==7)+
    '<span class="step-count">'+number(b.evidence.filter((_,i)=>s.seen & 1<<i).length)+' من ٣</span></div>';
}
function notes(b) {
  return '<details class="notebook" id="notes"><summary>'+icon('book')+'راجع الأدلة</summary><dl>'+
    b.evidence.map(e=>'<div><dt>'+e.label+'</dt><dd>'+e.note+'</dd></div>').join('')+'</dl></details>';
}
function challenge(b,s) {
  const needed=pickCount(b);
  const instructions={
    pair:'اختر دليلين. اضغط على الدليل مرة ثانية عشان تلغي اختياره.',
    order:'اضغط على الأحداث بالترتيب. اضغط على حدث مرّة ثانية عشان تشيله من الترتيب.',
    match:'اختر المعنى المناسب لكل دليل بالدور. اضغط على اختيار سابق عشان تشيله.'
  };
  const matching=b.kind==='match';
  const choices=b.kind==='order'?b.sequence:b.evidence.map(e=>matching?e.role:e.label);
  const target=matching ? '<ol class="targets">'+b.evidence.map((e,i)=>{
    const current=i===s.picks.length;
    return '<li'+(current?' aria-current="step"':'')+'><span>'+number(i+1)+'</span><b>'+e.label+'</b>'+
      '<span>'+(current?'اختر المعنى':(choices[s.picks[i]] || ''))+'</span></li>';
  }).join('')+'</ol>' : '';
  const buttons=order(false).map(i=>{
    const rank=s.picks.indexOf(i);
    return '<button id="pick-'+i+'" class="option" data-action="pick" data-i="'+i+'" aria-pressed="'+(rank>=0)+'">'+
      '<span class="marker">'+(rank<0 ? '' : b.kind==='pair'?icon('check'):number(rank+1))+'</span>'+
      '<span>'+choices[i]+(b.kind==='pair'?'<span class="note">'+b.evidence[i].note+'</span>':'')+'</span></button>';
  }).join('');
  return stepTitle(b.prompt)+'<p class="instruction">'+instructions[b.kind]+'</p>'+target+
    '<div class="options">'+buttons+'</div>'+response()+'<div class="step-actions">'+
    action('check','تحقّق'+icon('arrow'),'primary',s.picks.length!==needed)+
    action('clear',icon('reset')+'أعد المحاولة','subtle',!s.picks.length)+'</div>'+
    (b.kind==='pair' ? '' : notes(b));
}
function response() {
  return '<p id="feedback" role="status" tabindex="-1"'+(feedback?'':' hidden')+'>'+feedback+'</p>';
}
function decide(b,s,links='') {
  const reference=links ? '<details class="notebook" id="notes"><summary>'+icon('link')+'الأدلة اللي ربطتها</summary>'+links+'</details>' : '';
  return stepTitle(b.question)+reference+'<p class="instruction">اختر التفسير اللي يجمع الأدلة. إذا أخطأت، راجع الخيط وجرّب مرّة ثانية.</p>'+
    '<div class="options">'+order(true).map((i,k)=>{
      const ruled=s.ruledOut.includes(i);
      return '<button id="judge-'+i+'" class="option'+(ruled?' ruled':'')+'" data-action="judge" data-i="'+i+'">'+
        '<span class="marker">'+['أ','ب','ج'][k]+'</span><span>'+b.paths[i].label+
        (ruled?'<span class="note">مستبعد · راجع السبب</span>':'')+'</span></button>';
    }).join('')+'</div>'+response()+(links?'':notes(b));
}
// Reconstruct the player's reasoning from the same validated choices used by
// the puzzle. Reading an ending on its own produces no investigation record.
function recap(b,s,links='') {
  const row=(label,text)=>'<div><dt>'+label+'</dt><dd>'+text+'</dd></div>';
  let title, body;
  if (links) {
    title='من السؤال إلى الملاحظة';
    body=links;
  } else if (b.kind==='order') {
    title='ترتيبك للأحداث';
    body='<ol>'+s.picks.map(i=>'<li>'+b.sequence[i]+'</li>').join('')+'</ol>';
  } else if (b.kind==='match') {
    title='كل دليل وش دلّك عليه؟';
    body='<dl>'+s.picks.map((pick,i)=>row(b.evidence[i].label+' · '+b.evidence[pick].role,b.evidence[i].note)).join('')+'</dl>';
  } else {
    title='الأدلة اللي ربطتها';
    const unused=b.evidence.find(e=>e.revisit);
    body='<dl>'+s.picks.map(i=>row(b.evidence[i].label,b.evidence[i].note)).join('')+'</dl>'+
      '<h3>الدليل اللي تركته</h3><dl>'+row(unused.label,unused.revisit)+'</dl>';
  }
  const rejected=s.ruledOut.map(i=>row(b.paths[i].label,b.paths[i].retry)).join('');
  return '<details id="recap" class="notebook"><summary>'+icon('search')+'كيف وصلت للحل؟</summary>'+
    '<h3>'+title+'</h3>'+body+
    (rejected?'<h3>احتمالات جرّبتها واستبعدتها</h3><dl class="rejected">'+rejected+'</dl>':'')+
    '<h3>استنتاجك</h3><p>'+b.paths.find(p=>p.ending).label+'</p></details>';
}
function ending(b,s) {
  const next=tales.slice(tales.indexOf(active)+1).concat(tales.slice(0,tales.indexOf(active)))
    .find(tale=>journal.get(tale.id).chapter<4);
  const title=s.solved ? (practice?'حلّيت اللغز للتدريب':'حلّيت اللغز') : 'نهاية الحكاية';
  const award=s.solved && !practice;
  return '<div class="ending">'+icon(award?'medal':'book')+stepTitle(title)+
    '<p class="conclusion">'+b.paths.find(p=>p.ending).ending+'</p>'+
    '<div class="results">'+(award?'<strong>'+icon('star')+number(points(s))+' نقطة</strong>':
      '<strong>'+(practice?'تدريب · بدون نقاط':'قراءة فقط · بدون نقاط')+'</strong>')+
    '<span>'+number(s.hintsUsed)+' من ٣ تلميحات</span>'+
    '<span>وقت اللعب <bdi dir="ltr">'+time(s.elapsed)+'</bdi></span></div>'+
    (s.solved?recap(b,s):'')+
    '<div class="step-actions"><a class="primary" id="next-story" href="'+(next?storyURL(next):href('view=badges'))+'">'+
    (next?'الحكاية التالية':'شوف إنجازاتك')+icon('arrow')+'</a>'+
    action('replay',icon('reset')+'أعد للتدريب','subtle')+'</div></div>';
}
function hints(s,b) {
  const rows=b.hints.slice(0,s.hintsUsed).map(text=>'<li>'+text+'</li>').join('');
  return '<aside id="hints" tabindex="-1" aria-label="التلميحات">'+(rows?'<ol>'+rows+'</ol>':'')+
    (s.hintsUsed<3?action('hint',icon('light')+'تلميح '+number(s.hintsUsed+1)+' من ٣','subtle'):'<p>اطّلعت على كل التلميحات.</p>')+
    (!practice && !s.hintsUsed?'<span>أول تلميح يخفّض نقاط الحلّ من ٦٠ إلى ٥٥.</span>':'')+'</aside>';
}
function roleMark(side,index) {
  return (side==='a' ? 'أبج' : '١٢٣')[index];
}
function roleHeader() {
  const asks=duo.side==='a';
  const instructions=asks
    ? 'اقرأ لخويك حرف الدليل وسؤاله. خذ منه رقم الملاحظة اللي تجاوبك واختره تحت الدليل.'
    : 'اسمع حرف الدليل وسؤاله من خويك. اقرأ له رقم الملاحظة المناسبة ونصّها، واختر الحرف تحتها.';
  return stepTitle(asks?'معك الأدلة':'معك الملاحظات')+
    '<p class="instruction">'+instructions+'</p>'+
    '<div class="invitation">'+action('share',icon('share')+(asks?'أرسل رابط الملاحظات':'أرسل رابط الأدلة'),'subtle')+
    '<span>الرابط يفتح دور خويك. تكلّموا سوا، كل واحد يجاوب في جهازه بدون مزامنة.</span></div>'+
    '<p id="share-status" role="status"></p>';
}
function roleRows(b,s) {
  const asks=duo.side==='a', count=s.pairs.filter(x=>x!==null).length;
  const rows=duo.own.map((evidenceIndex,i)=>{
    const e=b.evidence[evidenceIndex], tag=roleMark(duo.side,i);
    const title=(asks?'دليل ':'ملاحظة ')+tag;
    const text=asks?'<strong>'+exhibitIcon(e.label)+e.label+'</strong>'+e.ask:e.note;
    const choices=[0,1,2].map(j=>{
      const partner=roleMark(duo.other,j);
      return '<button id="link-'+i+'-'+j+'" data-action="link" data-i="'+i+'" data-j="'+j+
        '" aria-pressed="'+(s.pairs[i]===j)+'" aria-label="'+title+' مع '+(asks?'الملاحظة ':'الدليل ')+partner+'">'+
        partner+'</button>';
    }).join('');
    return '<div class="exchange-row"><b class="tag" aria-label="'+title+'">'+tag+'</b>'+
      '<p id="message-'+i+'">'+text+'</p><div class="link-set" role="group" aria-labelledby="message-'+i+'">'+
      '<span>'+(asks?'رقم ملاحظته':'حرف دليله')+'</span>'+choices+'</div></div>';
  }).join('');
  return roleHeader()+'<div class="exchange" data-side="'+duo.side+'">'+rows+'</div>'+
    '<p class="role-help">تقدر تنقل اختيارك لسطر ثاني، أو تضغط عليه مرّة ثانية لإلغائه.</p>'+
    response()+'<div class="step-actions">'+action('check','تحقّق من الربط'+icon('arrow'),'primary',count!==3)+
      action('clear',icon('reset')+'فكّ الربط','subtle',count===0)+'<span class="step-count">'+number(count)+' من ٣</span></div>';
}
function roleLinks(b,s) {
  return '<dl class="links-made">'+duo.own.map((i,row)=>{
    const a=duo.side==='a'?row:s.pairs[row], n=duo.side==='b'?row:s.pairs[row];
    const e=b.evidence[i];
    return '<div><dt>'+roleMark('a',a)+' ↔ '+roleMark('b',n)+' · '+e.label+'</dt><dd>'+e.note+'</dd></div>';
  }).join('')+'</dl>';
}
function roleEnding(b,s) {
  const next=tales[(tales.indexOf(active)+1)%tales.length];
  return '<div class="ending">'+icon('link')+stepTitle('حلّيت دورك')+
    '<p class="conclusion">'+b.paths.find(p=>p.ending).ending+'</p>'+
    '<div class="results"><strong>تحقيق ثنائي · بدون نقاط</strong><span>قارن استنتاجك باستنتاج خويك.</span></div>'+
    recap(b,s,roleLinks(b,s))+
    '<div class="step-actions"><a id="next-story" class="primary" href="'+duoURL(next,duo.side)+'">الحكاية التالية مع خويك'+icon('arrow')+'</a>'+
    action('restart',icon('reset')+'أعد دوري','subtle')+'</div></div>';
}
function renderRole() {
  const b=boards[active.id], s=duo.state, board=$('board');
  const notesOpen=$('notes')?.open ?? true;
  const matching=s.phase==='match';
  board.dataset.phase=s.phase;
  board.innerHTML=(matching?roleRows(b,s):s.phase==='judge'
    ? '<p class="kicker">اكتمل الربط · ناقشوا التفسير</p>'+decide(b,s,roleLinks(b,s))
    : roleEnding(b,s))+
    '<div class="tools"><a class="quiet" id="solo-link" href="'+storyURL(active)+'">'+icon('book')+'اللعب الفردي</a>'+
    (matching?'':action('share',icon('share')+'رابط الدور الثاني','quiet'))+'</div>'+
    (matching?'':'<p id="share-status" role="status"></p>');
  if ($('notes') && notesOpen) $('notes').open=true;
  const caption=$('save-caption');
  caption.textContent=duo.temporary
    ? 'حفظ الدور غير متاح. إذا طلعت أو حدّثت الصفحة بتفقد آخر اختياراتك.'
    : 'اختيارات دورك في هالتبويب فقط. إغلاقه قد ينهي دورك.';
  caption.setAttribute('role',duo.temporary?'alert':'note');
}
function roleMove(type,i,j,trigger) {
  const before=duo.state.phase;
  feedback=duo.move(type,i,j);
  const after=duo.state.phase;
  if (before==='judge' && after==='won') {
    window.RavenCheckpoint?.({award:'tales-partner',title:'ملفّان وحلّ واحد',tier:'silver',
      sub:'أكملت دورك في التحقيق الثنائي',state:'won'});
  }
  renderRole();
  if (before!==after) {
    focus('step-title');
    $('board').scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  if (feedback) announce(feedback);
  else if (type==='link' && !duo.state.pairs.includes(null)) announce('ربطت الثلاثة، تقدر تتحقّق الآن.');
  const id=feedback && type!=='link' ? 'feedback' : trigger.id;
  focus($(id) && !$(id).disabled?id:'link-0-0',true);
}
function sidebar() {
  const label=duo?'تحقيق ثنائي · بدون نقاط':practice?'تدريب بلا نقاط':'حكاية '+number(active.id)+' من '+number(tales.length);
  return '<section class="case-cover"><div class="case-art">'+art(active,true)+'</div>'+
    '<div class="case-text"><p class="kicker">'+label+
    '</p><h1>'+active.ar+'</h1><p>'+active.hook+'</p></div></section>';
}
function renderStage() {
  const b=boards[active.id], s=state();
  const label=['افحص','اربط','استنتج'];
  const method=[evidence,challenge,decide,ending][s.chapter-1];
  const steps=s.chapter===4?'':'<ol class="steps" aria-label="مراحل اللغز">'+label.map((text,i)=>{
    const completed=i+1<s.chapter;
    return '<li'+(completed?' class="finished"':i+1===s.chapter?' aria-current="step"':'')+'>'+
      (completed?icon('check'):'<span>'+number(i+1)+'</span>')+text+'</li>';
  }).join('')+'</ol>';
  const notesOpen=$('notes')?.open;
  const stage=$('board');
  stage.dataset.step=String(s.chapter);
  stage.innerHTML=steps+method(b,s)+(s.chapter===4?'':hints(s,b))+
    '<div class="tools">'+
    '<a class="quiet" id="play-duo" href="'+duoURL(active)+'">'+icon('users')+'العب مع صديق</a>'+
    action('share',icon('share')+'شارك الحكاية','quiet')+
    (s.chapter===4?'':action('confirm','اقرأ النهاية بدون نقاط','quiet'))+'</div>'+
    '<p id="share-status" role="status"></p>';
  if ($('notes') && notesOpen) $('notes').open=true;
  updateScore();
}
function renderGame() {
  main.innerHTML=(english?'<p class="translation">This story, the clues and the choices are in Arabic.</p>':'')+
    '<article class="play" dir="rtl" lang="ar">'+sidebar()+
    '<div class="workspace"><div id="board"></div>'+
    '<p class="storage-caption" id="save-caption"></p></div></article>';
  if (duo) renderRole();
  else renderStage();
}

function pause() {
  if (started===null || !active) return;
  const elapsed=performance.now()-started;
  started=null;
  if (practice) practice.elapsed+=Math.round(elapsed);
  else journal.pause(active.id,elapsed);
}
function resume() {
  if (started===null && active && !duo && !document.hidden && !$('story-dialog')?.open && state().chapter<4)
    started=performance.now();
}
function renderRoute() {
  clearTimeout(midnight);
  pause();
  document.querySelector('#story-dialog')?.close();
  practice=null;
  feedback='';
  journal.reload();
  const query=params();
  const requested=query.get('story');
  const side=query.get('side');
  active=requested?byId(requested.padStart(2,'0')):null;
  const invalidInvite=side!==null && (!active || !['a','b'].includes(side) ||
    query.getAll('story').length!==1 || query.getAll('side').length!==1);
  if (invalidInvite) active=null;
  duo=active && side ? openRole(active.id,boards[active.id],side,roleStore) : null;
  view=active?'play':params().get('view')==='badges'?'badges':'shelf';
  document.documentElement.lang=t('ar','en');
  document.documentElement.dir=t('rtl','ltr');
  document.title=(active ? name(active) : view==='badges'?t('إنجازاتي','Badges'):heading)+' · RAVEN';
  updateNav();
  if (active) renderGame();
  else if (view==='badges') renderBadges();
  else {
    renderShelf();
    if (requested!==null || invalidInvite) {
      const warning=document.createElement('p');
      warning.className='warning';
      warning.role='status';
      warning.textContent=invalidInvite
        ? t('رابط الدور غير مكتمل. اطلب من خويك يرسله مرّة ثانية.','This invitation is incomplete. Ask your friend to share it again.')
        : t('ما لقينا هالحكاية. اختر حكاية من القائمة.','Story not found. Pick one from the list.');
      main.prepend(warning);
    }
  }
  window.scrollTo(0,0);
  focus('dossier');
  resume();
}

// Reading is a deliberate, separate path. Cancelling never changes the save.
function dialog(title,body,trigger) {
  const modal=document.createElement('dialog');
  modal.id='story-dialog';
  modal.dir='rtl';
  modal.lang='ar';
  modal.setAttribute('aria-labelledby','dialog-title');
  modal.innerHTML='<h2 id="dialog-title">'+title+'</h2>'+body;
  modal.addEventListener('keydown',e=>e.stopPropagation());
  modal.addEventListener('close',()=>{
    modal.remove();
    if (trigger.isConnected) trigger.focus({preventScroll:true});
    resume();
  },{once:true});
  modal.querySelector('[data-close]').onclick=()=>modal.close();
  pause();
  document.body.append(modal);
  modal.showModal();
  return modal;
}
function confirmReading(button) {
  const text=practice?'بتظهر لك النهاية وينتهي التدريب الحالي.':
    'بتظهر لك النهاية وتنتهي هالمحاولة بدون فوز أو تروفي. تقدر تعيدها للتدريب فقط.';
  const modal=dialog('تبي تقرأ النهاية؟','<p>'+text+'</p><div class="step-actions">'+
    '<button data-close class="primary" autofocus>أكمّل اللعب</button>'+
    '<button id="read-ending" class="subtle">أقرأ بدون نقاط</button></div>',button);
  $('read-ending').onclick=()=>{
    modal.close();
    move({type:'reveal'},button);
  };
}
async function share(button) {
  const tale=active;
  const other=duo?.other;
  // Both players need the same deployment, including a preview before release.
  // Start with its directory only. Never forward the current query or fragment.
  const publicLink=other && ['http:','https:'].includes(location.protocol)
    ? new URL('./',location.origin+location.pathname)
    : new URL(document.querySelector('link[rel="canonical"]').href);
  publicLink.searchParams.set('story',tale.id);
  if (other) publicLink.searchParams.set('side',other);
  const url=publicLink.href;
  const label=$('share-status');
  if (navigator.share) {
    try { await navigator.share({title:tale.ar+(other?' · تحقيق ثنائي':'')+' · RAVEN', url}); return; }
    catch(err) { if (err.name==='AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    label.textContent=other?'نسخت رابط الدور الثاني. أرسله لخويك.':'نسخت رابط الحكاية بدون اسمك أو تقدّمك.';
  } catch {
    if (!button.isConnected) return;
    const modal=dialog(other?'انسخ رابط الدور الثاني':'انسخ رابط الحكاية','<input dir="ltr" type="text" readonly aria-label="رابط الحكاية">'+
      '<button class="primary" data-close>رجوع</button>',button);
    const field=modal.querySelector('input');
    field.value=url;
    field.select();
  }
}
function restartPractice() {
  practice=fresh();
  feedback='';
  renderGame();
  window.scrollTo(0,0);
  focus('step-title');
  resume();
}
function move(action,trigger) {
  if (busy || !active || !trigger.isConnected) return;
  const before=state();
  const tale=active;
  action.from=before.chapter;
  const b=boards[tale.id];
  const run=()=>{
    if (active!==tale || !trigger.isConnected) return;
    const now=performance.now();
    const elapsed=started===null?0:now-started;
    const result=practice?play(b,before,action):journal.apply(tale.id,action,elapsed);
    if (practice) {
      practice=result.state;
      if (practice!==before) {
        practice.elapsed+=Math.round(elapsed);
        result.changed=true;
      }
    }
    const s=result.state;
    feedback=result.feedback||'';
    if (result.changed) started=null;
    if (s.chapter===4) started=null;
    if (s.solved && result.changed && !practice) {
      window.RavenCheckpoint?.({
        award:'tale-'+tale.id,title:name(tale),tier:s.hintsUsed?'bronze':'gold',
        sub:'حلّيت حكاية · '+number(points(s))+' نقطة',state:'won'
      });
    }
    renderStage();
    if (s.chapter!==before.chapter) {
      focus('step-title',true);
      const box=$('board').getBoundingClientRect();
      if (box.top<0 || box.top>innerHeight*.45) $('board').scrollIntoView({block:'start',behavior:'instant'});
    } else {
      const target=feedback?'feedback':trigger.id;
      focus($(target) && !$(target).disabled?target:action.type==='hint'?'hints':'step-title',true);
      if (feedback) announce(feedback);
      else if (action.type==='hint') announce(b.hints[s.hintsUsed-1]);
      else if (action.type==='open') announce(b.evidence[action.i].note);
      else if (action.type==='pick' && b.kind==='match') {
        announce(s.picks.length<3?'اختر معنى '+b.evidence[s.picks.length].label:'تقدر تتحقّق الآن.');
      }
    }
    resume();
  };
  // Serialize a final decision across tabs. Losing a tab race must never
  // convert an ending previously read for free into a second, scored finish.
  if (!practice && ['judge','reveal'].includes(action.type) && navigator.locks?.request) {
    busy=true;
    // A browser may expose Web Locks while denying permission to take one.
    let acquired=false;
    navigator.locks.request(progressPrefix+tale.id,()=>{acquired=true;run()})
      .catch(error=>{if (acquired) throw error; run()})
      .finally(()=>{busy=false});
  } else run();
}

main.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button || button.disabled || button.getAttribute('aria-disabled')==='true') return;
  if (button.dataset.filter) {
    filter=button.dataset.filter;
    drawShelf();
    return;
  }
  if (button.hasAttribute('data-show-all')) {
    search=$('search').value='';
    filter='all';
    drawShelf();
    focus('search',true);
    return;
  }
  if (!active) return;
  const type=button.dataset.action;
  if (type==='share') share(button);
  else if (duo && type) roleMove(type,Number(button.dataset.i),Number(button.dataset.j),button);
  else if (type==='confirm') confirmReading(button);
  else if (type==='replay') restartPractice();
  else if (type) move({type,i:Number(button.dataset.i)},button);
});
function sync() {
  if (duo) return;
  const old=active&&state();
  journal.reload();
  if (active) {
    const current=state();
    if (JSON.stringify(current)!==JSON.stringify(old)) {
      feedback='';
      renderStage();
      started=null;
      resume();
      announce(t('تحدّث تقدمك من تبويب آخر.','Progress updated from another tab.'));
    }
  } else if (view==='badges') renderBadges();
  else if (document.activeElement!==$('search')) renderShelf();
  else drawShelf();
  updateScore();
}
window.addEventListener('storage',e=>{if (!e.key||e.key.startsWith(progressPrefix)) sync()});
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) pause();
  else { refreshNight(); resume(); }
});
window.addEventListener('pagehide',()=>{clearTimeout(midnight);pause()});
window.addEventListener('pageshow',e=>{if(e.persisted) {sync();refreshNight();resume()}});
window.addEventListener('popstate',renderRoute);
document.addEventListener('error',e=>{
  if (e.target instanceof HTMLImageElement) e.target.hidden=true;
},true);
renderRoute();
