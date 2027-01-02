// مرسى الرماد · Ash Harbor — original psychological-horror game for RAVEN Late Night.
// Vanilla JS + Canvas 2D. All audio is synthesized with WebAudio. Saves use localStorage only.
const SAVE_KEY = 'raven.late-night.v1.ash-harbor';
// Resolve assets relative to this module, including on project Pages URLs.
function artUrl(name) {
  return new URL(name === 'title' ? '../assets/photo/ash-harbor.webp' : './art/' + name + '.webp', import.meta.url).href;
}
const W = 1600, H = 900, FLOOR = 790;

const S = {
  ar: {
    title: 'مرسى الرماد', en: 'Ash Harbor',
    tagline: 'الضباب لا ينسى من تركته خلفك.',
    warnTitle: 'تنبيه قبل الدخول',
    warn: 'هذه لعبة رعب نفسي. فيها ظلام وضباب وأصوات مزعجة ومطاردة وتوتر، وقصة تدور حول الذنب والفقد. لا يوجد دم ولا مشاهد عنف مصوّرة. تقدر توقف اللعبة في أي وقت، وتقدر تخفف المؤثرات المفاجئة من الإعدادات.',
    warnOk: 'فهمت، تابع',
    start: 'ابدأ من جديد', cont: 'تابع من آخر حفظ', settings: 'الإعدادات', chapters: 'الفصول',
    introSkip: 'تخطَّ المقدمة',
    controls: 'الحركة: WASD أو الأسهم · تفاعل: E أو مسافة · المصباح: F · اختبئ: C · إيقاف: Esc',
    controlsTouch: 'حرّك العصا يسارًا ويمينًا، واستخدم أزرار التفاعل والمصباح والاختباء.',
    saveNote: 'الحفظ: محفوظ محليًا في هذا المتصفح على هذا الجهاز فقط.',
    lang: 'English', pause: 'إيقاف', resume: 'متابعة', journal: 'الدفتر', quit: 'القائمة الرئيسية',
    sound: 'الصوت', on: 'مشغّل', off: 'مطفأ', reduce: 'تخفيف المؤثرات المفاجئة', motion: 'تقليل الحركة',
    interact: 'تفاعل', light: 'المصباح', hide: 'اختبئ', leave: 'اخرج',
    close: 'أغلق', back: 'رجوع',
    radio: 'الراديو',
    saved: 'تم الحفظ محليًا في هذا المتصفح على هذا الجهاز فقط.',
    caught: 'أمسكت بك البرودة… تستيقظ حيث كنت قبل قليل.',
    hidden: 'أنت مختبئ. لا تتحرك حتى يبتعد.',
    stealth: 'إذا اقترب الظل، أطفئ المصباح واثبت مكانك حتى يمر. تقدر تختبئ عند العلامات الخضراء.',
    still: 'المصباح مطفأ. اثبت حتى يمر الظل ويخفّ التشويش.',
    safe: 'ابتعد الظل. تقدر تتحرك الآن.',
    near: 'الظل قريب. أطفئ المصباح واثبت مكانك.',
    walk: 'اتجه يمينًا نحو اللمعة الأولى. تفاعل معها لالتقاط ما على الطريق.',
    locked: 'البوابة مقفلة بقفل ذي ثلاثة أرقام.',
    needCode: 'أدخل الرمز', open: 'افتح', wrong: 'القفل لا يتحرك.',
    exitRight: 'تابع', exitLeft: 'ارجع',
    chapterEnd: 'نهاية الفصل', nextChapter: 'الفصل التالي',
    endingsTitle: 'النهايات التي رأيتها',
    journalEmpty: 'الدفتر فارغ حتى الآن.',
    items: 'ما تحمله',
    choose: 'اختر',
    playTape: 'استمع',
    musicHint: 'أدر كل أسطوانة حتى يظهر الرمز الصحيح.',
    clockHint: 'حرّك العقارب.',
    hour: 'الساعة', minute: 'الدقائق',
    check: 'تحقق',
    theEnd: 'النهاية',
    replay: 'العب مرة أخرى',
    chapterLocked: 'أكمل الفصل السابق لفتحه.',
  },
  en: {
    title: 'Ash Harbor', en: 'مرسى الرماد',
    tagline: 'The fog remembers who you left behind.',
    warnTitle: 'Before you enter',
    warn: 'This is a psychological horror game. It contains darkness, fog, unsettling sounds, pursuit and tension, and a story about guilt and loss. There is no gore and no depicted violence. You can pause at any time, and you can reduce sudden effects in Settings.',
    warnOk: 'I understand, continue',
    start: 'New game', cont: 'Continue from last save', settings: 'Settings', chapters: 'Chapters',
    introSkip: 'Skip intro',
    controls: 'Move: WASD or arrows · Interact: E or Space · Flashlight: F · Hide: C · Pause: Esc',
    controlsTouch: 'Move the stick left or right, and use the interact, flashlight and hide buttons.',
    saveNote: 'Saving: saved locally in this browser on this device only.',
    lang: 'العربية', pause: 'Pause', resume: 'Resume', journal: 'Journal', quit: 'Main menu',
    sound: 'Sound', on: 'On', off: 'Off', reduce: 'Reduce sudden effects', motion: 'Reduce motion',
    interact: 'Interact', light: 'Light', hide: 'Hide', leave: 'Leave',
    close: 'Close', back: 'Back',
    radio: 'Radio',
    saved: 'Saved locally in this browser on this device only.',
    caught: 'The cold takes you… you wake where you stood a moment ago.',
    hidden: 'You are hidden. Stay still until it passes.',
    stealth: 'When a shadow approaches, switch off the light and stand still until it passes. Green markers offer cover.',
    still: 'Light off. Stand still until the shadow passes and the static fades.',
    safe: 'The shadow has passed. You can move now.',
    near: 'A shadow is close. Switch off the light and stand still.',
    walk: 'Move right to the first glint. Interact to pick up what is on the road.',
    locked: 'The gate is locked with a three-digit padlock.',
    needCode: 'Enter the code', open: 'Open', wrong: 'The lock does not move.',
    exitRight: 'Go on', exitLeft: 'Back',
    chapterEnd: 'End of chapter', nextChapter: 'Next chapter',
    endingsTitle: 'Endings seen',
    journalEmpty: 'The journal is empty so far.',
    items: 'Carried',
    choose: 'Choose',
    playTape: 'Listen',
    musicHint: 'Turn each cylinder until the right symbol shows.',
    clockHint: 'Move the hands.',
    hour: 'Hour', minute: 'Minutes',
    check: 'Check',
    theEnd: 'Ending',
    replay: 'Play again',
    chapterLocked: 'Finish the previous chapter to unlock.',
  }
};

// ---------- story content ----------
const NOTES = {
  letter: { kind:'note', ar:['الرسالة', 'سلمى،\nإن وصلك هذا الظرف فأنت عدت.\nلا تصدقي أن آدم ضاع في البحر. البحر لم يأخذه.\nأنا تركته.\n— س'], en:['The letter','Salma,\nIf this envelope reached you, you came back.\nDo not believe Adam was lost to the sea. The sea did not take him.\nI left him.\n— S'] },
  receipt: { kind:'note', ar:['إيصال المحطة', 'محطة مرسى الرماد — تذكرة واحدة للكبار.\nالساعة 9:40 مساءً.\nكتب أحدهم على الظهر بالقلم: «الرقم الأول هو عدد التذاكر. تذكرة واحدة.»'], en:['Station receipt','Ash Harbor station — one adult ticket.\n9:40 PM.\nSomeone wrote on the back in pencil: "The first number is the number of tickets. One ticket."'] },
  calendar: { kind:'note', ar:['تقويم المحطة', 'صفحة قديمة. الأيام مشطوبة كلها إلا يومًا واحدًا محاطًا بدائرة سبع مرات.\nوتحته: «الرقم الثاني: كم مرة دار القلم حول ذلك اليوم.»'], en:['Station calendar','An old page. Every day is crossed out except one, circled seven times.\nBelow it: "The second number: how many times the pen went around that day."'] },
  drawing: { kind:'note', ar:['رسمة آدم', 'رسمة طفل: رصيف، ومنارة، وولدان يمسكان بأيديهما.\nأحدهما مرسوم بخط باهت، كأنه مُحي ثم أُعيد.\nفي الزاوية: «سلمى قالت اجلس هنا وارجع لك. أنا جلست.»'], en:['Adam\'s drawing','A child\'s drawing: a pier, a lighthouse, two children holding hands.\nOne of them is drawn faintly, as if erased and drawn again.\nIn the corner: "Salma said sit here and I\'ll come back. I sat."'] },
  map: { kind:'note', ar:['خريطة المدرسة', 'خريطة ممرات المدرسة. على غرفة الموسيقى سهم، وبجانبه ثلاثة رموز بالترتيب:\nالقمر ← الموجة ← الطائر.\nوأسفلها بخط المعلمة: «آدم كان يدير صندوق الموسيقى حتى ينام الجميع.»'], en:['School map','A map of the school corridors. An arrow points to the music room, and beside it three symbols in order:\nMoon → Wave → Bird.\nBelow, in the teacher\'s hand: "Adam would wind the music box until everyone fell asleep."'] },
  tape1: { kind:'tape', ar:['الشريط الأول', '[تشويش] …صوتك يا سلمى.\n[صوت امرأة أصغر] «خمس دقائق يا آدم. أشتري التذكرة وأرجع. لا تتحرك من هنا.»\n[صمت طويل]\n[صوت المرأة نفسها، الآن] …اشتريت تذكرتين. ثم ركبت وحدي.\nلم أرجع.'], en:['Tape one','[static] …your voice, Salma.\n[a younger woman] "Five minutes, Adam. I\'ll buy the ticket and come back. Don\'t move from here."\n[long silence]\n[the same woman, now] …I bought two tickets. Then I boarded alone.\nI never went back.'] },
  tape2: { kind:'tape', ar:['الشريط الثاني', '[صوت طفل] الباب مقفل من الخارج.\nالساعة في البرج دقت ثلاث مرات، ثم عشر دقات صغيرة. انتظرت بعدها كثيرًا.\n[المرأة] لم يكن الباب مقفلًا يا آدم. أنا… أنا لم أرد أن أسمعك تنادي.'], en:['Tape two','[a child] The door is locked from outside.\nThe tower clock struck three times, then ten small strokes. I waited a long time after that.\n[the woman] The door was not locked, Adam. I… I did not want to hear you calling.'] },
  clinic: { kind:'note', ar:['ملف العيادة', 'المريضة: س. ر.\nالشكوى: تسمع راديو لا يملكه أحد.\nملاحظة الطبيب: تقول إن أخاها ينتظرها، وإنها تخاف أن تجده ما زال ينتظر.\nفي الهامش، بخطها: «الرقم الثالث على جدار الرصيف. كم خطوة بين المقعد والعمود؟»'], en:['Clinic file','Patient: S. R.\nComplaint: hears a radio that belongs to no one.\nDoctor\'s note: she says her brother is waiting for her, and she is afraid she will find him still waiting.\nIn the margin, in her hand: "The third number is on the pier wall. How many steps between the bench and the post?"'] },
  confession: { kind:'note', ar:['الاعتراف', 'لم أضع في الحقيبة إلا معطفي.\nقلت لأمي إن الضباب أخذه.\nكل ليلة بعدها كنت أسمع الراديو يقول اسمي بصوته.\nإن كنت تقرئين هذا، فأنت أنا. وهذه المرة لا تركبي وحدك.'], en:['The confession','I packed nothing but my coat.\nI told my mother the fog took him.\nEvery night after that I heard the radio say my name in his voice.\nIf you are reading this, you are me. This time, do not board alone.'] },
};
const ITEM_NAMES = {
  shoe: ['الحذاء الأحمر الصغير', 'The small red shoe'],
  radio: ['راديو الجيب', 'Pocket radio'],
  key: ['مفتاح غرفة الموسيقى', 'Music room key'],
};
const CHAPTERS = [
  { ar:['الفصل الأول', 'الطريق إلى الرصيف'], en:['Chapter One', 'The Road to the Pier'], card:'ch1' },
  { ar:['الفصل الثاني', 'المدرسة التي تنام'], en:['Chapter Two', 'The Sleeping School'], card:'ch2' },
  { ar:['الفصل الثالث', 'حيث يتوقف الوقت'], en:['Chapter Three', 'Where Time Stops'], card:'ch3' },
];
const ENDINGS = {
  dawn: { ar:['الفجر', 'وضعت الحذاء الأحمر على المقعد، وجلست بجانبه حتى انقشع الضباب.\nلم يأتِ أحد. لكن الراديو، لأول مرة منذ اثني عشر عامًا، صمت.\nقلت اسمه بصوت عالٍ. وهذه المرة لم تهربي.'], en:['Dawn','You set the small red shoe on the bench and sat beside it until the fog lifted.\nNo one came. But the radio, for the first time in twelve years, went silent.\nYou said his name aloud. And this time, you did not run.'] },
  stay: { ar:['الانتظار', 'جلست على المقعد كما طلبت منه أن يجلس.\nمرّ الليل، ثم ليل آخر.\nفي الصباح وجد الصيادون حذاءً أحمر صغيرًا على الرصيف، وراديو جيب ما زال يعمل.\nومن بعيد، كان صوت امرأة يقول: «خمس دقائق… وأرجع.»'], en:['The Waiting','You sat on the bench, as you once told him to sit.\nThe night passed, and then another.\nIn the morning the fishermen found a small red shoe on the pier, and a pocket radio still playing.\nFar off, a woman\'s voice said: "Five minutes… and I\'ll come back."'] },
  echo: { ar:['الصدى', 'تبعت الصوت في الضباب، بعيدًا عن الرصيف.\nكان صوتك أنت، في السابعة عشرة، تنادين طفلًا لا يجيب.\nوحين التفتِّ، لم يكن خلفك طريق.\nالبلدة الآن تعرف اسمك. وهي تناديه كل ليلة.'], en:['The Echo','You followed the voice into the fog, away from the pier.\nIt was your own voice, at seventeen, calling a child who did not answer.\nWhen you turned around, there was no road behind you.\nThe town knows your name now. And it calls it every night.'] },
};

