// Public rehearsal stills. Timecodes describe this fictional continuity exercise.
const booth = '../late-night/assets/photo/';
const shots = [
  ['foyer', '22:14:03', booth+'director-cinema.webp', 'شباك التذاكر', 'Ticket window', 'الشباك مضاء في البهو.', 'The ticket window is lit in the foyer.'],
  ['wide', '22:14:05', booth+'echo-last-seat.webp', 'من آخر صف', 'From the back row', 'من خلف المقاعد نرى الستارة الحمراء مسدلة على المنصة.', 'Beyond the seats, the red curtain covers the stage.'],
  ['reel', '22:14:08', booth+'reel-run.webp', 'بكرة في الممر', 'A reel in the aisle', 'تستند البكرة على حافتها بين المقاعد.', 'A reel rests on its rim between the seats.'],
  ['open', '22:14:13', booth+'curtain-party.webp', 'منتصف المنصة', 'Centre stage', 'انفرجت الستارة الحمراء وبان خشب المنصة.', 'The red curtain is parted and the wooden stage is exposed.'],
  ['projector', '22:14:17', booth+'last-minute-auction.webp', 'جهاز العرض', 'The projector', 'بكرتان مركّبتان على جهاز العرض.', 'Two reels are mounted on the projector.'],
  ['lamp', '22:14:21', './assets/lamp.webp', 'مصباح المكتب', 'Desk lamp', 'يضرب ضوء المصباح سطح المكتب الخشبي.', 'The lamp lights the wooden desktop.'],
  ['close', '22:14:26', booth+'curtain-closed.webp', 'عند حافة الخشبة', 'At the stage edge', 'تلتقي طيّات الستارة في الوسط وتحجب المنصة مجددًا.', 'The curtain meets in the middle, hiding the stage again.'],
  ['envelope', '22:14:29', './assets/envelope.webp', 'ظرف على الطاولة', 'Envelope on the table', 'ظرف مغلق مستقر على الطاولة.', 'A sealed envelope rests on the table.']
];
const find = id => shots.find(shot => shot[0] === id);
const span = 30000;
const frameMs = 2000;
const emptyState = () => ({v:1, cut:[], timed:false, remaining:span, phase:'edit'});

export function readCut(value) {
  if (!value || value.v !== 1 || !Array.isArray(value.cut) || value.cut.length > 3 ||
      value.cut.some(id => !find(id)) || new Set(value.cut).size !== value.cut.length) return emptyState();
  const timed = value.timed === true;
  const remaining = timed && Number.isFinite(value.remaining) ? Math.max(0,Math.min(span,value.remaining)) : span;
  const phase = value.cut.length === 3 && ['play','result'].includes(value.phase) ? value.phase : 'edit';
  return {v:1, cut:[...value.cut], timed, remaining, phase,
    frame: Number.isInteger(value.frame) && value.frame >= 0 && value.frame <= 2 ? value.frame : 0,
    frameLeft: Number.isFinite(value.frameLeft) ? Math.min(frameMs,Math.max(0,value.frameLeft)) : frameMs,
    paused: value.paused === true};
}

export function reviewCut(cut) {
  if (cut.length !== 3 || new Set(cut).size !== 3 || cut.some(id => !find(id))) return 'incomplete';
  if (!cut.includes('open')) return 'unseen';
  if (!cut.includes('wide')) return 'before';
  if (!cut.includes('close')) return 'after';
  return cut[0] === 'wide' && cut[1] === 'open' ? 'proved' : 'sequence';
}

const notes = {
  proved:['في ٢٢:١٤:٠٥ حجبت الستارة المنصة. ظهرت الخشبة عند ٢٢:١٤:١٣، ثم اختفت عند ٢٢:١٤:٢٦. فتحت الستارة خلال الفحص.','At 22:14:05 the curtain covered the stage. At 22:14:13 the boards were visible. By 22:14:26 they were hidden again. The curtain opened during the check.'],
  unseen:['لا تظهر الخشبة مكشوفة في نسختك. راجع ما يمكن رؤيته بين طيّات الستارة.','Your cut never shows the exposed stage. Look for what is visible between the curtains.'],
  before:['عرضت المنصة مكشوفة. أضف لقطة من الصالة تبيّن حال الستارة قبلها.','You showed the exposed stage. Add a view from the auditorium that establishes the curtain’s earlier position.'],
  after:['بيّنت كيف انكشفت الخشبة. أي لقطة من الصالة تبيّن ما حدث بعدها؟','You showed how the boards came into view. Which auditorium shot shows what happened afterwards?'],
  sequence:['المشاهد الثلاثة في نسختك، لكن توقيت التسجيل يرجع إلى الوراء. رتّبها لتظهر الحركة كما وقعت.','Your cut contains all three views, but the recording jumps backwards. Put them in time order to show what happened.']
};

