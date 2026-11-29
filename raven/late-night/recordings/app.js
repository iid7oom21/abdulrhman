import {mount,element,action} from '../night-shell.js';
import {download} from '../night-store.js';
import {fresh,validDraft,opened,search,visit,pin,byId,checked,conclusion,quote,audioFile,NOTE_LIMIT} from './rules.js';
import {pack,makeZip,readFile,LIMIT} from './files.js';

const title=['كلمة تفتح تسجيلًا','A Word Unlocks a Recording'];
let state=null,pending=null,damaged=false,confirmed=null,sourcePiece=false,busy=false,resetting=false;
let searchShown=false,notice=null,fileMessage=null,disposePlayer=null;
let revision=0,uploadSequence=0,archiveSequence=0,missingPiece=false;
const pieceRequested=new URLSearchParams(location.search).has('piece');
window.addEventListener('pagehide',()=>{uploadSequence++;archiveSequence++;busy=false;});
window.addEventListener('pageshow',()=>{
  const button=document.querySelector('[data-rec="zip"]');if(button&&!busy)button.disabled=false;
});
const folders=new Set(),playheads=new Map();
const el=(tag,text,cls)=>element(tag,text,cls);
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function button(text,id,fn,primary=false){const b=action(text,fn,primary?'rec-primary':undefined);b.dataset.rec=id;return b;}
function section(tag,cls){return el(tag,null,cls);}
function label(text,control){const l=el('label',text);l.append(control);return l;}
function details(key,text){const d=el('details'),s=el('summary',text);d.append(s);d.open=folders.has(key);
  d.ontoggle=()=>{if(d.isConnected){if(d.open)folders.add(key);else folders.delete(key);}};return d;}
