import { films } from './catalog.js';
import { store, save } from '../state.js';

const sources = {
  '#cases': 'افتح القضايا',
  '#terminal': 'جرّب التيرمينال',
  '#case-12': 'احكم في القضية ١٢',
  '../#home-arcade': 'افتح مكتبة رايفن',
  '../deleted-name/': 'اقرأ الاسم المحذوف',
  '../episodes/?episode=1': 'شاهد الحلقة الأولى',
  '../late-night/ink-courier.html': 'العب ساعي المطر'
};
const clock = n => '00:' + String(Math.floor(n)).padStart(2, '0');
const src = path => new URL(path, import.meta.url).href;

function gallery(root) {
  const filters = ['الكل', ...new Set(films.map(film => film.type))];
  root.innerHTML = `
    <header class="rs-intro">
      <div>
        <span class="dstamp">RAVEN SHORTS &nbsp; / &nbsp; 51 — 75</span>
        <h1>مقاطع رايفن</h1>
        <p>سلسلة تجريبية من ٢٥ مقطعًا. أوقف اللقطة، اسمع الدليل، وجرّب استنتاجك في التيرمينال.</p>
      </div>
      <a class="dlink" href="#short-74">كلمة سرّ الأسبوع</a>
    </header>
    <div class="rs-filters" role="group" aria-label="نوع المقطع">
      ${filters.map((filter, i) => `<button type="button" aria-pressed="${!i}">${filter}</button>`).join('')}
      <output></output>
    </div>
    <div class="rs-grid">
      ${films.map(({ id, title, type, duration }, i) => `
        <a class="rs-cover" href="#short-${id}" data-type="${type}">
          <div>
            <img width="540" height="960" loading="${i < 5 ? 'eager' : 'lazy'}" src="${src('poster/' + id + '.webp')}" alt="">
            <span aria-hidden="true"></span>
          </div>
          <small><bdi>${id}</bdi> · ${type} <time datetime="PT${duration}S" dir="ltr">${clock(duration)}</time></small>
          <strong>${title}</strong>
        </a>`).join('')}
    </div>
    <nav class="rs-foot" aria-label="تابع الاستكشاف">
      <a href="#terminal">التيرمينال</a><a href="#cases">القضايا</a>
    </nav>`;

  const buttons = root.querySelectorAll('button');
  const cards = root.querySelectorAll('.rs-cover');
  function show(selected) {
    let count = 0;
    buttons.forEach(button => button.setAttribute('aria-pressed', button === selected));
    cards.forEach(card => {
      card.hidden = selected !== buttons[0] && card.dataset.type !== selected.textContent;
      if (!card.hidden) count++;
    });
    root.querySelector('output').textContent = count + ' / ' + films.length;
  }
  buttons.forEach(button => button.addEventListener('click', () => show(button)));
  show(buttons[0]);
}

function poll(root, id) {
  const director = id === 61;
  const choices = director ? ['أ · الغرفة', 'ب · الورقة'] : ['من اليمين لليسار', 'من اليسار لليمين'];
  const key = 'short-' + id;
  const panel = root.querySelector('.rs-extra');
  panel.innerHTML = `
    <fieldset>
      <legend>${director ? 'صوّت للّقطة الأولى' : 'في أي اتجاه سمعت الخطوات؟'}</legend>
      ${choices.map(choice => `<button type="button" aria-pressed="false">${choice}</button>`).join('')}
      <p role="status"></p>
    </fieldset>`;
  const buttons = panel.querySelectorAll('button');
  function update(choice, persist) {
    if (![0, 1].includes(choice)) return;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === choice));
    const result = director ? 'اخترت ' + choices[choice] + '.' :
      choice ? 'أعد الاستماع من الثانية ٢، وتأكد من اتجاه السماعات.' : 'صحيح. بدأت الخطوات من اليمين وانتهت يسارًا.';
    const saved = !persist || save(key, choice);
    panel.querySelector('p').textContent = result + (saved ? ' حُفظ اختيارك على جهازك.' : ' تعذّر حفظ اختيارك.');
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => update(i, true)));
  update(store(key, null), false);
}

