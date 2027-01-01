// A web page cannot intercept or reliably detect an OS screenshot. Shade the
// document for browser events we actually receive. Never touch the clipboard,
// capture devices, media playback, saved games or the visitor's own exports.
const parentPage = () => {
  try {
    if (top !== window && top.document.querySelector('script[data-raven-ai]')) return top;
  } catch {}
  return window;
};
const owner = parentPage();
const requestCover = 'raven:screen-cover';
if (owner === window) {
  const root = document.documentElement;
  const css = `@media screen {
    :root[data-rvn-covered] { background:#000 !important; }
    :root[data-rvn-covered] body,
    :root[data-rvn-covered] dialog[open],
    :root[data-rvn-covered] :is(:fullscreen,:popover-open) {
      opacity:0 !important; transition:none !important;
    }
    :root[data-rvn-covered]::backdrop,
    :root[data-rvn-covered] *::backdrop { background:#000 !important; }
  }`;
  if ('adoptedStyleSheets' in document && CSSStyleSheet.prototype.replaceSync) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } else {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
  }
  let timer = 0, away = false;
  const refresh = () => root.toggleAttribute('data-rvn-covered', document.hidden || away || !!timer);
  const restore = () => { away = false; refresh(); };
  addEventListener(requestCover, () => {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; refresh(); }, 1550);
    refresh();
  });
  // A focus transfer to the embedded game must never black out its parent.
  addEventListener('blur', () => queueMicrotask(() => {
    if (!document.hasFocus()) { away = true; refresh(); }
  }));
  addEventListener('focus', restore);
  addEventListener('pageshow', restore);
  addEventListener('pagehide', () => { away = true; refresh(); });
  document.addEventListener('visibilitychange', restore);
  document.addEventListener('focusin', restore);
  document.addEventListener('pointerdown', restore, {passive:true, capture:true});
  refresh();
}
addEventListener('keydown', event => {
  if (event.isComposing || event.repeat) return;
  const print = event.key === 'PrintScreen' || event.code === 'PrintScreen';
  const shortcut = event.metaKey && event.shiftKey &&
    (event.code === 'KeyS' || /^Digit[3456]$/.test(event.code));
  if (!print && !shortcut) return;
  if (event.cancelable) event.preventDefault();
  owner.dispatchEvent(new owner.Event(requestCover));
}, true);