function option(value,text){const o=el('option',text);o.value=value;return o;}
function focus(id,root){if(id)root.querySelector('[data-rec="'+id+'"]')?.focus();}
mount({id:'ink-recordings',title,intro:['سينما المرفأ · أرشيف تدريبي مستقل','Harbour Cinema · Independent training archive'],render(ui){
  const {root,t}=ui,k=ui.lang==='ar'?0:1;
  if(!state){
    missingPiece=pieceRequested&&!validDraft(ui.editData);
    const draft=pieceRequested?ui.editData:ui.load();
    state=validDraft(draft)?structuredClone(draft):fresh();
    searchShown=state.trail.length>0||state.pins.length>0;sourcePiece=pieceRequested;damaged=draft!=null&&!validDraft(draft);
  }
  let active=true,feedbackNode;
  function announce(message){notice=message;if(feedbackNode)feedbackNode.textContent=t(...message);}
  function clearPreview(){
    pending=null;
    root.querySelectorAll('[data-rec="import-preview"],[data-rec="apply"],[data-rec="cancel"]').forEach(node=>node.remove());
  }
  function persist(next,{replace=false}={}) {
    revision++;clearPreview();state=next;
    if(sourcePiece){confirmed=null;return;}
    confirmed=damaged&&!replace?false:(replace?ui.replaceDraft(state):ui.save(state));
    if(confirmed)damaged=false;
  }
  function dispose(){disposePlayer?.();disposePlayer=null;}
  function draw(target) {
    if(!active)return;dispose();root.replaceChildren();
    if(missingPiece){
      const panel=section('section','rec-findings');
      panel.dataset.rec='missing-piece';
      panel.append(el('h2',t('تعذّر فتح قطعة الأرشيف','This archive piece could not be opened')),
        el('p',t('لم نجد دفترًا صالحًا بهذا الرابط على الجهاز. تستطيع فتح مسودتك من مدخل الأرشيف.','This device has no readable journal at this link. Open the archive entrance to review your draft.')));
      const entry=el('a',t('افتح مدخل الأرشيف','Open archive entrance'));entry.href=ui.url('./ink-recordings.html');
      panel.append(entry);root.append(panel);return;
    }
    const box=section('div','rec-workspace'),current=byId.get(state.current),edition=current.editions[ui.lang];
    const deck=section('article','rec-deck'),head=section('div','rec-head'),paper=section('div','rec-paper');
    const image=el('img',null,'rec-still');image.src='./ink/art/recordings-cover.webp';image.alt='';image.width=720;image.height=450;
    image.onerror=()=>image.remove();deck.append(image,head,paper);
    const clipHeading=el('h2',current.role[k]);clipHeading.tabIndex=-1;clipHeading.dataset.rec='current';clipHeading.dataset.recording=current.id;
    head.append(el('span',current.time+' · '+current.id.toUpperCase(),'rec-time'),clipHeading);
    const wave=el('canvas',null,'rec-wave');wave.width=480;wave.height=38;wave.setAttribute('aria-hidden','true');
    const brush=wave.getContext('2d');
    if(brush){brush.fillStyle='#d8b78c';edition.waveform.forEach((value,i)=>{const h=Math.max(1,value*.35);brush.fillRect(i*10,(38-h)/2,5,h);});head.append(wave);}
    const audio=el('audio',null,'rec-player');audio.controls=true;audio.preload='none';
    let manualSeek=false;
    audio.src=new URL('./audio/'+audioFile(current.id,ui.lang),import.meta.url).href;
    const previous=playheads.get(current.id);
    audio.onloadedmetadata=()=>{
      if(previous&&!manualSeek){
        const [a,b]=edition.marks[previous.line];
        audio.currentTime=a+(b-a)*previous.part;
      }
    };
    audio.setAttribute('aria-label',t('استمع إلى ','Listen to ')+current.role[k]);
    const audioNote=el('p',t('صوت عربي مركّب محليًا','Locally synthesized English voice')+' · '+time(edition.seconds),'rec-format');
    audio.onerror=()=>{audioNote.textContent=t('تعذّر تشغيل الصوت. يمكنك إكمال البحث بالتفريغ أدناه.','Audio is unavailable. You can finish using the transcript below.');};
    head.append(audio,audioNote);paper.append(el('h3',t('التفريغ الكامل','Full transcript')));
    const list=el('ol');
    current.lines.forEach((line,i)=>{const li=el('li'),seek=button(time(edition.marks[i][0]),'seek-'+i,()=>{
      if(audio.error)return;
      // Seeking is an explicit playback request; ordinary navigation stays silent.
      manualSeek=true;audio.currentTime=edition.marks[i][0];audio.play().catch(()=>{audioNote.textContent=t('التفريغ متاح إذا تعذّر الصوت.','The transcript remains available if audio cannot play.');});
    });seek.className='rec-seek';seek.dir='ltr';seek.setAttribute('aria-label',t('اسمع من ','Listen from ')+time(edition.marks[i][0]));
    li.append(seek,document.createTextNode(line[k]));list.append(li);});paper.append(list);
    audio.ontimeupdate=()=>Array.from(list.children).forEach((li,i)=>li.setAttribute('aria-current',String(audio.currentTime>=edition.marks[i][0]&&audio.currentTime<edition.marks[i][1])));
    disposePlayer=()=>{
      if(audio.readyState>0){
        const now=audio.currentTime;
        const line=Math.max(0,edition.marks.findLastIndex(([a])=>a<=now));
        const [a,b]=edition.marks[line];
        playheads.set(current.id,{line,part:Math.max(0,Math.min(1,(now-a)/(b-a)))});
      }
      audio.onloadedmetadata=null;audio.ontimeupdate=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();
    };
    const column=section('div','rec-column'),desk=section('section','rec-search');column.append(desk);
    desk.append(el('h2',t('أين عُرض الفيلم؟','Where was the film screened?')),
      el('p',t('تغيّر مكان عرض المساء. ابحث بكلمة سمعتها أو قرأتها، ثم استشهد بما يثبت المكان وسبب الانتقال.','The evening screening moved. Search for a word you hear or read, then cite what establishes the venue and the reason for the move.')));
    const form=el('form'),query=el('input');query.type='search';query.maxLength=48;query.value=state.query;query.dataset.rec='query';query.autocomplete='off';
    query.oninput=()=>{persist({...state,query:query.value});storageNotice();};
    const choose=el('select');choose.dataset.rec='words';choose.append(option('',t('اختر من التفريغ…','Choose from the transcript…')));
    const available=[...new Set(current.lines.flatMap(line=>line[k].match(/[\p{L}\p{M}]+/gu)||[]))].filter(v=>v.length>2&&v.length<=48);
    available.forEach(v=>choose.append(option(v,v)));
    choose.onchange=()=>{if(choose.value){query.value=choose.value;persist({...state,query:query.value});query.focus();}};
    const submit=el('button',t('ابحث في التسجيلات','Search recordings'),'rec-primary');submit.type='submit';submit.dataset.rec='search';
    form.onsubmit=event=>{event.preventDefault();searchShown=true;notice=null;draw('results');};
    const options=details('words',t('اختر كلمة من هذا المقطع','Pick a word from this clip'));options.append(label(t('كلمات المقطع','Transcript words'),choose));
    form.append(label(t('كلمة البحث','Search word'),query));const buttons=section('div','rec-row');buttons.append(submit,button(t('ثبّت الكلمة','Pin word'),'pin',()=>{
      const next=pin(state);if(next===state){announce(['يمكن تثبيت ثلاث كلمات من مواد قرأتها.','Pin up to three different words from recordings you opened.']);return;}
      persist(next);notice=null;searchShown=true;draw('results');
    }));form.append(buttons,options);desk.append(form);
    if(state.pins.length){const fs=section('div','rec-row');fs.append(el('span',t('يتضمن كل الكلمات:','Containing every word:')));
      state.pins.forEach((w,i)=>fs.append(button(t('أزل ','Remove ')+w,'unpin-'+i,()=>{persist({...state,pins:state.pins.filter(v=>v!==w)});searchShown=true;draw('results');})));desk.append(fs);}
    const results=section('div','rec-selected');results.tabIndex=-1;results.dataset.rec='results';
    if(searchShown){
      const matches=search(state),description=matches.status==='empty'?t('اكتب كلمة من تفريغ فتحته.','Enter a word from an opened transcript.'):
        matches.status==='unheard'?t('لم ترد بعض كلمات بحثك في تفريغ فتحته بعد.','Some of these words have not appeared in a transcript you opened.'):
        matches.ids.length?t('تسجيلات مطابقة','Matching recordings')+' · '+matches.ids.length:t('لا يجمع أي تسجيل هذه الكلمات. أزل كلمة أو غيّر البحث.','No recording contains all these words. Remove a word or change the search.');
      results.append(el('h3',description));if(matches.ids.length){const ul=el('ul');matches.ids.forEach(id=>{const c=byId.get(id),li=el('li');
        li.append(button(c.role[k]+' · '+c.time,'open-'+id,()=>{persist(visit(state,id));notice=null;draw('current');}));ul.append(li);});results.append(ul);}
    }desk.append(results);
    const known=opened(state);const history=details('seen',t('التسجيلات المفتوحة','Opened recordings')+' · '+known.length);
    known.forEach(id=>history.append(button(byId.get(id).role[k]+' · '+byId.get(id).time,'revisit-'+id,()=>{persist(visit(state,id));draw('current');})));
    column.append(history);
    const finding=section('section','rec-findings');column.append(finding);
    finding.append(el('h3',t('خلاصة البحث','Your finding')));
    for(const key of ['place','reason']){
      const select=el('select');select.dataset.rec='cite-'+key;select.append(option('',t('اختر عبارة من المواد المفتوحة','Choose a line from an opened recording')));
      known.forEach(id=>{const clip=byId.get(id),group=el('optgroup');group.label=clip.role[k];clip.lines.forEach((line,i)=>group.append(option(id+'/'+i,line[k])));select.append(group);});
      select.value=state.choices[key]||'';select.onchange=()=>{persist({...state,closed:false,choices:{...state.choices,[key]:select.value||null}});notice=null;draw('cite-'+key);};
      finding.append(label(key==='place'?t('ما العبارة التي تثبت المكان؟','Which line establishes the venue?'):t('ما العبارة التي تثبت السبب؟','Which line establishes the reason?'),select));
    }
    const outcome=section('div','rec-empty');outcome.tabIndex=-1;outcome.dataset.rec='outcome';
    if(state.closed){outcome.append(el('h3',t('اكتمل سجل العرض','Screening record complete')));
      for(const key of ['place','reason']){const ref=state.choices[key];outcome.append(el('p',byId.get(ref.split('/')[0]).role[k]+' — '+quote(ref)[k]));}
    }else finding.append(button(t('راجع استنتاجي','Check my finding'),'check',()=>{
      const r=conclusion(state);if(r.missing.length){announce(['اختر عبارة للمكان وأخرى للسبب.','Choose one line for the venue and one for the reason.']);return;}
      persist(checked(state));notice=state.closed?null:r.unsupported.includes('place')?['العبارة المختارة للمكان لا تشهد بعرض الفيلم فيه. راجع مَن شاهد الشاشة.','Your venue line does not confirm that the film played there. Review who actually watched the screen.']:['العبارة المختارة للسبب لا تفسّر نقل العرض. راجع مَن تعامل مع الشاشة.','Your reason line does not explain the move. Review who handled the screen.'];draw('outcome');
    },true));finding.append(outcome);
    feedbackNode=section('p','rec-empty');feedbackNode.setAttribute('role','status');if(notice)feedbackNode.textContent=t(...notice);finding.append(feedbackNode);
    const bottom=section('div','rec-bottom'),journal=details('journal',t('دفتري وملفات الجولة','My notebook and files'));
    const note=el('textarea');note.maxLength=NOTE_LIMIT;note.dataset.rec='note';note.value=state.notes;
    const status=el('p',null,'rec-status');status.setAttribute('role','status');
    function storageNotice(){
      status.textContent=sourcePiece?t('تراجع قطعة من دفتر الأعمال. يمكنك حفظ نسخة جديدة أو تنزيلها.','You are reviewing a portfolio piece. Save a new edition or download it.'):
        damaged?t('تعذّرت قراءة المسودة. يمكنك اللعب في الذاكرة وتنزيل نسخة.','The draft could not be read. Play in memory and download a copy.'):
        confirmed===false?t('لم يتأكد حفظ هذه التعديلات على جهازك. احتفظ بنسخة.','These changes could not be confirmed on this device. Download a copy.'):
        confirmed?t('تأكّد حفظ آخر تعديل على هذا الجهاز.','The last change was saved on this device.'):t('ملاحظاتك تبقى في هذا المتصفح.','Your notes stay in this browser.');
    }storageNotice();
    note.oninput=()=>{persist({...state,notes:note.value});storageNotice();};
    journal.append(label(t('ملاحظاتي','My notes'),note),status);
    const files=section('div','rec-row');files.append(button(t('احفظ قطعة في دفتر أعمالي','Save a portfolio piece'),'piece',()=>{
      if(ui.savePiece({title:t(...title),type:'recording-log',data:structuredClone(state)}))announce(['أضيف سجل البحث إلى دفتر أعمالك.','The research log was added to your portfolio.']);
    }),button(t('نزّل الدفتر JSON','Download journal JSON'),'json',()=>download('raven-recordings.json',pack(state))));
    const bundle=button(t('نزّل التسجيلات المفتوحة والدفتر ZIP','Download opened recordings and journal ZIP'),'zip',async()=>{
      if(busy)return;busy=true;bundle.disabled=true;
      const token=++archiveSequence,snapshot=structuredClone(state);
      fileMessage=null;const status=root.querySelector('[data-rec="file-status"]');if(status)status.textContent='';
      try{
        const archive=await makeZip(snapshot);
        if(token===archiveSequence)download('raven-recordings.zip',archive);
      }catch{
        if(token===archiveSequence)fileMessage=['تعذّر ضم الصوت إلى الحزمة. يمكنك تنزيل JSON وحده.','Audio could not be included. You can still download the journal JSON.'];
      }finally{
        if(token===archiveSequence){busy=false;const current=root.querySelector('[data-rec="zip"]');if(current)current.disabled=false;
          const message=root.querySelector('[data-rec="file-status"]');
          if(fileMessage&&message)message.textContent=t(...fileMessage);}
      }
    });bundle.disabled=busy;files.append(bundle);journal.append(files);
    const upload=el('input');upload.type='file';upload.accept='.json,.zip';upload.dataset.rec='file';
    upload.onchange=async()=>{
      const token=++uploadSequence,at=revision,f=upload.files[0];clearPreview();
      if(!f)return;fileMessage=null;
      try{
        if(f.size>LIMIT)throw Error('size');
        const candidate=await readFile(f);
        if(token!==uploadSequence||at!==revision||!active)return;
        pending=candidate;folders.add('journal');notice=null;
      }catch{
        if(token!==uploadSequence||at!==revision||!active)return;
        fileMessage=['تعذّرت قراءة الحزمة. بقي الدفتر الحالي مفتوحًا.','The file could not be read. Your current journal is still open.'];
      }
      draw(pending?'import-preview':'file');
    };
    journal.append(label(t('معاينة دفتر JSON أو ZIP قبل استبدال المسودة','Preview a JSON or ZIP journal before replacing the draft'),upload));
    const fileStatus=section('p','rec-empty');fileStatus.dataset.rec='file-status';fileStatus.setAttribute('role','status');
    if(fileMessage)fileStatus.textContent=t(...fileMessage);journal.append(fileStatus);
    if(pending){const p=el('p',t('الدفتر المستورد: ','Imported journal: ')+opened(pending).length+t(' تسجيلات مفتوحة.',' opened recordings.'));p.tabIndex=-1;p.dataset.rec='import-preview';journal.append(p,
      button(t('استخدم هذا الدفتر','Use this journal'),'apply',()=>{if(!validDraft(pending))return;const chosen=pending;
      sourcePiece=false;fileMessage=null;playheads.clear();persist(chosen,{replace:true});searchShown=false;notice=null;draw('current');}),
      button(t('احتفظ بدفتري','Keep my journal'),'cancel',()=>{pending=null;draw('file');}));}
    if(!resetting)journal.append(button(t('أعد البحث من البداية','Restart the search'),'restart',()=>{resetting=true;draw('confirm-restart');}));
    else journal.append(el('p',t('سيحل بحث جديد محل المسودة. يمكنك تنزيلها أولًا.','A new search will replace this draft. You can download it first.')),
      button(t('ابدأ دفترًا جديدًا','Start a new journal'),'confirm-restart',()=>{resetting=false;sourcePiece=false;fileMessage=null;playheads.clear();persist(fresh(),{replace:true});pending=null;searchShown=false;notice=null;draw('current');}),
      button(t('أكمل البحث الحالي','Continue this search'),'keep',()=>{resetting=false;draw('restart');}));
    bottom.append(journal);box.append(deck,column,bottom);root.append(box);focus(target,root);
  }
  draw();
  return ()=>{active=false;uploadSequence++;dispose();};
}});