// rooms: exits at edges; spots are interactables
const ROOMS = {
  road: { chapter:0, art:'road', name:['الطريق الرئيسي','Main street'],
    exits:[{side:'right', to:'station', spawn:120}],
    spots:[
      {id:'shoe', x:520, type:'item', item:'shoe'},
      {id:'letter', x:900, type:'note', note:'letter'},
      {id:'radio', x:1240, type:'item', item:'radio'},
    ], shapes:[], hides:[] },
  station: { chapter:0, art:'station', name:['غرفة انتظار المحطة','Station waiting room'],
    exits:[{side:'left', to:'road', spawn:1480},{side:'right', to:'pier', spawn:120}],
    spots:[
      {id:'receipt', x:420, type:'note', note:'receipt'},
      {id:'calendar', x:820, type:'note', note:'calendar'},
      {id:'bench1', x:1150, type:'hide'},
    ], shapes:[{x:1300, min:600, max:1500, speed:70}], hides:[1150] },
  pier: { chapter:0, art:'pier', name:['الرصيف','The pier'],
    exits:[{side:'left', to:'station', spawn:1480},{side:'right', to:'hall', spawn:140, gate:true}],
    spots:[
      {id:'drawing', x:380, type:'note', note:'drawing'},
      {id:'marks', x:760, type:'marks'},
      {id:'gate', x:1430, type:'gate'},
      {id:'benchp', x:1080, type:'hide'},
    ], shapes:[{x:1200, min:500, max:1500, speed:80}], hides:[1080] },
  hall: { chapter:1, art:'hall', name:['مدخل المدرسة','School hall'],
    exits:[{side:'right', to:'music', spawn:140}],
    spots:[
      {id:'map', x:520, type:'note', note:'map'},
      {id:'key', x:980, type:'item', item:'key'},
      {id:'tape1', x:1280, type:'note', note:'tape1'},
    ], shapes:[{x:1400, min:700, max:1520, speed:75}], hides:[] },
  music: { chapter:1, art:'music', name:['غرفة الموسيقى','Music room'],
    exits:[{side:'left', to:'hall', spawn:1460},{side:'right', to:'clinic', spawn:140, music:true}],
    spots:[
      {id:'box', x:760, type:'music'},
      {id:'tape2', x:1120, type:'note', note:'tape2'},
      {id:'piano', x:380, type:'hide'},
    ], shapes:[{x:1350, min:300, max:1500, speed:85}], hides:[380] },
  clinic: { chapter:2, art:'clinic', name:['العيادة المهجورة','Abandoned clinic'],
    exits:[{side:'left', to:'music', spawn:1460},{side:'right', to:'light', spawn:140}],
    spots:[
      {id:'clinic', x:480, type:'note', note:'clinic'},
      {id:'confession', x:900, type:'note', note:'confession'},
      {id:'bed', x:1250, type:'hide'},
    ], shapes:[{x:1400, min:400, max:1520, speed:90}], hides:[1250] },
  light: { chapter:2, art:'light', name:['غرفة المنارة','Lighthouse lantern room'],
    exits:[{side:'left', to:'clinic', spawn:1460}],
    spots:[
      {id:'clock', x:620, type:'clock'},
      {id:'final', x:1080, type:'final'},
    ], shapes:[], hides:[] },
};
const ROOM_ORDER = ['road','station','pier','hall','music','clinic','light'];

// ---------- state ----------
const prefs = loadPrefs();
{ const q = new URLSearchParams(location.search).get('lang'); if (q==='en' || q==='ar') prefs.lang = q; }
function loadPrefs(){
  const defaults = {lang:'ar', sound:true, reduce:false, motion:matchMedia('(prefers-reduced-motion: reduce)').matches, warn:false};
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY + '.prefs'));
    if (data?.lang === 'en') defaults.lang = 'en';
    for (const key of ['sound', 'reduce', 'motion', 'warn']) {
      if (typeof data?.[key] === 'boolean') defaults[key] = data[key];
    }
  } catch { /* Private browsing can disable storage. */ }
  return defaults;
}
function savePrefs(){ try { localStorage.setItem(SAVE_KEY+'.prefs', JSON.stringify(prefs)); } catch {} }
function t(k){ return S[prefs.lang][k]; }
function L(pair){ return prefs.lang==='en' ? pair[1] : pair[0]; }

function fresh(){
  return { v:1, room:'road', x:160, face:1, chapter:0, other:false, items:[], notes:[], flags:{}, light:true, seenEndings:[], started:false };
}
let G = fresh();
let mode = 'menu'; // menu, intro, chapter, play, panel, pause, ending
let panel = null;

// A failed write still leaves a usable checkpoint in this tab.
let sessionSave = null;
let storageOK = true;
function saveGame(){
  G.started = true;
  const data = JSON.stringify({...G, x:Math.round(G.x), at:Date.now()});
  try {
    localStorage.setItem(SAVE_KEY, data);
    sessionSave = null;
    storageOK = true;
  } catch {
    sessionSave = data;
    storageOK = false;
  }
  return storageOK;
}
function loadGame(){
  try {
    let raw;
    try { raw = sessionSave ?? localStorage.getItem(SAVE_KEY); }
    catch { storageOK = false; return null; }
    const d = JSON.parse(raw);
    if (d?.v !== 1 || !Object.hasOwn(ROOMS, d.room) || d.started === false) return null;
    // Early v1 saves did not always record "started". A valid room is a checkpoint.
    const restored = fresh();
    restored.started = true;
    restored.room = d.room;
    restored.chapter = ROOMS[d.room].chapter;
    if (Number.isFinite(d.x)) restored.x = Math.max(30, Math.min(W - 30, d.x));
    restored.face = d.face === -1 ? -1 : 1;
    restored.other = d.other === true;
    restored.light = d.light !== false;
    for (const key of ['gate','music','clock','ch2','ch3','cliff2']) {
      if (d.flags?.[key] === true) restored.flags[key] = true;
    }
    for (const [key, entries] of [['notes', NOTES], ['items', ITEM_NAMES], ['seenEndings', ENDINGS]]) {
      if (Array.isArray(d[key])) restored[key] = [...new Set(d[key].filter(id => typeof id === 'string' && Object.hasOwn(entries, id)))];
    }
    return restored;
  } catch { return null; }
}
function saveStatus(){
  return storageOK ? t('saveNote') : L(['الحفظ غير متاح على هذا الجهاز. تقدر تكمل في هذا التبويب حتى تعيد تحميله.', 'Storage is unavailable. You can keep playing in this tab until it reloads.']);
}

// ---------- DOM ----------
const canvas = document.getElementById('ah-canvas');
const ctx = canvas.getContext('2d');
const ui = document.getElementById('ah-ui');
const touch = document.getElementById('ah-touch') || document.querySelector('.ah-touch') || el('div','ah-touch');
const live = document.getElementById('ah-live');
const stage = document.getElementById('ah-stage');
const touchMedia = matchMedia('(any-pointer: coarse), (max-width: 600px)');
const wantsTouch = () => touchMedia.matches || navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
let isTouch = wantsTouch();

function updateControls(){
  isTouch = wantsTouch();
  touch.hidden = mode !== 'play' || !isTouch;
  const help = ui.querySelector('.ah-help');
  if (help) help.textContent = t(isTouch ? 'controlsTouch' : 'controls');
  if (mode === 'play') updatePrompt();
}
touchMedia.addEventListener?.('change', resize);

