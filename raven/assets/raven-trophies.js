// RAVEN trophies. Based on the owner's notification artwork, catalogue and chime.
// Loaded only on a real milestone. Never inspect saves or patch browser storage.
const MUTE_KEY = 'raven.trophies.muted';

const TIERS = {
  bronze:   { ar: 'برونزي',   en: 'Bronze' },
  silver:   { ar: 'فضي',      en: 'Silver' },
  gold:     { ar: 'ذهبي',     en: 'Gold' },
  platinum: { ar: 'بلاتيني',  en: 'Platinum' }
};

// كتالوج التروفيات الأساسية المرتبطة بأنظمة RAVEN الفعلية
const CATALOG = {
  'arcade-first': {
    tier: 'bronze',
    ar: { title: 'أول خيط', sub: 'أكملت أول لعبة في صالة رايفن' },
    en: { title: 'First Thread', sub: 'Completed your first game in the RAVEN Arcade' }
 },
  'arcade-5': {
    tier: 'silver',
    ar: { title: 'لاعب الليل', sub: 'أكملت ٥ ألعاب في صالة رايفن' },
    en: { title: 'Night Player', sub: 'Completed 5 games in the RAVEN Arcade' }
 },
  'arcade-15': {
    tier: 'gold',
    ar: { title: 'سيد الصالة', sub: 'أكملت ١٥ لعبة في صالة رايفن' },
    en: { title: 'Arcade Master', sub: 'Completed 15 games in the RAVEN Arcade' }
 },
  'arcade-50': {
    tier: 'platinum',
    ar: { title: 'منتصف المئة', sub: 'أكملت ٥٠ لعبة في مكتبة رايفن' },
    en: { title: 'Halfway There', sub: 'Completed 50 games in the RAVEN Library' }
 },
  'arcade-100': {
    tier: 'platinum',
    ar: { title:'أسطورة المئة', sub:'أنهيت ألعاب الصالة المئة' },
    en: { title:'Legend of the Hundred', sub:'Finished all 100 Arcade games' }
  },
  'dispatch-first': {
    tier: 'bronze',
    ar: { title: 'ملف مُغلق', sub: 'أنهيت أول ملف في أرشيف منتصف الليل' },
    en: { title: 'Case Closed', sub: 'Completed your first Midnight Archive file' }
 },
  'dispatch-5': {
    tier: 'silver',
    ar: { title: 'محقق منتصف الليل', sub: 'أنهيت ٥ ملفات في الأرشيف' },
    en: { title: 'Midnight Detective', sub: 'Completed 5 archive files' }
 },
  'dispatch-15': {
    tier: 'gold',
    ar: { title: 'لا يفلت منك أثر', sub: 'أنهيت ١٥ ملفًا في الأرشيف' },
    en: { title: 'No Trace Escapes', sub: 'Completed 15 archive files' }
 },
  'taif-first-clue': {
    tier: 'bronze',
    ar: { title: 'الدليل الأول', sub: 'عثرت على دليل في مكتبة طيف' },
    en: { title: 'First Clue', sub: 'Found a clue at Taif Library' }
 },
  'taif-deep': {
    tier: 'silver',
    ar: { title: 'بين السطور', sub: 'أنهيت الفصل الرابع من مكتبة طيف' },
    en: { title: 'Between the Lines', sub: 'Completed chapter four of Taif Library' }
 },
  'taif-ending': {
    tier: 'platinum',
    ar: { title: 'الاسم المحذوف', sub: 'أنهيت التحقيق في مكتبة طيف' },
    en: { title: 'The Deleted Name', sub: 'Completed the Taif Library investigation' }
 }
};


const scope=document.documentElement.dataset.ravenAwards;
const key='raven.trophies.v1'+(scope ? '.'+scope : '');
const lang=()=>document.documentElement.lang.startsWith('en')?'en':'ar';
const data=Object.create(null);
const valid=id=>typeof id==='string' && /^[a-z][a-z0-9-]{0,63}$/.test(id);
const has=(obj,id)=>Object.hasOwn(obj,id);

function earned(){
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved && typeof saved==='object' && !Array.isArray(saved)){
      for(const [id,value] of Object.entries(saved)){
        if(valid(id) && Number.isFinite(value?.at) && has(TIERS,value.tier)){
          data[id]={at:value.at,tier:value.tier};
        }
      }
    }
  } catch { /* Use this document's store when the browser blocks or limits writes. */ }
  return data;
}

