import {shiftStep} from './shift-info.js';

const $ = id => document.getElementById(id);
const listen = $('shift-listen'), voice = $('shift-voice'), line = $('shift-line');
const english = () => document.documentElement.lang === 'en';
const t = (ar, en) => english() ? en : ar;
const transcription = [
  'I’m by the clock.',
  'The guard says he handed you the box an hour ago.',
  'Then who was waiting for me at the door?',
  ''
];
let cues, bars = [], offline = false;
const seconds = 15;
const fallback = 'أنا عند الساعة. يقول الحارس إنه سلّمك الصندوق قبل ساعة. مَن كان ينتظرني إذًا عند الباب؟';
async function loadDetails() {
  // Start playback in the tap handler. The remaining recordings' data can wait.
  const [captions, data] = await Promise.all([
    import('../dispatch/soundlab/cues.js'),
    import('../dispatch/soundlab/waves.js')
  ]);
  if (cues) return;
  cues = captions.cues.mail3;
  bars = data.waves.mail3[1].map((amplitude, index) => {
    const bar = document.createElementNS('http://www.w3.org/2000/svg','rect');
    const height = Math.max(6, amplitude * .88);
    bar.setAttribute('y',(92-height)/2);
    bar.setAttribute('x',index*4);
    bar.setAttribute('rx',1.2);
    bar.setAttribute('width',2.6);
    bar.setAttribute('height',height);
    $('shift-wave').append(bar);
    return bar;
  });
  time();
}
function time() {
  const elapsed = voice.currentTime;
  const left = Math.max(0, Math.ceil(seconds-elapsed));
  listen.querySelector('bdi').textContent = '0:' + String(voice.ended ? seconds : left).padStart(2,'0');
  if (line.hidden) return;
  if (offline || !cues) {
    $('shift-sub').textContent = t(fallback,transcription.join(' '));
    return;
  }
  bars.forEach((bar,i) => bar.classList.toggle('past', i / bars.length <= elapsed / seconds));
  const i = cues.filter(([when]) => when <= elapsed).length-1;
  const caption = i < 0 ? t('صوت اتصال…','Call connecting…') : t(cues[i][1],transcription[i]);
  if ($('shift-sub').textContent !== caption) $('shift-sub').textContent=caption;
}
function playback() {
  listen.setAttribute('aria-pressed',String(!voice.paused));
  listen.querySelector('span').textContent = voice.paused ? t('اسمع الرسالة','Play message') : t('إيقاف مؤقت','Pause');
  time();
}
function sync() {
  const step = shiftStep();
  const title = t('الوردية الأخيرة','The Last Shift');
  for (const a of [$('shift-open'),$('shift-menu')]) a.href = './dispatch/?lang='+t('ar','en')+'#patrol';
  $('shift-menu').textContent = $('shift-title').textContent = title;
  $('shift-genre').textContent = t('تحقيق تفاعلي · ٥ دقائق','Interactive case · 5 min');
  $('shift-question').textContent = t('سلّم الحارس الصندوق عند آخر مضخّة. بعد ساعة، اتصل صاحبه من بيته وقال إنه ما استلمه.',
    'The guard handed over the box at the last pump. An hour later its owner called from home. He never picked it up.');
  $('shift-open').querySelector('span').textContent = step === 3 ? t('اعرض النهاية','See your ending') :
    step < 0 ? t('ابدأ التحقيق','Investigate') : t('تابع التحقيق','Continue')+' · '+(step+1)+'/3';
  $('shift-note').textContent = offline ? t('تعذّر تشغيل الصوت. هذا نص الرسالة.','Audio unavailable. Showing the transcript.') :
    t('البريد الصوتي ٠٣ · صوت مولّد','Voicemail 03 · Synthesized Arabic voice');
  playback();
}
listen.onclick = async () => {
  if (!voice.paused) { voice.pause(); return; }
  line.hidden = false;
  if (voice.error) voice.load();
  offline = false;
  sync();
  if (!cues) loadDetails().catch(time);
  try { await voice.play(); }
  catch (e) {
    if (e.name==='AbortError') return;
    offline = true;
    sync();
  }
};
voice.addEventListener('timeupdate',time);
for (const event of ['play','pause','ended']) voice.addEventListener(event,playback);
voice.addEventListener('ended',()=>{line.hidden=true;playback()});
document.addEventListener('raven:language',()=>queueMicrotask(sync));
document.addEventListener('raven:theater',event=>{if(event.detail.open)voice.pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)voice.pause()});
window.addEventListener('storage',sync);
window.addEventListener('pageshow',sync);
sync();
