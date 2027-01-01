/* Read-only review of the player's private evidence links; never writes case state. */
(() => {
  'use strict';
  const frame = document.getElementById('site-content');
  if (!frame) return;
  let dispose = () => {};
  function mount() {
    dispose();
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc?.body?.matches('[data-investigation-lab]')) return;
    const list = doc.getElementById('lab-links');
    if (!list || doc.getElementById('raven-hypothesis-review')) return;
    const details = doc.createElement('details');
    details.id = 'raven-hypothesis-review';
    const title = doc.createElement('summary');
    const explanation = doc.createElement('p'); explanation.className = 'muted';
    const output = doc.createElement('p'); output.setAttribute('role', 'status'); output.setAttribute('aria-live', 'polite');
    const repeated = doc.createElement('p'); repeated.className = 'muted';
    const entries = doc.createElement('ol');
    details.append(title, explanation, output, repeated, entries);
    list.after(details);
    function render() {
      const en = doc.documentElement.lang === 'en';
      title.textContent = en ? 'Review my hypotheses' : 'مراجعة فرضياتي';
      explanation.textContent = en ? 'Private notes only. Not a verdict or proof of any story event.' : 'ملاحظات خاصة فقط؛ ليست حكمًا أو إثباتًا لأي حدث في القصة.';
      const items = [...list.querySelectorAll('li.lab-link')];
      const types = { question: en ? 'Open question' : 'سؤال مفتوح', hypothesis: en ? 'Hypothesis' : 'فرضية', observation: en ? 'Observation' : 'ملاحظة' };
      const ofKind = key => items.filter(item => item.querySelector('.lab-link-kind')?.textContent.trim() === types[key]);
      const hypotheses = ofKind('hypothesis');
      output.textContent = en ? `${hypotheses.length} hypotheses, ${ofKind('question').length} open questions, ${ofKind('observation').length} observations.` : `${hypotheses.length} فرضية، ${ofKind('question').length} سؤال مفتوح، ${ofKind('observation').length} ملاحظة.`;
      const pairCounts = new Map();
      for (const item of hypotheses) {
        const pair = item.querySelector('.lab-link-sources');
        if (!pair) continue;
        const labels = [...pair.querySelectorAll('span')].map(el => el.textContent.trim()).filter(Boolean);
        if (labels.length < 2) continue;
        const key = JSON.stringify([labels[0], labels[labels.length - 1]].sort());
        pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
      }
      const repeatedCount = [...pairCounts.values()].filter(count => count > 1).length;
      repeated.textContent = en ? `${repeatedCount} source pairs used in multiple hypotheses. Repetition alone does not prove a contradiction.` : `${repeatedCount} أزواج مصادر مستخدمة في أكثر من فرضية. التكرار وحده لا يثبت وجود تناقض.`;
      entries.replaceChildren();
      for (const item of hypotheses) {
        const row = doc.createElement('li');
        const sources = item.querySelector('.lab-link-sources');
        const note = item.querySelector('p');
        if (sources) { const heading = doc.createElement('strong'); heading.textContent = sources.textContent; row.append(heading); }
        if (note) { const body = doc.createElement('p'); body.textContent = note.textContent; row.append(body); }
        if (row.childNodes.length) entries.append(row);
      }
      if (!entries.children.length) { const empty = doc.createElement('li'); empty.textContent = en ? 'No reviewable hypotheses yet.' : 'لا توجد فرضيات قابلة للمراجعة بعد.'; entries.append(empty); }
    }
    const observer = new MutationObserver(render);
    observer.observe(list, { childList: true, subtree: false });
    const language = new MutationObserver(render);
    language.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    render();
    dispose = () => { observer.disconnect(); language.disconnect(); details.remove(); };
  }
  frame.addEventListener('load', mount);
  window.addEventListener('pagehide', () => dispose());
  mount();
})();