function player(root, film) {
  const { id, title, type, duration, path, post, note, beats } = film;
  const link = id === 60
    ? `<a class="daction" href="${path}" download="RAVEN-A-Beautiful-Alibi.mp3">نزّل الأغنية · MP3</a>`
    : sources[path] ? `<a class="daction" href="${path}">${sources[path]}</a>` : '';
  root.innerHTML = `
    <nav class="rs-navigation" aria-label="تصفح المقاطع">
      <a href="#shorts">كل المقاطع</a>
      ${id > 51 ? `<a href="#short-${id - 1}" rel="prev">السابق</a>` : ''}
      ${id < 75 ? `<a href="#short-${id + 1}" rel="next">التالي</a>` : ''}
    </nav>
    <div class="rs-layout">
      <div class="rs-screen">
        <video controls playsinline preload="metadata" width="540" height="960" aria-label="${title}"
            poster="${src('poster/' + id + '.webp')}" src="${src('media/' + id + '.mp4')}">
          <track kind="captions" label="العربية" srclang="ar" src="${src('captions/' + id + '.vtt')}">
        </video>
        <button type="button" hidden>تعذّر تحميل المقطع. أعد المحاولة</button>
      </div>
      <article>
        <div class="rs-meta"><bdi>RAVEN &nbsp; / &nbsp; ${id}</bdi> &nbsp; · &nbsp; ${type} · مقطع تجريبي &nbsp; · &nbsp; <bdi>${clock(duration)}</bdi></div>
        <h1>${title}</h1>
        <p class="rs-post">${post}</p>
        <p class="rs-credit">${note}</p>
        <div class="rs-extra"></div>
        <div class="drow">
          ${link}
          <a class="dlink" href="${src('media/' + id + '.mp4')}" download="RAVEN-${id}.mp4">نزّل المقطع</a>
        </div>
        <details>
          <summary>النص والتوقيت</summary>
          <p>اختر سطرًا للانتقال إلى لحظته.</p>
          ${beats.map(([time, text]) => `
            <button type="button" data-start="${time}"><bdi>${clock(time)}</bdi><span>${text}</span></button>`).join('')}
          <a href="${src('captions/' + id + '.srt')}" download="RAVEN-${id}.srt">تنزيل ملف الترجمة SRT</a>
        </details>
        <nav class="rs-foot" aria-label="الانتقال في الأرشيف">
          <a href="#cases">القضايا</a><a href="#terminal">التيرمينال</a><a href="#shorts">المقاطع</a>
        </nav>
      </article>
    </div>`;
  if (id === 61 || id === 71) poll(root, id);
  if (id === 74) {
    root.querySelector('.rs-extra').innerHTML = `<nav aria-label="المقاطع الأربعة" class="rs-puzzle" dir="ltr">
      ${[67, 69, 71, 73].map(n => `<a class="dlink" href="#short-${n}">${n}</a>`).join('')}
    </nav>`;
  }
  const video = root.querySelector('video');
  const retry = root.querySelector('.rs-screen button');
  const cues = root.querySelectorAll('[data-start]');
  const stop = () => video.pause();
  function pauseHidden() { if (document.hidden) stop(); }
  document.addEventListener('visibilitychange', pauseHidden);
  video.addEventListener('error', () => { retry.hidden = false; });
  retry.addEventListener('click', () => { retry.hidden = true; video.load(); });
  video.addEventListener('timeupdate', () => {
    const i = beats.findLastIndex(([seconds]) => seconds <= video.currentTime);
    cues.forEach((button, j) => button.setAttribute('aria-current', i === j ? 'time' : 'false'));
  });
  cues.forEach(button => button.addEventListener('click', () => {
    video.pause();
    video.currentTime = Number(button.dataset.start);
    video.focus({ preventScroll: true });
    video.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }));
  return () => {
    document.removeEventListener('visibilitychange', pauseHidden);
    stop();
  };
}

export function mountShorts(root, id = 0) {
  root.classList.add('raven-shorts');
  const film = films.find(item => item.id === Number(id));
  const cleanup = film ? player(root, film) : gallery(root);
  return () => {
    cleanup?.();
    root.classList.remove('raven-shorts');
    root.replaceChildren();
  };
}
