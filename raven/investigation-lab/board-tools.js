/* Non-destructive filters for the player's private evidence links. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  let cleanup = () => {};
  function attach() {
    cleanup();
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc?.body?.matches('[data-investigation-lab]')) return;
    const board = doc.getElementById('lab-workbench');
    const list = doc.getElementById('lab-links');
    if (!board || !list || doc.getElementById('raven-board-filter')) return;
    const tools = doc.createElement('div');
    tools.id = 'raven-board-filter';
    const label = doc.createElement('label');
    label.htmlFor = 'raven-board-search';
    const search = doc.createElement('input');
    search.id = 'raven-board-search';
    search.type = 'search';
    search.maxLength = 120;
    const kindLabel = doc.createElement('label');
    kindLabel.htmlFor = 'raven-board-kind';
    const kind = doc.createElement('select');
    kind.id = 'raven-board-kind';
    const count = doc.createElement('p');
    count.setAttribute('role', 'status');
    count.setAttribute('aria-live', 'polite');
    count.className = 'muted';
    tools.append(label, search, kindLabel, kind, count);
    list.before(tools);
    function updateLanguage() {
      const en = doc.documentElement.lang === 'en';
      label.textContent = en ? 'Search my evidence connections' : 'ابحث في روابط الأدلة';
      search.placeholder = en ? 'Source or note' : 'مصدر أو ملاحظة';
      kindLabel.textContent = en ? 'Connection type' : 'نوع الرابط';
      const current = kind.value;
      kind.replaceChildren();
      for (const [value, ar, english] of [['', 'كل الروابط', 'All connections'], ['question', 'سؤال مفتوح', 'Open question'], ['hypothesis', 'فرضية', 'Hypothesis'], ['observation', 'ملاحظة', 'Observation']]) {
        kind.add(new Option(en ? english : ar, value));
      }
      kind.value = current;
    }
    function refresh() {
      const en = doc.documentElement.lang === 'en';
      const query = search.value.trim().toLocaleLowerCase();
      const items = [...list.querySelectorAll('li.lab-link')];
      let shown = 0;
      for (const item of items) {
        const text = item.textContent.toLocaleLowerCase();
        const type = item.querySelector('.lab-link-kind')?.textContent.trim();
        const selected = kind.value;
        const matchesType = !selected || type === (en ? { question: 'Open question', hypothesis: 'Hypothesis', observation: 'Observation' }[selected] : { question: 'سؤال مفتوح', hypothesis: 'فرضية', observation: 'ملاحظة' }[selected]);
        item.hidden = !(matchesType && text.includes(query));
        if (!item.hidden) shown++;
      }
      count.textContent = en ? `${shown} of ${items.length} connections shown` : `المعروض ${shown} من ${items.length} رابط`;
    }
    updateLanguage();
    search.addEventListener('input', refresh);
    kind.addEventListener('change', refresh);
    const observer = new MutationObserver(() => { updateLanguage(); refresh(); });
    observer.observe(list, { childList: true });
    const langObserver = new MutationObserver(() => { updateLanguage(); refresh(); });
    langObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    refresh();
    cleanup = () => { observer.disconnect(); langObserver.disconnect(); tools.remove(); };
  }
  frame.addEventListener('load', attach);
  window.addEventListener('pagehide', () => cleanup());
  attach();
})();