function applyLang(){
  const en = prefs.lang === 'en';
  document.documentElement.lang = prefs.lang;
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  document.title = t('title') + (en ? ' · Late Night · RAVEN' : ' · آخر الليل · RAVEN');
  const heading = document.getElementById('ah-heading');
  if (heading) heading.textContent = t('title');
  const labels = {act:'interact', light:'light', hide:'hide'};
  for (const b of touch.querySelectorAll('[data-touch]')) b.textContent = t(labels[b.dataset.touch]);
  const q = '?lang=' + prefs.lang;
  const links = document.querySelectorAll('.ah-foot a');
  links.forEach((a, i) => {
    a.href = new URL(i ? '../' + q : './' + q + '#catalog', location.href).href;
    a.textContent = i ? L(['العودة إلى RAVEN', 'Back to RAVEN']) : L(['كل تجارب آخر الليل', 'All Late Night experiences']);
  });
}
function changeLanguage(){
  prefs.lang = prefs.lang === 'en' ? 'ar' : 'en';
  const url = new URL(location.href);
  url.searchParams.set('lang', prefs.lang);
  history.replaceState(history.state, '', url);
  savePrefs();
  showMenu();
  document.dispatchEvent(new Event('raven:language'));
}
function say(text){ if (live) live.textContent = text; }
function el(tag, cls, text){ const e = document.createElement(tag); if (cls) e.className = cls; if (text!=null) e.textContent = text; return e; }
function button(label, fn, cls){ const b = el('button', 'ah-btn'+(cls?' '+cls:''), label); b.type='button'; b.addEventListener('click', ()=>{ audio.click(); fn(); }); return b; }

// ---------- assets ----------
const images = {};
let frameDirty = true;
function img(name){
  if (!name) return null;
  if (!images[name]) {
    const image = new Image();
    image.decoding = 'async';
    image.onload = ()=>{ frameDirty = true; };
    image.src = artUrl(name);
    images[name] = image;
  }
  return images[name];
}
function ready(i){ return i && i.complete && i.naturalWidth > 0; }
function preloadChapter(ch){
  const names = new Set();
  for (const id of ROOM_ORDER) if (ROOMS[id].chapter===ch) { names.add(ROOMS[id].art); names.add(ROOMS[id].art + '_other'); }
  if (CHAPTERS[ch]) names.add(CHAPTERS[ch].card);
  names.forEach(img);
}

