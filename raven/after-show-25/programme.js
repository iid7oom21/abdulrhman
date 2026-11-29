// Keep the working game and its controls in place when switching language.

const locale = () => document.documentElement.lang === 'en' ? 'en' : 'ar';
export function label(node, ar, en) {
  node.dataset.ar = ar;
  node.dataset.en = en;
  node.textContent = locale() === 'en' ? en : ar;
}
function renderLanguage() {
  for (const node of document.querySelectorAll('[data-en]')) {
    if (!node.hasAttribute('data-ar')) node.dataset.ar = node.textContent;
    node.textContent = node.dataset[locale()];
  }
  for (const link of document.querySelectorAll('a[data-route]')) {
    const target = new URL(link.href);
    target.searchParams.set('lang', locale());
    link.href = target.href;
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === locale()));
  }
}
for (const button of document.querySelectorAll('[data-lang]')) {
  button.addEventListener('click', () => {
    const target = new URL(location.href);
    target.searchParams.set('lang', button.dataset.lang);
    history.replaceState(history.state, '', target);
    if (window.RavenI18n) window.RavenI18n.setLanguage(button.dataset.lang);
    else setFallbackLanguage(button.dataset.lang);
  });
}
function setFallbackLanguage(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  renderLanguage();
}
if (window.RavenI18n) {
  window.RavenI18n.subscribe(renderLanguage);
  renderLanguage();
} else {
  setFallbackLanguage(new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'ar');
}
if (document.body.hasAttribute('data-game')) {
  import('./games.js').then(module => {
    module.openGame(Number(document.body.dataset.game), label);
    document.querySelector('.workbench').disabled = false;
    document.querySelector('[data-loading]').hidden = true;
  }).catch(() => {
    document.querySelector('[data-loading]').hidden = true;
    const message = document.querySelector('#msg');
    label(message, 'تعذّر تحميل النشاط. اختر «أعد التجربة» للمحاولة.', 'The activity could not load. Choose “Try again” to reload it.');
  });
}
