// Bonus still cut for the four-letter code printed in the training broadcast.
const frames = [
  {start:0, file:'../../late-night/assets/photo/tide-harbor.webp',
    line:['تحت قوس المرفأ، شاشة بيضاء تنتظر العرض.', 'Under the harbour arch, a white screen waits for the show.']},
  {start:3, file:'../assets/lamp.webp',
    line:['عند المصباح، مكان الظرف فارغ.', 'Under the desk lamp, the envelope is gone.']},
  {start:5, file:'../../late-night/assets/photo/director-cinema.webp',
    line:['آخر ضوء يأتي من شباك التذاكر.', 'The last light comes from the ticket window.']}
];
const duration = 8;
const key = 'night-files-broadcast';

export function validCode(input) {
  return ['tide','موجة'].includes(input.normalize('NFKC').trim().toLowerCase());
}

export default function broadcast(panel, t, store, desk, onCleanup) {
  const make = (tag, text) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  };
  const form = make('form'), label = make('label',t('رمز من أربعة أحرف ورد في البث التدريبي','Four-letter code from the training broadcast'));
  const input = make('input');
  input.type='text'; input.dir='auto'; input.maxLength=12; input.required=true;
  input.autocomplete='off'; input.spellcheck=false;
  const submit = make('button',t('افتح اللقطة','Unlock the cut'));
  label.append(input); form.append(label,submit);
  const status=make('p'); status.setAttribute('role','status');
  panel.append(form,status);
  let timer, elapsed = 0, last = 0, running = false, unlocked = false;
  function stop() { window.clearTimeout(timer); running = false; }
  function screen() {
    if (unlocked) return;
    unlocked = true;
    form.hidden = true;
    const title = make('h3',t('آخر ضوء عند المرفأ','Last light at the harbour'));
    const figure = make('figure'), image=make('img'), line=make('figcaption');
    image.width=832; image.height=468; image.alt='';
    const clock=make('output'), play=make('button');
    const replay=make('button',t('أعد من البداية','Replay from the start'));
    const controls=make('div');
    controls.className='broadcast-controls';
    controls.append(play,replay,clock);
    figure.append(image,line); panel.append(title,figure,controls);
    let current;
    function render() {
      const frame = frames.findLast(item=>item.start <= elapsed);
      if (frame !== current) {
        current = frame;
        image.hidden=false;
        image.src=new URL(frame.file,import.meta.url).href;
        line.textContent=t(...frame.line);
      }
      clock.value=new Intl.NumberFormat(t('ar','en')).format(Math.floor(elapsed)) + t(' / ٨ ث',' / 8 s');
      play.textContent=running?t('إيقاف مؤقت','Pause'):elapsed>=duration?t('اعرض ثانية','Play again'):elapsed?t('أكمل المشهد','Resume scene'):t('شغّل المشهد · ٨ ثوانٍ','Play the cut · 8 seconds');
    }
    function advance() {
      const now=performance.now();
      elapsed = Math.min(duration,elapsed+(now-last)/1000);
      last = now;
    }
    function tick() {
      advance();
      if (elapsed>=duration) stop();
      render();
      if (running) timer=window.setTimeout(tick,125);
    }
    function pause() {
      if (running) advance();
      stop(); render();
    }
    function start() {
      stop();
      if (elapsed>=duration) elapsed=0;
      running=true; last=performance.now(); render();
      timer=window.setTimeout(tick,125);
    }
    play.addEventListener('click',()=>running?pause():start());
    replay.addEventListener('click',()=>{elapsed=0; start();});
    const visibility=()=>{if (document.hidden) pause();};
    const toggled=()=>{if (!desk.open) pause();};
    image.addEventListener('error',()=>{image.hidden=true;});
    document.addEventListener('visibilitychange',visibility);
    desk.addEventListener('toggle',toggled);
    onCleanup(()=>{stop();document.removeEventListener('visibilitychange',visibility);desk.removeEventListener('toggle',toggled);});
    render();
    return play;
  }
  if (store.load(key, null)?.unlocked === true) screen();
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if (!validCode(input.value)) {
      status.textContent=t('الرمز غير مطابق. راجع الأحرف في نهاية البث.','That code did not match. Check the letters at the end of the broadcast.');
      input.select();return;
    }
    store.save(key,{unlocked:true});
    status.textContent = t('فُتحت النسخة البديلة من صور المرفأ.','The alternate cut of the harbour stills is open.');
    screen()?.focus();
  });
}
