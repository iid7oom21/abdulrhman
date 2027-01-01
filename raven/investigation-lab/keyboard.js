/* Optional investigation shortcuts: no story, save, or visual changes. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  const sections = { '1': 'scene-panel', '2': 'materials-panel', '3': 'lab-workbench', '4': 'notebook', '5': 'timeline-panel', '6': 'reports-panel' };
  const controls = { '7': 'lab-inspect-select', '8': 'lab-link-a', '9': 'lab-link-note' };
  let currentDocument = null;
  const available = element => element && !element.hidden && !element.disabled && !element.closest('[hidden]') && element.getClientRects().length > 0;
  const onKey = event => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
    if (!Object.hasOwn(sections, event.key) && !Object.hasOwn(controls, event.key)) return;
    const target = event.target;
    if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName || '')) return;
    if (currentDocument?.querySelector('dialog[open]')) return;
    const element = currentDocument?.getElementById(sections[event.key] || controls[event.key]);
    if (!available(element)) return;
    event.preventDefault();
    if (element.tagName === 'DETAILS') element.open = true;
    if (!element.matches('input,textarea,select,button,a,[tabindex]')) element.setAttribute('tabindex', '-1');
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  const connect = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.body?.matches('[data-investigation-lab]') || doc === currentDocument) return;
      currentDocument?.removeEventListener('keydown', onKey);
      currentDocument = doc;
      doc.addEventListener('keydown', onKey);
    } catch (_) { /* Cross-origin frame: no access. */ }
  };
  frame.addEventListener('load', connect);
  window.addEventListener('pagehide', () => currentDocument?.removeEventListener('keydown', onKey));
  connect();
})();