/* Investigation navigation and private evidence filtering. No story or storage writes. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  const sections = { '1': 'scene-panel', '2': 'materials-panel', '3': 'lab-workbench', '4': 'notebook', '5': 'timeline-panel', '6': 'reports-panel' };
  const controls = { '7': 'lab-inspect-select', '8': 'lab-link-a', '9': 'lab-link-note' };
  let currentDocument = null, teardown = () => {};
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
      teardown();
      currentDocument = doc;
      doc.addEventListener('keydown', onKey);
      const list = doc.getElementById('lab-links');
      if (!list) return;
      const box = doc.createElement('div');
      box.id = 'raven-board-filter';
      const label = doc.createElement('label');
      const search = doc.createElement('input');
      search.type = 'search'; search.id = 'raven-board-search'; search.maxLength = 120;
      label.htmlFor = search.id;
      const typeLabel = doc.createElement('label');
      const select = doc.createElement('select');
      select.id = 'raven-board-kind'; typeLabel.htmlFor = select.id;
      const status = doc.createElement('p');
      status.className = 'muted'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
      box.append(label, search, typeLabel, select, status);
      list.before(box);
      const names = { question: ['سؤال مفتوح', 'Open question'], hypothesis: ['فرضية', 'Hypothesis'], observation: ['ملاحظة', 'Observation'] };
      const refresh = () => {
        const en = doc.documentElement.lang === 'en', i = en ? 1 : 0;
        label.textContent = en ? 'Search evidence connections' : 'ابحث في روابط الأدلة';
        typeLabel.textContent = en ? 'Connection type' : 'نوع الرابط';
        search.placeholder = en ? 'Source or note' : 'مصدر أو ملاحظة';
        const selected = select.value;
        select.replaceChildren(new Option(en ? 'All connections' : 'كل الروابط', ''));
        for (const [value, namesByLang] of Object.entries(names)) select.add(new Option(namesByLang[i], value));
        select.value = selected;
        const query = search.value.trim().toLocaleLowerCase();
        const items = [...list.querySelectorAll('li.lab-link')];
        let visible = 0;
        for (const item of items) {
          const kind = item.querySelector('.lab-link-kind')?.textContent.trim();
          item.hidden = !(item.textContent.toLocaleLowerCase().includes(query) && (!selected || kind === names[selected][i]));
          if (!item.hidden) visible++;
        }
        status.textContent = en ? `${visible} of ${items.length} connections shown` : `المعروض ${visible} من ${items.length} رابط`;
      };
      search.addEventListener('input', refresh);
      select.addEventListener('change', refresh);
      const listObserver = new MutationObserver(refresh);
      listObserver.observe(list, { childList: true });
      const langObserver = new MutationObserver(refresh);
      langObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
      refresh();
      teardown = () => { listObserver.disconnect(); langObserver.disconnect(); box.remove(); };
    } catch (_) { /* Cross-origin or unavailable frame. */ }
  };
  frame.addEventListener('load', connect);
  window.addEventListener('pagehide', () => { currentDocument?.removeEventListener('keydown', onKey); teardown(); });
  const reviewScript = document.createElement('script');
  reviewScript.defer = true;
  reviewScript.src = './hypothesis-review.js?v=1';
  document.head.append(reviewScript);
  const guardScript = document.createElement('script');
  guardScript.defer = true;
  guardScript.src = './progress-guard.js?v=1';
  document.head.append(guardScript);
  connect();
})();