// ---------- audio ----------
const audio = (()=>{
  let ac=null, master=null, amb=null, staticGain=null, staticFilter=null, started=false;
  function init(){
    if (ac) return;
    try {
      ac = new (window.AudioContext||window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = prefs.sound ? 0.8 : 0; master.connect(ac.destination);
      // ambience: filtered noise wind + low drone
      const len = ac.sampleRate*4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      let last=0; for (let i=0;i<len;i++){ const w = Math.random()*2-1; last = (last + 0.02*w)/1.02; d[i]=last*3.5; }
      const wind = ac.createBufferSource(); wind.buffer=buf; wind.loop=true;
      const wf = ac.createBiquadFilter(); wf.type='lowpass'; wf.frequency.value=380;
      amb = ac.createGain(); amb.gain.value=0.25;
      wind.connect(wf).connect(amb).connect(master); wind.start();
      const drone = ac.createOscillator(); drone.type='sine'; drone.frequency.value=46;
      const dg = ac.createGain(); dg.gain.value=0.08; drone.connect(dg).connect(master); drone.start();
      // radio static
      const nb = ac.createBuffer(1, ac.sampleRate*2, ac.sampleRate), nd = nb.getChannelData(0);
      for (let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
      const ns = ac.createBufferSource(); ns.buffer=nb; ns.loop=true;
      staticFilter = ac.createBiquadFilter(); staticFilter.type='bandpass'; staticFilter.frequency.value=2400; staticFilter.Q.value=0.7;
      staticGain = ac.createGain(); staticGain.gain.value=0;
      ns.connect(staticFilter).connect(staticGain).connect(master); ns.start();
      started=true;
    } catch { ac=null; }
  }
  function resume(){ init(); if (ac && ac.state==='suspended') ac.resume().catch(()=>{}); }
  function setSound(on){ if (master) master.gain.setTargetAtTime(on?0.8:0, ac.currentTime, 0.05); }
  let lastStatic = -1, lastOther = null;
  function setStatic(level, other){
    if (!staticGain || (Math.abs(lastStatic - level) < .01 && other === lastOther)) return;
    lastStatic = level;
    lastOther = other;
    staticGain.gain.setTargetAtTime(Math.min(0.5, level*0.5), ac.currentTime, 0.15);
    staticFilter.frequency.setTargetAtTime(other?1400:2400, ac.currentTime, 0.3);
  }
  function tone(freq, dur, type='sine', vol=0.15, when=0){
    if (!ac || !prefs.sound || document.hidden) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.type=type; o.frequency.value=freq;
    const t0 = ac.currentTime + when; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
    o.connect(g).connect(master); o.start(t0); o.stop(t0+dur+0.05);
  }
  // Variations on Adam’s five-note theme. Keep the score out of the music-box puzzle.
  const themes={
    ch1:[220,329.63,349.23,246.94,220],
    ch2:[196,293.66,311.13,185,146.83],
    ch3:[174.61,261.63,277.18,196,164.81],
    dawn:[220,329.63,369.99,277.18,440,329.63,220],
    stay:[220,329.63,349.23,246.94,233.08,246.94],
    echo:[220,329.63,349.23,246.94,220,196,185],
    memory:[440,659.25,698.46,493.88,440]
  };
  let lastBeat=-Infinity;
  function theme(key){
    if(!prefs.sound||!ac)return;
    const notes=themes[key];
    notes.forEach((f,i)=>{
      const delay=i*.46+(i>2?.29:0);
      tone(f,1.55,'sine',.064,delay);
      tone(f*2.003,.54,'triangle',.013,delay);
      if(i===0||i===notes.length-1)tone(f/2,2,'sine',.061,delay);
    });
  }
  function pulse(distance,still){
    if(!ac||!prefs.sound||prefs.reduce||distance>310||document.hidden)return;
    const urgency=1-Math.max(0,distance)/310;
    if(ac.currentTime-lastBeat>.98-.51*urgency){
      lastBeat=ac.currentTime;
      const g=(.025+.057*urgency)*(still?.76:1);
      tone(86,.21,'triangle',g);
      tone(68,.24,'sine',g,.14);
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(!ac)return;
    if(document.hidden)ac.suspend().catch(()=>{});
    else if(prefs.sound)ac.resume().catch(()=>{});
  });
  return {
    resume, setSound, setStatic, theme, pulse,
    click(){ tone(620, 0.06, 'triangle', 0.05); },
    pickup(){ tone(880, 0.25, 'sine', 0.08); tone(1320, 0.3, 'sine', 0.05, 0.08); },
    wrong(){ tone(110, 0.4, 'sawtooth', 0.06); },
    shift(){ tone(55, 2.2, 'sawtooth', 0.12); tone(58, 2.2, 'sawtooth', 0.1, 0.05); },
    sting(){ tone(180, 0.5, 'square', 0.08); tone(190, 0.5, 'sawtooth', 0.06); },
    musicNote(i){ tone([523, 659, 784, 880][i%4], 0.5, 'sine', 0.1); },
    chime(){ [659, 587, 494, 440].forEach((f,i)=>tone(f, 0.9, 'sine', 0.09, i*0.45)); },
    voice(){ // distant radio voice: formant-like murmur, not speech
      if (!ac) return; for (let i=0;i<6;i++) tone(220 + Math.sin(i)*40, 0.18, 'triangle', 0.05, i*0.2);
    },
    get started(){ return started; }
  };
})();

// ---------- input ----------
const keys = new Set();
let stickX = 0;
addEventListener('keydown', e=>{
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (mode === 'intro' && ['escape','enter',' '].includes(k)) {
    e.preventDefault();
    if (!e.repeat) skipIntro();
    return;
  }
  if (k === 'escape' || k === 'p') {
    if (e.repeat) return;
    if (mode === 'play') pause();
    else if (mode === 'pause') resumeGame();
    else if (mode === 'panel') closePanel();
    return;
  }
  if (mode !== 'play') return;
  // Let Space and Enter activate a focused HUD button normally.
  if (k === ' ' && e.target.closest?.('button, a')) return;
  if (['arrowleft','arrowright','arrowup','arrowdown',' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (e.repeat) return;
  if (k==='e' || k===' ') interact();
  if (k==='f') toggleLight();
  if (k==='c') toggleHide();
  if (k==='j') openJournal();
});
addEventListener('keyup', e=>keys.delete(e.key.toLowerCase()));

const stick = document.getElementById('ah-stick');
const knob = stick?.querySelector('span');
let stickId = null;
function stickMove(e){
  const r = stick.getBoundingClientRect();
  if (!r.width) return;
  const dx = (e.clientX - (r.left + r.width/2)) / (r.width/2);
  stickX = Math.max(-1, Math.min(1, dx));
  if (knob) knob.style.transform = 'translateX(' + stickX * (r.width - knob.offsetWidth) / 2 + 'px)';
}
function releaseStick(){
  stickId = null;
  stickX = 0;
  if (knob) knob.style.transform = '';
}
function releaseInput(){
  contacts.clear();
  keys.clear();
  releaseStick();
}
stick?.addEventListener('pointerdown', e=>{
  if (mode !== 'play' || stickId !== null || e.button !== 0) return;
  stickId = e.pointerId;
  stick.setPointerCapture(stickId);
  stickMove(e);
});
stick?.addEventListener('pointermove', e=>{ if (e.pointerId === stickId) stickMove(e); });
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  stick?.addEventListener(event, e=>{ if (e.pointerId === stickId) releaseStick(); });
}
function useControl(button){
  if (mode !== 'play' || !button) return;
  const action = button.dataset.touch;
  if (action === 'act') interact();
  if (action === 'light') toggleLight();
  if (action === 'hide') toggleHide();
}
// A second finger on a button while dragging the stick may not generate a click.
// Use the contact itself and ignore only the synthetic click for that same tap.
const contacts = new Map();
const lastTouch = new WeakMap();
// A tap can open a dialog directly under the finger. Stop the compatibility
// click before it can land on the new dialog's Close or Confirm button.
if (window.PointerEvent) touch.addEventListener('touchstart', e=>{
  if (e.cancelable && e.target.closest('[data-touch]')) e.preventDefault();
}, {passive:false});
touch.addEventListener('pointerdown', e=>{
  const button = e.target.closest('[data-touch]');
  if (button && e.pointerType === 'touch') contacts.set(e.pointerId, button);
});
touch.addEventListener('pointercancel', e=>contacts.delete(e.pointerId));
touch.addEventListener('pointerup', e=>{
  const button = contacts.get(e.pointerId);
  contacts.delete(e.pointerId);
  if (!button || !button.contains(document.elementFromPoint(e.clientX, e.clientY))) return;
  lastTouch.set(button, e.timeStamp);
  useControl(button);
});
touch.addEventListener('click', e=>{
  const button = e.target.closest('[data-touch]');
  if (button && e.detail && e.timeStamp - lastTouch.get(button) < 700 && e.pointerType !== 'mouse') return;
  useControl(button);
});
addEventListener('blur', releaseInput);
document.addEventListener('visibilitychange', ()=>{
  if (document.hidden && mode === 'play') pause();
});
addEventListener('pagehide', ()=>{
  releaseInput();
  if (G.started && ['play', 'panel', 'pause'].includes(mode)) saveGame();
});

// ---------- game logic ----------
let shapes = [];
let caption = null, captionUntil = 0, captionArt=0;
let fade = 0, fadeDir = 0, fadeCb = null;
let shiftFlash = 0;
let hidden = false;
let caughtCooldown = 0;
let shadowNear = false, shadowPassed = false;
let cam = 0;
let time = 0;

function room(){ return ROOMS[G.room]; }
function artName(){ const r = room(); return G.other ? r.art + '_other' : r.art; }
function spawnShapes(){
  shadowNear = shadowPassed = false;
  shapes = room().shapes.map(s=>({ x:s.x, min:s.min, max:s.max, speed:s.speed, dir:-1, phase:Math.random()*6 }));
}
const objects={letter:11,receipt:4,calendar:5,drawing:6,map:7,tape1:8,tape2:9,clinic:10,confession:11,shoe:12,radio:13,key:14};
const speakers={letter:0,tape1:3,tape2:2,drawing:2,confession:0,clinic:0};
function tile(frame=0,wide=false){
  const columns=wide?3:4;
  const pic=el('span',wide?'ah-still':'ah-face');
  pic.setAttribute('aria-hidden','true');
  pic.dataset.frame=frame;
  pic.style.backgroundPosition=(frame%columns)*100/(columns-1)+'% '+Math.floor(frame/columns)*100/(columns-1)+'%';
  return pic;
}
function setCaption(text, secs=5, frame=G.other?1:0){
  caption=text; captionArt=frame;
  captionUntil=time+secs; say(text);
}
function subtitle(node,text,frame){
  if(!node||(node.textContent===text&&node.dataset.frame===String(frame)))return;
  node.dataset.frame=frame;
  node.replaceChildren();
  if(text)node.append(tile(frame),el('span','ah-words',text));
}
function hasItem(i){ return G.items.includes(i); }

function enterRoom(id, spawn){
  releaseInput();
  G.room = id; G.x = spawn; hidden = false;
  if (id !== 'hall') caption = null;
  cam = cameraTarget();
  G.chapter = room().chapter;
  spawnShapes();
  preloadChapter(G.chapter);
  if (G.chapter+1 < CHAPTERS.length) preloadChapter(G.chapter+1);
  if (id === 'station') setCaption(t('stealth'), 8);
  saveGame();
  updateHud();
}

function nearestSpot(){
  let best=null, bd=110;
  for (const s of room().spots){ const d = Math.abs(s.x - G.x); if (d<bd){ bd=d; best=s; } }
  for (const ex of room().exits){
    const exX = ex.side==='left' ? 40 : W-40;
    const d = Math.abs(exX - G.x);
    if (d < 90 && d < bd){ bd = d; best = { exit: ex }; }
  }
  return best;
}

function interact(){
  if (mode !== 'play' || fadeDir === 1) return;
  if (hidden){ hidden=false; updateHud(); return; }
  const s = nearestSpot(); if (!s) return;
  if (s.exit) return useExit(s.exit);
  if (s.type==='item') {
    if (hasItem(s.item)) return;
    G.items.push(s.item); audio.pickup();
    if (s.item==='shoe') setCaption(L(['حذاء أحمر صغير، مبلل، موضوع في منتصف الطريق. مقاس طفل.','A small red shoe, wet, set in the middle of the road. A child\'s size.']), 6);
    if (s.item==='radio') { setCaption(L(['راديو جيب قديم. يعمل بلا بطارية. ومن بين التشويش… صوت ينادي باسمك.','An old pocket radio. Playing without batteries. And through the static… a voice calling your name.']), 6); audio.voice(); }
    if (s.item==='key') setCaption(L(['مفتاح صغير عليه بطاقة: غرفة الموسيقى.','A small key tagged: music room.']), 5);
    captionArt=objects[s.item];
    saveGame(); updateHud(); return;
  }
  if (s.type==='note') { if (!G.notes.includes(s.note)) G.notes.push(s.note); saveGame(); openNote(s.note); return; }
  if (s.type==='hide') { toggleHide(); return; }
  if (s.type==='marks') { openPanel(marksPanel); return; }
  if (s.type==='gate') { if (G.flags.gate) setCaption(L(['البوابة مفتوحة.','The gate is open.'])); else openPanel(codePanel); return; }
  if (s.type==='music') { if (!hasItem('key')) { setCaption(L(['باب غرفة الموسيقى… لا، الصندوق نفسه مقفل بمفتاح صغير.','The music box itself is locked with a small key.'])); return; } openPanel(musicPanel); return; }
  if (s.type==='clock') { openPanel(clockPanel); return; }
  if (s.type==='final') { finalPanel(); return; }
}
function useExit(ex){
  if (ex.gate && !G.flags.gate){ setCaption(t('locked')); return; }
  if (ex.music && !G.flags.music){ setCaption(L(['الباب خلف صندوق الموسيقى لا يفتح. الصندوق صامت.','The door behind the music box will not open. The box is silent.'])); return; }
  const target = ex.to;
  // story shifts
  doFade(()=>{
    if (G.room==='pier' && target==='hall') { shiftWorld(true); }
    const chapter = ROOMS[target].chapter;
    const flag = 'ch' + (chapter + 1);
    const firstEntry = chapter > G.chapter && !G.flags[flag];
    if (firstEntry) G.flags[flag] = true;
    enterRoom(target, ex.spawn);
    if (firstEntry) showChapter(chapter);
  });
}
function shiftWorld(on){
  G.other = on; audio.shift();
  if (!prefs.reduce && !prefs.motion) shiftFlash = 1;
  setCaption(on ? L(['صفّارة بعيدة. الجدران تصدأ أمام عينيك. هذه البلدة… ليست التي تعرفينها.','A distant siren. The walls rust before your eyes. This town… is not the one you knew.']) : '', 6);
}

function toggleLight(){
  G.light = !G.light;
  audio.click();
  updateHud();
  setCaption(G.light ? t('light') + ' · ' + t('on') : shapes.length ? t('still') : t('light') + ' · ' + t('off'), 3);
}
function toggleHide(){
  if (hidden){ hidden=false; updateHud(); return; }
  const near = room().hides.some(h=>Math.abs(h-G.x)<110);
  if (!near){ setCaption(shapes.length ? t('stealth') : L(['لا يوجد مكان للاختباء هنا.','Nowhere to hide here.']), 5); return; }
  hidden = true; setCaption(t('hidden'), 3,1); updateHud();
}

function caught(){
  if (caughtCooldown>0) return;
  caughtCooldown = 3;
  if (!prefs.reduce && !prefs.motion) shiftFlash = 0.8;
  audio.sting();
  releaseInput();
  doFade(()=>{
    G.x = 160;
    hidden = false;
    shadowNear = shadowPassed = false;
    cam = cameraTarget();
    updateHud();
    setCaption(t('caught') + ' ' + t('stealth'), 7,15);
  });
}

// ---------- fades & chapters ----------
function doFade(cb){ fadeDir = 1; fadeCb = cb; }
function showChapter(ch){
  releaseInput();
  mode = 'chapter';
  preloadChapter(ch);
  img(CHAPTERS[ch].card);
  ui.replaceChildren();
  const scr = el('div','ah-screen');
  scr.dataset.card = CHAPTERS[ch].card;
  const c = CHAPTERS[ch][prefs.lang];
  scr.append(el('p','ah-sub', c[0]), el('h2','ah-chapter', c[1]));
  scr.append(tile(ch,true));
  audio.theme(CHAPTERS[ch].card);
  const lines = chapterIntro[ch][prefs.lang];
  for (const ln of lines) scr.append(el('p','ah-warn', ln));
  scr.append(button(prefs.lang==='en'?'Continue':'تابع', ()=>{
    resumeGame();
    if (ch === 0) setCaption(t('walk'), 7);
    else setCaption(t('stealth'), 7);
  }, 'primary'));
  ui.append(scr);
  touch.hidden = true;
  chapterArt = CHAPTERS[ch].card;
}
let chapterArt = null;
const chapterIntro = [
  { ar:['عدتِ إلى مرسى الرماد بعد اثني عشر عامًا، وفي جيبك رسالة بخط يدك لم تكتبيها.', 'أخوك آدم جلس على الرصيف ينتظرك. وأنت لم ترجعي.'], en:['You returned to Ash Harbor after twelve years, with a letter in your pocket, in your own handwriting, that you never wrote.', 'Your brother Adam sat on the pier waiting for you. And you never came back.'] },
  { ar:['البوابة انفتحت، وانفتح معها شيء آخر.', 'المدرسة التي كنتما تذهبان إليها ما زالت تحتفظ برسوماته. وبصوتك.'], en:['The gate opened, and something else opened with it.', 'The school you both attended still keeps his drawings. And your voice.'] },
  { ar:['الشريط قال إن الساعة توقفت عند الثالثة وعشر دقائق.', 'المنارة تعرف بقية الحكاية. وأنت تعرفينها أيضًا، لكنك أخفيتها عن نفسك.'], en:['The tape said the clock stopped at three ten.', 'The lighthouse knows the rest of the story. You know it too, but you hid it from yourself.'] },
];

// ---------- UI ----------
let hud = null;
function renderPlay(){
  ui.replaceChildren();
  hud = el('div','ah-hud');
  const left = el('div','ah-chip'); left.id='ah-roomname';
  const right = el('div','ah-hudbtns');
  const radio = el('div','ah-chip ah-radio'); radio.append(el('span',null,t('radio')));
  const meter = el('div','ah-meter'); const fill = el('i'); fill.id='ah-static'; meter.append(fill); radio.append(meter);
  right.append(radio, button(t('journal'), openJournal), button(t('pause'), pause));
  hud.append(left, right);
  ui.append(hud);
  const cap = el('div','ah-caption'); cap.id='ah-caption'; ui.append(cap);
  const memory=tile(4,true);
  memory.id='ah-hide-still'; memory.hidden=true; ui.append(memory);
  const pr = el('div','ah-prompt'); pr.id='ah-prompt'; pr.hidden = true;
  pr.setAttribute('role','status'); ui.append(pr);
  updateControls();
  updateHud();
}
function updateHud(){
  const light = touch.querySelector('[data-touch=light]');
  if (light) light.setAttribute('aria-pressed', String(G.light));
  const hide = touch.querySelector('[data-touch=hide]');
  if (hide) {
    hide.textContent = t(hidden ? 'leave' : 'hide');
    hide.setAttribute('aria-pressed', String(hidden));
  }
  const n = document.getElementById('ah-roomname');
  if (n) n.textContent = L(room().name) + (G.other ? L([' · العالم الآخر',' · the other world']) : '');
}
function updatePrompt(){
  const pr = document.getElementById('ah-prompt');
  if (!pr) return;
  const spot = nearestSpot();
  let label = '';
  if (hidden) label = t('leave');
  else if (spot) {
    if (spot.exit) label = t(spot.exit.side === 'left' ? 'exitLeft' : 'exitRight');
    else if (spot.type === 'hide') label = t('hide');
    else if (spot.type === 'item') label = hasItem(spot.item) ? '' : L(['التقط','Pick up']);
    else if (spot.type === 'note') label = L(['اقرأ','Read']);
    else label = t('interact');
  }
  pr.hidden = mode !== 'play' || !label;
  const text = label && label + (isTouch ? '' : ' (E)');
  if (pr.textContent !== text) pr.textContent = text;
}

function openPanel(builder){
  mode='panel';
  panel = builder;
  releaseInput();
  touch.hidden = true;
  builder();
}
function closePanel(){ mode='play'; panel=null; renderPlay(); }
function card(title){
  ui.querySelectorAll('.ah-panel').forEach(p=>p.remove());
  const p = el('div','ah-panel'); const c = el('div','ah-card');
  if (title) c.append(el('h2',null,title));
  c.setAttribute('role','dialog');
  c.setAttribute('aria-modal','true');
  if (title) c.setAttribute('aria-label', title);
  c.tabIndex = -1;
  p.append(c);
  for (const node of ui.children) node.inert = true;
  ui.append(p);
  c.focus({preventScroll:true});
  return c;
}
function openNote(id){
  openPanel(()=>{
    const n = NOTES[id]; const [title, text] = n[prefs.lang];
    const c = card(title);
    const head=el('div','ah-contact');
    head.append(tile(objects[id]));
    if(speakers[id]!==undefined)head.append(tile(speakers[id]));
    c.append(head);
    if(n.kind==='tape')audio.voice();
    c.append(el('div', 'ah-note' + (n.kind==='tape'?' tape':''), text));
    const row = el('div','ah-row'); row.append(button(t('close'), closePanel, 'primary')); c.append(row);
    audio.pickup();
  });
}
function openJournal(){
  if (mode!=='play' && mode!=='pause') return;
  openPanel(()=>{
    const c = card(t('journal'));
    if (G.items.length){
      c.append(el('p','ah-small',t('items')));
      const tools=el('div','ah-objects');
      for(const item of G.items){
        const prop=el('span','ah-object');
        prop.append(tile(objects[item]),el('span',null,L(ITEM_NAMES[item])));
        tools.append(prop);
      }
      c.append(tools);
    }
    if (!G.notes.length) c.append(el('p',null,t('journalEmpty')));
    const list = el('ul','ah-list');
    for (const id of G.notes){
      const li=el('li'), entry=button(NOTES[id][prefs.lang][0],()=>openNote(id));
      entry.prepend(tile(objects[id]));
      li.append(entry);
      list.append(li);
    }
    c.append(list);
    c.append(el('p','ah-small', saveStatus()));
    const row = el('div','ah-row'); row.append(button(t('close'), closePanel, 'primary')); c.append(row);
  });
}
function pause(){
  if (mode!=='play') return;
  mode='pause'; releaseInput(); touch.hidden = true;
  saveGame();
  const c = card(t('pause'));
  const list = el('div','ah-opts');
  list.append(button(t('resume'), resumeGame, 'primary'), button(t('journal'), openJournal), button(t('settings'), ()=>showSettings(pause)), button(t('quit'), showMenu));
  c.append(list, el('p','ah-small', saveStatus()));
}
function resumeGame(){ mode='play'; renderPlay(); }

function marksPanel(){
  const c = card(L(['جدار الرصيف','The pier wall']));
  const marks = el('div','ah-code');
  const txt = L(['خطوط محفورة في الخشب بين المقعد والعمود:','Scratches carved in the wood between the bench and the post:']);
  c.append(el('p',null,txt));
  const row = el('p',null,'| | | |'); row.style.fontSize='2.2rem'; row.style.letterSpacing='.3em'; row.style.textAlign='center'; row.dir='ltr';
  c.append(row, el('p','ah-small', L(['أربعة خطوط. وتحتها كلمة واحدة: «خطوات».','Four lines. And beneath them one word: "steps".'])));
  const r = el('div','ah-row'); r.append(button(t('close'), closePanel, 'primary')); c.append(r);
}

function codePanel(){
  const digits = [0,0,0];
  const c = card(t('needCode'));
  c.append(tile(1,true));
  c.append(el('p','ah-small', t('locked')));
  const wrap = el('div','ah-code');
  digits.forEach((d,i)=>{
    const col = el('div','ah-digit');
    const up = button('▲', ()=>{ digits[i]=(digits[i]+1)%10; val.textContent=digits[i]; });
    const val = el('b',null,String(d));
    const dn = button('▼', ()=>{ digits[i]=(digits[i]+9)%10; val.textContent=digits[i]; });
    col.append(up,val,dn); wrap.append(col);
  });
  const msg = el('p','ah-small',''); msg.style.textAlign='center';
  c.append(wrap, msg);
  const r = el('div','ah-row');
  r.append(button(t('close'), closePanel), button(t('open'), ()=>{
    if (digits.join('')==='174'){
      G.flags.gate = true; saveGame(); audio.pickup(); closePanel();
      setCaption(L(['القفل ينفتح. وخلف البوابة لا يوجد بحر… بل ممر مدرسة.','The lock opens. Beyond the gate there is no sea… but a school corridor.']), 6);
    } else { audio.wrong(); msg.textContent = t('wrong'); }
  }, 'primary'));
  c.append(r);
}

const SYMBOLS = { ar:['الموجة','القمر','الطائر'], en:['Wave','Moon','Bird'] };
function musicPanel(){
  const cur = [0,0,0];
  const c = card(L(['صندوق الموسيقى','The music box']));
  c.append(tile(5,true),el('p','ah-small', t('musicHint')));
  const wrap = el('div','ah-code');
  cur.forEach((d,i)=>{
    const col = el('div','ah-digit');
    const val = el('b','ah-symbol',SYMBOLS[prefs.lang][d]);
    const up = button('↻', ()=>{ cur[i]=(cur[i]+1)%3; val.textContent=SYMBOLS[prefs.lang][cur[i]]; audio.musicNote(cur[i]); });
    col.append(up,val); wrap.append(col);
  });
  const msg = el('p','ah-small',''); msg.style.textAlign='center';
  c.append(wrap,msg);
  const r = el('div','ah-row');
  r.append(button(t('close'), closePanel), button(t('check'), ()=>{
    if (cur.join('')==='102'){
      G.flags.music = true; audio.chime(); closePanel();
      if (!G.notes.includes('tape2')) G.notes.push('tape2');
      setCaption(L(['يعزف الصندوق لحنًا قديمًا. الباب خلفه ينفتح ببطء، وعلى العتبة شريط ثانٍ.','The box plays an old melody. The door behind it opens slowly, and on the threshold lies a second tape.']), 7);
      cliffhanger2();
      saveGame();
    } else { audio.wrong(); msg.textContent = L(['النغمات لا تتآلف.','The notes do not agree.']); }
  }, 'primary'));
  c.append(r);
}
function cliffhanger2(){
  if (G.flags.cliff2) return;
  G.flags.cliff2 = true;
  setTimeout(()=>{ if (mode==='play') { audio.voice(); setCaption(L(['من الراديو: «الباب اللي قفلتيه يا سلمى… انفتح من الداخل.»','From the radio: "The door you locked, Salma… it opened from the inside."']), 7,2); } }, 7500);
}

function clockPanel(){
  let h = 12, m = 0;
  const c = card(L(['ساعة المنارة','The lighthouse clock']));
  c.append(tile(2,true),el('p','ah-small', t('clockHint')));
  const face = el('p',null,'12:00'); face.dir='ltr'; face.style.fontSize='3rem'; face.style.textAlign='center'; face.style.margin='6px 0';
  const upd = ()=>{ face.textContent = String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0'); };
  const wrap = el('div','ah-code');
  const hb = button(t('hour') + ' +', ()=>{ h = h%12+1; upd(); audio.click(); });
  const mb = button(t('minute') + ' +', ()=>{ m = (m+5)%60; upd(); audio.click(); });
  wrap.append(hb, mb);
  const msg = el('p','ah-small',''); msg.style.textAlign='center';
  c.append(face, wrap, msg);
  const r = el('div','ah-row');
  r.append(button(t('close'), closePanel), button(t('check'), ()=>{
    if (h===3 && m===10){
      G.flags.clock = true; audio.chime(); closePanel();
      shiftWorld(false);
      saveGame();
      setCaption(L(['تعود العقارب إلى الحياة. الصدأ ينسحب عن الجدران. وفي وسط الغرفة مقعد خشبي صغير، كأنه مقعد الرصيف.','The hands come back to life. The rust withdraws from the walls. In the middle of the room stands a small wooden bench, like the one on the pier.']), 8);
    } else { audio.wrong(); msg.textContent = L(['الساعة لا تدق.','The clock does not chime.']); }
  }, 'primary'));
  c.append(r);
}

function finalPanel(){
  if (!G.flags.clock){ setCaption(L(['مقعد فارغ. الساعة فوقه متوقفة.','An empty bench. The clock above it has stopped.']), 4); return; }
  openPanel(endingChoices);
}
function endingChoices(){
  const c = card(L(['المقعد','The bench']));
  c.append(tile(3,true));
  audio.theme('memory');
  c.append(el('p',null,L(['على المقعد مكان فارغ بحجم طفل. الراديو يهمس بثلاثة أشياء يمكنك فعلها.','On the bench, an empty space the size of a child. The radio whispers three things you could do.'])));
  const opts = el('div','ah-opts');
  const dawn = button(L(['ضعي الحذاء الأحمر على المقعد وانتظري الفجر','Put the red shoe on the bench and wait for dawn']), ()=>{
    if (!hasItem('shoe')){ setCaption(L(['يداك فارغتان. الحذاء ما زال على الطريق حيث تركته.','Your hands are empty. The shoe is still on the road where you left it.']), 5); closePanel(); return; }
    finish('dawn');
  });
  opts.append(dawn,
    button(L(['اجلسي على المقعد وانتظري، كما طلبتِ منه','Sit on the bench and wait, as you told him to']), ()=>finish('stay')),
    button(L(['اتبعي الصوت الذي يناديك في الضباب','Follow the voice calling you into the fog']), ()=>finish('echo')));
  c.append(opts);
  const r = el('div','ah-row'); r.append(button(t('close'), closePanel)); c.append(r);
}

function finish(id){
  if (!G.seenEndings.includes(id)) G.seenEndings.push(id);
  saveGame();
  mode = 'ending'; touch.hidden = true;
  ui.replaceChildren();
  const scr = el('div','ah-screen solid');
  const [name, text] = ENDINGS[id][prefs.lang];
  audio.theme(id);
  scr.append(tile({dawn:6,stay:7,echo:8}[id],true));
  scr.append(el('p','ah-sub', t('theEnd')), el('h2','ah-chapter', name));
  const p = el('p','ah-warn', text); p.style.whiteSpace='pre-line'; scr.append(p);
  scr.append(el('p','ah-small', t('endingsTitle') + ': ' + G.seenEndings.map(e=>ENDINGS[e][prefs.lang][0]).join(prefs.lang==='en'?', ':'، ')));
  scr.append(el('p','ah-small', saveStatus()));
  const m = el('div','ah-menu'); m.append(button(t('replay'), showMenu, 'primary'));
  scr.append(m);
  ui.append(scr);
  audio.setStatic(0.02);
  endingArt = id;
}
let endingArt = null;

// ---------- menus ----------
function showMenu(){
  mode='menu'; panel=null; touch.hidden = true; endingArt = null;
  releaseInput();
  fade = fadeDir = 0;
  fadeCb = null;
  applyLang();
  ui.replaceChildren();
  if (!prefs.warn) return showWarning();
  const scr = el('div','ah-screen');
  const subtitle = el('p','ah-sub', S[prefs.lang].en);
  subtitle.lang = prefs.lang === 'ar' ? 'en' : 'ar';
  subtitle.dir = subtitle.lang === 'ar' ? 'rtl' : 'ltr';
  scr.append(el('h2','ah-title', t('title')), subtitle, el('p','ah-sub', t('tagline')));
  const m = el('div','ah-menu');
  const saved = loadGame();
  if (saved) m.append(button(t('cont'), ()=>{ G = saved; beginPlay(); }, 'primary'));
  m.append(button(t('start'), newGame, saved ? '' : 'primary'));
  m.append(button(t('chapters'), showChapters), button(t('settings'), ()=>showSettings(showMenu)), button(t('lang'), changeLanguage));
  scr.append(m);
  scr.append(el('p','ah-small ah-help', t(isTouch ? 'controlsTouch' : 'controls')));
  scr.append(el('p','ah-small', saveStatus()));
  if (saved?.seenEndings.length) scr.append(el('p','ah-small', t('endingsTitle') + ': ' + saved.seenEndings.map(e=>ENDINGS[e][prefs.lang][0]).join(prefs.lang==='en'?', ':'، ')));
  ui.append(scr);
}
function showWarning(){
  const scr = el('div','ah-screen solid');
  scr.append(el('h2','ah-chapter', t('warnTitle')), el('p','ah-warn', t('warn')));
  const m = el('div','ah-menu');
  m.append(button(t('warnOk'), ()=>{ prefs.warn = true; savePrefs(); audio.resume(); showMenu(); }, 'primary'));
  m.append(button(t('lang'), changeLanguage));
  scr.append(m); ui.append(scr);
}
function showSettings(backFn){
  mode = mode==='pause' ? 'pause' : 'menu';
  ui.replaceChildren(); touch.hidden = true;
  const scr = el('div','ah-screen solid');
  scr.append(el('h2','ah-chapter', t('settings')));
  const m = el('div','ah-menu');
  const sb = button(t('sound') + ': ' + (prefs.sound?t('on'):t('off')), ()=>{ prefs.sound=!prefs.sound; savePrefs(); audio.setSound(prefs.sound); sb.textContent = t('sound') + ': ' + (prefs.sound?t('on'):t('off')); });
  const rb = button(t('reduce') + ': ' + (prefs.reduce?t('on'):t('off')), ()=>{ prefs.reduce=!prefs.reduce; savePrefs(); rb.textContent = t('reduce') + ': ' + (prefs.reduce?t('on'):t('off')); });
  const mb = button(t('motion') + ': ' + (prefs.motion?t('on'):t('off')), ()=>{ prefs.motion=!prefs.motion; savePrefs(); mb.textContent = t('motion') + ': ' + (prefs.motion?t('on'):t('off')); });
  m.append(sb, rb, mb, button(t('back'), ()=>{ if (backFn===pause){ mode='play'; pause(); } else backFn(); }, 'primary'));
  scr.append(m, el('p','ah-small', saveStatus()));
  ui.append(scr);
}
function showChapters(){
  const saved = loadGame();
  const reached = saved ? Math.max(saved.chapter, saved.flags.ch3?2:saved.flags.ch2?1:0) : 0;
  ui.replaceChildren();
  const scr = el('div','ah-screen solid');
  scr.append(el('h2','ah-chapter', t('chapters')));
  const m = el('div','ah-opts'); m.style.minWidth='min(420px, 90%)';
  CHAPTERS.forEach((c,i)=>{
    const unlocked = i<=reached;
    const b = button(c[prefs.lang][0] + ' · ' + c[prefs.lang][1], ()=>{ if (!unlocked) return; G = fresh(); G.seenEndings = saved ? saved.seenEndings : []; startChapter(i); });
    if (!unlocked){ b.disabled = true; b.title = t('chapterLocked'); b.style.opacity=.5; }
    m.append(b);
  });
  scr.append(m, button(t('back'), showMenu));
  ui.append(scr);
}
function startChapter(i){
  G.chapter = i;
  if (i===0){ G.room='road'; G.x=160; }
  if (i===1){ G.room='hall'; G.x=160; G.other=true; G.flags.ch2=true; G.flags.gate=true; G.items=['shoe','radio']; }
  if (i===2){ G.room='clinic'; G.x=160; G.other=true; G.flags.ch2=true; G.flags.ch3=true; G.flags.gate=true; G.flags.music=true; G.items=['shoe','radio','key']; }
  beginPlay(true);
}
function newGame(){
  const prev = loadGame();
  G = fresh(); if (prev) G.seenEndings = prev.seenEndings || [];
  audio.resume();
  playIntro(()=>beginPlay(true));
}
function beginPlay(withChapter = false){
  releaseInput();
  hidden = false;
  panel = null;
  fade = fadeDir = shiftFlash = 0;
  fadeCb = null;
  caption = null;
  caughtCooldown = 2;
  cam = cameraTarget();
  audio.resume();
  spawnShapes();
  preloadChapter(G.chapter);
  saveGame();
  if (withChapter) showChapter(G.chapter);
  else resumeGame();
}

// ---------- intro video ----------
let introVideo = null, introDone = null, introTimer = 0;
let introStart = 0;
const INTRO_PANELS = ['title','ch1','pier','hall_other','light'];
const INTRO_LEN = 12.8;
function playIntro(done){
  introDone = done;
  mode = 'intro';
  introStart = performance.now();
  INTRO_PANELS.forEach(img);
  ui.replaceChildren();
  const skip = button(t('introSkip'), skipIntro, 'ah-skip');
  skip.classList.add('ah-skip');
  ui.append(skip);
  const cold = el('div','ah-caption'); cold.id='ah-cold'; ui.append(cold);
  const lines = prefs.lang==='en'
    ? [[0.3,'[radio static]'],[2.2,'"Salma? … I\'m still at the pier."'],[6.0,'"You said five minutes."'],[9.5,'"It\'s been twelve years."']]
    : [[0.3,'[تشويش راديو]'],[2.2,'«سلمى؟ … أنا للحين عند الرصيف.»'],[6.0,'«قلتِ خمس دقائق.»'],[9.5,'«صار لي اثنتا عشرة سنة.»']];
  const tick = ()=>{
    if (mode!=='intro') return;
    const sec = (performance.now()-introStart)/1000;
    let cur = '';
    for (const [at, txt] of lines) if (sec>=at) cur = txt;
    subtitle(cold,cur,sec<2.2?13:2);
    if (sec >= INTRO_LEN) { skipIntro(); return; }
    introTimer = requestAnimationFrame(tick);
  };
  tick();
  audio.resume(); audio.voice();
}
function drawIntro(){
  const sec = (performance.now()-introStart)/1000;
  const seg = INTRO_LEN / INTRO_PANELS.length;
  const i = Math.min(INTRO_PANELS.length-1, Math.floor(sec/seg));
  const local = (sec - i*seg) / seg;
  const draw = (name, alpha, k)=>{
    const im = img(name); if (!ready(im) || alpha<=0) return;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const zoom = prefs.motion ? 1.02 : 1.02 + 0.07*k;
    drawCover(im, 0, 0, zoom);
    ctx.restore();
  };
  ctx.fillStyle = '#000'; ctx.fillRect(0,0,vw,vh);
  draw(INTRO_PANELS[i], 1, local);
  const fade = 0.22;
  if (i+1 < INTRO_PANELS.length && local > 1-fade) draw(INTRO_PANELS[i+1], (local-(1-fade))/fade, 0);
  const black = sec < 0.8 ? 1 - sec/0.8 : (sec > INTRO_LEN-0.8 ? (sec-(INTRO_LEN-0.8))/0.8 : 0);
  if (black>0){ ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1,black).toFixed(3) + ')'; ctx.fillRect(0,0,vw,vh); }
}
function skipIntro(){
  if (mode!=='intro') return;
  cancelAnimationFrame(introTimer);
  const done = introDone; introDone = null;
  mode = 'menu';
  if (done) done();
}

// ---------- rendering ----------
let vw = 0, vh = 0, dpr = 1, worldScale = 1;
function fitWorld(){
  // Keep the walking line, clues and room exits above the touch controls.
  const stickSize = innerHeight <= 500 ? 76 : Math.min(114, Math.max(84, vw * .25));
  const controls = isTouch ? stickSize + 28 : 0;
  worldScale = Math.max(.12, Math.min(vh / H, (vh - controls) / FLOOR));
  cam = cameraTarget();
}
function resize(){
  dpr = Math.min(2, window.devicePixelRatio || 1);
  vw = stage.clientWidth; vh = stage.clientHeight;
  updateControls();
  fitWorld();
  frameDirty = true;
  canvas.width = Math.round(vw*dpr); canvas.height = Math.round(vh*dpr);
}
addEventListener('resize', resize);
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
resize();

// fog noise tiles
function noiseTile(size, alpha, blur){
  const c = document.createElement('canvas'); c.width=c.height=size; const g = c.getContext('2d');
  const n = blur ? 16 : 80, cell = size/n;
  for (let y=0;y<n;y++) for (let x=0;x<n;x++){
    const v = Math.random();
    g.fillStyle = 'rgba(200,210,220,' + (v*alpha).toFixed(3) + ')';
    g.fillRect(x*cell, y*cell, cell+1, cell+1);
  }
  if (blur) {
    // Paint past every edge before blurring, so adjacent tiles share their mist.
    const tile = document.createElement('canvas');
    tile.width = tile.height = size;
    const g2 = tile.getContext('2d');
    const margin = blur * 4;
    g2.filter = 'blur(' + blur + 'px)';
    g2.fillStyle = g2.createPattern(c, 'repeat');
    g2.fillRect(-margin, -margin, size + margin * 2, size + margin * 2);
    return tile;
  }
  return c;
}
const fogA = noiseTile(512, 0.55, 18), fogB = noiseTile(512, 0.4, 30);
const grain = noiseTile(160, 0.5, 0);
let fogPA, fogPB, grainP;
function patterns(){ if (!fogPA){ fogPA = ctx.createPattern(fogA,'repeat'); fogPB = ctx.createPattern(fogB,'repeat'); grainP = ctx.createPattern(grain,'repeat'); } }

function drawCover(image, ox=0, oy=0, scale=1){
  const ir = image.naturalWidth / image.naturalHeight, vr = vw / vh;
  let dw, dh;
  if (vr > ir){ dw = vw; dh = vw / ir; } else { dh = vh; dw = vh * ir; }
  dw *= scale; dh *= scale;
  ctx.drawImage(image, (vw-dw)/2 + ox, (vh-dh)/2 + oy, dw, dh);
}

function drawBackground(){
  let image = null;
  if (mode==='menu' || mode==='intro') image = img('title');
  else if (mode==='chapter') image = img(chapterArt) || img('title');
  else if (mode==='ending') image = img('title');
  else image = img(artName());
  ctx.fillStyle = '#03060a'; ctx.fillRect(0,0,vw,vh);
  if (ready(image)){
    // slow drift for menu/chapter
    const drift = prefs.motion ? 0 : Math.sin(time*0.08)*8;
    if (mode==='play' || mode==='panel' || mode==='pause'){
      // pan background with camera
      const ir = image.naturalWidth / image.naturalHeight;
      const dh = Math.max(vh * 1.04, vw / ir), dw = dh * ir;
      const span = Math.max(0, dw - vw);
      const px = -span * (cam / Math.max(1, W - viewWorldW()));
      ctx.drawImage(image, px, (vh-dh)/2, dw, dh);

    } else {
      drawCover(image, drift, 0, 1.05);
    }
  } else {
    const g = ctx.createLinearGradient(0,0,0,vh); g.addColorStop(0,'#0b141d'); g.addColorStop(1,'#020406'); ctx.fillStyle=g; ctx.fillRect(0,0,vw,vh);
  }
  if (G.other && (mode==='play'||mode==='panel'||mode==='pause')){
    ctx.fillStyle = 'rgba(90,40,20,0.16)'; ctx.fillRect(0,0,vw,vh);
  }
}
function viewWorldW(){ return Math.min(W, Math.max(700, W * (vw/vh) / (16/9))); }
function cameraTarget(){
  const width = viewWorldW();
  return Math.max(0, Math.min(W - width, G.x - width / 2));
}
function sx(wx){ return (wx - cam) * (vw / viewWorldW()); }
function sy(wy){ return wy * worldScale; }

// Draw Salma in ground-relative coordinates. Both the flashlight and its beam
// follow the same hand, including when she turns or stops walking.
const figure = {
  hair: new Path2D('M-2 -193 Q-15 -182 -14 -170 Q-21 -172 -23 -182 L-27 -177 Q-27 -188 -18 -202 C-17 -219 -8 -227 5 -225 Q17 -224 19 -212 L14 -207 L4 -198 Z'),
  profile: new Path2D('M3 -217 Q15 -217 17 -211 L17 -207 L21 -202 L18 -201 L17 -195 Q17 -192 9 -193 L8 -183 L-9 -182 L-6 -203 Z'),
  coat: new Path2D('M-13 -185 L7 -188 L17 -169 L19 -153 L14 -133 Q18 -104 30 -70 Q16 -64 0 -67 L-6 -81 L-9 -67 L-36 -72 Q-24 -112 -20 -133 L-24 -160 Q-26 -175 -13 -185 Z'),
  collar: new Path2D('M-23 -188 L10 -184 L17 -188 L12 -169 L5 -165 L-11 -172 Z'),
  arm: new Path2D('M-15 -170 Q-6 -181 3 -167 L9 -140 L36 -147 L40 -134 Q4 -118 -3 -123 Q-9 -126 -15 -160 Z'),
  edge: new Path2D('M-20 -170 Q-21 -175 -13 -181 M-25 -169 L-24 -155 M-20 -132 Q-23 -114 -33 -75 M-15 -207 Q-13 -223 1 -224 M-13 -169 Q-9 -174 -5 -172'),
  seams: new Path2D('M-16 -154 L-10 -132 M-21 -129 L-13 -130 M-12 -122 L-22 -109 M-19 -95 L-23 -75 M0 -127 L4 -88'),
  torch: new Path2D('M30 -148 H50 L56 -151 H62 V-137 H56 L50 -140 H30 Z'),
};
let stride = 0;
function drawPlayer(){
  const s = worldScale, walking = moving && !prefs.motion && !hidden;
  const swing = walking ? Math.cos(stride) : .28;
  const lift = walking ? Math.sin(stride) : 0;
  const bob = walking ? 2.6 * Math.cos(stride * 2) : 0;
  const lit = G.light && !hidden;
  ctx.save();
  ctx.translate(sx(G.x), sy(FLOOR));
  ctx.scale(s*G.face, s);
  ctx.globalAlpha = hidden ? .42 : 1;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.40)';
  ctx.beginPath();
  ctx.ellipse(-12, 0, 63, 5, 0, 0, 2*Math.PI);
  ctx.fill();
  // The rear leg swings forward with the knee bent, while the other boot
  // stays on the floor. The stride advances with distance, not wall time.
  for (const side of [-1, 1]) {
    const rise = Math.max(0, -side * lift);
    const foot = side * 36 * swing - rise * 10;
    const knee = foot * .43 + rise * 31 + 4;
    const y = -8 - rise * 19;
    ctx.fillStyle = side < 0 ? '#030508' : '#080d12';
    ctx.beginPath();
    ctx.moveTo(-14, -107);
    ctx.lineTo(knee - 12, -54);
    ctx.lineTo(foot - 7, y);
    ctx.lineTo(foot + 6, y);
    ctx.lineTo(knee + 10, -53);
    ctx.lineTo(12, -107);
    ctx.fill();
    ctx.save();
    ctx.translate(foot, y);
    ctx.rotate(rise * .27);
    ctx.beginPath();
    ctx.moveTo(-9, -14); ctx.lineTo(6, -14); ctx.lineTo(8, -3);
    ctx.quadraticCurveTo(24, 1, 21, 7); ctx.lineTo(-9, 7);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.translate(0, bob);
  ctx.fillStyle = '#05080c';
  ctx.fill(figure.hair);
  ctx.fillStyle = lit ? '#291f1c' : '#11161b';
  ctx.fill(figure.profile);
  ctx.fillStyle = '#05090e';
  ctx.fill(figure.coat);
  ctx.fillStyle = '#151e28';
  ctx.fill(figure.collar);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#243342';
  ctx.stroke(figure.seams);
  ctx.fillStyle = '#101923';
  ctx.fill(figure.arm);
  ctx.strokeStyle = G.other ? '#735148' : '#485d70';
  ctx.stroke(figure.edge);
  ctx.fillStyle = '#07090e';
  ctx.fill(figure.torch);
  ctx.fillStyle = lit ? '#614632' : '#171e25';
  ctx.fillRect(37, -148, 10, 10);
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(60, -150, 3, 12);
    ctx.strokeStyle = 'rgba(255,205,139,.6)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(17,-207); ctx.lineTo(20,-203); ctx.moveTo(16,-195); ctx.lineTo(11,-194);
    ctx.moveTo(13,-170); ctx.lineTo(17,-162); ctx.moveTo(12,-141); ctx.lineTo(34,-146);
    ctx.moveTo(18,-113); ctx.lineTo(26,-81); ctx.moveTo(48,-148); ctx.lineTo(55,-150);
    ctx.stroke();
  }
  ctx.restore();
  if (lit) drawBeam(sx(G.x) + G.face*62*s, sy(FLOOR) + (bob-144)*s, s);
}

function drawBeam(x, y, s){
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s*G.face,s);
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(0,0,0,0,0,36);
  halo.addColorStop(0, '#fff3c895');
  halo.addColorStop(.23, '#ffdc9230');
  halo.addColorStop(1, '#ffd38400');
  ctx.fillStyle = halo;
  ctx.fillRect(-36,-36,72,72);
  const g = ctx.createLinearGradient(0, 0, 540, 0);
  g.addColorStop(0, 'rgba(255,237,197,.084)');
  g.addColorStop(.43, 'rgba(245,221,177,.034)');
  g.addColorStop(1, 'rgba(231,224,202,0)');
  ctx.fillStyle = g;
  for (const spread of [90,124,153,178,200]) {
    ctx.beginPath();
    ctx.moveTo(0,-5);
    ctx.lineTo(540,118-spread);
    ctx.lineTo(540,118+spread);
    ctx.lineTo(0,5);
    ctx.fill();
  }
  ctx.restore();
}

// A thin rim keeps the patrol visible when the flashlight is off.
const wraith = new Path2D('M-50 -12 Q-35 -56 -43 -153 L-48 -185 L-59 -131 L-61 -91 L-69 -119 L-66 -162 L-61 -203 Q-56 -236 -31 -256 C-33 -290 -18 -308 4 -310 Q26 -301 29 -263 Q49 -253 53 -219 L62 -165 L73 -117 L67 -79 L60 -123 L44 -171 Q47 -89 61 -16 L35 -59 L31 -12 L13 -46 L3 -8 L-15 -51 L-24 -5 L-30 -57 Z');
function drawShapes(){
  const s = worldScale;
  for (const sh of shapes) {
    const x = sx(sh.x), y = sy(FLOOR);
    if (x < -85*s || x > vw + 85*s) continue;
    const near = Math.max(0, 1-Math.abs(G.x-sh.x)/520);
    const sway = prefs.motion ? 0 : Math.sin(time*2 + sh.phase);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.transform(1, 0, .033*sway - sh.dir*.038, 1, 0, 0);
    const mist = ctx.createRadialGradient(0,-210,8,0,-210,148);
    mist.addColorStop(0, G.other ? '#c0664266' : '#8da8b86b');
    mist.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = .2 + near*.8;
    ctx.fillStyle = mist;
    ctx.fillRect(-150,-360,300,300);
    const shadow = ctx.createLinearGradient(0,-245,0,0);
    shadow.addColorStop(0, '#020408');
    shadow.addColorStop(1, 'rgba(2,4,8,.04)');
    ctx.globalAlpha = .82 + near*.18;
    ctx.fillStyle = shadow;
    ctx.fill(wraith);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = G.other ? '#bd806070' : '#99b2c270';
    ctx.beginPath();
    ctx.moveTo(-58, -211); ctx.quadraticCurveTo(-56,-235,-31,-256);
    ctx.bezierCurveTo(-32,-281,-23,-303,1,-309); ctx.stroke();
    ctx.restore();
  }
}

const shoe = new Path2D('M-22 -4 Q-24 -12 -19 -24 L-7 -21 L1 -23 L7 -15 C11 -11 24 -13 23 -4 Q15 1 -22 -4 Z');
const markers = {
  note: new Path2D('M-7 -5 H7 V5 H-7 Z M-7 -5 L0 1 L7 -5'),
  item: new Path2D('M0 -7 L6 0 L0 7 L-6 0 Z'),
  hide: new Path2D('M-7 -5 L0 -7 L7 -5 Q7 4 0 8 Q-7 5 -7 -5 Z'),
  act: new Path2D('M0 -7 V7 M-7 0 H7'),
};
function drawSpots(){
  for (const sp of room().spots){
    if (sp.type==='item' && hasItem(sp.item)) continue;
    const s = worldScale, x = sx(sp.x), y = sy(FLOOR);
    if (x < -32 || x > vw+32) continue;
    const pulse = prefs.motion ? .6 : .5 + .5*Math.sin(time*3 + sp.x);
    const near = Math.abs(G.x-sp.x) < 110;
    const safe = sp.type === 'hide';
    ctx.save();
    ctx.translate(x,y);
    if (sp.id==='shoe'){
      ctx.save();
      const size = Math.max(.33,s);
      ctx.scale(size, size);
      ctx.fillStyle='#1c0d0a';
      ctx.fillRect(-22,-6,44,5);
      ctx.fillStyle='#a12c20';
      ctx.fill(shoe);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle='#efa895';
      ctx.beginPath();
      ctx.moveTo(-17,-23); ctx.lineTo(-7,-21);
      ctx.moveTo(-3,-17); ctx.lineTo(4,-20);
      ctx.moveTo(0,-14); ctx.lineTo(6,-17); ctx.stroke();
      ctx.restore();
    }
    ctx.translate(0, -Math.max(20,60*s));
    const size = Math.max(.77, Math.min(1.12,s)) * (near ? 1.25 : 1);
    ctx.scale(size, size);
    ctx.globalAlpha = near ? 1 : .65 + .28*pulse;
    const light = ctx.createRadialGradient(0,0,3,0,0,26);
    light.addColorStop(0, safe ? '#83e4cb99' : '#ffda8fa6');
    light.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-26,-26,52,52);
    ctx.strokeStyle = safe ? '#9defdc' : '#ffdfa2';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke(markers[sp.type] || markers.act);
    ctx.restore();
  }
  for (const ex of room().exits){
    const x = sx(ex.side==='left'?40:W-40);
    // Room exits are physical directions. Text chevrons mirror in RTL.
    const dir = ex.side === 'left' ? -1 : 1;
    const y = sy(FLOOR) - 120*worldScale;
    const size = Math.max(5,worldScale*10);
    ctx.save();
    ctx.strokeStyle = 'rgba(181,211,228,.7)';
    ctx.lineWidth = Math.max(1.7,worldScale*3);
    ctx.beginPath();
    ctx.moveTo(x-dir*size*.5, y-size);
    ctx.lineTo(x+dir*size*.5, y);
    ctx.lineTo(x-dir*size*.5, y+size);
    ctx.stroke();
    ctx.restore();
  }
}

