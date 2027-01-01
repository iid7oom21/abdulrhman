/* Optional shortcuts for the investigation lab. Does not change the story or styles. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  const sections = { '1': 'scene-panel', '2': 'materials-panel', '3': 'lab-workbench', '4': 'notebook', '5': 'timeline-panel', '6': 'reports-panel' };
  let currentDocument = null;
  const onKey = (event) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || !Object.hasOwn(sections, event.key)) return;
    const target = event.target;
    if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName || '')) return;
    const section = currentDocument?.getElementById(sections[event.key]);
    if (!section || section.hidden || section.closest('[hidden]')) return;
    event.preventDefault();
    if (section.tagName === 'DETAILS') section.open = true;
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  const connect = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.body?.matches('[data-investigation-lab]') || doc === currentDocument) return;
      currentDocument?.removeEventListener('keydown', onKey);
      currentDocument = doc;
      doc.addEventListener('keydown', onKey);
    } catch (_) { /* Cross-origin frame: shortcuts remain unavailable. */ }
  };
  frame.addEventListener('load', connect);
  window.addEventListener('pagehide', () => currentDocument?.removeEventListener('keydown', onKey));
  connect();
})();