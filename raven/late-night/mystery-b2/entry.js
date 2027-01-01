// Adds one link to the batch-2 mystery games on the Late Night directory, without editing the directory code.
// Appended after the directory renders, and again if the language toggle redraws it.
(function () {
  const root = document.getElementById('night-app');
  if (!root) return;
  function add() {
    const more = root.querySelector('.night-links');
    if (!more || root.querySelector('[data-mystery-b2-entry]')) return;
    const en = document.documentElement.lang === 'en';
    const section = document.createElement('p');
    section.dataset.mysteryB2Entry = '';
    section.className = 'night-mystery-b2-entry';
    const a = document.createElement('a');
    a.href = './mystery-b2.html?lang=' + (en ? 'en' : 'ar');
    a.textContent = en ? 'Investigator puzzles: ciphers and maps' : 'ألغاز المحقق: شفرة وخرائط';
    section.append(a);
    (more.closest('section') || more.parentNode).append(section);
  }
  new MutationObserver(add).observe(root, {childList: true, subtree: true});
  add();
})();