function drawLight(){
  if (!(mode==='play' || mode==='panel' || mode==='pause')) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(0,0,vw,vh); return;
  }
  const px = sx(G.x), py = sy(FLOOR) - 120 * worldScale;
  const dark = ctx.createRadialGradient(px, py, 10, px, py, Math.max(vw,vh) * (G.light ? 0.95 : 0.5));
  if (G.light){
    dark.addColorStop(0, 'rgba(0,0,0,0)');
    dark.addColorStop(0.18, 'rgba(0,0,0,0.15)');
    dark.addColorStop(0.45, 'rgba(0,0,0,0.78)');
    dark.addColorStop(1, 'rgba(0,0,0,0.96)');
  } else {
    dark.addColorStop(0, 'rgba(0,0,0,0.55)');
    dark.addColorStop(0.3, 'rgba(0,0,0,0.88)');
    dark.addColorStop(1, 'rgba(0,0,0,0.98)');
  }
  ctx.fillStyle = dark; ctx.fillRect(0,0,vw,vh);
}
function drawFog(){
  patterns();
  const m = prefs.motion ? 0 : 1;
  ctx.save();
  ctx.globalAlpha = G.other ? 0.14 : 0.21;
  ctx.translate(-((time*14*m + cam*0.3) % 512), -((time*3*m)%512));
  ctx.fillStyle = fogPA; ctx.fillRect(0,0,vw+512,vh+512);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.translate(-((-time*8*m + cam*0.6) % 512) - 512, 0);
  ctx.fillStyle = fogPB; ctx.fillRect(0,0,vw+1024,vh+512);
  ctx.restore();
}
function drawGrain(){
  if (prefs.motion) return;
  patterns();
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.translate(-Math.random()*160, -Math.random()*160);
  ctx.fillStyle = grainP; ctx.fillRect(0,0,vw+160,vh+160);
  ctx.restore();
  const v = ctx.createRadialGradient(vw/2, vh/2, Math.min(vw,vh)*0.4, vw/2, vh/2, Math.max(vw,vh)*0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)');
  ctx.fillStyle = v; ctx.fillRect(0,0,vw,vh);
}

