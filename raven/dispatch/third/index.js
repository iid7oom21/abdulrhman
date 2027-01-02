import {partner} from '../partners.js';
import {record,url,copy} from '../wave/shared.js';
import {save,store} from '../state.js';
import {groups,groupOf,items,shadowTitle,shadowCover,shadowFilter} from './catalog.js?v=home-1';

const FIRST=201,LAST=250;
const href=id=>'#entry-'+id;
export const getWins=()=>new Set([].concat(store('vault.v1',[])).filter(n=>Number.isInteger(n)&&n>=FIRST&&n<=LAST));

let selected=-1,term='';
function gallery(root,en){
  const t=(ar,eng)=>en?eng:ar,done=getWins();
  root.innerHTML=`<section class="w-cover v-cover">
    <img src="./noir/stills/14.webp" alt="" fetchpriority="high">
    <div><span class="dstamp">RAVEN &nbsp; / &nbsp; VOL. 03</span>
    <h1>${t('ملفات الظل','Shadow files')}</h1>
    <p>${t('خمسون ملفًا في خمس غرف: استجواب، معمل، لوحة مخرج، ميدان وأدوات. افتح أي درج.','Fifty files in five rooms: interrogation, lab, storyboards, field games and tools.')}</p>
    <div class="w-quick"><a href="#entry-202">${t('ابدأ الاستجواب','Start questioning')}</a><a href="#entry-221">${t('افتح لوحة المخرج','Open the storyboard')}</a></div></div></section>
    <div class="w-tools"><h2>${t('فهرس الملفات','Index')} <bdi>${FIRST} — ${LAST}</bdi></h2>
    <input type="search" aria-label="${t('ابحث عن عنوان أو رقم','Search by title or number')}" placeholder="${t('عنوان أو رقم الملف','Title or number')}" maxlength="70"></div>
    <div class="w-tabs">${[t('الكل','All'),...groups.map(g=>g[en?2:1])].map((name,i)=>`<button data-group="${i-1}">${name}</button>`).join('')}</div>
    <div class="w-count"><span role="status"></span><span>${t('أُنجز','Completed')} <bdi>${done.size} / 50</bdi></span></div>
    <div class="w-grid" dir="${t('rtl','ltr')}" lang="${t('ar','en')}"></div>`;
  const input=root.querySelector('input'),grid=root.querySelector('.w-grid');
  input.value=term;
  const tabs=[...root.querySelectorAll('[data-group]')];
  function show(){
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.group)===selected)));
    const matches=shadowFilter(term);
    const rows=items.filter(({id})=>(selected===-1||selected===groupOf(id))&&matches(id));
    grid.innerHTML=rows.map(({id})=>`<a class="w-card" href="${href(id)}">
      <div><img loading="lazy" width="480" height="300" src="${shadowCover(id)}" alt=""><bdi>${id}${done.has(id)?' ✓':''}</bdi></div>
      <strong>${shadowTitle(id,en)}</strong><small>${groups[groupOf(id)][en?2:1]}</small></a>`).join('');
    root.querySelector('[role=status]').textContent=rows.length+' '+t('نتيجة','results');
    if(!rows.length){
      const b=document.createElement('button');b.textContent=t('إظهار الجميع','Show all');
      b.onclick=()=>{selected=-1;term=input.value='';show()};grid.append(b);
    }
  }
  tabs.forEach(b=>b.onclick=()=>{selected=Number(b.dataset.group);term=input.value='';show()});
  input.oninput=()=>{term=input.value;selected=-1;show()};
  show();
}

export async function mount(root,id,en,signal){
  if(!document.querySelector('link[data-section="third"]')){
    const css=document.createElement('link');
    css.rel='stylesheet';css.href='./third/style.css?v=home-1';css.dataset.section='third';
    await new Promise(resolve=>{css.onload=css.onerror=resolve;document.head.append(css)});
    if(signal.aborted)return;
  }
  if(!id)return gallery(root,en);
  const [folder,label]=groups[groupOf(id)];
  const mod=await import('./'+folder+'.js?v=home-1');
  if(signal.aborted)return;
  const info=items[id-FIRST],key='entry-'+id;
  document.title=info.title+' · RAVEN';
  root.lang='ar';root.dir='rtl';
  root.innerHTML=`<div class="wave-bar"><a href="#vault">فهرس الملفات</a><span>${label}</span><bdi>R / ${id}${getWins().has(id)?' ✓':''}</bdi></div>
    <header class="wave-head"><h1>${info.title}</h1><p>${info.desc}</p></header>
    <section class="wave-third room-${folder}"></section>
    <nav class="wave-tail"><a href="${id>FIRST?href(id-1):'#vault'}">السابق</a>
      <button type="button">نسخ الرابط</button><span role="status"></span>
      <a href="${id<LAST?href(id+1):'#vault'}">${id===LAST?'الفهرس':'التالي'} ←</a></nav>`;
  const tail=root.lastElementChild,button=tail.querySelector('button');
  button.onclick=()=>copy(button,url(id),tail.querySelector('span'));
  const hold=on=>window.RavenArchiveAudio?.hold(key,on);
  let finished=false;
  record(key);
  const challenge=id<=240;
  const board=root.querySelector('.wave-third');
  const crew=challenge?partner(board,id,shadowCover(id),signal):null;
  const react=mood=>crew?.express(mood);
  if(challenge)window.RavenCheckpoint?.({id:key,slot:root,state:'playing'});
  const done=()=>{
    if(signal.aborted)return;
    react('win');
    if(finished)return;
    finished=true;
    record(key,true);
    if(challenge)window.RavenCheckpoint?.({id:key,slot:root,state:'finished',award:key,title:info.title});
    const wins=getWins();wins.add(id);save('vault.v1',[...wins]);
    root.querySelector('.wave-bar bdi').textContent='R / '+id+' ✓';
  };
  signal.addEventListener('abort',()=>hold(false),{once:true});
  const release=await mod.mount(board,id,{signal,en,react,done,hold,wins:getWins});
  if(typeof release==='function'){
    if(signal.aborted)release();
    else signal.addEventListener('abort',release,{once:true});
  }
}
