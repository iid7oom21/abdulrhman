// RAVEN's display controls live outside the stories. A change never reloads
// the current frame or alters an investigation, the audio, or motion settings.
const key = 'raven.reading.v1';
const root = document.documentElement;
const player = document.querySelector('.site-player');
let prefs = decode();
function decode(value) {
  let saved;
  try { saved = JSON.parse(value === undefined ? localStorage.getItem(key) : value); } catch {}
  // Earlier daylight and charcoal settings get the house velvet, keeping text size.
  return {theme: saved?.theme === 'night' || saved?.theme === 'amber' ? saved.theme : 'velvet', large: saved?.large === true};
}
function display(target) {
  target.dataset.reading = prefs.theme;
  target.toggleAttribute('data-large-type', prefs.large);
}
display(root);
const dialog = document.createElement('dialog');
dialog.id = 'reading-sheet';
dialog.setAttribute('aria-labelledby','reading-title');
dialog.innerHTML = '<form method="dialog">' +
  '<header><h2 id="reading-title"></h2><button class="close-reading" value="close">×</button></header>' +
  '<fieldset class="fabrics"><legend></legend><div><button type="button" data-theme="velvet"></button><button type="button" data-theme="amber"></button><button type="button" data-theme="night"></button></div></fieldset>' +
  '<fieldset><legend></legend><div><button type="button" data-type="normal"></button><button type="button" data-type="big"></button></div></fieldset>' +
  '<p class="reading-sample"></p><p role="status" hidden></p><button class="apply-reading" value="done"></button></form>';
document.body.append(dialog);
const texts = {
  ar: ['المظهر', 'الإضاءة وحجم النص','إغلاق','المظهر','مخملي','عنبري','ليلي','حجم النص','عادي','كبير','لكلّ حكاية في رايفن بداية.','تم','لم يسمح المتصفّح بحفظ الإعدادات بعد إغلاق الصفحة.'],
  en: ['Display','Display and text size','Close','Theme','Velvet','Amber','Night','Text size','Regular','Large','Every RAVEN story has a beginning.','Done','This browser cannot keep your settings after you close this page.']
};
const labelSelectors = ['#reading-title',null,'fieldset:first-of-type legend','[data-theme="velvet"]','[data-theme="amber"]','[data-theme="night"]','fieldset:last-of-type legend','[data-type="normal"]','[data-type="big"]','.reading-sample','.apply-reading','[role=status]'];
const triggers = new Set();
let opener;
function language(lang) {
  const words = texts[lang] || texts.ar;
  dialog.dir = lang === 'en' ? 'ltr' : 'rtl';
  dialog.lang = lang;
  for (const button of triggers) {
    button.title = words[1];
    button.setAttribute('aria-label', words[1]);
    button.querySelector('span').textContent = words[0];
  }
  labelSelectors.forEach((selector,i) => {
    if (selector) dialog.querySelector(selector).textContent = words[i+1];
  });
  dialog.querySelector('.close-reading').setAttribute('aria-label', words[2]);
}
function sync() {
  display(root);
  const child = document.querySelector('#site-content');
  if (child?.contentDocument?.documentElement.dataset.rvnScreen)
    child.contentWindow.dispatchEvent(new child.contentWindow.Event('raven:reading'));
  for (const button of dialog.querySelectorAll('[data-theme]')) {
    button.setAttribute('aria-pressed', String(button.dataset.theme === prefs.theme));
  }
  for (const button of dialog.querySelectorAll('[data-type]')) {
    button.setAttribute('aria-pressed', String((button.dataset.type === 'big') === prefs.large));
  }
}
function addButton(container,id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = id;
  button.className = 'reading-control';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-controls',dialog.id);
  button.innerHTML = '<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4"/><path d="M12 7a5 5 0 0 0 0 10z" fill="currentColor" stroke="none"/></svg><span></span>';
  triggers.add(button);
  button.addEventListener('click', () => {
    opener = button;
    language(button.closest('[lang]')?.lang || root.lang);
    const music = document.querySelector('#music-settings');
    if (music) music.open = false;
    dialog.showModal();
    dialog.querySelector('[data-theme][aria-pressed=true]').focus();
  });
  container.append(button);
  language(root.lang);
}
function listenToLanguage(element) {
  new MutationObserver(() => language(element.lang)).observe(element,{attributes:true,attributeFilter:['lang']});
}
export function addReadingToGate() {
  const gate = document.querySelector('#archive-entry-gate');
  if (!gate) return;
  addButton(gate.querySelector('.archive-entry-bar'), 'archive-reading');
  language(gate.lang);
  listenToLanguage(gate);
}
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    return;
  }
  const button = event.target.closest('button[type="button"]');
  if (!button) return;
  if (button.dataset.theme) prefs.theme = button.dataset.theme;
  if (button.dataset.type) prefs.large = button.dataset.type === 'big';
  const warning = dialog.querySelector('[role=status]');
  try {
    localStorage.setItem(key,JSON.stringify(prefs));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
  sync();
});
dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
window.addEventListener('storage',event => {
  if (event.key !== key && event.key !== null) return;
  prefs = decode(event.newValue);
  sync();
});
if (player) {
  addButton(player,'site-reading');
} else {
  // On direct visits there is no player dock. Keep both shortcuts in the
  // masthead, where neither obscures a paragraph or a game's launch button.
  const bar = document.querySelector('.night-bar, .wrap > header');
  if (bar) {
    addButton(bar,'standalone-reading');
    const widget = document.querySelector('body > [data-raven-visitor-widget]');
    if (widget) bar.append(widget);
  }
}
listenToLanguage(root);
sync();
