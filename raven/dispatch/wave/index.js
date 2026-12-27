import {metrics,record,url,copy} from './shared.js';
import {save,store} from '../state.js';
const groups=[
 ['noir','نوار الصحراء','Desert noir'],
 ['soundlab','إذاعة ١٧','Radio 17'],
 ['objects','غرفة الأدلة','Evidence room'],
 ['cutroom','المونتاج','Cutting room'],
 ['press','النشر والشراكات','Publishing']
];
const covers='city-radio replay-caller fabric-wind harbour-watch reel-board sound-museum floor-13 tide-harbor dome-sky echo-chart reel-run lost-items curtain-closed echo-last-seat scene-props reading-actor station-porter puzzle-owner director-figure dome-disc'.split(' ');
const press='director-sentence harbour-cinema auction-lots director-square sound-museum floor-13 curtain-party reading-actor director-cinema torn-confession reel-board instant-camera curtain-closed lost-and-found echo-chart scene-props echo-last-seat museum-base station-shadow seven-windows'.split(' ');
const groupOf=id=>Math.floor((id-101)/20);
const catalog=index=>import('../'+groups[index][0]+'/catalog.js').then(m=>m.items);
const normalize=s=>s.toLowerCase().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[إأآ]/g,'ا').replace(/[ً-ّْـ]/g,'').trim();
const getWins=()=>new Set([].concat(store('wave.v1',[])).filter(n=>Number.isInteger(n)&&n>=101&&n<=200));
const fallback=id=>'../late-night/assets/photo/'+(id>=181?press:covers)[(id-101)%20]+'.webp';
const caseArt={178:1,185:20,186:3,188:2,189:19,191:15,193:25,195:9,196:16,197:10};
function cover(id,image){
  if((id>=141&&id<=160)||[110,115,175,176].includes(id))return './wave/covers/'+id+'.webp';
  if(caseArt[id])return './covers/'+String(caseArt[id]).padStart(2,'0')+'.webp';
  return image||fallback(id);
}
const href=id=>'#entry-'+id;
let selected=-1,term='';
async function gallery(root,en,signal){
  const sets=await Promise.all(groups.map((_,i)=>catalog(i)));
  if(signal.aborted)return;
  const all=sets.flat(),completed=getWins();
  const t=(ar,eng)=>en?eng:ar;
  const film=(id,label)=>`<a href="#entry-${id}">${label}</a>`;
  root.innerHTML=`<section class="w-cover">
    <img src="./noir/stills/5.webp" alt="" fetchpriority="high">
    <div><span class="dstamp">RAVEN &nbsp; / &nbsp; VOL. 02</span>
    <h1>${t('ليالي الطريق','Road nights')}</h1>
    <p>${t('آخر مضخّة قبل الهدا. وردية بلا حارس، وإيصال يحمل نصف رقم. من أغلق المحطة؟','An empty booth, a torn receipt. Who locked up the last station before Al Hada?')}</p>
    <div class="w-quick">${film(105,t('فتّش المحطة','Inspect the station'))}${film(121,t('شغّل الراديو','Tune in'))}</div></div></section>
    <div class="w-tools"><h2>${t('فهرس الليالي','Explore')} <bdi>101 — 200</bdi></h2>
    <input type="search" aria-label="${t('ابحث عن عنوان أو رقم','Search by title or number')}" placeholder="${t('عنوان أو رقم التجربة','Search by number')}" maxlength="70"></div>
    <div class="w-tabs">${[t('الكل','All'),...groups.map(g=>g[en?2:1])].map((name,i)=>`<button data-group="${i-1}">${name}</button>`).join('')}</div>
    <div class="w-count"><span role="status"></span><span>${t('أُنجز','Completed')} <bdi>${completed.size} / 100</bdi></span></div>
    <div class="w-grid" dir="rtl" lang="ar"></div>`;
  const input=root.querySelector('input'),grid=root.querySelector('.w-grid');
  input.value=term;
  const tabs=[...root.querySelectorAll('[data-group]')];
  function show(){
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.group)===selected)));
    const q=normalize(term);
    const rows=all.filter(item=>(selected===-1||selected===groupOf(item.id))&&normalize(item.id+' '+item.title+' '+item.desc).includes(q));
    grid.innerHTML=rows.map(({id,title,image})=>`<a class="w-card" href="${href(id)}">
      <div><img loading="lazy" width="480" height="300" src="${cover(id,image)}" alt=""><bdi>${id}${completed.has(id)?' ✓':''}</bdi></div>
      <strong>${title}</strong><small>${groups[groupOf(id)][1]}</small></a>`).join('');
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
  const [items,mod]=await Promise.all([catalog(index),import('../'+folder+'/index.js'),styles]);
  if(signal.aborted)return;
  const info=items.find(x=>x.id===id);
  const image=n=>items.find(x=>x.id===n)?.image||fallback(n);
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
  const done=()=>{
    if(finished||signal.aborted)return;
    finished=true;
    record(key,true);
    const wins=getWins();wins.add(id);save('wave.v1',[...wins]);
    root.querySelector('.wave-bar bdi').textContent='R / '+id+' ✓';
  };
  signal.addEventListener('abort',()=>hold(false),{once:true});
  const go=n=>{if(n>=101&&n<=200)location.hash=href(n)};
  const release=await mod.mount(root.querySelector('section'),id,{signal,en,done,go,hold,image,url,metrics});
  if(typeof release==='function'){
    if(signal.aborted)release();
    else signal.addEventListener('abort',release,{once:true});
  }
}
