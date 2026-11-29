import {mount} from '../night-shell.js';
import {download} from '../night-store.js';
import {initial,act,validState,remaining,elapsed,PUZZLES} from './rules.js';
import {openRoomSession,MAX_SESSION_BYTES} from './session.js';
import {control,element,row,heading,paragraphs,group} from './controls.js';
import {title,objects,items,puzzles,reasons,solvedText} from './copy.js';

let paint=null, state, persistedResult=null, enabledSound=false, pendingWork=null;
let audio=null, soundFactory=null, introModule=null, inspectionArt=null;
window.addEventListener('pagehide',event=>{if(!event.persisted)audio?.destroy();});
const fromPortfolio=new URLSearchParams(location.search).has('piece');
const session=fromPortfolio?null:await openRoomSession({validate:validState,settle:(s,now)=>act(s,{type:'tick'},now),onConflict:()=>paint?.()});
state=session?.read()||initial();
const savedView=session?.readView()||{};
const view={id:null,zoom:false,turn:0,section:'room',codes:{},camera:savedView.camera||'archive',quality:savedView.quality||'auto',brightness:savedView.brightness??100,focus:savedView.focus||null,projectionPaused:false,reelTime:0,priorFrame:0};
if(savedView.section==='notebook'||savedView.section==='inventory')view.section=savedView.section;
else if(Object.hasOwn(objects,savedView.section)&&state.seen.includes(savedView.section))view.id=savedView.section;
else if(Object.hasOwn(items,savedView.section)&&state.inventory.includes(savedView.section)){view.section='inventory';view.id=savedView.section;}
let inspectModule=null,sceneModule=null,featureError=null,pendingInspection=null;
function loadFeatures(retry=false) {
  const suffix=retry?'?retry='+Date.now():'';
  return Promise.allSettled([
    inspectModule?Promise.resolve(inspectModule):import('./panels.js'+suffix),
    sceneModule?Promise.resolve(sceneModule):import('./view.js'+suffix),
    inspectionArt?Promise.resolve(inspectionArt):import('./inspection.js'+suffix),
    introModule?Promise.resolve(introModule):import('./intro.js'+suffix),
    soundFactory?Promise.resolve(soundFactory):import('./foley.js'+suffix).then(m=>m.createRoomSound)
  ]).then(([panels,scene,art,intro,foley])=>{
    if(panels.status==='fulfilled')inspectModule=panels.value;
    if(scene.status==='fulfilled')sceneModule=scene.value;
    if(art.status==='fulfilled'){inspectionArt=art.value;inspectModule?.setInspectionArt(inspectionArt);}
    if(intro.status==='fulfilled')introModule=intro.value;
    if(foley.status==='fulfilled')soundFactory=foley.value;
    featureError=!inspectModule||!sceneModule||!inspectionArt||!soundFactory;
    if(inspectModule && pendingInspection && pendingInspection===view.id && state.status==='playing'){
      send({type:'inspect',object:pendingInspection},undefined,false);rememberView();
    }
    if(inspectModule)pendingInspection=null;
    paint?.();
  });
}
if(!fromPortfolio)loadFeatures();
function timeText(ms){const total=Math.ceil(Math.max(0,ms)/1000);return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');}
function soundFor(a,s) {
  if(s.last.kind==='escaped')return 'door';
  if(s.last.kind==='wrong'||s.last.kind==='blocked')return null;
  if(a.type==='inspect')return a.object==='tickets'||a.object==='manual'?'paper':null;
  if(a.type==='switch'||a.type==='test-panel')return 'switch';
  if(a.type==='move-tile')return 'tile';
  if(a.type==='lower-screen'||a.type==='project')return 'projector';
  if(a.type==='take'||a.type==='use')return a.item.includes('key')?'key':a.item==='projector-part'?'projector':'paper';
  if(a.type==='code'&&s.last.kind==='solved')return 'wood';
  return null;
}
function send(a,focus,redraw=true) {
  if(session.status==='conflict'){paint?.();return;}
  const before=state;state=act(state,a,Date.now());
  let cue=null;
  if(state!==before){
    session.save(state);
    cue=soundFor(a,state);
  }
  if(redraw)paint?.(focus);
  if(cue&&enabledSound)audio?.cue(cue);
}
function rememberView(){session.saveView({section:view.id||view.section,focus:view.focus,camera:view.camera,quality:view.quality,brightness:view.brightness});}
function report(t) {
  const {kind,subject,reason}=state.last;
  if(reasons[reason])return t(...reasons[reason]);
  if(reason==='four-digits')return t('أدخل أربع خانات.','Enter four digits.');
  if(kind==='solved'&&solvedText[subject])return t(...solvedText[subject]);
  if(kind==='ok'&&items[subject])return t(...items[subject])+' · '+(state.used.includes(subject)?t('استُعمل','Used'):t('في حقيبتك','In your inventory'));
  return '';
}
mount({id:'ink-room03',title,intro:['سينما المرفأ · غرفة هروب مستقلة','Harbour cinema · Escape room'],render(ui){
  const {root,t}=ui;
  let clockMark=performance.now(),layout='',live,sceneRoot,sceneView,clock,aside,feedback,tools,features,disposed=false,interval=0,confirmRestart=false,imported=null,importError='',importRequest=0;
  if(fromPortfolio){
    const source=ui.editData, stored=source?.state;
    const good=source?.format==='raven-room03-session'&&source.version===1&&validState(stored)&&['escaped','expired'].includes(stored.status);
    const sheet=group(good?t('نتيجة محفوظة من الغرفة','Saved room result'):t('تعذّر فتح هذه القطعة','This piece could not be opened'));
    sheet.id='room03-saved-result';
    if(good){
      sheet.dataset.outcome=stored.status;
      const record=ui.pieces().find(p=>p.activity==='ink-room03'&&p.id===new URLSearchParams(location.search).get('piece'));
      if(record)sheet.append(heading(record.title,3));
      paragraphs(sheet,stored.status==='escaped'?t('فُتح باب الخروج في هذه المحاولة.','The exit opened in this run.'):t('انتهت مهلة هذه المحاولة.','Time expired on this run.'),
        t('زمن الجولة ','Run time ')+timeText(elapsed(stored))+' · '+t('مراحل مكتملة ','Stages completed ')+stored.solved.length+' / 5',
        t('تلميحات ','Hints ')+Object.values(stored.hints).reduce((a,b)=>a+b,0)+' · '+t('محاولات غير موفقة ','Unsuccessful attempts ')+stored.mistakes);
      if(stored.solved.length)sheet.append(element('p',stored.solved.map(id=>t(...puzzles[id])).join(t('، ', ', '))));
      if(stored.challengeResult==='expired')sheet.append(element('p',t('انتهت مهلة التحدي الأصلي.','The original challenge deadline elapsed.')));
      sheet.append(control('export',t('نزّل نسخة الجولة JSON','Download run JSON'),()=>download('raven-room03.json',source)));
    }
    const back=element('a',t('ارجع إلى جولتي الحالية','Return to my current run'),'night-cta');back.href=ui.url('ink-room03.html');back.dataset.r03='return-run';
    sheet.append(back);root.append(sheet);return;
  }
  if(pendingWork)imported=pendingWork;
  function change(id){
    const trigger=document.activeElement;
    if(trigger?.dataset.roomHotspot===id)view.returnTarget={hotspot:id};
    else if(id==='manual')view.returnTarget={control:view.section==='inventory'?'inventory':'inspect-drawer'};
    else view.returnTarget={control:'inspect-'+id};
    view.id=id;view.section='room';view.zoom=false;view.turn=0;view.reelTime=0;
    if(inspectModule){send({type:'inspect',object:id},undefined,false);rememberView();}
    else pendingInspection=id;
    draw();
    const panel=root.querySelector('#room03-inspector');panel?.focus();
  }
  function pickSection(section,focus=true){
    const old=view.id;
    pendingInspection=null;view.id=null;view.section=section;rememberView();draw();
    if(focus){
      if(old && section==='room'){
        if(view.returnTarget?.hotspot && sceneView?.focus(view.returnTarget.hotspot))return;
        const id=view.returnTarget?.control||'inspect-'+old;
        (root.querySelector('[data-r03="'+CSS.escape(id)+'"]')||root.querySelector('[data-r03="inspect-tickets"]'))?.focus();
      }else (root.querySelector('#room03-panel')||root.querySelector('[data-r03="notebook"]'))?.focus();
    }
  }
  function retry(){
    return control('retry-load',t('أعد تحميل أدوات الغرفة','Reload room tools'),()=>loadFeatures(true));
  }
  function storageNotice(){
    if(session.status==='memory'||session.status==='invalid')return t('تستمر الجولة في هذا التبويب. تعذّر تأكيد الحفظ؛ نزّل نسخة قبل المغادرة.','Your run is available in this tab. Saving could not be confirmed. Download a copy before leaving.');
    if(session.status==='saved')return t('حُفظت جولتك على هذا الجهاز.','Your run is saved on this device.');
    return '';
  }
  function addStorage(parent){
    const notice=element('p',null,'r03-notice');notice.id='room03-storage';notice.setAttribute('role','status');
    const status=session.status;
    notice.textContent=storageNotice();
    const section=element('details',null,'r03-archive'), summary=element('summary',t('الحفظ وملفات الجولة','Save and run files'));
    section.open=view.filesOpen||false;section.ontoggle=()=>{if(section.isConnected)view.filesOpen=section.open;};section.append(summary);
    const backup=control('export',t('نزّل نسخة الجولة JSON','Download run JSON'),()=>{
      try{download('raven-room03.json',session.exportFile(state));}catch{notice.textContent=t('تعذّر تجهيز هذه النسخة.','This copy could not be prepared.');}
    });
    section.append(backup);
    if(!['conflict','corrupt'].includes(status))section.append(control('save-draft',t('احفظ الجولة الآن','Save run now'),()=>{
      session.save(state);view.filesOpen=true;draw('save-draft');
    }));
    const label=element('label',t('افتح نسخة محفوظة','Open a saved copy')), field=element('input');field.type='file';field.accept='.json,application/json';field.dataset.r03='import';
    label.append(field);section.append(label);
    field.onchange=async()=>{
      const token=++importRequest,file=field.files?.[0];
      imported=null;pendingWork=null;importError='';view.filesOpen=true;draw();
      if(!file)return;
      try{
        if(file.size>MAX_SESSION_BYTES)throw Error();
        const text=await file.text();
        if(disposed||token!==importRequest)return;
        imported=session.importFile(text);pendingWork=imported;
      }catch{
        if(disposed||token!==importRequest)return;
        importError=t('تعذّر فتح هذا الملف. اختر نسخة JSON صالحة من الغرفة بحجم لا يتجاوز 64 KiB.','This file could not be opened. Choose a valid Room 03 JSON file of up to 64 KiB.');
      }
      draw();
    };
    if(importError)section.append(element('p',importError));
    if(imported){
      const preview=element('p',t('سيحل هذا الملف محل الجولة المفتوحة. مراحل مكتملة: ','This file will replace the open run. Completed stages: ')+imported.solved.length+' / 5');
      section.append(preview);
      if(status!=='conflict')section.append(control('confirm-import',t('افتح هذه النسخة','Open this copy'),()=>{
        const next=act(imported,{type:'tick'},Date.now());
        const success=session.save(next,{replace:true});
        if(success || session.status==='memory'){state=next;imported=null;pendingWork=null;ui.clearSavedNotice?.(persistedResult);persistedResult=null;view.id=null;view.section='room';}
        draw();
      }));
      section.append(control('cancel-import',t('احتفظ بجولتي','Keep my current run'),()=>{imported=null;pendingWork=null;draw();}));
    }
    parent.append(notice,section);
  }
  function restartControls(parent) {
    if(!confirmRestart){
      parent.append(control('restart',t('أعد الجولة','Restart run'),()=>{confirmRestart=true;draw('cancel-restart');}));return;
    }
    parent.append(element('p',t('تبدأ جولة جديدة من باب الغرفة. يمكنك تنزيل الجولة الحالية أولًا.','Start again at the door. You can download your current run first.')),row(
      control('confirm-restart',t('ابدأ من جديد','Start over'),()=>{
        confirmRestart=false;view.id=null;view.section='room';view.codes={};ui.clearSavedNotice?.(persistedResult);persistedResult=null;
        send({type:'restart'});
      }),control('cancel-restart',t('تابع جولتي','Keep playing'),()=>{confirmRestart=false;draw('restart');})));
  }
  function entry(parent){
    const card=element('section',null,'r03-intro');
    const choice=element('div',null,'r03-entry-choice');
    choice.append(heading(t('بعد آخر عرض','After the last screening')));
    paragraphs(choice,t('أغلق باب غرفة العرض في سينما المرفأ. على المنضدة تذاكر المناوبة، وجهاز العرض صامت. افحص المكان واعثر على مفتاح الخروج.','The projection-room door has closed at the harbour cinema. Shift tickets lie on the desk and the projector is silent. Inspect the room and find the exit key.'),
      t('في التدريب خذ وقتك. في التحدي تبدأ الثلاثون دقيقة عند الضغط، وتستمر إذا غادرت الغرفة.','Training is untimed. The thirty-minute challenge starts when you press its button and keeps time while you are away.'));
    choice.append(row(control('training',t('ادخل التدريب','Enter training'),()=>send({type:'start',mode:'training'}),'primary'),
      control('timed',t('ابدأ تحدي ٣٠ دقيقة','Start 30-minute challenge'),()=>send({type:'start',mode:'timed'}))));
    card.append(choice);
    introModule?.mountIntro(card,{t,lang:ui.lang});
    parent.append(card);
  }
  function archivePanel(){
    const parent=group(view.section==='notebook'?t('دفتر المناوبة','Shift notebook'):t('حقيبتي','Inventory'));parent.id='room03-panel';parent.tabIndex=-1;
    if(view.section==='notebook'){
      const visited=state.seen.filter(k=>objects[k]).map(k=>t(...objects[k]));
      paragraphs(parent,visited.length?t('فحصت ','Inspected: ')+visited.join(t('، ', ', ')):t('لم تفحص شيئًا بعد.','No objects inspected yet.'));
      const label=element('label',t('ملاحظاتي','My notes')),notes=element('textarea');notes.id='room03-notes';notes.dataset.r03='notes';notes.maxLength=2000;notes.value=state.notes;label.append(notes);
      notes.oninput=()=>{send({type:'note',text:notes.value},undefined,false);
        if(state.status!=='playing'||session.status==='conflict')draw();
        else {const msg=root.querySelector('#room03-storage');if(msg)msg.textContent=storageNotice();}
      };
      if(inspectModule){
        const records=inspectModule.materials({s:state,t,view});
        if(records.childElementCount)parent.append(records);
      }
      parent.append(label,control('save-notes',t('احفظ ملاحظاتي','Save my notes'),()=>{session.save(state);draw('save-notes');}));
    }else{
      if(!state.inventory.length)paragraphs(parent,t('الحقيبة فارغة. خذ الأشياء من مكانها بعد فحصها.','Your bag is empty. Inspect an object and choose what to take.'));
      for(const id of state.inventory){
        const line=element('p',t(...items[id])+(state.used.includes(id)?t(' · استُعمل',' · used'):''));
        if(inspectModule)line.prepend(inspectModule.itemThumbnail(id,ui.lang));parent.append(line);
        if(id==='manual')parent.append(control('inspect-manual',t('اقرأ الدليل','Read manual'),()=>change('manual')));
        else parent.append(control('inspect-item-'+id,t('افحص ','Inspect ')+t(...items[id]),()=>{
          view.section='inventory';view.id=id;view.turn=0;view.zoom=false;rememberView();draw();
          root.querySelector('#room03-inspector')?.focus();
        }));
      }
    }
    parent.append(control('close',t('ارجع إلى الغرفة','Back to room'),()=>pickSection('room')));return parent;
  }
  function result(parent) {
    const won=state.status==='escaped', sheet=group(won?t('فتحت باب الخروج','You opened the exit door'):t('انتهت مهلة العرض','The screening time is up'));
    sheet.classList.add('r03-result');sheet.id='room03-result';sheet.dataset.outcome=state.status;sheet.tabIndex=-1;
    paragraphs(sheet,won?t('أدرت مفتاح الصندوق في الباب وانفتح الممر إلى المرفأ.','You turned the key from the box. The passage to the harbour opened.'):
      t('انتهت الثلاثون دقيقة. يمكنك الاحتفاظ بما اكتشفته ومتابعة الألغاز في التدريب.','The thirty minutes have elapsed. Keep your discoveries and finish the puzzles in training.'));
    if(won){
      const figure=element('figure',null,'r03-exit');figure.dataset.roomDoor='open';
      const caption=t('باب غرفة العرض مفتوح على الممر.','The open projection-room door leads into the corridor.');
      const still=element('img',null,'r03-cover');still.width=1120;still.height=630;still.alt=caption;
      async function drawDoor(){
        still.remove();
        try{
          const {paintRoom}=await import('./view-art.js');
          if(!figure.isConnected)return;
          const canvas=element('canvas',null,'r03-cover');canvas.width=640;canvas.height=360;
          canvas.setAttribute('role','img');canvas.setAttribute('aria-label',caption);
          if(paintRoom(canvas,'exit',{doorOpen:true}))figure.prepend(canvas);
        }catch{/* The caption also describes the final position of the door. */}
      }
      figure.append(still,element('figcaption',caption));sheet.append(figure);
      if(view.quality==='low')queueMicrotask(drawDoor);else {still.onerror=drawDoor;still.src='./room03/art/exit-open.webp';}
    }
    if(won&&state.challengeResult==='expired')paragraphs(sheet,t('انتهت مهلة التحدي قبل أن تكمل الجولة في التدريب.','The challenge expired before you finished this run in training.'));
    paragraphs(sheet,t('مراحل مكتملة ','Stages completed ')+state.solved.length+' / 5 · '+t('الزمن ','Time ')+timeText(elapsed(state))+
      ' · '+t('محاولات غير موفقة ','Unsuccessful attempts ')+state.mistakes+' · '+t('تلميحات ','Hints ')+Object.values(state.hints).reduce((a,b)=>a+b,0));
    if(!won)sheet.append(control('continue-training',t('أكمل دون مؤقت','Continue without a timer'),()=>send({type:'continue-training'}),'primary'));
    if(persistedResult&&!ui.pieces().some(p=>p.id===persistedResult)){ui.clearSavedNotice?.(persistedResult);persistedResult=null;}
    if(!persistedResult)sheet.append(control('portfolio',t('احفظ النتيجة في دفتر أعمالي','Keep result in my portfolio'),()=>{
      const item=ui.savePiece({title:t(...title),type:'room03-run',data:session.exportFile(state)});
      if(item){persistedResult=item.id;draw();}
    }));
    if(persistedResult)sheet.append(element('p',t('سُجّلت النتيجة في الدفتر.','Result saved in the portfolio.')));
    restartControls(sheet);parent.append(sheet);
  }
  function recovery(parent) {
    const another=session.status==='conflict',sheet=group(another?t('الجولة مفتوحة في تبويب آخر','Another tab has this run'):t('تعذّرت قراءة الجولة السابقة','The saved run could not be read'));
    paragraphs(sheet,another?t('أغلق تبويب اللعب الآخر، ثم أعد فتح آخر حفظ.','Close the other playing tab, then reopen the latest save.'):
      t('بقي السجل القديم على جهازك. يمكنك اختيار ملف بديل أو تأكيد بداية جديدة.','The previous record is still on this device. You can select a backup or explicitly start over.'));
    sheet.append(control('retry-save',t('أعد فتح آخر حفظ','Reopen latest save'),async()=>{
      if(await session.retry()){state=session.read()||initial();view.id=null;view.section='room';}draw();
    }));
    if(!another)sheet.append(control('reset-corrupt',t('استبدل الحفظ المتعذّر بجولة جديدة','Replace unreadable save with a new run'),()=>{
      if(!confirmRestart){confirmRestart=true;draw();return;}
      const next=initial();if(session.save(next,{replace:true})){state=next;confirmRestart=false;}draw();
    }));
    if(confirmRestart)paragraphs(sheet,t('اضغط زر الاستبدال مرة أخرى لتأكيد حذف الجولة التالفة.','Press replace again to confirm removal of the damaged run.'));
    parent.append(sheet);
  }
  function makePlay(){
    const bar=element('div',null,'r03-statusbar');clock=element('span',null,'r03-clock');clock.id='room03-clock';clock.dir='ltr';clock.setAttribute('role','timer');
    bar.append(element('b',state.mode==='timed'?t('المتبقي من التحدي','Challenge time remaining'):t('وقت التدريب','Training time')),clock);
    sceneRoot=element('div');sceneRoot.id='room03-panorama';
    const nav=element('nav',null,'r03-nav');
    nav.append(control('inventory',t('الحقيبة','Inventory'),()=>pickSection('inventory')),
      control('notebook',t('دفتر المناوبة','Notebook'),()=>pickSection('notebook')));
    const places=element('details',null,'r03-objects');places.open=view.objectsOpen??true;
    places.ontoggle=()=>{if(places.isConnected)view.objectsOpen=places.open;};
    places.append(element('summary',t('الأشياء في الغرفة','Objects in the room')));
    const addresses=row();Object.entries(objects).filter(([id])=>id!=='manual').forEach(([id,label])=>addresses.append(control('inspect-'+id,t(...label),()=>change(id))));
    places.append(addresses);aside=element('div');feedback=element('p',null,'r03-notice');feedback.id='room03-feedback';feedback.setAttribute('role','status');
    tools=element('div');features=element('div');
    live.append(bar,sceneRoot,nav,places,feedback,aside,features,tools);
  }
  function active(){
    audio?.setScene({running:true,projectorOn:state.flags.projectorOn});
    if(!sceneView&&sceneModule)sceneView=sceneModule.mountRoomView(sceneRoot,{lang:ui.lang,view:view.camera,quality:view.quality,brightness:view.brightness,onInspect:change,
      onViewChange:id=>{view.camera=id;rememberView();},onQualityChange:id=>{view.quality=id;rememberView();},onBrightnessChange:value=>{view.brightness=value;rememberView();}});
    sceneView?.update({lang:ui.lang,drawerOpen:state.flags.drawerOpen,projectorOn:state.flags.projectorOn,doorOpen:false});
    clock.textContent=timeText(remaining(state)??elapsed(state));
    feedback.textContent=report(t);feedback.dataset.kind=state.last.kind;
    aside.replaceChildren();features.replaceChildren();tools.replaceChildren();
    if(featureError)features.append(element('p',t('تعذّر تحميل إحدى أدوات الغرفة. تبقى قائمة الأشياء متاحة.','A room tool could not load. The object list is available.')),retry());
    if(view.section==='inventory' && view.id && items[view.id] && inspectModule)
      aside.append(inspectModule.inventoryItem({id:view.id,s:state,t,view,refresh:draw,close:()=>pickSection('inventory')}));
    else if(view.section==='notebook'||view.section==='inventory')aside.append(archivePanel());
    else if(view.id&&inspectModule)aside.append(inspectModule.inspector({id:view.id,s:state,t,send,view,refresh:draw,inspect:change,close:()=>pickSection('room')}));
    else aside.append(element('p',t('ابدأ بفحص تذاكر المناوبة، أو اختر شيئًا في الغرفة.','Inspect the shift tickets or choose another object in the room.')));
    const audioButton=control('sound',enabledSound?t('اكتم مؤثرات الغرفة','Mute room effects'):t('شغّل مؤثرات الغرفة','Enable room effects'),async()=>{
      const next=!enabledSound;audioButton.disabled=true;
      try{
        soundFactory??=(await import('./foley.js?retry='+Date.now())).createRoomSound;
        audio??=soundFactory();audio.setScene({running:state.status==='playing',projectorOn:state.flags.projectorOn});
        enabledSound=await audio.setEnabled(next);
      }catch{enabledSound=false;}
      if(enabledSound)audio?.cue('switch');draw('sound');
    });audioButton.setAttribute('aria-pressed',String(enabledSound));
    const actions=row(audioButton);if(state.mode==='training')actions.append(control('pause',t('أوقف التدريب مؤقتًا','Pause training'),()=>send({type:'pause'})));
    tools.append(actions);restartControls(tools);
  }
  function draw(wantFocus){
    if(disposed)return;
    const next=['conflict','corrupt'].includes(session.status)?'recovery':state.status;
    const oldFocus=document.activeElement?.dataset?.r03;
    if(next!==layout||next!=='playing'){
      sceneView?.destroy();sceneView=null;clock=null;root.replaceChildren();live=element('div');live.dataset.roomStatus=next;root.append(live);layout=next;
      if(next==='ready')entry(live);
      else if(next==='playing')makePlay();
      else if(next==='paused'){const section=group(t('التدريب متوقف مؤقتًا','Training paused'));section.append(control('resume',t('استأنف التدريب','Resume training'),()=>send({type:'resume'}),'primary'));live.append(section);}
      else if(next==='recovery')recovery(live);
      else result(live);
    }
    if(next==='playing')active();else audio?.setScene({running:false,projectorOn:false});
    root.querySelector('#room03-files')?.remove();
    const files=element('div');files.id='room03-files';addStorage(files);root.append(files);
    const nextFocus=wantFocus||oldFocus;
    if(nextFocus){
      const target=root.querySelector('[data-r03="'+CSS.escape(nextFocus)+'"]')||root.querySelector('#room03-inspector,#room03-result,#room03-panel,[data-r03="inspect-tickets"],[data-r03="resume"]');
      target?.focus({preventScroll:true});
    }
    if((next==='expired'||next==='escaped')&&!root.contains(document.activeElement))root.querySelector('#room03-result')?.focus();
  }
  function tick(){
    if(disposed||state.status!=='playing')return;
    if(state.mode==='timed' && !remaining(state)){send({type:'tick'});return;}
    const stamp=performance.now(),delta=stamp-clockMark;clockMark=stamp;
    if(view.id==='projector'&&state.flags.projectorOn&&!view.projectionPaused){
      const before=Math.floor(view.reelTime/4000);view.reelTime=Math.min(11999,view.reelTime+Math.max(0,delta));
      if(Math.floor(view.reelTime/4000)!==before||view.reelTime>=11999){
        if(view.reelTime>=11999)view.projectionPaused=true;
        draw();
      }
    }
    if(clock)clock.textContent=timeText(remaining(state)??elapsed(state));
  }
  function visibility(){clearInterval(interval);clockMark=performance.now();if(!document.hidden){tick();audio?.setScene({running:state.status==='playing',projectorOn:state.flags.projectorOn});interval=setInterval(tick,500);}}
  function stop(){clearInterval(interval);audio?.setScene({running:false,projectorOn:false});}
  function shortcuts(event){
    if(event.key!=='Escape'||event.defaultPrevented||state.status!=='playing')return;
    if(confirmRestart){event.preventDefault();confirmRestart=false;draw('restart');return;}
    if(view.id||view.section!=='room'){
      event.preventDefault();
      const next=view.section==='inventory'&&view.id?'inventory':'room';
      pickSection(next);
    }
  }
  function rememberFocus(event){
    const id=event.target.dataset?.r03;
    if(id&&view.focus!==id&&state.status==='playing'){view.focus=id;rememberView();}
  }
  paint=draw;draw();visibility();
  if(view.focus&&state.status==='playing'&&document.activeElement===document.body)root.querySelector('[data-r03="'+CSS.escape(view.focus)+'"]')?.focus({preventScroll:true});
  function portfolioChange(event){if(persistedResult && (event.key===null||event.key==='raven.late-night.v1.piece.'+persistedResult))draw();}
  root.addEventListener('focusin',rememberFocus);document.addEventListener('keydown',shortcuts);window.addEventListener('storage',portfolioChange);
  document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',visibility);
  return ()=>{disposed=true;window.removeEventListener('storage',portfolioChange);document.removeEventListener('keydown',shortcuts);root.removeEventListener('focusin',rememberFocus);stop();sceneView?.destroy();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',stop);window.removeEventListener('pageshow',visibility);};
}});
