import {installNotebook,applyMoon,record,logCommand} from './wave/shared.js';
import {shareButton} from './share.js';
import {store,save,solved,visits,resume,quietMode,shortcut} from './state.js';
import {execute,print} from './terminal.js';
import {CASES} from './cases/catalog.js';

const $ = s=>document.getElementById(s);
const app = $('desk-main');
let en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (ar,eng)=>en?eng:ar;
const name = ()=>t('أرشيف منتصف الليل','Midnight archive');
let generation=0, cleanup;
const sections=[
 ['desk','البداية','Home'],['dunes','ليالي الطريق','Road nights'],['vault','ملفات الظل','Shadow files'],['patrol','الوردية الأخيرة','The Last Shift'],['bell','مفتاح النزيل','The Guest Key'],['cases','التحقيق','Cases'],['terminal','المحطة','Terminal'],
 ['archive','السجل','Records'],['shorts','المقاطع','Shorts'],['community','المجتمع','Community'],['map','الخريطة','Map']
];
function sync(){
  document.documentElement.lang=t('ar','en');
  document.documentElement.dir=t('rtl','ltr');
  $('dlang').textContent=t('EN','عربي');
  $('dname').textContent=name();
  $('dhelp').textContent=t('؟','?');
  $('dhelp').ariaLabel=$('dg').textContent=t('دليل المحقّق','Detective guide');
  $('dback').textContent=t('مكتبة رايفن','RAVEN library');
  $('dback').href='../?lang='+t('ar','en')+'#home-arcade';
  $('dnav').ariaLabel=t('الأقسام','Sections');
  $('dnav').innerHTML=sections.map(([route,ar,eng])=>`<a href="#${route}">${t(ar,eng)}</a>`).join('');
  $('dquiet').title=$('dquiet').ariaLabel=t('تقليل الحركة','Reduce motion');
  $('dquiet').setAttribute('aria-pressed',String(document.documentElement.hasAttribute('data-quiet')));
}
function meter(){
  const n=solved().size,label=t('الملفات المحلولة','Files solved');
  return `<div class="dmeter"><span>${label}</span><progress max="23" value="${n}" aria-label="${label}"></progress><bdi>${n} / 23</bdi></div>`;
}
function desk(){
  const next=resume();
  const items=[
    ['cases','03','ملفات التحقيق','Case files','٢٣ تحديًا ودفتر ورتبة','23 challenges, notes and rank'],
    ['terminal','04','محطة الأوامر','Terminal','اعثر على سجلّ العين','Find the Eye report'],
    ['shorts','19','مقاطع رايفن','RAVEN shorts','٢٥ مقطعًا رأسيًا','25 vertical shorts'],
    ['community','09','مجتمع رايفن','Community','ليالي اللعب ومشاركاتك','Play nights and contributions']
  ];
  app.innerHTML=`<section class="dhero">
  <img src="../late-night/assets/photo/lying-detective.webp" width="1200" height="800" fetchpriority="high" alt="">
  <span class="dstamp">RAVEN &nbsp; / &nbsp; 03:17</span><h1>${name()}</h1>
  <p>${t('انطفأ المصباح بعد فتح الدرج بدقيقة. مرّر الضوء فوق الوثيقة واقرأ ما تركه أحدهم على الهامش.','One minute after the drawer opened, the light went out. Scan the document and read what someone left in the margin.')}</p>
  <div class="drow"><a class="daction" href="#case-3">${t('افحص الوثيقة','Scan the document')} &nbsp; ◈</a><a class="dlink" href="${next||'#cases'}">${next?t('تابع من حيث توقفت','Resume'):t('جميع الملفات','All cases')}</a></div></section>
  <a class="w-promo" href="#dunes"><img src="./noir/stills/5.webp" loading="lazy" alt=""><span>${t('ليالي الطريق','Road nights')}</span><bdi>101 — 200</bdi></a>
  <a class="w-promo" href="#vault"><img src="./noir/stills/14.webp" loading="lazy" alt=""><span>${t('ملفات الظل','Shadow files')}</span><bdi>201 — 250</bdi></a>
  ${meter()}<div class="dlist">${items.map(([url,cover,ar,eng,hint,info])=>`<a href="#${url}"><img width="320" height="200" loading="lazy" src="./covers/${cover}.webp" alt=""><strong>${t(ar,eng)}</strong><small>${t(hint,info)}</small></a>`).join('')}</div>
  <div class="drow"><a class="dlink" href="#case-24">${t('دفتر الفرضيات','My notebook')}</a><a class="dlink" href="#case-25">${t('رتبتي','My rank')}</a><a class="dlink" href="#archive">${t('ملاحظات محذوفة','Redacted notes')}</a><a class="dlink" href="#club-100">${t('شارك في رايفن','Contribute')}</a></div>`;
}
function terminal(){
  app.innerHTML=`<section class="dterminal"><span class="dstamp">RAVEN / S.17</span>
  <h1>${t('محطة الأوامر','Archive terminal')}</h1>
  <p>${t('اكتب أمرًا أو اختره من الأزرار. يمكنك إدخال رمز حصلت عليه من لاعب آخر.','Type a command, choose one below, or enter a code shared by a player.')}</p>
  <output dir="auto" id="dout" aria-live="polite"></output>
  <form id="dform"><input id="din" dir="auto" maxlength="90" autocomplete="off" autocapitalize="characters" placeholder="HELP" aria-label="${t('الأمر','Command')}"><button class="daction">${t('تنفيذ','Run')}</button></form>
  <div id="cmds" dir="ltr">${['HELP','TRACE','ARCHIVE','NIGHT','EYE','WEEK','MEMO','WALL','CLEAR'].map(x=>'<button>'+x+'</button>').join('')}</div>
  <label><input id="dglitch" type="checkbox" style="min-height:0" ${store('glitch',true)?'checked':''}> ${t('اهتزاز خفيف عند الخطأ','Brief error effect')}</label></section>`;
  const input=$('din');
  import('./soundlab/keys.js').then(({installKeys})=>{
    if(input.isConnected)cleanup=installKeys(input);
  });
  const run=(cmd,manual=true)=>{
    const result=execute(cmd,en);
    if(manual)logCommand(cmd.trim().toUpperCase(),!result.invalid);
    print($('dout'),result);
    $('din').value='';
  };
  run('HELP',false);
  $('dform').onsubmit=e=>{e.preventDefault();run($('din').value)};
  $('cmds').onclick=e=>{if(e.target.matches('button')) run(e.target.textContent)};
  $('dglitch').onchange=e=>save('glitch',e.target.checked);
}
function article(title,html,stamp='ARCHIVE / R.17'){
  app.innerHTML=`<article class="darticle"><span class="dstamp">${stamp}</span><h1>${title}</h1>${html}</article>`;
}
function archive(){
  const notes=[
   ['الهامش','النسخة الكربونية احتفظت بضغط القلم وحده.','Margin','Only the pressure of the pen survived on the carbon copy.'],
   ['رقم الرصيف','يظهر الرقم في انعكاس النافذة لا على التذكرة.','Platform number','The number is in the reflection, off the ticket.'],
   ['صوت الباب','أعاد الحارس الشريط من النهاية مرتين.','Door sound','The guard rewound the tape twice.'],
   ['موعد الرحلة','وصل الظل قبل أن يتحرّك المصباح.','Departure','The shadow arrived before the lamp moved.']
  ];
  article(t('الملاحظات المحذوفة','Redacted notes'),`<p>${t('اضغط على السطر المشطوب لكشف الجزء المتاح. هذه ملاحظات تدريبية.','Select a redaction to read the available fragment. These are practice notes.')}</p>${notes.map(([title,body,key,copy],i)=>`<details><summary>0${i+1} &nbsp; <del>${t(title,key)}</del></summary><p>${t(body,copy)} ▪▪▪</p></details>`).join('')}
  <h2>${t('بلاغات صيانة الأرشيف','Maintenance reports')}</h2>
  <ol>${[t('أُعيد ترتيب الرفوف. لكل لعبة من الـ١٠٤ غلاف مستقل.','Shelves rehung with 104 game covers.'),t('وُصل المشغّل باستوديو المشاهد وعُدّلت أسماء التسجيلات المكرّرة.','The studio now keeps the soundtrack and repeated titles are numbered.'),t('فُتح جناح التحقيق. يحفظ دفتر الفرضيات سجلاته على هذا الجهاز.','Case files opened with a notebook stored on this device.')].map(s=>'<li>'+s+'</li>').join('')}</ol>
  <div class="drow"><a class="dlink" href="#case-24">${t('دفتر الفرضيات','Hypotheses')}</a><a class="dlink" href="#terminal">${t('المحطة','Terminal')}</a></div>`);
}
function worldMap(){
  const seen=visits();
  const paths=[['../episodes/','RAVEN 17','RAVEN 17','episodes'],['../deleted-name/','الاسم المحذوف','The Deleted Name','deleted-name'],['#case-3','التوقيع الرابع','The fourth signature'],['#case-14','على الجانب الآخر','The other side']];
  article(t('خريطة رايفن','RAVEN map'),`<p>${t('من المشاهدة إلى فحص الدليل. الخطوط مسارات مقترحة بين الأعمال والتدريبات المستقلّة.','From screening to evidence. Lines suggest routes between films and independent exercises.')}</p>
    <div class="dmap"><svg aria-hidden="true" viewBox="0 0 200 100" preserveAspectRatio="none"><path d="M50 20H150L50 80H150L50 20V80M150 20V80" fill="none" stroke="#bb945e" stroke-width="0.8" stroke-dasharray="3 2"/></svg>${paths.map(([path,ar,eng,key])=>`<a href="${path}">${t(ar,eng)} ${seen.includes(key)?'✓':''}</a>`).join('')}</div>
    <p>${t('في نفس التبويب، زر الرئيسية والحلقات والاسم المحذوف، ثم اكتب EYE.','Visit the homepage, episodes and The Deleted Name in this tab. Then enter EYE.')} <bdi>${seen.length}/3</bdi></p>
    <div class="drow"><a href="../#home-arcade" class="dlink">${t('الرئيسية','Home')} ${seen.includes('home')?'✓':''}</a><a href="#terminal" class="dlink">EYE</a></div>`,'RAVEN / ATLAS');
}
function guide(){
  const keys=[['E','ملفات الأدلة','Case files'],['T','محطة الأوامر','Terminal'],['M','تشغيل الأغنية أو إيقافها','Toggle music'],['N','تقليل الحركة','Reduce motion'],['/','هذا الدليل','This guide'],['Tab','العنصر التالي','Next control'],['Esc','إغلاق النوافذ المنبثقة','Dismiss a dialog']];
  article(t('دليل المحقّق الصامت','Silent detective guide'),`<p>${t('اختصارات الأرشيف تعمل خارج حقول الكتابة. يخفف زر القمر التباين ويوقف الحركة الزخرفية. يحترم الموقع تقليل الحركة من الجهاز.','Shortcuts work outside text fields. The moon dims contrast and stops decorative motion. Device motion preferences are respected.')}</p><ul style="list-style:none;padding:0">${keys.map(([key,ar,eng])=>`<li><kbd>${key}</kbd>${t(ar,eng)}</li>`).join('')}</ul><p>${t('يُحفظ تقدمك وملاحظاتك في هذا المتصفح. استخدم جهازًا خاصًا إن كانت ملاحظاتك شخصية.','Progress and notes live in this browser. Use a private device for personal notes.')}</p><div class="drow"><a class="dlink" href="#cases">${t('الأدلة','Files')}</a><a class="dlink" href="#terminal">${t('المحطة','Terminal')}</a></div>`,'FIELD GUIDE');
}
function bonus(hash){
  if(hash==='eye'&&visits().length<3)return worldMap();
  if(hash==='season'&&!store('season',false))return terminal();
  const title=hash==='eye'?'RAVEN-EYE-17':hash==='season'?t('أمين الظل','Keeper of shadows'):t('تذكرة الرصيف','Platform pass');
  article(title,`<img style="width:100%;max-height:310px;object-fit:cover;border-radius:.65rem" src="./covers/${hash==='eye'?'06':hash==='season'?'25':'10'}.webp" alt=""><p>${t('لم يستقل الشاهد القطار. كان ينظر إلى انعكاس النافذة.','The witness never boarded. They were looking at a reflection.')}</p><div class="drow"><button class="daction" id="seal">${t('احفظ البطاقة','Save the card')}</button><a href="#case-10">${t('رصيف آخر الليل','Late platform')}</a></div>`);
  $('seal').onclick=async()=>{const {exportCard}=await import('./cases/archive.js'); exportCard({title,subtitle:name(),code:'RAVEN · '+hash.toUpperCase()})};
}
async function reels(version){
  const {saveCase,loadCase,recordWin,mountNotes,award}=await import('./cases/archive.js');
  if(version!==generation)return;
  const words=[['عاد','نام','غادر','راقب'],['الكاتب','الراكب','الحارس','الساعي'],['المقهى','القطار','الدرج','الممر']];
  const state=loadCase(8);
  const pos=words.map((_,i)=>Number.isInteger(state.pos?.[i])?state.pos[i]%4:0);
  article('رسالة من الأرشيف',`<p>ثلاث بكرات من شريط العناوين. توقّفت قبل موضع العرض بعدد يساوي رقم الحلقة. حرّك كل بكرة بالنقر عليها حتى تظهر جملة تصف من بقي لمراقبة الممر.</p>
  <div class="dreels">${words.map((_,i)=>'<button data-reel="'+i+'"></button>').join('')}</div>
  <button id="verify" class="daction">اعرض اللقطة</button>
  <p id="result" role="status"></p><div class="dc" id="extra"></div><div class="drow"><a href="#cases">ملفات التحقيق</a></div>`,'REEL  /  EP. 03');
  const buttons=app.querySelectorAll('[data-reel]');
  function render(){buttons.forEach((b,i)=>{b.textContent=words[i][pos[i]]})}
  render();
  buttons.forEach((b,i)=>b.onclick=()=>{pos[i]=(pos[i]+1)%4;saveCase(8,{pos});render()});
  $('verify').onclick=()=>{
    const won=pos.every(v=>v===3);
    $('result').textContent=won?'راقب الساعي الممر. استعدت موضع اللقطة.':'لم تصطف البكرات بعد. راجع رقم الحلقة فوق العنوان.';
    if(!won)return;
    recordWin(8);buttons.forEach(b=>b.disabled=true);$('verify').disabled=true;
    $('extra').append(award(8,CASES[7].title,'ملفات التحقيق'));
    const note=document.createElement('div');$('extra').append(note);mountNotes(note,'8',CASES[7].title);
  };
}
function style(name){
  if(document.querySelector('link[data-section="'+name+'"]'))return;
  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='./'+name+'/style.css';sheet.dataset.section=name;document.head.append(sheet);
}
const mounts={cases:['case',1,25,'mountCases'],shorts:['short',51,75,'mountShorts'],community:['club',76,100,'mountCommunity']};
async function route(focus=true){
  const v=++generation;
  if(typeof cleanup==='function')cleanup();
  cleanup=null;
  const hash=location.hash.slice(1)||'desk';
  let section=hash,id=0;
  for(const [key,[prefix,min,max]] of Object.entries(mounts)){
    const number=Number(hash.match(new RegExp('^'+prefix+'-([0-9]+)$'))?.[1]);
    if(number>=min && number<=max){section=key;id=number}
  }
  const entry=hash.match(/^entry-(1[0-9]{2}|200)(?:~[A-Za-z0-9_-]{1,38})?$/);
  if(entry && Number(entry[1])>100){section='dunes';id=Number(entry[1])}
  const file=hash.match(/^entry-(20[1-9]|2[1-4][0-9]|250)$/);
  if(file){section='vault';id=Number(file[1])}
  if(!Object.hasOwn(mounts,section) && !['dunes','vault','patrol','bell','guide','map','archive','terminal','eye','reward','season'].includes(section))section='desk';
  const nav=$('dnav');
  for(const a of nav.children){
    if(a.hash==='#'+section){a.setAttribute('aria-current','page');nav.scrollLeft+=a.offsetLeft-nav.offsetLeft-(nav.clientWidth-a.offsetWidth)/2}
    else a.removeAttribute('aria-current');
  }
  const active=nav.querySelector('[aria-current]')?.textContent||name();
  document.title=active+' · RAVEN';
  app.replaceChildren();
  const pane=document.createElement('div');pane.className='dispatch-content';
  if(['dunes','vault','patrol','bell'].includes(section)){
    const controller=new AbortController();
    cleanup=()=>controller.abort();
    app.append(pane);
    try{
      if(section==='patrol'||section==='bell'){
        style(section);
        const {mount}=await import('./'+section+'/index.js');
        if(v!==generation)return;
        const {signal}=controller;
        const hold=on=>window.RavenArchiveAudio?.hold(section,on);
        signal.addEventListener('abort',()=>hold(false),{once:true});
        await mount(pane,{en,signal,hold});
      }else{
        const wave=await import(section==='vault'?'./third/index.js?v=home-1':'./wave/index.js?v=home-1');
        if(v!==generation)return;
        await wave.mount(pane,id,en,controller.signal);
      }
    }catch(error){
      if(v!==generation)return;
      console.error(error);
      pane.innerHTML='<p>تعذّر فتح الملف. <a href="#'+(section==='vault'?section:'dunes')+'">العودة إلى الفهرس</a></p>';
    }
  }else if(Object.hasOwn(mounts,section)){
    style(section);
    if(en){const info=document.createElement('p');info.className='dintro';info.textContent='Arabic edition';app.append(info)}
    pane.lang='ar';pane.dir='rtl';app.append(pane);
    try {
      if(section==='cases' && id===8)await reels(v);
      else{
        const api=await import('./'+section+'/index.js');
        if(v!==generation)return;
        cleanup=api[mounts[section][3]](pane,id);
      }
    }catch(error){
      if(v!==generation)return;
      console.error(error);
      pane.innerHTML='<p>تعذّر فتح القسم. <a href="./">ارجع إلى الأرشيف</a></p>';
    }
  } else ({desk,worldMap,map:worldMap,guide,archive,terminal,eye:bonus,reward:bonus,season:bonus})[section](section);
  if(v!==generation)return;
  if(id && ['cases','shorts'].includes(section)){
    const code=mounts[section][0]+'-'+id;
    record(code);
    let counted=false;
    if(section==='cases'&&id<=23)window.RavenCheckpoint?.({id:code,slot:app,state:'playing'});
    const finish=()=>{
      if(counted||v!==generation)return;
      record(code,true);counted=true;
      if(section==='shorts')window.RavenCheckpoint?.({id:code,slot:pane,state:'finished'});
    };
    if(section==='cases'){
      const win=e=>{
        if(e.detail?.id!==id || v!==generation)return;
        finish();
        window.RavenCheckpoint?.({id:code,state:'finished',slot:app,award:code,title:CASES[id-1].title});
      };
      document.addEventListener('dispatch-win',win);
      const close=cleanup;
      cleanup=()=>{document.removeEventListener('dispatch-win',win);close?.()};
    }else pane.querySelector('video')?.addEventListener('ended',finish,{once:true});
  }
  if(section==='cases' && id){
    const title=CASES[id-1].title;
    document.title=title+' · RAVEN';
    const row=document.createElement('div');
    row.className='drow';
    row.innerHTML='<button type="button" id="share-file">'+t('مشاركة الملف','Share file')+'</button><span role="status"></span>';
    app.append(row);
    shareButton(row.firstChild,'case-'+id,()=>title,row.lastChild);
  }
  if(focus){scrollTo({top:0,behavior:'instant'});app.focus({preventScroll:true})}
  $('dstatus').textContent=active;
}
$('dquiet').onclick=()=>quietMode(!$('dquiet').matches('[aria-pressed="true"]'));
$('dlang').onclick=()=>{
  en=!en;const url=new URL(location.href);url.searchParams.set('lang',t('ar','en'));
  history.replaceState(history.state,'',url);sync();route(false);
  document.dispatchEvent(new CustomEvent('raven:language'));
};
document.addEventListener('keydown',shortcut);
addEventListener('raven:quiet',sync);
addEventListener('hashchange',()=>{if(location.hash!=='#desk-main')route()});
addEventListener('pagehide',()=>{if(typeof cleanup==='function')cleanup()});
installNotebook($('wave-float'));
applyMoon();
addEventListener('storage',applyMoon);
sync();route(false);