let moving = false;
function update(dt){
  time += dt;
  if (caughtCooldown>0) caughtCooldown -= dt;
  if (fadeDir===1){ fade += dt*2.2; if (fade>=1){ fade=1; fadeDir=-1; const cb=fadeCb; fadeCb=null; cb && cb(); } }
  else if (fadeDir===-1){ fade -= dt*1.6; if (fade<=0){ fade=0; fadeDir=0; } }
  if (shiftFlash>0) shiftFlash -= dt*1.2;
  if (mode!=='play'){ audio.setStatic(mode==='intro'?0.25:0.05, G.other); return; }
  let dx = 0;
  if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
  if (keys.has('arrowright') || keys.has('d')) dx += 1;
  if (Math.abs(stickX)>0.15) dx += stickX;
  dx = Math.max(-1, Math.min(1, dx));
  if (hidden && dx!==0) { hidden = false; updateHud(); }
  moving = dx!==0 && fadeDir===0;
  if (moving){
    const next = Math.max(30, Math.min(W-30, G.x + dx * 230 * dt));
    stride = (stride + Math.abs(next-G.x) * Math.PI / 80) % (2*Math.PI);
    moving = next !== G.x;
    G.x = next;
    G.face = dx>0 ? 1 : -1;
  }
  // camera
  const target = cameraTarget();
  cam += (target - cam) * (prefs.motion ? 1 : Math.min(1, dt*5));
  // shapes
  let nearest = Infinity;
  for (const sh of shapes){
    const sp = sh.speed * (prefs.reduce ? 0.75 : 1) * dt;
    sh.x += sh.dir * sp;
    if (sh.x > sh.max){ sh.x = sh.max; sh.dir = -1; }
    if (sh.x < sh.min){ sh.x = sh.min; sh.dir = 1; }
    const d = Math.abs(sh.x - G.x);
    nearest = Math.min(nearest, d);
    const reach = G.light ? 46 : 34;
    // Rooms are traversed on one axis. Standing still in darkness lets the
    // patrol pass even in a corridor without a physical hiding spot.
    const concealed = hidden || (!G.light && !moving);
    if (d < reach && fadeDir === 0) {
      if(concealed){
        if(!shadowPassed)setCaption(L(['وقف بجانبك. انتظري حتى تبتعد الخطوات.','It stopped beside you. Wait for the steps to fade.']),3,1);
        shadowPassed=true;
      }
      else caught();
    }
  }
  if (!shadowNear && nearest < 290) {
    shadowNear = true;
    if (fadeDir===0){
      if(G.light&&!hidden)setCaption(t('near'),4,1);
      else setCaption(L(['خطوته الجاية عندك. لا تتحرّكي.','One more step and it’s here. Don’t move.']),4,1);
    }
  }
  if (shadowPassed && nearest > 90) {
    shadowPassed = false;
    setCaption(t('safe'), 3,0);
  }
  if (nearest > 340) shadowNear = false;
  audio.pulse(nearest,hidden||(!G.light&&!moving));
  const level = hasItem('radio') || G.chapter>0 ? (nearest===Infinity ? 0.04 : Math.max(0.04, 1 - nearest/700)) : 0.02;
  audio.setStatic(level, G.other);
  const fill = document.getElementById('ah-static'); if (fill) fill.style.width = Math.round(level*100) + '%';
  // caption
  const cap = document.getElementById('ah-caption');
  const text = caption && time < captionUntil ? caption : '';
  subtitle(cap,text,captionArt);
  const memory=document.getElementById('ah-hide-still');
  if(memory)memory.hidden=!(hidden&&shadowNear&&nearest<200);
  updatePrompt();
}

