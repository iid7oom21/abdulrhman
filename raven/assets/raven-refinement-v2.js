/* RAVEN: bounded UI refinements. No analytics, no automatic submissions, no account creation. */
(()=>{'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const language=()=>document.documentElement.dataset.ravenLocale==='en'||(!document.documentElement.dataset.ravenLocale&&document.documentElement.lang==='en')?'en':'ar';
const route=path=>window.RavenI18n?.route(path,language())||path;
const words={
deletedName:['الاسم المحذوف','The Deleted Name'],
partComplete:['اكتمل الجزء.','Part complete.'],
watch:['شاهد RAVEN 17','Watch RAVEN 17'],studio:['خلف الكادر','Behind the Frame'],press:['للإعلام','Press'],vault:['المواد البصرية','Visual assets'],drops:['مقتنيات الأرشيف','Archive collection'],method:['منهج RAVEN','The RAVEN approach'],searchLabel:['ابحث في ملفات RAVEN','Search RAVEN files'],searchPlaceholder:['ابحث عن فيلم، الكواليس أو المواد…','Find the film, behind the scenes or press assets…'],searchEmpty:['لا توجد نتيجة مطابقة. جرّب: RAVEN.','No matching file. Try RAVEN.'],searchStart:['ابحث في المحتوى المتاح فقط.','Search the available content.'],terminal:['فتح محطة الأوامر','Open the terminal'],terminalHelp:['اكتب HELP للمساعدة. استخدم Enter للتنفيذ وEsc للإغلاق.','Type HELP for commands. Enter runs a command; Esc closes the terminal.'],creatorName:['عبدالرحمن العتيبي','Abdulrahman Alotaibi'],creatorNav:['صانع RAVEN','Creator'],aboutCreator:['كاتب وصانع محتوى سينمائي مستقل ومؤسس RAVEN.','Independent writer, cinematic content creator and founder of RAVEN.'],aboutBody:['أكتب قصصًا أصلية من الغموض والتشويق، وأطوّرها من النص إلى الصورة. كل لقطة تخدم الحكاية، وكل تفصيل يحتمل قراءة أخرى.','I write original mysteries and thrillers, developing each story from script to screen. Every frame serves the story. Every detail invites a second look.'],selectedWorks:['أعمال مختارة','Selected Works'],selectedRavenState:['متاح للمشاهدة · ثلاث حلقات','Now showing · Three episodes'],railWatch:['شاهد الحلقات','Watch the film'],skipContent:['انتقل إلى المحتوى','Skip to content'],siteTitle:['RAVEN — مشروع سينمائي مستقل','RAVEN — Independent cinematic studio'],fileInfo:['عن العمل وطريقة المشاهدة','About the film and viewing order'],fileCopy:['RAVEN 17 متاح هنا في ثلاث حلقات مرتبة 01 ثم 02 ثم 03.','RAVEN 17 is presented here in three episodes: 01, 02 and 03.'],previous:['السابق','Previous'],next:['التالي','Next'],share:['مشاركة الحلقة','Share episode'],again:['إعادة المشاهدة','Watch again'],nextEpisode:['شاهد الجزء التالي','Watch the next part'],endQuestion:['ما التفصيل الذي غيّر تفسيرك؟','Which detail changed your interpretation?'],endPrivacy:['ملاحظتك تُحفظ على جهازك فقط، ولا تُرسل تلقائيًا.','Your note stays on this device and is never submitted automatically.'],endSaved:['حُفظت ملاحظتك على هذا الجهاز.','Your note was saved on this device.'],endUnsaved:['تعذر الحفظ المحلي؛ انسخ ملاحظتك قبل المغادرة.','Local saving is unavailable. Copy your note before leaving.'],theory:['نظرية / تحليل حلقة','Theory / episode analysis'],theoryHelp:['اكتب اسم العمل أو رقم القضية، ثم الملاحظة والدليل وتفسيرك. الإرسال خاص؛ لن ننشر اسمك أو نظريتك دون موافقة لاحقة منك.','Include the work or case number, your observation, supporting evidence and interpretation. This is a private message; your name or theory will not be published without later approval.'],closedFile:['الملف القادم','Next file'],close:['إغلاق','Close'],retry:['إعادة المحاولة','Retry'],videoError:['تعذر تحميل الفيديو. جرّب مرة أخرى؛ ملاحظاتك وتقدمك لن يتغيرا.','The video could not load. Try again; your notes and progress are unchanged.'],duration:['مدة هذا الجزء','This part’s duration'],foldStudio:['الكواليس وسجل الإنتاج','Behind the scenes & production log'],foldVault:['الصور والخلفيات','Images & wallpapers'],foldPress:['المواد الإعلامية والتعاون','Press assets & collaboration'],foldDrops:['مقتنيات RAVEN','RAVEN collection'],foldMethod:['منهج العمل','Creative approach']
};
Object.assign(words,{videoLoading:['جارٍ تحميل الفيديو… قد يستغرق ذلك وقتًا على اتصال بطيء.','Loading video… This may take a moment on a slow connection.'],videoBuffering:['جارٍ تحميل المزيد من الفيديو لمتابعة المشاهدة…','Buffering video to continue playback…']});
function t(k){return (words[k]||['',''])[language()==='en'?1:0];}
function bind(selector,key){all(selector).forEach(el=>el.dataset.rvnV2=key);window.RavenHomeI18n?.bindings.push([selector,'v2_'+key]);}
const translations=[
['#about .eyebrow','الكاتب والمخرج','CREATOR / DIRECTOR'],['#selected-works .eyebrow','أعمال RAVEN الأصلية','RAVEN ORIGINALS'],['#studio .eyebrow','خلف الكادر','BEHIND THE FRAME'],['.rvnStudioCard:nth-child(1) small','01 · ثبات الشخصية','01 · CHARACTER LOCK'],['.rvnStudioCard:nth-child(2) small','02 · الحركة السينمائية','02 · CINEMATIC MOTION'],['.rvnStudioCard:nth-child(3) small','03 · الخداع العادل','03 · FAIR-PLAY MYSTERY'],['.rvnProductionLog .eyebrow','قيد التطوير','IN DEVELOPMENT'],['.rvnPressCopy small','تعريف رسمي مختصر','OFFICIAL BOILERPLATE'],
['.rvnStudio .sectionHead > p','الشخصية ثابتة. الحركة مقصودة. والتفاصيل تخدم الحكاية.','Consistent characters. Deliberate movement. Details that serve the story.'],
['.rvnStudioCard:nth-child(1) h3','هوية لا تتبدّل','A consistent identity'],['.rvnStudioCard:nth-child(1) p','ملامح الوجه، الشعر، الهيئة والملابس مرجع ثابت. نضبط الإكسسوارات والإضاءة وما يُسمح بتغييره قبل بناء المشهد.','Face, hair, build and wardrobe form a fixed reference. Accessories, lighting and permitted changes are defined before a scene is built.'],
['.rvnStudioCard:nth-child(2) h3','الحركة لها سبب','Movement with purpose'],['.rvnStudioCard:nth-child(2) p','كل حركة كاميرا تكشف معلومة أو تبني توترًا. الإيقاع يخدم المشهد، والانتقال يكمل معناه.','Each camera move reveals information or builds tension. Rhythm serves the scene; a transition carries its meaning forward.'],
['.rvnStudioCard:nth-child(3) h3','الخداع العادل','Fair-play mystery'],['.rvnStudioCard:nth-child(3) p','الدليل يسبق الكشف. وفي النهاية، يتغيّر تفسير ما رأيته منذ البداية.','The evidence comes before the reveal. The ending changes how you read what was there from the start.'],

['.rvnVault .sectionHead > p','صور من هوية المشروع الحالية. افتح النسخة الأصلية.','Artwork from the project’s current visual identity. Open an original file.'],['.rvnVaultGrid a:nth-child(1) small','فتح الصورة الأصلية ↗','Open original artwork ↗'],['.rvnVaultGrid a:nth-child(2) small','فتح نسخة الجوال ↗','Open mobile artwork ↗'],['.rvnVaultGrid a:nth-child(3) small','فتح صورة الفيلم ↗','Open film artwork ↗'],
['.rvnPress .sectionHead > p','تعريف مختصر ومواد المشروع المتاحة للتواصل الإعلامي.','A brief introduction and project assets for press enquiries.'],['.rvnPressCopy p','RAVEN مشروع سينمائي مستقل يركز على الغموض والقصص الذكية والاستمرارية البصرية.','RAVEN is an independent cinematic project focused on mystery, intelligent stories and visual continuity.'],['.rvnPressCopy a','طلب تعاون أو تغطية ←','Collaboration or press enquiry →'],['.rvnPressAssets a:nth-child(1) small','فتح الشعار ↗','Open monogram ↗'],['.rvnPressAssets a:nth-child(2) small','فتح صورة الفيلم ↗','Open film artwork ↗'],['.rvnPressAssets a:nth-child(3) small','فتح الصورة الرئيسية ↗','Open hero artwork ↗'],
['.rvnDropGrid h2','مقتنيات من الأرشيف','From the archive'],['.rvnDropGrid p','خلفية RAVEN المتاحة من مواد المشروع الحالية.','An available RAVEN wallpaper from the project’s current artwork.'],['.rvnDropCard span','فتح الخلفية الأصلية ↗','Open original wallpaper ↗'],['#studio .sectionHead h2','خلف الكادر','Behind the Frame'],['#vault .sectionHead h2','مواد RAVEN','RAVEN artwork'],['#press-creators .sectionHead h2','ملف RAVEN الإعلامي','RAVEN press assets']
];
const foldMap=[['#vault','foldVault'],['#press-creators','foldPress'],['#drops','foldDrops'],['section.manifesto','foldMethod']];
foldMap.forEach(([selector,key])=>{const section=$(selector);if(!section||section.classList.contains('rvnFold'))return;const details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('div');summary.dataset.rvnV2=key;summary.textContent=t(key);body.className='rvnFoldContent';while(section.firstChild)body.appendChild(section.firstChild);details.append(summary,body);section.append(details);section.classList.add('rvnFold');});
const bindings=[["#about h2","creatorName"],[".rvnCreatorIntro","aboutCreator"],["#about .aboutText","aboutBody"],[".rvnStudioRailInner a:nth-child(1) span","railWatch"],["a[href=\"#studio\"]","studio"],[".ravenNavLinks a[href=\"#press-creators\"],#ravenNavPanel a[href=\"#press-creators\"]","press"],["#ravenNavPanel a[href=\"#vault\"]","vault"],["#rvnOpenTerminal","terminal"],[".rvnArchiveActions > span","terminalHelp"],["#rvnSubject option[value=\"theory\"]","theory"],["#rvnShareEpisode","share"],["#rvnPrevEpisode span","previous"],["#rvnNextEpisode span","next"]];
bindings.forEach(([selector,key])=>bind(selector,key));
let current=Math.max(1,Math.min(3,Math.trunc(Number(new URL(location.href).searchParams.get('episode'))||1))),noteState='',retryAttempt=0;
function translate(){all('[data-rvn-v2]').forEach(el=>{if(el.id==='rvnTermOutput'&&el.dataset.used)return;if(words[el.dataset.rvnV2])el.textContent=t(el.dataset.rvnV2);});translations.forEach(([s,ar,en])=>all(s).forEach(el=>el.textContent=language()==='en'?en:ar));if($('#rvnArchiveSearch'))$('#rvnArchiveSearch').placeholder=t('searchPlaceholder');$('#rvnPrevEpisode')?.setAttribute('aria-label',t('previous'));$('#rvnNextEpisode')?.setAttribute('aria-label',t('next'));$('#rvnTerminalClose')?.setAttribute('aria-label',t('close'));$('#rvnTermInput')?.setAttribute('aria-label',language()==='en'?'Terminal command':'أمر محطة الأرشيف');const initialOutput=$('#rvnTermOutput');if(initialOutput&&!initialOutput.dataset.used)initialOutput.textContent=t('terminalHelp');$('#rvnEndNote')?.setAttribute('aria-label',t('endQuestion'));if($('#rvnAfterTitle'))$('#rvnAfterTitle').textContent=language()==='en'?'Part '+current+' complete.':'اكتمل الجزء '+current+'.';if($('#rvnEndNoteStatus'))$('#rvnEndNoteStatus').textContent=noteState?t(noteState):'';renderSearch();renderVideoLoading();}
const galleryPath = new URL('../episodes/',document.currentScript.src).pathname;
const searchEntries=[
{ar:'الحلقة الأولى — RAVEN 17',en:'RAVEN 17 — episode 1',keywords:'فيلم حلقات مشاهدة الأولى الأول 1 raven film episodes watch',href:galleryPath+'?episode=1'},
{ar:'الحلقة الثانية — RAVEN 17',en:'RAVEN 17 — episode 2',keywords:'الحلقة الجزء الثاني الثانية اثنين 2',href:galleryPath+'?episode=2'},
{ar:'الحلقة الثالثة — RAVEN 17',en:'RAVEN 17 — episode 3',keywords:'الحلقة الجزء الثالث الثالثة ثلاثة 3',href:galleryPath+'?episode=3'},
{ar:'كواليس RAVEN وسجل الإنتاج',en:'RAVEN workshop & production log',keywords:'كواليس صناعة اخراج studio behind production',href:'#studio'},
{ar:'الصور والخلفيات',en:'Images & wallpapers',keywords:'صور خلفيات تحميل wallpaper artwork vault',href:'#vault'},
{ar:'الملف الإعلامي والتعاون',en:'Press assets & collaboration',keywords:'اعلام تعاون شعار صحافة press logo',href:'#press-creators'}
];
const clean=s=>s.toLowerCase().normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/[ً-ٟ]/g,'');
function renderSearch(){const box=$('#rvnArchiveSearch'),list=$('#rvnSearchResults'),status=$('#rvnSearchStatus');if(!box||!list||!status)return;const q=clean(box.value.trim());list.replaceChildren();if(!q){status.textContent=t('searchStart');return;}const matches=searchEntries.filter(x=>clean(x.ar+' '+x.en+' '+x.keywords).includes(q));status.textContent=matches.length?(language()==='en'?matches.length+' available files':matches.length+' ملفات متاحة'):t('searchEmpty');matches.forEach(item=>{const li=document.createElement('li'),a=document.createElement('a');a.href=item.href.startsWith('#')?item.href:route(item.href);a.textContent=item[language()];li.append(a);list.append(li);});}
$('#rvnArchiveSearch')?.addEventListener('input',renderSearch);
function openFold(hash){if(!hash||hash==='#')return;let target;try{target=document.getElementById(decodeURIComponent(hash.slice(1)));}catch(_){return;}if(!target)return;const fold=target.closest('.rvnFold');if(fold)fold.querySelector(':scope > details').open=true;target.closest('details')?.setAttribute('open','');}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)openFold(a.getAttribute('href'));});window.addEventListener('hashchange',()=>openFold(location.hash));openFold(location.hash);
const endPanel=$('#rvnAfterCredits'),player=$('#ravenEpisodePlayer'),note=$('#rvnEndNote'),videoError=$('#rvnVideoError');
const videoLoading=$('#rvnVideoLoading');let loadingState='';
function renderVideoLoading(){if(!videoLoading)return;videoLoading.hidden=!loadingState||Boolean(player?.error)||videoError?.hidden===false;videoLoading.textContent=loadingState?t(loadingState):'';}
function clearVideoLoading(){loadingState='';renderVideoLoading();}
function showVideoLoading(){if(!player||player.error||player.paused||player.ended||player.readyState>=3){clearVideoLoading();return;}loadingState=player.currentTime>0?'videoBuffering':'videoLoading';renderVideoLoading();}
const noteKey=()=> 'raven_episode_note_'+window.ravenEpisodeSourceId(current);
// Keep edits for this document even when storage fails. This is not reload recovery.
const noteDrafts=new Map();
function loadNote(){
  noteState='';
  if(note){
    const draft=noteDrafts.get(noteKey());
    if(draft){note.value=draft.value;noteState=draft.status;}
    else{try{note.value=localStorage.getItem(noteKey())||'';}catch(_){note.value='';}}
  }
  if($('#rvnEndNoteStatus'))$('#rvnEndNoteStatus').textContent=noteState?t(noteState):'';
}
document.addEventListener('raven:episode',e=>{++retryAttempt;const changed=current!==e.detail.id;current=e.detail.id;if(changed){clearVideoLoading();if(endPanel)endPanel.hidden=true;if(videoError)videoError.hidden=true;loadNote();}else if(endPanel&&player?.ended){endPanel.hidden=false;$('#rvnAfterNext').hidden=current>=3;}translate();});
document.addEventListener('raven:ended',e=>{if(current!==e.detail.id){current=e.detail.id;loadNote();}if(!endPanel)return;endPanel.hidden=false;$('#rvnAfterNext').hidden=current>=3;translate();endPanel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'});});
$('#rvnAfterReplay')?.addEventListener('click',()=>{if(!player)return;endPanel.hidden=true;player.currentTime=0;player.play().catch(()=>{});});$('#rvnAfterNext')?.addEventListener('click',()=>{if(current<3)window.ravenSelectEpisode?.(current+1,true);});
player?.addEventListener('play',()=>{if(endPanel)endPanel.hidden=true;});
note?.addEventListener('input',()=>{
  const key=noteKey(),draft={value:note.value.slice(0,1500),status:'endUnsaved'};
  // Cache empty edits too, so an older stored note cannot undo a deliberate deletion.
  noteDrafts.set(key,draft);
  try{
    const storage=localStorage;
    storage.setItem(key,draft.value);
    if(storage.getItem(key)===draft.value)draft.status='endSaved';
  }catch(_){/* The edit remains available in this page, with the unsaved warning. */}
  noteState=draft.status;
  $('#rvnEndNoteStatus').textContent=t(noteState);
});
const params=new URL(location.href).searchParams;

function showTheoryHelp(){const subject=$('#rvnSubject'),help=$('#rvnTheoryHelp');if(help)help.hidden=subject?.value!=='theory';}
$('#rvnSubject')?.addEventListener('change',showTheoryHelp);$('#ravenContactForm')?.addEventListener('reset',()=>queueMicrotask(showTheoryHelp));showTheoryHelp();
window.RavenI18n?.subscribe(translate);$('#rvnTermForm')?.addEventListener('submit',()=>{if($('#rvnTermOutput'))$('#rvnTermOutput').dataset.used='1';});
// Native media events report waiting, not failure. Only a real media error exposes retry.
['loadstart','play','waiting','stalled'].forEach(name=>player?.addEventListener(name,()=>{if(name==='loadstart'&&videoError&&!player.error)videoError.hidden=true;showVideoLoading();}));
['loadeddata','canplay','playing','pause','ended','emptied'].forEach(name=>player?.addEventListener(name,clearVideoLoading));
player?.addEventListener('error',()=>{if(!player.error)return;clearVideoLoading();if(videoError)videoError.hidden=false;});player?.addEventListener('loadeddata',()=>{if(videoError&&!player.error)videoError.hidden=true;});$('#rvnRetryVideo')?.addEventListener('click',()=>{if(!player||!videoError)return;const attempt=++retryAttempt,source=player.getAttribute('src'),episode=current;videoError.hidden=true;const failed=error=>{if(error?.name==='AbortError'||attempt!==retryAttempt||source!==player.getAttribute('src')||episode!==current)return;clearVideoLoading();if(player.error)videoError.hidden=false;};try{Promise.resolve(window.ravenRetryEpisode?.()).catch(failed);}catch(error){failed(error);}});
player?.addEventListener('loadedmetadata',()=>{if($('#rvnDuration')&&Number.isFinite(player.duration))$('#rvnDuration').textContent=formatDuration(player.duration);});
function formatDuration(duration){const seconds=Math.max(0,Math.floor(duration));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
window.RavenRefinementI18n={words,bindings,translations,apply:translate};
if(window.RavenHomeI18n){Object.entries(words).forEach(([key,value])=>window.RavenHomeI18n.TEXT['v2_'+key]=value);all('[data-rvn-v2]').forEach(el=>{const key=el.dataset.rvnV2;if(el.id)window.RavenHomeI18n.bindings.push(['#'+el.id,'v2_'+key]);});translations.forEach(([selector,ar,en],i)=>{const key='refinement'+i;window.RavenHomeI18n.TEXT[key]=[ar,en];window.RavenHomeI18n.bindings.push([selector,key]);});}
const savedInert=new Map();document.addEventListener('raven:theater',e=>{if(e.detail.open){Array.from(document.body.children).forEach(el=>{if(el.id==='episodeModal'||['SCRIPT','STYLE','LINK'].includes(el.tagName))return;savedInert.set(el,el.inert);el.inert=true;});}else{savedInert.forEach((value,el)=>{el.inert=value;});savedInert.clear();}});
translate();loadNote();document.documentElement.dataset.ravenRefinement='2';
})();
