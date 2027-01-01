/* Optional investigation shortcuts: no story, save, or visual changes. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  const direct = document.body?.matches('[data-investigation-lab]');
  if (!frame && !direct) return;
  try {
    if (!frame && window.parent !== window && typeof window.parent.__ravenLabConnect === 'function') {
      window.addEventListener('pageshow', () => window.parent.__ravenLabConnect());
      window.parent.__ravenLabConnect();
      return;
    }
  } catch (_) { /* Cross-origin parent: handle locally. */ }
  const sections = { '1': 'scene-panel', '2': 'materials-panel', '3': 'lab-workbench', '4': 'notebook', '5': 'timeline-panel', '6': 'reports-panel' };
  const controls = { '7': 'lab-inspect-select', '8': 'lab-link-a', '9': 'lab-link-note' };
  let currentDocument = null;
  let hostDocument = null;
  let hostFrame = frame;
  if (!frame) {
    try {
      if (window.parent !== window && window.parent.location.origin === location.origin) {
        hostDocument = window.parent.document;
        hostFrame = window.frameElement;
      }
    } catch (_) { /* Cross-origin parent: no access. */ }
  }
  const available = element => element && !element.hidden && !element.disabled && !element.closest('[hidden]') && element.getClientRects().length > 0;
  const shortcutKey = event => {
    const match = /^Digit([1-9])$/.exec(event.code || '');
    return match ? match[1] : event.key;
  };
  const onKey = event => {
    if (event.defaultPrevented || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
    const key = shortcutKey(event);
    if (!Object.hasOwn(sections, key) && !Object.hasOwn(controls, key)) return;
    const target = event.target;
    if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName || '')) return;
    const doc = connect();
    if (!doc || document.querySelector('dialog[open]') || doc.querySelector('dialog[open]') || hostDocument?.querySelector('dialog[open]')) return;
    const element = doc.getElementById(sections[key] || controls[key]);
    if (!available(element)) return;
    event.preventDefault();
    if (element.tagName === 'DETAILS') element.open = true;
    if (!element.matches('input,textarea,select,button,a,[tabindex]')) element.setAttribute('tabindex', '-1');
    if (hostFrame && hostFrame.ownerDocument.activeElement !== hostFrame) hostFrame.focus({ preventScroll: true });
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  const connect = () => {
    document.addEventListener('keydown', onKey);
    hostDocument?.addEventListener('keydown', onKey);
    if (!frame) {
      currentDocument = direct ? document : null;
      return currentDocument;
    }
    try {
      const doc = frame.contentDocument;
      const next = doc?.body?.matches('[data-investigation-lab]') ? doc : null;
      if (next !== currentDocument) {
        currentDocument?.removeEventListener('keydown', onKey);
        currentDocument = next;
      }
      currentDocument?.addEventListener('keydown', onKey);
    } catch (_) {
      currentDocument?.removeEventListener('keydown', onKey);
      currentDocument = null;
    }
    return currentDocument;
  };
  const disconnect = () => {
    document.removeEventListener('keydown', onKey);
    hostDocument?.removeEventListener('keydown', onKey);
    currentDocument?.removeEventListener('keydown', onKey);
    currentDocument = null;
  };
  if (frame) window.__ravenLabConnect = connect;
  frame?.addEventListener('load', connect);
  window.addEventListener('pageshow', connect);
  window.addEventListener('pagehide', disconnect);
  connect();
})();