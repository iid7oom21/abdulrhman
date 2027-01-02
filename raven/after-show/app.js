import { cover } from '../assets/home/covers.js?v=moon-1';
import {activityStore} from './state.js';
import {catalog, rooms, workshops} from './workshops.js';

const moduleFiles = {
  edit: './edit.js?v=screening-2', sims: './sims.js', events: './events.js', lens: './lens.js',
  screencraft: './screencraft.js', illusions: './illusions.js', stagecraft: './stagecraft.js',
  practical: './practical.js', filmlab: './filmlab.js'
};
const moduleAttempts = new Map();
async function loadActivity(group) {
  const path = moduleFiles[group];
  const attempt = moduleAttempts.get(path) || 0;
  const query = attempt ? (path.includes('?') ? '&' : '?') + 'retry=' + attempt : '';
  try {
    return await import(path + query);
  } catch (error) {
    // A failed module URL can remain in the document's module map. Retry the approved file at a fresh URL.
    moduleAttempts.set(path, attempt + 1);
    throw error;
  }
}
const root = document.querySelector('#as-view');
const notice = document.querySelector('#as-status');
const sessionControls = document.querySelector('#as-session');
let lang = 'ar', route = 'hub', signature = '', revision = 0;
let cleanups = [], lastNotice = null;
let mountedActivity = null, crew=null;
const t = (ar,en) => lang === 'en' ? en : ar;
const store = activityStore(() => window.localStorage, showIssue);
function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function button(text, fn) {
  const b = node('button',text); b.type='button'; b.addEventListener('click',fn); return b;
}
function routeUrl(id, language=lang) {
  const target = new URL(location.href);
  target.hash = ''; target.search = '';
  if (id !== 'hub') target.searchParams.set('activity',id);
  else {
    const room = workshops[route]?.[8] || new URLSearchParams(location.search).get('room');
    if (Object.hasOwn(rooms, room)) target.searchParams.set('room',room);
  }
  if(id===route){
    const incoming=new URLSearchParams(location.search);
    const keys=['festivalNext','festivalPlan'];
    if(id==='titles')keys.push('nightEvening','nightPiece');
    for(const key of keys)if(incoming.has(key))target.searchParams.set(key,incoming.get(key));
  }
  target.searchParams.set('lang',language);
  return target;
}
function link(id, label, className) {
  const a=node('a',label,className);
  a.href=routeUrl(id).href;
  a.dataset.asRoute=id;
  return a;
}
function go(id, language=lang) {
  if (id !== 'hub' && !Object.hasOwn(catalog,id)) return;
  const target=routeUrl(id,language);
  if (target.href!==location.href) history.pushState(null,'',target);
  draw();
}
function showIssue(issue, key) {
  lastNotice={issue,key};
  notice.replaceChildren();
  if (issue === 'conflict') {
    notice.append(t('هناك نسخة أحدث في تبويب آخر. تعديلك مفتوح هنا.','Another tab saved a newer copy. Your edit is open here.'));
  } else if (issue === 'incompatible') {
    notice.append(t('تعذّر فتح الحفظ السابق. الجولة الحالية مؤقتة.','The previous save could not be opened. This round is temporary.'));
  } else {
    notice.append(t('تعذّر تأكيد الحفظ. تبقى هذه الجولة في الصفحة المفتوحة.','Saving could not be confirmed. This round stays in the open page.'));
  }
  if (issue==='conflict' && key===route) {
    notice.append(button(t('افتح نسخة التبويب الآخر','Use the other tab’s copy'),()=>{
      store.refresh(key); lastNotice=null; notice.hidden=true; draw(true);
    }));
  }
  notice.hidden=false;
}
function updateShell() {
  document.documentElement.lang=lang; document.documentElement.dir=lang==='en'?'ltr':'rtl';
  const name=route==='hub'?t('بعد العرض','After the Show'):t(...catalog[route].slice(0,2));
  document.title=name+' · RAVEN';
  const home=new URL('../',location.href);home.searchParams.set('lang',lang);
  for(const id of ['as-back','as-home']) document.getElementById(id).href=home.href;
  document.getElementById('as-back').textContent=t('العودة إلى RAVEN','Return to RAVEN');
  const all=document.getElementById('as-all');all.textContent=t('بعد العرض','After the Show');all.href=routeUrl('hub').href;all.dataset.asRoute='hub';
  const language=document.getElementById('as-language');
  language.textContent=t('EN','عربي');language.lang=t('en','ar');language.setAttribute('aria-label',t('Switch to English','اعرض بالعربية'));
  const size=document.getElementById('as-size');
  size.textContent=t('ع+','A+');size.setAttribute('aria-label',t('تكبير النص','Enlarge text'));
  const large=Boolean(store.load('large-type',false));size.setAttribute('aria-pressed',String(large));
  document.documentElement.classList.toggle('large-type',large);
  document.dispatchEvent(new CustomEvent('raven:language',{detail:{lang}}));
}
function tile(id) {
  const [ar,en,da,de,aa,ae,minutes,image]=catalog[id];
  const name=t(ar,en),a=link(id,'','as-tile'),figure=node('figure'),img=node('img');
  a.id='as-tile-'+id;
  img.src='./assets/'+image+'.webp';img.alt='';img.loading='lazy';img.decoding='async';
  if (image.startsWith('preview-')) {
    figure.className='as-work-still';img.width=640;img.height=308;
  } else {img.width=832;img.height=468;}
  img.addEventListener('error',()=>{figure.hidden=true;},{once:true});figure.append(img);
  const copy=node('div',null,'caption');
  copy.append(node('small',new Intl.NumberFormat(lang).format(minutes)+t(' د',' min')),node('h3',name),node('p',t(da,de)),node('span',t(aa,ae),'action'));
  a.append(figure,copy);return a;
}
function workshopShelf() {
  const section = node('section', null, 'as-section as-workshops');
  section.id = 'workshops';
  const heading = node('h2', t('ورش السينما', 'Cinema workshops'));
  const shelf = node('div', null, 'as-grid');
  const filters = node('div', null, 'as-room-filters');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', t('اختر ورشة سينمائية', 'Choose a workshop collection'));
  shelf.id = 'as-room-activities';
  shelf.setAttribute('role', 'group');
  function selectRoom(room, updateAddress) {
    for (const filter of filters.children) {
      filter.setAttribute('aria-pressed', String(filter.dataset.room === room));
    }
    shelf.setAttribute('aria-label', t(...rooms[room]));
    shelf.replaceChildren(...Object.keys(workshops).filter(id => catalog[id][8] === room).map(tile));
    if (updateAddress) {
      const url = new URL(location.href);
      url.searchParams.set('room', room);
      history.replaceState(history.state, '', url);
      signature = 'hub/'+lang+'/'+room;
    }
  }
  for (const [id, labels] of Object.entries(rooms)) {
    const filter = button(t(...labels), () => selectRoom(id, true));
    filter.dataset.room = id;
    filter.id = 'as-room-'+id;
    filter.setAttribute('aria-controls', shelf.id);
    filters.append(filter);
  }
  const requested = new URLSearchParams(location.search).get('room');
  selectRoom(Object.hasOwn(rooms, requested) ? requested : 'screencraft', false);
  section.append(heading, filters, shelf);
  return section;
}