export default function cutStrip(ui) {
  const {t, route, root} = ui;
  let previousSave = ui.load(route,null);
  let state = readCut(previousSave);
  let clockStart = null, clockHandle = 0, frameHandle = 0;
  let frameIndex = state.frame || 0, frameLeft = state.frameLeft ?? frameMs, frameStart = null, paused = Boolean(state.paused);
  const section = document.createElement('section');
  section.className = 'report-game cut-strip';
  root.replaceChildren(section);
  const num = n => n.toLocaleString(ui.lang==='ar'?'ar-u-nu-arab':'en');
  const node = (tag,text,cls) => {
    const el=document.createElement(tag);
    if (text != null) el.textContent=text;
    if (cls) el.className=cls;
    return el;
  };
  function button(id,text,act,cls) {
    const b=node('button',text,cls);
    b.type='button'; b.id='strip-'+id;
    b.addEventListener('click',act);
    return b;
  }
  function remaining() {
    return Math.max(0,state.remaining - (clockStart===null ? 0 : performance.now()-clockStart));
  }
  function save() {
    const next = {v:1, cut:[...state.cut], phase:state.phase, timed:state.timed, remaining:remaining()};
    if (state.phase==='play') Object.assign(next,{frame:frameIndex,frameLeft:Math.max(0,frameLeft-(frameStart===null?0:performance.now()-frameStart)),paused});
    ui.save(route,next);previousSave=next;
  }
  function stopClock() {
    state.remaining=remaining();
    clockStart=null;
    clearTimeout(clockHandle);
  }
  function clock() {
    clearTimeout(clockHandle);
    if (!state.timed || state.phase!=='edit' || document.hidden) return;
    if (clockStart===null) clockStart=performance.now();
    const left=remaining();
    const timer=section.querySelector('[data-cut-clock]');
    if (timer) timer.textContent=t('الوقت المتبقي ','Time left ')+num(Math.ceil(left/1000))+t(' ث',' s');
    if (left<=0) {stopClock();save(); render('deadline'); return;}
    clockHandle=setTimeout(clock,Math.min(left,300));
  }
  function stopFrame() {
    clearTimeout(frameHandle);
    if (frameStart!==null) frameLeft=Math.max(0,frameLeft-(performance.now()-frameStart));
    frameStart=null;
  }
  function startFrame() {
    if (state.phase!=='play' || paused || document.hidden || frameStart!==null) return;
    frameStart=performance.now();
    frameHandle=setTimeout(() => {
      frameStart=null;
      if (frameIndex===2) {state.phase='result';save();render('result');}
      else {frameIndex++;frameLeft=frameMs;showFrame();save();startFrame();}
    },frameLeft);
  }
  function still(shot) {
    const image=node('img');
    image.alt='';image.width=480;image.height=270;image.src=shot[2];
    image.addEventListener('error',()=>{image.hidden=true;},{once:true});
    return image;
  }
  function stamp(text) { const el=node('bdi',text,'cut-time');el.dir='ltr';return el; }
  function showFrame() {
    const view=section.querySelector('.strip-screen'), shot=find(state.cut[frameIndex]);
    view.replaceChildren(still(shot));
    const caption=node('figcaption');
    caption.append(stamp(shot[1]),node('strong',t(shot[3],shot[4])),node('span',t(shot[5],shot[6])));
    view.append(caption);
    section.querySelector('.strip-position').textContent=t('لقطة ','Shot ')+num(frameIndex+1)+t(' من ٣',' of 3');
  }
  function play() {
    stopClock();stopFrame();
    state.phase='play';frameIndex=0;frameLeft=frameMs;paused=false;
    save();render('screen-heading');startFrame();
  }
  function restart(timed) {
    stopClock();stopFrame();
    state={...emptyState(),timed};
    save();render('shot-foyer');clock();
  }
  function edit(practice=false) {
    stopFrame();state.phase='edit';
    if (practice) {state.timed=false;state.remaining=span;}
    save();render('shot-'+(state.cut[0]||shots[0][0]));clock();
  }
  function focus(id) { if (id) document.getElementById('strip-'+id)?.focus({preventScroll:id.startsWith('shot-')}); }
  function choose(shot) {
    if (state.timed && remaining()<=0) {stopClock();save();render('deadline');return;}
    const ix=state.cut.indexOf(shot[0]);
    if (ix>=0) state.cut.splice(ix,1);
    else if (state.cut.length<3) state.cut.push(shot[0]);
    else {section.querySelector('.strip-status').textContent=t('اختر لقطة مضافة لحذفها أولًا.','Select a marked shot to remove it first.');return;}
    save();render('shot-'+shot[0]);clock();
  }
  function render(target) {
    section.replaceChildren(node('h1',t('الشريط المقطوع','The Cut Strip')));
    section.append(node('p',t('تقول مراقبة البروفة: «ظلّت ستارة الصالة مسدلة طوال فحص ٢٢:١٤». اختر ثلاث لقطات تحسم ما حدث في الصالة. تُعرض بترتيب اختيارك.','A rehearsal observer wrote, “The auditorium curtain stayed closed during the 22:14 check.” Choose three shots that settle what happened on stage. They screen in the order you pick them.'),'report-lead'));
    if (state.phase==='play') {
      const heading=node('h2',t('مونتاج الصور','Your still montage'));heading.id='strip-screen-heading';heading.tabIndex=-1;
      const position=node('p',null,'strip-position');position.setAttribute('aria-live','off');
      const playPause=button('pause',paused?t('تابع العرض','Resume'):t('إيقاف مؤقت','Pause'),()=>{
        if (paused) {paused=false;startFrame();} else {stopFrame();paused=true;}
        save();
        playPause.textContent=paused?t('تابع العرض','Resume'):t('إيقاف مؤقت','Pause');
      });
      section.append(heading,position,node('figure',null,'strip-screen'),playPause,button('back-edit',t('عدّل النسخة','Edit cut'),()=>edit(state.timed && state.remaining<=0)));
      showFrame();
    } else if (state.phase==='result') {
      const verdict=reviewCut(state.cut), box=node('section',null,'report-result');
      const heading=node('h2',verdict==='proved'?t('اللقطات تناقض التقرير','The cut contradicts the report'):t('راجع تسلسل اللقطات','Review the cut'));
      heading.id='strip-result';heading.tabIndex=-1;
      box.append(heading,node('p',t(...notes[verdict])));
      const sequence=node('ol',null,'strip-outcome');
      for (const id of state.cut) {
        const shot=find(id), entry=node('li');
        entry.append(still(shot),stamp(shot[1]),node('span',t(shot[3],shot[4])));sequence.append(entry);
      }
      box.append(sequence);section.append(box,button('edit',t('عدّل النسخة','Edit cut'),()=>edit(state.timed && state.remaining<=0),'report-action'),button('replay',t('أعد العرض','Replay'),play),button('retry',t('محاولة جديدة','New attempt'),()=>restart(state.timed)));
    } else {
      const expired=state.timed && remaining()<=0;
      const options=node('div',null,'strip-options');
      const practice=button('practice',t('بلا مؤقّت','Untimed'),()=>{
        stopClock();state.timed=false;state.remaining=span;save();render('practice');
      });
      const timed=button('timed',t('تحدٍّ جديد · ٣٠ ثانية','New 30-second challenge'),()=>{
        if (state.timed) return;
        restart(true);
      });
      practice.setAttribute('aria-pressed',String(!state.timed)); timed.setAttribute('aria-pressed',String(state.timed));
      const meter=node('span',state.timed ? num(Math.ceil(remaining()/1000))+t(' ث',' s') : '');
      meter.dataset.cutClock=''; options.append(practice,timed,meter);section.append(options);
      if (expired) {
        const notice=node('h2',t('انتهت الثلاثون ثانية','Thirty seconds are up'));notice.id='strip-deadline';notice.tabIndex=-1;
        section.append(notice,node('p',t('اختياراتك باقية. يمكنك مراجعتها بلا مؤقّت أو بدء تحدٍّ جديد.','Your picks are here. Review them without a timer or start a fresh challenge.')),button('new-timed',t('أعد التحدّي','Restart challenge'),()=>restart(true)));
      }
      const grid=node('div',null,'strip-contact');
      for (const shot of shots) {
        const pos=state.cut.indexOf(shot[0]);
        const title=t(shot[3],shot[4]),desc=t(shot[5],shot[6]);
        const b=button('shot-'+shot[0],null,()=>choose(shot),'strip-shot');
        b.setAttribute('aria-pressed',String(pos>=0));b.disabled=expired;
        const labels=node('span',null,'strip-legend');
        const rank=node('span',pos>=0?t('في النسخة · ','In cut · ')+num(pos+1):'','strip-rank');
        labels.append(stamp(shot[1]),node('strong',title),node('span',desc),rank);
        b.append(still(shot),labels);grid.append(b);
      }
      const count=node('p',t('اللقطات المختارة ','Selected ')+num(state.cut.length)+t(' من ٣',' of 3'),'strip-status');
      count.setAttribute('role','status');
      const assemble=button('play',t('اعرض مونتاجي','Screen my cut'),play,'report-action');assemble.disabled=state.cut.length!==3;
      const bar=node('div',null,'strip-bar');
      bar.append(count,assemble);
      section.append(bar,grid);
    }
    focus(target);
  }
  function suspend() {
    stopClock();stopFrame();
    if ((state.phase==='play' || (state.timed && state.phase==='edit')) && previousSave &&
        JSON.stringify(ui.load(route,null))===JSON.stringify(previousSave)) save();
  }
  function resume() {if (!document.hidden){clock();startFrame();}}
  function visible() {if (document.hidden) suspend();else resume();}
  document.addEventListener('visibilitychange',visible);
  window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',resume);
  ui.onCleanup(()=>{
    suspend();
    document.removeEventListener('visibilitychange',visible);
    window.removeEventListener('pagehide',suspend);window.removeEventListener('pageshow',resume);
  });
  render();if (state.remaining>0) clock();startFrame();
}
