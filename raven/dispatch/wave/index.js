import {partner} from '../partners.js';
import {metrics,record,url,copy} from './shared.js';
import {save,store} from '../state.js';
import {groups,groupOf,roads,roadTitle,roadCover,roadImage,roadFilter} from './catalog.js?v=atlas-1';

const getWins=()=>new Set([].concat(store('wave.v1',[])).filter(n=>Number.isInteger(n)&&n>=101&&n<=200));
const href=id=>'#entry-'+id;
let selected=-1,term='';
async function gallery(root,en,signal){
  if(signal.aborted)return;
  const completed=getWins();
  const t=(ar,eng)=>en?eng:ar;
  const film=(id,label)=>`<a href="#entry-${id}">${label}</a>`;
  root.innerHTML=`<section class="w-cover">
    <img src="./noir/stills/5.webp" alt="" fetchpriority="high">
    <div><span class="dstamp">RAVEN &nbsp; / &nbsp; VOL. 02</span>
    <h1>${t('ليالي الطريق','Road nights')}</h1>
    <p>${t('آخر مضخّة قبل الهدا. وردية بلا حارس، وإيصال يحمل نصف رقم. من أغلق المحطة؟','An empty booth, a torn receipt. Who locked up the last station before Al Hada?')}</p>
    <div class="w-quick">${film(105,t('فتّش المحطة','Inspect the station'))}${film(121,t('شغّل الراديو','Tune in'))}</div></div></section>
    <div class="w-tools"><h2>${t('فهرس الليالي','Explore')} <bdi>101 — 200</bdi></h2>
    <input type="search" aria-label="${t('ابحث عن عنوان أو رقم','Search by title or number')}" placeholder="${t('عنوان أو رقم التجربة','Search by title or number')}" maxlength="70"></div>
    <div class="w-tabs">${[t('الكل','All'),...groups.map(g=>g[en?2:1])].map((name,i)=>`<button data-group="${i-1}">${name}</button>`).join('')}</div>
    <div class="w-count"><span role="status"></span><span>${t('أُنجز','Completed')} <bdi>${completed.size} / 100</bdi></span></div>
    <div class="w-grid" dir="${t('rtl','ltr')}" lang="${t('ar','en')}"></div>`;
  const input=root.querySelector('input'),grid=root.querySelector('.w-grid');
  input.value=term;
  const tabs=[...root.querySelectorAll('[data-group]')];
  function show(){
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.group)===selected)));
    const matches=roadFilter(term);
    const rows=roads.filter(({id})=>(selected===-1||selected===groupOf(id))&&matches(id));
    grid.innerHTML=rows.map(({id})=>`<a class="w-card" href="${href(id)}">
      <div><img loading="lazy" width="480" height="300" src="${roadCover(id)}" alt=""><bdi>${id}${completed.has(id)?' ✓':''}</bdi></div>
      <strong>${roadTitle(id,en)}</strong><small>${groups[groupOf(id)][en?2:1]}</small></a>`).join('');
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
  if(!id)return gallery(root,en,signal);
  const index=groupOf(id),[folder,label]=groups[index];
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='./'+folder+'/style.css';
  const styles=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject});
  document.head.append(css);
  signal.addEventListener('abort',()=>css.remove(),{once:true});
  const [mod]=await Promise.all([import('../'+folder+'/index.js'),styles]);
  if(signal.aborted)return;
  const info=roads.find(x=>x.id===id);
  const key='entry-'+id;
  document.title=info.title+' · RAVEN';
  root.lang='ar';root.dir='rtl';
  root.innerHTML=`<div class="wave-bar"><a href="#dunes">فهرس الليالي</a><span>${label}</span><bdi>R / ${id}</bdi></div>
    <header class="wave-head"><h1>${info.title}</h1><p>${info.desc}</p></header>
    <section class="wave-${folder}"></section>
    <nav class="wave-tail"><a href="${id>101?href(id-1):'#dunes'}">السابق</a>
      <button type="button">نسخ الرابط</button><span role="status"></span>
      <a href="${id<200?href(id+1):'#dunes'}">${id===200?'الفهرس':'التالي'} ←</a></nav>`;
  const tail=root.lastElementChild, button=tail.querySelector('button');
  button.onclick=()=>copy(button,location.hash.includes('~')?url(id,location.hash.slice(location.hash.indexOf('~'))):url(id),tail.querySelector('span'));
  const hold=on=>window.RavenArchiveAudio?.hold(key,on);
  let finished=false;
  record(key);
  const challenge=[101,103,104,105,107,111,112,114,117,118,119,125,127,132,138,144,146,149,151,152].includes(id);
  const board=root.querySelector('section');
  const crew=challenge?partner(board,id,roadCover(id),signal):null;
  const react=mood=>crew?.express(mood);
  if(challenge)window.RavenCheckpoint?.({id:key,slot:root,state:'playing'});
  const done=()=>{
    if(signal.aborted)return;
    react('win');
    if(finished)return;
    finished=true;
    record(key,true);
    if(challenge)window.RavenCheckpoint?.({id:key,slot:root,state:'finished',award:key,title:info.title});
    const wins=getWins();wins.add(id);save('wave.v1',[...wins]);
    root.querySelector('.wave-bar bdi').textContent='R / '+id+' ✓';
  };
  signal.addEventListener('abort',()=>hold(false),{once:true});
  const go=n=>{if(n<101||n>200)return;if(window.RavenInside)window.RavenInside.go('entry-'+n);else location.hash=href(n)};
  const release=await mod.mount(board,id,{signal,en,react,done,go,hold,image:roadImage,url,metrics});
  if(typeof release==='function'){
    if(signal.aborted)release();
    else signal.addEventListener('abort',release,{once:true});
  }
}