function volume(){
  try {
    const doc=parent.document;
    const muted=doc.querySelector('#music-mute')?.getAttribute('aria-pressed')==='true';
    const control=doc.querySelector('#music-volume');
    return muted ? 0 : control ? Number(control.value) / Number(control.max || 100) : 0.6;
  } catch { return 0; }
}
let quiet;
function isMuted(){
  if (!volume()) return true;
  if (quiet!==undefined) return quiet;
  try { return localStorage.getItem(MUTE_KEY)!=='0'; } catch { return true; }
}
function hush(){
  if(audioCtx) audioCtx.close().catch(()=>{});
  audioCtx=null;
}
addEventListener('storage',event=>{
  if(event.key===MUTE_KEY || event.key==='raven_music_muted_v1' || event.key==='raven_music_volume_v1'){
    quiet=undefined;
    if(isMuted()) hush();
  }
});
document.addEventListener('visibilitychange',()=>{ if(document.hidden) hush(); });
document.addEventListener('playing',hush,true);
let audioCtx = null;
function playTrophySound(tier = 'bronze') {
  if (isMuted() || document.hidden || document.documentElement.hasAttribute('data-quiet')) return;
  if (window.RavenArchiveAudio?.occupied?.() || window.speechSynthesis?.speaking) return;
  if ([...document.querySelectorAll('audio,video')].some(el=>!el.paused && !el.muted && el.volume)) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state !== 'running') {
      // Do not queue a delayed chime when autoplay was blocked.
      audioCtx.close().catch(()=>{});
      audioCtx = null;
      return;
    }
    const now = audioCtx.currentTime + 0.02;

    // نغمات صاعدة متدرجة حسب فئة التروفي
    const chords = {
      bronze:   [880, 1174.66],                     // A5 -> D6
      silver:   [880, 1108.73, 1318.51],            // A5 -> C#6 -> E6
      gold:     [987.77, 1318.51, 1567.98, 1975.53],// B5 -> E6 -> G6 -> B6
      platinum: [1046.5, 1318.51, 1567.98, 2093, 2637] // C6 -> E6 -> G6 -> C7 -> E7
    };
    const notes = chords[tier] || chords.bronze;

    const master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.095 * volume(), now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    master.connect(audioCtx.destination);

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      // نغمة جرسية أساسية (Sine) + بريق معدني علوي (Triangle)
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.45 / (idx * 0.25 + 1), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

      const g2 = audioCtx.createGain();
      g2.gain.value = 0.14;

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(master);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + 1.0);
      osc2.stop(start + 1.0);
    });
  } catch { /* يتجاهل بهدوء إذا منع المتصفح التشغيل التلقائي */ }
}


const style=document.createElement('link');
style.rel='stylesheet';
style.href=new URL('./raven-trophies.css?v=2',import.meta.url).href;
let styled=false;
const loaded=new Promise(resolve=>{
  style.onload=()=>{styled=true;resolve()};
  style.onerror=resolve;
});
document.head.append(style);

