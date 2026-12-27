import {button, contact, copy, date, details, download, el, input, label, line, live, note, panel, paper, publicUrl, read, row, select, stamp, textbox, week, wins, write} from './ui.js';
import {programs} from './catalog.js';

const answer = (name, max=500) => ({name,max});
const short = name => ({name,max:90});
const choose = (name,...choices) => ({name,choices});
const url = name => ({name,max:400,url:true});
const fields = {
  77:[short('كيف عرفت أنك وصلت إلى الحل؟ دون كشفه')],
  78:[url('رابط المونتاج الأول'),url('رابط المونتاج الثاني'),short('ما الذي تغيّر بين النسختين؟')],
  79:[answer('ماذا سمع الشاهد؟ اكتب شهادة تخيّلية قصيرة')],
  82:[choose('نوع الدليل','مكان','غرض'),short('الاسم المقترح'),short('سبب اختيارك')],
  86:[answer('كيف تتوقع أن تنتهي الحكاية؟'),short('ما التفصيل الذي يدعم نظريتك؟')],
  87:[answer('النظرية'),short('الدليل أو التوقيت في المشهد')],
  88:[answer('نص عربي منشور ومتاح للمراجعة'),answer('مسودة الترجمة بالإنجليزية')],
  93:[choose('طابع الخاتمة','رعب','غموض'),answer('الرسالة الأخيرة في عشر كلمات',200)],
  95:[url('رابط توزيعك الليلي'),short('الآلات أو الأصوات التي أضفتها')],
  96:[short('اسم الصفحة والجهاز'),answer('خطوات تكرار الخطأ'),answer('النتيجة الفعلية وما كان يفترض أن يحدث')],
  97:[short('اسم التجربة أو المشهد'),answer('ما اللحظة التي تريد أن يتذكّرها الجمهور؟',250)],
  98:[choose('مصدر الإلهام','تقنية','مشهد','لعبة'),short('عنوان المصدر'),answer('كيف يمكن توظيف الفكرة؟')]
};
const limits = {77:10,78:1,79:1,86:1,87:5,93:5};
const review = {
  86:'ما وجه التشابه مع الخاتمة بعد عرضها؟',
  88:'النص الإنجليزي بعد المراجعة',
  96:'اكتب التصحيح المنشور ومكانه بعد التحقق منه'
};
const titles = {77:'الأوائل حسب وقت المشاركة',78:'اختيار المونتاج',79:'الملف الهامشي',82:'بطاقات الاقتراع',86:'النظرية الأقرب',87:'النظريات الخمس',88:'ملفات أدلة إنجليزية مراجعة',93:'القراءات الخمس',95:'مكتبة التوزيعات',96:'سجل التصحيحات والأوسمة',97:'لحظات مختارة',98:'طاولة النقاش'};
export const words = text => text.trim().split(/\s+/u).filter(token => /[\p{L}\p{N}]/u.test(token)).length;
const queue = id => 'queue-' + id;
const uid = item => JSON.stringify([item.name,item.values,item.created]);
const timestamp = ms => date(ms) + ' · ' + new Date(ms).toLocaleTimeString('en-GB',{hour12:false});
const scope = id => id===77 ? week() : id===97 ? String(new Date().getFullYear()) : 'all';
export function approved(id) {
  return read(queue(id),[]).filter(item => item.approved && item.season===scope(id));
}
function describe(id,item) {
  const content = fields[id].map(({name},i)=>name+' — '+item.values[i]);
  if (item.review) content.push(review[id]+' — '+item.review);
  if (item.editor) content.push('المحرّر — '+item.editor);
  return [item.name+' · '+timestamp(item.created),...content].join('\n');
}

