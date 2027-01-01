/* Optional keyboard navigation for RAVEN investigation lab. No layout or story changes. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  const ids = {
    '1': 'scene-panel', '2': 'materials-panel', '3': 'lab-workbench', '4': 'notebook', '5': 'timeline-panel', '6': 'reports-panel',
    Digit1: 'scene-panel', Digit2: 'materials-panel', Digit3: 'lab-workbench', Digit4: 'notebook', Digit5: 'timeline-panel', Digit6: 'reports-panel',
  };
  let connected = null;
  const onKey = (event) => {
    const id = ids[event.code] || (!event.shiftKey && ids[event.key]);
    if (!event.altKey || event.ctrlKey || event.metaKey || event.repeat || !id || (event.shiftKey && !ids[event.code])) return;
    const target = event.target;
    if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName || '')) return;
    if (document.querySelector('dialog:modal') || connected?.querySelector('dialog:modal,#lab-inspector[open]')) return;
    const section = connected?.getElementById(id);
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
      if (!doc || !doc.body?.matches('[data-investigation-lab]')) {
        connected?.removeEventListener('keydown', onKey);
        connected = null;
        return;
      }
      if (doc === connected) return;
      connected?.removeEventListener('keydown', onKey);
      connected = doc;
      doc.addEventListener('keydown', onKey);
    } catch (_) { /* Ignore cross-origin frames. */ }
  };
  document.addEventListener('keydown', onKey);
  frame.addEventListener('load', connect);
  window.addEventListener('pageshow', connect);
  window.addEventListener('pagehide', () => {
    connected?.removeEventListener('keydown', onKey);
    connected = null;
  });
  connect();
})();