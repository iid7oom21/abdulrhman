// Adds one entry point for the deduction puzzles (games 11-15) to the Late Night directory.
// Appended as a separate module so the hub itself stays unchanged.
function addEntry() {
  const bench = document.querySelector('#night-app .night-bench');
  if (!bench || !bench.querySelector('.night-directory') || bench.querySelector('[data-b3-entry]')) return;
  const en = document.documentElement.lang === 'en';
  const section = document.createElement('section');
  section.className = 'night-room b3-entry';
  section.dataset.b3Entry = '';
  const h = document.createElement('h2');
  h.textContent = en ? 'Deduction puzzles' : 'ألغاز الاستنتاج';
  const a = document.createElement('a');
  a.className = 'b3-entry-link';
  a.href = './deduction-b3.html?lang=' + (en ? 'en' : 'ar');
  a.textContent = en ? 'Five deduction games: train timetable, archive, surveillance, seating, sonar' : 'خمس ألعاب استنتاج: جدول القطار، الأرشيف، المراقبة، المائدة، السونار';
  a.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;color:var(--gold)';
  section.append(h, a);
  bench.append(section);
}
const app = document.getElementById('night-app');
if (app) new MutationObserver(addEntry).observe(app, {childList: true, subtree: true});
addEntry();
