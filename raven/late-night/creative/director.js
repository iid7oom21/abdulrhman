import {mount} from '../night-shell.js';
import {el,button,field,select,range,words,row,output,surface,stage,clock,choose,link} from './kit.js';
import {places,lights,motions,matchCatalog,buildScene,retime,describe,validScene,paintScene,sceneThumbnails,retrySceneImages} from './scene.js';

const example=['انتظار عند رصيف بعد انطفاء اللوحة','Waiting on a pier after the sign goes dark'];
let scene=null,prompt='',languageOfPrompt='',feeding=false,wantsPlace=false,lastPlace='pier',time=0,timer,saved;
let playing=false,pendingSave=null,message=null;
let refreshSaveControls=()=>{},refreshStatus=()=>{};
function say(ar,en) {
  message=ar ? [ar,en] : null;
  refreshStatus();
}
function stopScreening() {
  if(timer){
    time=timer.time;
    timer.stop();
  }
  playing=false;
}
function startScreening() {
  if(document.hidden || !timer)return;
  playing=true;
  timer.play();
}
function changedCut(ui) {
  if(saved)ui.clearSavedNotice(saved.id);
  saved=null;
  pendingSave=null;
  say();
}

mount({id:'director-sentence',title:['مخرج من جملة','One-sentence director'],intro:['اكتب فكرة قصيرة. يرتّبها قالب محلي من ديكورات الساحل وحركات الكاميرا.','Write a short idea. A local template stages it with coastal sets and camera moves.'],render(ui){
  const {t,lang}=ui;
  const resumePlayback=playing;
  stopScreening();
  refreshSaveControls=()=>{};
  const initial=!feeding;
  if(initial){
    feeding=true;
    if(validScene(ui.editData)){
      scene=structuredClone(ui.editData);
      scene.prompt=scene.prompt.trim();
      prompt=scene.prompt;
      lastPlace=scene.setting;
    }else{
      languageOfPrompt=lang;
      prompt=t(...example);
    }
  }else if(languageOfPrompt&&languageOfPrompt!==lang&&prompt===example[languageOfPrompt==='ar'?0:1]){
    prompt=t(...example);languageOfPrompt=lang;
  }
  const desk=surface(ui),body=el('section',null,'cr-desk'),choice=el('div',null,'cr-paper'),status=output();
  refreshStatus=()=>{status.textContent=message ? t(...message) : '';};
  refreshStatus();
  if(initial && new URL(location.href).searchParams.has('piece')&&!validScene(ui.editData))say('تعذّرت قراءة إعدادات المشهد المحفوظ. اكتب فكرة جديدة أو جرّب المثال.','This saved scene has unsupported settings. Write another idea or use the example.');
  const idea=words('prompt',prompt,t(...example),160,value=>{
    prompt=value;
    languageOfPrompt='';
    wantsPlace=false;
    choice.hidden=true;
    say();
    if(!scene)return;
    stopScreening();
    body.hidden=scene.prompt!==prompt.trim();
    if(body.hidden){
      pendingSave=null;
      refreshSaveControls();
    }
  });
  const generate=button('generate',t('حوّلها إلى مشهد','Build my scene'),()=>{
    if(!prompt.trim()){say('أضف جملة قصيرة أولًا.','Write a short sentence first.');idea.focus();return;}
    const match=matchCatalog(prompt);
    if(!match.ready){lastPlace=match.setting||'pier';wantsPlace=true;renderChoice();say();return;}
    compose(match.setting);
  });
  desk.append(field(t('فكرة المشهد','Scene idea'),idea),row(generate),choice,body,status);
  function retryControl(canvas,s,frame){
    const retry=button('retry-image',t('أعد تحميل صورة المشهد','Retry scene photography'),()=>{
      retrySceneImages(s.setting);paintScene(canvas,s,frame());
    });
    const update=()=>{retry.hidden=canvas.dataset.visual!=='movement-plan';};
    canvas.addEventListener('visualchange',update);update();
    return retry;
  }
  if(!scene){
    const preview=stage(t('الرصيف من كتالوج مواقع التصوير','Pier from the set library')),sample=buildScene(example[0],'pier');
    body.append(preview,el('p',t('من مكتبة التصوير المحلية · الرصيف','Local set library · Pier'),'cr-caption'),retryControl(preview,sample,()=>1));
    paintScene(preview,sample,1);
  }
  function renderChoice(){
    choice.hidden=!wantsPlace;body.hidden=wantsPlace||Boolean(scene&&scene.prompt!==prompt.trim());if(!wantsPlace)return;stopScreening();
    const set=select('substitute',Object.entries(places).map(([id,n])=>[id,t(...n)]),lastPlace,v=>{lastPlace=v;});
    const missing=matchCatalog(prompt).unknown;
    const detail=missing.length?t('لم أجد في وصف المكتبة «','The set library does not recognise “')+missing.join(t('، ', ', '))+t('».','”.'):t('اختر مكانًا واحدًا لتصوير هذه اللقطة.','Choose one place to film this shot.');
    choice.replaceChildren(el('p',detail+' '+t('اختر ديكورًا بديلًا؛ تظهر فيه شخصية ولوحة ومصباح.','Choose a stand-in set with a figure, sign and lamp.')),field(t('الديكور البديل','Replacement set'),set),button('accept-set',t('ركّب البديل','Use this set'),()=>compose(lastPlace)));
  }
  function compose(id){
    const next=buildScene(prompt,id);
    if(!validScene(next)){say('تعذّر تركيب هذه الإعدادات. اختر ديكورًا من المكتبة واكتب جملة قصيرة.','These settings cannot be staged. Pick a library set and enter a short sentence.');return;}
    stopScreening();changedCut(ui);
    scene=next;prompt=next.prompt;idea.value=prompt;languageOfPrompt='';
    time=0;wantsPlace=false;lastPlace=id;renderChoice();renderScene();
    say('المشهد جاهز للمراجعة.','The scene is ready to review.');
  }
  function renderScene(){
    if(!validScene(scene))return;body.hidden=wantsPlace||scene.prompt!==prompt.trim();body.replaceChildren();
    const s=scene,can=stage(t(...places[s.setting])),caption=el('p',null,'cr-caption'),read=el('output',null,'cr-meter');
    const scrub=range('seek',time,0,s.duration,.1,v=>timer.seek(v));
    const run=button('play',t('شغّل فكرتي','Play my idea'),()=>{
      if(!validScene(scene))return;
      if(playing)timer.seek(timer.time);
      else startScreening();
    });
    body.append(can,caption,retryControl(can,s,()=>time),row(run,read),field(t('ثانية المشهد','Scene second'),scrub));
    timer=clock(()=>s.duration,(sec,on)=>{
      playing=on;time=sec;scrub.value=sec;read.value=sec.toFixed(1)+' / '+s.duration+t(' ث',' s');
      const shot=paintScene(can,s,sec)||s.shots.findLast(shot=>sec>=shot.start),i=s.shots.indexOf(shot);caption.textContent=(i+1)+' / 3 · '+choose(t,describe(s,i))+' · '+t(...lights[shot.lighting])+' · '+t(...motions[shot.motion]);
      run.textContent=on?t('جمّد المشهد','Freeze scene'):sec>=s.duration?t('أعد مشاهدة فكرتي','Replay my scene'):t('شغّل فكرتي','Play my idea');
      can.dataset.shot=shot.id;can.dataset.seconds=sec.toFixed(1);
    },()=>{
      if(can.dataset.visual!=='photograph'){say('اكتمل مخطط الحركة. أعد تحميل الصورة لعرض المشهد وحفظه.','The movement plan has finished. Retry the artwork to screen and save the film.');return;}
      ui.recordEvent({ar:'وصل عرض مشهد '+places[s.setting][0]+' إلى اللقطة الأخيرة بعد '+s.duration+' ثوانٍ.',en:'The '+places[s.setting][1].toLowerCase()+' scene reached its last shot at '+s.duration+' seconds.',data:{kind:'night-scene-screening',setting:s.setting,seconds:s.duration,blackout:s.blackout}});
      say('اكتمل العرض. غيّر لحظة انطفاء اللوحة لتجرب قطعًا آخر.','Screening complete. Retime the blackout to try a different cut.');
    });
    const cutOut=el('output',String(s.blackout));const cutoff=range('blackout',s.blackout,2,s.duration-3,1,v=>{
      changedCut(ui);s.blackout=v;retime(s);cutOut.value=String(v);drawShots();timer.seek(time);refreshLinks();
    });
    const length=select('duration',Array.from({length:8},(_,i)=>[i+8,(i+8)+' '+t('ث','s')]),s.duration,v=>{
      if(!Number.isInteger(+v)||+v<8||+v>15){length.value=String(s.duration);say('اختر مدة بين ٨ و١٥ ثانية.','Choose a length between 8 and 15 seconds.');return;}
      stopScreening();changedCut(ui);s.duration=+v;s.blackout=Math.min(s.blackout,s.duration-3);time=Math.min(s.duration,time);retime(s);renderScene();
    });
    body.append(row(field(t('طول المشهد','Scene length'),length),field(t('ثانية انطفاء اللوحة','Blackout second'),cutoff),cutOut));
    const shotList=el('div',null,'cr-desk');body.append(shotList);
    function drawShots(){
      shotList.replaceChildren(...s.shots.map((shot,i)=>{
        const item=el('div',null,'cr-paper');item.append(el('b',(i+1)+' · '+choose(t,describe(s,i))+' · '+shot.start+'–'+(shot.start+shot.seconds)+' '+t('ث','s')));
        const model=(key,opts)=>select(key+i,Object.entries(opts).map(([id,n])=>[id,t(...n)]),shot[key],val=>{if(!Object.hasOwn(opts,val)){drawShots();say('اختر إعدادًا من مكتبة التصوير.','Choose a setting from the shot library.');return;}changedCut(ui);shot[key]=val;refreshLinks();timer.seek(time);});
        item.append(row(field(t('الضوء','Lighting'),model('lighting',lights)),field(t('الحركة','Movement'),model('motion',motions))));return item;
      }));
    }
    const links=row(),save=button('save',null,store);
    const handoff=link('',t('عاين نقله إلى الاستوديو','Preview studio handoff'));
    links.append(save);
    async function store(){
      if(pendingSave||saved||!validScene(s))return;
      const snapshot=structuredClone(s);
      pendingSave=snapshot;refreshLinks();
      try{
        const frames=await sceneThumbnails(snapshot);
        if(pendingSave!==snapshot || scene!==s || prompt.trim()!==s.prompt)return;
        if(frames.length!==snapshot.shots.length){
          if(ui.root.querySelector('canvas[data-visual="movement-plan"]')){
            say('تعذّر تجهيز صور المشهد للحفظ. تستطيع مراجعة التوقيت وإعادة تحميل الصورة.','The scene images could not be prepared for saving. You can review the timing and retry the artwork.');
          }else{
            say('تعذّر تكوين صورة للحفظ. المشهد متاح للمراجعة، ويمكن إعادة محاولة الحفظ.','A saved frame could not be produced. You can review the scene and try saving again.');
          }
          return;
        }
        const rec=ui.savePiece({title:snapshot.prompt,type:'night-scene',data:snapshot,thumbnail:frames[0]});
        if(rec){
          saved=rec;
          say('أُضيف المشهد إلى دفتر أعمالك.','The scene was added to your notebook.');
        }else{
          say('تعذّر تأكيد الحفظ. يظل المشهد متاحًا هنا.','Saving could not be confirmed. The scene remains open here.');
        }
      }finally{
        if(pendingSave===snapshot){
          pendingSave=null;
          refreshSaveControls();
        }
      }
    }
    function refreshLinks(){
      save.textContent=saved?t('حُفظ المشهد','Scene saved'):t('احفظ المشهد في دفتري','Save scene to notebook');
      save.disabled=Boolean(pendingSave||saved);
      if(saved?.id){
        handoff.href='./idea-to-studio.html?'+new URLSearchParams({lang,piece:saved.id});
        links.append(handoff);
      }else handoff.remove();
    }
    refreshSaveControls=refreshLinks;
    body.append(links);drawShots();refreshLinks();timer.seek(time);
  }
  function pieceRemoved(event){
    if(!saved || event.newValue!==null || (event.key!==null && event.key!=='raven.late-night.v1.piece.'+saved.id))return;
    if(event.storageArea!==localStorage)return;
    changedCut(ui);refreshSaveControls();
    say('أُزيلت النسخة المحفوظة من الدفتر. تستطيع حفظ المشهد المفتوح مرة أخرى.','The saved copy was removed from your notebook. You can save this scene again.');
  }
  renderChoice();renderScene();
  if(resumePlayback && !body.hidden)startScreening();
  window.addEventListener('storage',pieceRemoved);
  return ()=>window.removeEventListener('storage',pieceRemoved);
}});
window.addEventListener('pagehide',()=>{
  timer?.seek(timer.time);
  pendingSave=null;
  refreshSaveControls();
});
