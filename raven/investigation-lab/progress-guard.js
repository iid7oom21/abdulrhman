/* Protect unfinished investigation notes without changing story or visual design. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  let teardown = () => {};
  let dirty = false;
  const beforeUnload = event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
  };
  function attach() {
    teardown();
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc?.body?.matches('[data-investigation-lab]')) return;
    const note = doc.getElementById('lab-link-note');
    const form = doc.getElementById('lab-link-form');
    if (!note || !form) return;
    const refresh = () => { dirty = !note.disabled && note.value.trim().length > 0; };
    note.addEventListener('input', refresh);
    const afterSubmit = () => queueMicrotask(refresh);
    form.addEventListener('submit', afterSubmit);
    const observer = new MutationObserver(refresh);
    observer.observe(note, { attributes: true, attributeFilter: ['disabled'] });
    refresh();
    teardown = () => {
      note.removeEventListener('input', refresh);
      form.removeEventListener('submit', afterSubmit);
      observer.disconnect();
      dirty = false;
    };
  }
  window.addEventListener('beforeunload', beforeUnload);
  frame.addEventListener('load', attach);
  window.addEventListener('pagehide', teardown);
  const recovery = document.createElement('script');
  recovery.defer = true;
  recovery.src = './draft-recovery.js?v=1';
  document.head.append(recovery);
  attach();
})();