function render(){
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (mode==='intro') { drawIntro(); drawFog(); drawGrain(); return; }
  drawBackground();
  const inWorld = mode==='play' || mode==='panel' || mode==='pause';
  drawLight();
  if (inWorld){ drawShapes(); drawPlayer(); drawSpots(); }
  drawFog();
  if (shiftFlash>0 && !prefs.reduce && !prefs.motion){ ctx.fillStyle = 'rgba(120,50,20,' + (shiftFlash*0.35).toFixed(3) + ')'; ctx.fillRect(0,0,vw,vh); }
  drawGrain();
  if (fade>0){ ctx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(3) + ')'; ctx.fillRect(0,0,vw,vh); }
}

let last = performance.now(), paintedMode = null;
function loop(now){
  const dt = Math.min(0.05, (now-last)/1000);
  const active = mode === 'play' || mode === 'intro' || fadeDir || shiftFlash > 0;
  // A paused game and a motion-reduced menu don't need a full redraw every frame.
  if (frameDirty || paintedMode !== mode || active || (!prefs.motion && now-last >= 50)) {
    last = now;
    update(dt);
    render();
    paintedMode = mode;
    frameDirty = false;
  }
  requestAnimationFrame(loop);
}

// ---------- debug/test hook ----------
if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) window.__ashHarbor = {
  state: ()=>({ mode, room:G.room, x:G.x, chapter:G.chapter, other:G.other, items:[...G.items], notes:[...G.notes], flags:{...G.flags}, hidden, shapes: shapes.map(s=>Math.round(s.x)), seenEndings:[...G.seenEndings], lang:prefs.lang }),
  start: ()=>{ prefs.warn = true; savePrefs(); newGame(); skipIntro(); mode='play'; renderPlay(); },
  skipIntro,
  goto: (id, x=200)=>{ if (!ROOMS[id]) return false; G.chapter = ROOMS[id].chapter; enterRoom(id, x); mode='play'; renderPlay(); return true; },
  give: (item)=>{ if (!G.items.includes(item)) G.items.push(item); },
  note: (id)=>{ if (!G.notes.includes(id)) G.notes.push(id); },
  flag: (k,v=true)=>{ G.flags[k]=v; },
  setOther: (v)=>{ G.other = !!v; },
  ending: (id)=>{ finish(id); },
  solveGate: ()=>{ G.flags.gate = true; },
  save: saveGame,
  load: ()=>{ const d = loadGame(); if (d){ G = d; beginPlay(); } return !!d; },
  key: SAVE_KEY,
};

img('title');
showMenu();
ui.classList.add('night-bench');
requestAnimationFrame(loop);
