/* Session-scoped private draft recovery. Never sends notes to the case server. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  let detach = () => {};
  const safe = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/.test(value);
  function attach() {
    detach();
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc?.body?.matches('[data-investigation-lab]')) return;
    const note = doc.getElementById('lab-link-note');
    const form = doc.getElementById('lab-link-form');
    if (!note || !form) return;
    let key = null, blocked = false, changingScope = false;
    function store() {
      if (!key || blocked || changingScope || note.disabled) return;
      try {
        const value = note.value.slice(0, 800);
        if (value.trim()) sessionStorage.setItem(key, JSON.stringify({ version: 1, note: value }));
        else sessionStorage.removeItem(key);
      } catch (_) { blocked = true; }
    }
    function receive(event) {
      const state = event.detail;
      const tag = state?.sessionId;
      const next = safe(state?.caseId) && safe(state?.contentVersion) && typeof tag === 'string' && /^[A-Za-z0-9_-]{1,200}$/.test(tag)
        ? 'raven.investigation.draft.v1.' + encodeURIComponent(JSON.stringify([state.caseId, state.contentVersion, tag])) : null;
      if (next === key) return;
      const hadScope = key !== null;
      changingScope = true;
      try {
        key = next;
        blocked = false;
        if (hadScope && note.value) {
          note.value = '';
          note.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (!key || note.value.trim()) return;
        let raw;
        try { raw = sessionStorage.getItem(key); }
        catch (_) { blocked = true; return; }
        if (!raw) return;
        let data;
        try {
          if (raw.length > 2000) throw new Error('Oversized draft');
          data = JSON.parse(raw);
          if (data?.version !== 1 || typeof data.note !== 'string' || data.note.length > 800) throw new Error('Invalid draft');
        } catch (_) {
          // A corrupt entry must not permanently disable saving new notes.
          // Never overwrite another scope; only discard this exact invalid entry.
          try { sessionStorage.removeItem(key); } catch (_) { blocked = true; }
          return;
        }
        note.value = data.note;
        note.dispatchEvent(new Event('input', { bubbles: true }));
      } finally { changingScope = false; }
    }
    const afterSubmit = () => queueMicrotask(store);
    note.addEventListener('input', store);
    form.addEventListener('submit', afterSubmit);
    doc.addEventListener('raven:case-view', receive);
    detach = () => {
      note.removeEventListener('input', store);
      form.removeEventListener('submit', afterSubmit);
      doc.removeEventListener('raven:case-view', receive);
      key = null;
    };
  }
  frame.addEventListener('load', attach);
  window.addEventListener('pagehide', () => detach());
  attach();
})();