function hub() {
  const hero=node('div',null,'as-hero'),lead=node('div',null,'as-hero-copy'),img=node('img');
  img.alt='';img.width=816;img.height=459;
  const actions = node('div', null, 'as-hero-actions');
  const browse = node('a',t('تصفّح البرنامج','Browse the programme'),'as-section-link');
  browse.href = '#workshops';
  actions.append(link('edit',t('العب آخر إرسال','Play Last Transmission'),'as-play'), browse);
  lead.append(node('h1',t('بعد العرض','After the Show')),node('p',t('ثلاث لقطات واثنتا عشرة ثانية. اختر البداية، ركّب مشهدك، ثم شاهد ما صنعته.','Three shots. Twelve seconds. Choose the opening, cut the scene and watch what you made.')),actions);
  hero.append(lead,cover(img, 'cinema-816.webp', 'cinema-900.webp'));root.append(hero);
  const last=store.load('last-activity',null);
  if (typeof last==='string' && Object.hasOwn(catalog,last) && store.saved(last))
    root.append(link(last,t('أكمل · ','Continue · ')+t(...catalog[last].slice(0,2)),'as-continue'));
  const collections = [
    ['events','فعاليات العرض','Screening events',['daily','festival','duo']],
    ['workbench','على طاولة العمل','On the workbench',['projection','light','sound','archive','continuity','budget','grade','camera']],
    ['cutting','غرفة المونتاج','The cutting room',['edit','free','brief','custom']]
  ];
  const nav = node('nav',null,'as-programme-nav');
  nav.setAttribute('aria-label',t('أقسام بعد العرض','After the Show collections'));
  for (const [id, ar, en] of [['workshops','ورش السينما','Cinema workshops'], ...collections]) {
    const jump = node('a',t(ar,en));jump.href='#'+id;nav.append(jump);
  }
  root.append(nav, workshopShelf());
  const picks=node('section',null,'as-choices'),result=node('p',null,'as-pick');result.setAttribute('aria-live','polite');
  picks.append(node('h2',t('اختَر لي تجربة','Pick an activity for me')));
  const choices=[
    ['عندي دقيقتين','Two minutes','sound','تقدر تضبط حركة واحدة وتسمع أثرها في دقيقتين.','Place one cue and hear the change in two minutes.'],
    ['على راحتي','At my own pace','free','طاولة مفتوحة، تقدر تقارن نسختين بدون مؤقت.','Compare two cuts at your own pace.'],
    ['معي شخص','There are two of us','duo','تتبادلون دور المخرج والمونتير على نفس الجهاز.','Pass one device between the director and the editor.']
  ];
  for (const [ar,en,id,ra,re] of choices) picks.append(button(t(ar,en),()=>{
    result.replaceChildren(document.createTextNode(t(ra,re)+' '),link(id,t(...catalog[id].slice(4,6))));
  }));
  picks.append(result);root.append(picks);
  for (const [id,ar,en,ids] of collections) {
    const section=node('section',null,'as-section'),grid=node('div',null,'as-grid');
    section.id=id;
    section.append(node('h2',t(ar,en)),grid);grid.append(...ids.map(tile));root.append(section);
  }
  const wings = node('nav',null,'as-other-wings');
  wings.setAttribute('aria-label',t('أجنحة أخرى','Other wings'));
  for (const [path,ar,en] of [
    ['../after-show-25/','تجارب السينما','Cinema games'],
    ['../late-night/','آخر الليل','Late Night']
  ]) {
    const entry=node('a',t(ar,en));const target=new URL(path,location.href);
    target.searchParams.set('lang',lang);entry.href=target;wings.append(entry);
  }
  root.append(wings);

}
function resetControls(id) {
  sessionControls.replaceChildren();
  if (id==='hub'||id==='card') return;
  const reset=button(t('ابدأ هذه التجربة من جديد','Restart this activity'),()=>{
    const ask=node('div',null,'as-reset');
    ask.append(node('span',t('تمسح اختيارات هذه التجربة؟','Clear choices for this activity?')),button(t('امسح وابدأ','Clear and restart'),()=>{
      if (store.clear(id)) {lastNotice=null;notice.hidden=true;draw(true);}
    }),button(t('رجوع','Cancel'),()=>{resetControls(id);sessionControls.querySelector('button')?.focus();}));
    sessionControls.replaceChildren(ask);ask.querySelector('button').focus();
  });sessionControls.append(reset);
}
const cssLoads=new Map();
function sheet(name) {
  if(cssLoads.has(name))return cssLoads.get(name);
  const el=node('link');el.rel='stylesheet';el.href='./'+name+'.css'+(name==='edit'?'?v=midnight-programme-1':'');
  const ready=new Promise((ok,fail)=>{
    el.onload=ok;el.onerror=()=>{el.remove();cssLoads.delete(name);fail(new Error('stylesheet'));};
  });cssLoads.set(name,ready);document.head.append(el);return ready;
}
function isArOrEn(value) {return value==='ar'||value==='en';}
async function draw(force=false) {
  const params=new URLSearchParams(location.search),requested=params.get('activity');
  const id=Object.hasOwn(catalog,requested)?requested:'hub';
  let language=params.get('lang');
  if(!isArOrEn(language)) {try {language=localStorage.getItem('raven_language');}catch{}}
  if(!isArOrEn(language))language='ar';
  const room = params.get('room');
  const next=id+'/'+language+(id==='hub' && Object.hasOwn(rooms,room) ? '/'+room : '')+
    (params.has('festivalNext') ? '/festival/'+params.get('festivalNext')+'/'+(params.get('festivalPlan') || '') : '');
  if(next===signature&&!force)return;
  const sameRoute=id===route&&signature!=='',scroll=window.scrollY;
  const keepFocus=document.activeElement?.id;
  const translateActivity = sameRoute && !force && language !== lang && mountedActivity?.setLanguage;
  const muted=route===id?crew?.muted():undefined;
  crew?.destroy();crew=null;
  signature=next;const renderId=++revision;
  if (!translateActivity) {
    for(const clean of cleanups.splice(0)) clean();
    mountedActivity = null;
    root.replaceChildren();
  }
  lang=language;route=id;lastNotice=null;notice.hidden=true;
  const related=document.getElementById('as-related'); related.replaceChildren(); related.hidden=true;
  root.toggleAttribute('data-workshop', Object.hasOwn(workshops, id));
  document.body.toggleAttribute('data-as-lobby', id==='hub');
  updateShell();resetControls(id);
  if(id==='hub') hub();
  else{
    const group=catalog[id][8];
    try {
      if (translateActivity) {
        translateActivity(language);
      } else {
        const busy=node('p',t('جارٍ فتح طاولة العمل…','Opening the workbench…'));busy.setAttribute('role','status');root.append(busy);
        const [module] = await Promise.all([loadActivity(group), sheet(group)]);
        if(renderId!==revision)return;
        root.replaceChildren();
        mountedActivity = module.default({
          root,lang,t,route:id,params,go,
          load:store.load,save(key,data) {
            const saved=store.save(key,data);
            if (saved && key===id && id!=='card') store.save('last-activity',id);
            return saved;
          },
          onCleanup(fn) {cleanups.push(fn);}
        });
      }
      // Keep each workshop usable even if its optional scene art is unavailable.
      import('./crew.js').then(({studioGuide})=>{
        if(renderId!==revision)return;
        const meta=catalog[id];
        crew=studioGuide(root,id,lang==='en',{
          cover:new URL('./assets/'+meta[7]+'.webp',import.meta.url).href,
          hint:t(meta[2],meta[3]),muted
        });
      }).catch(()=>{});
      const siblings = Object.keys(workshops).filter(key => catalog[key][8] === group);
      const nextActivity=siblings.length
        ? siblings[(siblings.indexOf(id) + 1) % siblings.length]
        : {edit:'light',light:'sound',sound:'festival',projection:'budget',festival:'free'}[id] || 'edit';
      related.setAttribute('aria-label',t('تجارب أخرى','Other activities'));
      related.append(link('hub',t('كل التجارب','All activities')),node('span','·'),link(nextActivity,t(...catalog[nextActivity].slice(4,6))));related.hidden=false;
      if(params.has('festivalNext')){
        const festival=await import('../late-night/festival.js').catch(()=>null);
        if(renderId!==revision)return;
        festival?.showWorkshopLinks(related,id,params.get('festivalNext'),lang,t,params.get('festivalPlan'));
      }
    }catch(error){
      if(renderId!==revision)return;
      const retry=button(t('أعد فتح التجربة','Retry activity'),()=>draw(true));
      root.replaceChildren(node('p',t('تعذّر فتح موارد التجربة.','The activity resources could not be opened.')),retry,link('hub',t('كل التجارب','All activities')));
      console.error('After the Show activity could not load',error);
    }
  }
  if (sameRoute) {if(keepFocus)document.getElementById(keepFocus)?.focus({preventScroll:true});window.scrollTo(0,scroll);}
  else {
    const section=id==='hub' && location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if(section) section.scrollIntoView();else window.scrollTo(0,0);
  }
  const currentIssue = id === 'hub' ? null : store.issue(id);
  if (currentIssue) showIssue(currentIssue,id);
  else if(lastNotice)showIssue(lastNotice.issue,lastNotice.key);
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a[data-as-route]');
  if(!a || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)return;
  event.preventDefault();go(a.dataset.asRoute);
});
document.getElementById('as-language').onclick=()=>{
  const next=lang==='en'?'ar':'en';try{localStorage.setItem('raven_language',next);}catch{}
  go(route,next);
};
document.getElementById('as-size').onclick=()=>{
  const next=!document.documentElement.classList.contains('large-type');
  store.save('large-type',next);
  document.documentElement.classList.toggle('large-type',next);
  document.getElementById('as-size').setAttribute('aria-pressed',String(next));
};
window.addEventListener('popstate',()=>draw());
window.addEventListener('pagehide',()=>{crew?.destroy();crew=null;for(const clean of cleanups.splice(0))clean();});
window.addEventListener('pageshow',event=>{if(event.persisted)draw(true);});
draw();