// Only import the original contribution. Editorial decisions and vote counts never cross devices.
function clean(id,data) {
  const valid = (s,max) => typeof s==='string' && s.trim() && s.length<=max && !/[\u0000-\u0008\u202A-\u202E]/u.test(s);
  if (!data || !valid(data.name,32) || !Array.isArray(data.values) || data.values.length!==fields[id].length) return;
  if (!Number.isSafeInteger(data.created) || data.created<0 || data.created>Date.now()+60000 || data.season!==scope(id)) return;
  const entries = data.values;
  if (fields[id].some(({choices,url,max},i) => choices ? !choices.includes(entries[i]) :
    !valid(entries[i],max) || (url && !publicUrl(entries[i])))) return;
  if (id===93 && words(entries[1])!==10 || id===78 && entries[0]===entries[1]) return;
  return {name:data.name.trim(),created:data.created,values:entries.map(v=>v.trim()),season:scope(id)};
}
function control(field) {
  if (field.choices) return select(field.choices);
  return field.max<=90 || field.url ? input({type:field.url?'url':'text',maxlength:field.max,dir:'auto'}) : textbox('',field.max);
}
function playback(root, text, dispose) {
  const player = el('audio',{controls:true,hidden:true});
  const status = live();
  const file = input({type:'file',accept:'audio/*'});
  let recording;
  const stop = () => {
    if (window.speechSynthesis?.speaking) speechSynthesis.cancel();
    window.RavenArchiveAudio?.hold('club-reading',false);
    player.pause();
  };
  file.onchange = () => {
    if (!file.files.length) return;
    stop();
    if (recording) URL.revokeObjectURL(recording);
    player.src = recording = URL.createObjectURL(file.files[0]);
    player.hidden = false;
  };
  const speak = button('قراءة تجريبية',() => {
    stop();
    const voice = window.speechSynthesis?.getVoices().find(v => v.localService && /^ar\b/i.test(v.lang));
    if (!voice) { status.textContent = 'لا يوجد صوت عربي محلي هنا. اقرأ النص بصوتك أو حمّل تسجيلًا من جهازك.'; return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.pitch = .78;
    utterance.rate = .86;
    window.RavenArchiveAudio?.hold('club-reading',true);
    utterance.onend = utterance.onerror = () => window.RavenArchiveAudio?.hold('club-reading',false);
    speechSynthesis.speak(utterance);
  });
  dispose.push(() => {stop(); if(recording) URL.revokeObjectURL(recording);});
  root.append(row(speak,button('إيقاف',stop)),status,
    details('تشغيل تسجيل رايفن من جهازك',label('ملف صوتي مؤقت',file),player));
}

// Shared editorial desk. All sessions start empty. Publishing is an explicit human step.
export function desk(id, dispose) {
  const key = queue(id);
  const title = programs[id-76].title;
  const max = limits[id] || Infinity;
  const wrap = el('div',{class:'rclub-stack'});
  const alias = input({maxlength:32,placeholder:'لقب من اختيارك'});
  const inputs = fields[id].map(control);
  const form = el('form',{class:'rclub-stack'},label('اسم مستعار',alias),inputs.map((f,i)=>label(fields[id][i].name,f)));
  const response = live(), results = el('div',{class:'rclub-stack'}), pending = el('div',{class:'rclub-stack'});
  const submit = el('button',{type:'submit',class:'rclub-primary'},'حفظ للمراجعة');
  const downloadOne = button('تنزيل مشاركتي',()=>exportEntries([latest]));
  downloadOne.hidden = true;
  let latest, records = read(key,[]), ended = id===86 && read('predictions-locked',false);
  const save = () => {write(key,records); render();};
  const exportEntries = items => download('raven-'+id+'.json',JSON.stringify({
    version:1,program:id,entries:items.map(({name,created,season,values})=>({name,created,season,values}))
  },null,2),'application/json');
  function insert(item) {
    if (!item || records.length>=150 || ended || records.some(r=>uid(r)===uid(item))) return false;
    if ([77,82].includes(id) && records.some(r=>r.name.toLowerCase()===item.name.toLowerCase() && r.season===item.season)) return false;
    records.push(item);
    return true;
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (id===77 && !wins().has(3)) {response.textContent='أكمل لغز الأسبوع على هذا الجهاز أولًا.'; return;}
    const item = clean(id,{name:alias.value,values:inputs.map(f=>f.value),created:Date.now(),season:scope(id)});
    if (!item) {
      response.textContent = id===93 ? 'أكمل الاسم ورسالة من عشر كلمات بالضبط.' :
        id===78 ? 'أدخل اسمك ورابطين مختلفين يبدأ كل منهما بـ https وتوضيحًا للفرق.' : 'أكمل جميع الحقول. الروابط تحتاج إلى عنوان https صالح.';
      return;
    }
    if (!insert(item)) {response.textContent='سبق إدراج هذه المشاركة أو اللقب، أو امتلأ السجل. راجع قائمة الانتظار.'; return;}
    latest=item;
    save();
    form.reset();
    if (id===93) inputs[1].dispatchEvent(new Event('input'));
    response.textContent='حُفظت محليًا. نزّل ملفك وأرسله بنفسك إذا رغبت في المشاركة.';
    downloadOne.hidden=false;
  };
  if (id===93) {
    const count = stamp('0 / 10');
    inputs[1].oninput=()=>{ count.textContent=words(inputs[1].value)+' / 10'; };
    form.append(count,note('القراءة التجريبية تستخدم صوت جهازك إن توفّر. أضف تسجيل رايفن الأصلي يدويًا وقت العرض.'));
  }
  if (id===88) {
    inputs[1].dir='ltr';
    form.prepend(button('استخدام مثال للتمرين',()=>{inputs[0].value='على الطاولة ظرف مغلق. لا يظهر اسم المرسل في اللقطة.';}));
  }
  form.append(row(submit,downloadOne),response);
  const actions = el('div',{class:'rclub-stack'});
  if (id===86) {
    const lock = button('',()=>{ended=!ended;write('predictions-locked',ended);render();});
    actions.append(lock);
  }
  if (id===87) actions.append(button('استيراد توقعات النهاية من هذا الجهاز',()=>{
    let n=0;
    for (const candidate of read(queue(86),[])) if(insert(clean(id,candidate))) n++;
    save();
    report.textContent=n?'أضيفت للمراجعة · '+n:'لا توجد توقعات جديدة.';
  }));
  const uploader=input({type:'file',accept:'.json,application/json'});
  const report=live();
  uploader.onchange=async()=>{
    const file=uploader.files[0];
    uploader.value='';
    if (!file) return;
    try {
      if (file.size>400000) throw new Error();
      const data=JSON.parse(await file.text());
      if (data.version!==1 || data.program!==id || !Array.isArray(data.entries) || data.entries.length>150) throw new Error();
      let n=0;
      for (const entry of data.entries) if (insert(clean(id,entry))) n++;
      save();
      report.textContent='جديد للمراجعة · '+n+'، مستبعد أو مكرر · '+(data.entries.length-n);
    } catch {report.textContent='تعذّر فتح الملف. اختر ملف JSON لهذا النشاط بحجم لا يتجاوز 400 كيلوبايت.';}
  };
  const editor = details('مكتب التنسيق والمراجعة',
    note('راجع الأسماء والحقوق والمصادر قبل الاختيار. هذا السجل محلي. الملفات المستوردة تنتظر موافقتك ولا تفتح أي روابط تلقائيًا.'),
    actions,label('استيراد ملف مشاركات',uploader),report,pending);
  const open = panel('شارك باسم مستعار',form,
    details('كيف تصل مشاركتي؟',note('لا يُرفع شيء تلقائيًا. شارك موادك المسموح بها فقط. أرسل الملف الذي نزّلته عبر قناة رايفن المتاحة ليتمكّن المنسّق من مراجعته.'),contact()));
  const display = panel(titles[id],results);
  wrap.append(open,display,editor);
  const playbackCleanup=[];
  function clearPlayback(){playbackCleanup.splice(0).forEach(fn=>fn());}
  dispose.push(clearPlayback);
  function render() {
    clearPlayback();
    const all = records.filter(item=>item.season===scope(id));
    const selected = all.filter(item=>item.approved);
    if (id===77) selected.sort((a,b)=>a.created-b.created);
    if (id===82) selected.sort((a,b)=>(b.votes||0)-(a.votes||0));
    if (id===86) {
      actions.firstElementChild.textContent=ended?'إعادة فتح التوقعات':'إغلاق التوقعات لبدء التحكيم';
      submit.disabled=uploader.disabled=ended;
      if (ended) response.textContent='انتهى استقبال التوقعات على هذا الجهاز.';
      else response.textContent='';
    }
    results.replaceChildren();
    if (!selected.length) results.append(note('لا توجد اختيارات معتمدة على هذا الجهاز بعد.'));
    for (const [i,item] of selected.entries()) {
      const heading=(id===77?'المركز '+(i+1)+' · ':'')+item.name+' · '+date(item.created);
      const itemCard=paper(heading,id===88?item.review:id===96?item.review:item.values.join('\n'));
      if (id===88) itemCard.append(note('المحرّر · '+item.editor));
      if (id===86) itemCard.append(note(item.review));
      if (id===77) itemCard.replaceChildren(stamp(heading),line(new Date(item.created).toLocaleTimeString('en-GB')));
      if (id===93) playback(itemCard,item.values[1],playbackCleanup);
      if (id===82) {
        const adjust = delta => {item.votes=Math.max(0,(item.votes||0)+delta);save();};
        itemCard.append(row(stamp((item.votes||0)+' صوت'),button('إضافة صوت',()=>adjust(1)),button('تراجع',()=>adjust(-1))));
      }
      results.append(itemCard);
    }
    if (selected.length) {
      const printable = () => [title,...selected.map(r=>id===77 ? r.name+' · '+timestamp(r.created) :
        id===96 ? 'الوسام · '+r.name+'\n'+r.review : describe(id,r)+(id===82?'\nالأصوات · '+(r.votes||0):''))].join('\n\n');
      results.append(row(copy(printable,'نسخ الاختيارات'),button('تنزيل الملف النصي',()=>download('raven-selection-'+id+'.txt',printable()))));
    }
    pending.replaceChildren();
    if (records.length) pending.append(button('تصدير جميع المشاركات دون الاعتماد',()=>exportEntries(records)));
    pending.append(stamp('بانتظار المراجعة · '+(all.length-selected.length)));
    for (const item of records.slice().sort((a,b)=>a.created-b.created)) {
      const current = item.season===scope(id);
      const card=paper(current ? (item.approved?'معتمد':'قيد المراجعة') : 'من الأرشيف',describe(id,item));
      const decision = row();
      if (current && !item.approved) {
        const revision = textbox('',650);
        const editorName=input({maxlength:32});
        if (review[id]) card.append(label(review[id],revision));
        if (id===88) {
          revision.dir='ltr';
          revision.value=item.values[1];
          card.append(label('اسم المحرّر المستعار',editorName));
        }
        const error=live();
        const approve=button(id===96?'تأكيد التصحيح ومنح الوسام':'اعتماد محلي',()=>{
          if (selected.length>=max) {error.textContent='اكتمل العدد. ألغِ اختيارًا أولًا.';return;}
          if (review[id] && !revision.value.trim() || id===88 && !editorName.value.trim()) {error.textContent='أكمل المراجعة أولًا.';return;}
          if (id===86 && !ended) {error.textContent='أغلق التوقعات أولًا.';return;}
          if (review[id]) item.review=revision.value.trim();
          if (id===88) item.editor=editorName.value.trim();
          item.approved=true;
          save();
        },'rclub-primary');
        decision.append(approve);
        card.append(error);
      } else if (item.approved) decision.append(button('إلغاء الاعتماد',()=>{item.approved=false;save();}));
      decision.append(button('تنزيل المشاركة',()=>exportEntries([item])),
        button('حذف',()=>{if(!confirm('حذف هذه المشاركة من جهازك؟')) return;
          if(item===latest) downloadOne.hidden=true;
          records=records.filter(r=>r!==item);save();}));
      card.append(decision);
      pending.append(card);
    }
  }
  render();
  return wrap;
}
