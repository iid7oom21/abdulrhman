/* Read-only review of the player's visible private evidence links. */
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
    const explanation = doc.createElement('p');
    explanation.className = 'muted';
    const output = doc.createElement('p');
    output.setAttribute('role', 'status');
    output.setAttribute('aria-live', 'polite');
    details.append(title, explanation, output);
    list.after(details);
    function render() {
      const en = doc.documentElement.lang === 'en';
      title.textContent = en ? 'Review my hypotheses' : 'مراجعة فرضياتي';
      explanation.textContent = en ? 'Private notes only. This is not a verdict or proof of any story event.' : 'ملاحظات خاصة فقط؛ ليست حكمًا أو إثباتًا لأي حدث في القصة.';
      const items = [...list.querySelectorAll('li.lab-link')];
      const types = { question: en ? 'Open question' : 'سؤال مفتوح', hypothesis: en ? 'Hypothesis' : 'فرضية', observation: en ? 'Observation' : 'ملاحظة' };
      const counts = Object.fromEntries(Object.keys(types).map(key => [key, items.filter(item => item.querySelector('.lab-link-kind')?.textContent.trim() === types[key]).length]));
      output.textContent = en ? `${counts.hypothesis} hypotheses, ${counts.question} open questions, ${counts.observation} observations. Review the sources before drawing conclusions.` : `${counts.hypothesis} فرضية، ${counts.question} سؤال مفتوح، ${counts.observation} ملاحظة. راجع المصادر قبل الاستنتاج.`;
    }
    const observer = new MutationObserver(render);
    observer.observe(list, { childList: true });
    const language = new MutationObserver(render);
    language.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    render();
    dispose = () => { observer.disconnect(); language.disconnect(); details.remove(); };
  }
  frame.addEventListener('load', mount);
  window.addEventListener('pagehide', () => dispose());
  mount();
})();