let host, timer;
function dismiss(){
  clearTimeout(timer);
  host?.remove();
  host=null;
}
addEventListener('pagehide',()=>{dismiss();hush()});
addEventListener('hashchange',dismiss);
function show(id,tier,title,sub){
  if(!styled || document.hidden || !document.body)return;
  dismiss();
  const language=lang();
  host=document.createElement('div');
  host.className='rvn-trophy-host';
  host.dir=language==='ar'?'rtl':'ltr';
  const toast=document.createElement('div');
  toast.className='rvn-trophy-toast';
  toast.setAttribute('role','status');
  toast.setAttribute('aria-live','polite');
  toast.setAttribute('aria-atomic','true');
  toast.dataset.tier=tier;
  // Only static, authored geometry goes into the template.
  toast.innerHTML='<div class="rvn-trophy-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 4h2a1 1 0 0 1 1 1v2a5 5 0 0 1-4 4.9A6 6 0 0 1 13 15.9V18h3a1 1 0 0 1 1 1v2H7v-2a1 1 0 0 1 1-1h3v-2.1A6 6 0 0 1 7 11.9 5 5 0 0 1 3 7V5a1 1 0 0 1 1-1h2V3h12v1Zm-12 2H5v1a3 3 0 0 0 1.2 2.4A7.6 7.6 0 0 1 6 7V6Zm12 0v1a7.6 7.6 0 0 1-.2 2.4A3 3 0 0 0 19 7V6h-1Z"/></svg></div><div class="rvn-trophy-meta"></div>';
  host.append(toast);
  document.body.append(host);
  const kicker=(language==='ar'?'تروفي جديد · ':'Trophy earned · ')+TIERS[tier][language];
  const meta=toast.lastElementChild;
  for (const [part,text] of Object.entries({kicker,title,sub})){
    if(!text) continue;
    const span=document.createElement('span');
    span.className='rvn-trophy-'+part;
    span.textContent=text;
    meta.append(span);
  }
  // Keep dispatch controls and the answer text visible on phone layouts.
  const bar = document.getElementById('dnav')?.getBoundingClientRect();
  const name = document.querySelector('[data-investigator-edit]')?.getBoundingClientRect();
  const after = Math.max(bar?.bottom || 0,name && name.top < innerHeight*0.28 ? name.bottom : 0);
  if(after>0 && after + host.offsetHeight < innerHeight*0.58){
    host.style.insetBlockStart = Math.ceil(after + 6)+'px';
  }
  playTrophySound(tier);
  requestAnimationFrame(()=>toast.classList.add('is-visible'));
  timer=setTimeout(()=>{
    toast.classList.remove('is-visible');
    timer=setTimeout(dismiss,390);
  },3100);
}

function milestone(id,book) {
  const group=/^game-\d+$/.test(id)?'arcade':/^case-\d+$/.test(id)?'dispatch':'';
  if(!group)return '';
  const entry=group==='arcade'?/^game-\d+$/:/^case-\d+$/;
  const n=Object.keys(book).filter(k=>entry.test(k)).length;
  // Milestones have their own IDs, disjoint from per-game keys.
  const name=group+'-'+(n===1?'first':n);
  return has(CATALOG,name)?name:'';
}

function unlock(id,custom={},grouped=false) {
  if(!valid(id))return false;
  const book=earned();
  if(has(book,id))return false;
  const now=Date.now();
  book[id]={at:now,tier:has(TIERS,custom.tier)?custom.tier:'bronze'};
  const bonus=grouped?milestone(id,book):'';
  const award=has(CATALOG,id)?id:bonus;
  const def=award&&CATALOG[award];
  if(def) book[award]={at:now,tier:def.tier};
  try { localStorage.setItem(key,JSON.stringify(book)); } catch {}
  const copy=def?.[lang()] || (lang()==='en'?{title:custom.titleEn,sub:custom.subEn}:custom);
  const tier=def?.tier || book[id].tier;
  // One notice even when this win also earns a milestone.
  const route=location.href;
  loaded.then(()=>{if(route===location.href)show(id,tier,copy.title || custom.title || id,copy.sub || custom.sub)});
  document.dispatchEvent(new CustomEvent('raven:trophy',{detail:{id,tier,milestone:bonus}}));
  return true;
}

export function grant(event) {
  const {award,title,tier,step}=event;
  if(!valid(award))return false;
  const custom={tier,title:title || 'اجتزت المرحلة',titleEn:title || 'Stage cleared',
    sub:event.sub || (step?'أنهيت المرحلة '+step:'أنهيت التحدي'),
    subEn:step?'Stage '+step+' cleared':'Challenge complete'};
  const claim=()=>unlock(award,custom,true);
  // Serialize simultaneous wins from tabs on browsers which support Web Locks.
  return navigator.locks?.request ? navigator.locks.request(key,claim).catch(claim) : claim();
}
window.RavenTrophies={
  unlock, list:()=>structuredClone(earned()), catalog:CATALOG, isMuted,
  setMuted(flag){
    quiet=!!flag;
    if(quiet)hush();
    try {localStorage.setItem(MUTE_KEY,flag?'1':'0');}catch{}
  },
  preview(tier='gold'){
    const en=lang()==='en';
    return loaded.then(()=>show('preview',has(TIERS,tier)?tier:'gold',en?'RAVEN Trophy Preview':'معاينة تروفي رايفن',''));
  }
};
