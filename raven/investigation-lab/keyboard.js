/* Optional keyboard navigation for RAVEN investigation lab. No layout or story changes. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  const ids = { '1': 'scene-panel', '2': 'materials-panel', '3': 'lab-workbench', '4': 'notebook', '5': 'timeline-panel', '6': 'reports-panel' };
  let connected = null;
  const onKey = (event) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || !ids[event.key]) return;
    const target = event.target;
    if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName || '')) return;
    const section = connected?.getElementById(ids[event.key]);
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
      if (!doc || !doc.body?.matches('[data-investigation-lab]') || doc === connected) return;
      connected?.removeEventListener('keydown', onKey);
      connected = doc;
      doc.addEventListener('keydown', onKey);
    } catch (_) { /* Ignore cross-origin frames. */ }
  };
  frame.addEventListener('load', connect);
  window.addEventListener('pagehide', () => connected?.removeEventListener('keydown', onKey));
  connect();
})();