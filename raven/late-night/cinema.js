// Cover, story and backdrop layer for the twenty mystery games.
export function cinemaThumb(id) {
  const img = document.createElement('img');
  img.className = 'cinema-thumb';
  img.src = new URL('./thumbs/' + id + '.webp?v=polish-1', new URL('.', import.meta.url)).href;
  img.alt = ''; img.width = 520; img.height = 293;
  img.loading = 'lazy'; img.decoding = 'async';
  img.addEventListener('error', () => img.remove(), {once:true});
  return img;
}

const tr = (t, x) => t(x.ar, x.en);
function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

export function createCinema(stories) {
  function decorate(root, id, run, t) {
    const story = stories[id];
    if (!story) return;
    const b4 = !!root.querySelector('[class*="b4-"]');
    const p = b4 ? 'b4-' : 'my-';
    const wrap = root.querySelector('.' + p + 'game') || root.querySelector('[data-game]');
    if (!wrap) return;
    const qs = name => wrap.querySelector('.' + p + name);
    const nightly = id === 'tonight-case';
    const index = nightly ? Math.min(Math.max(Number(run.game?.step) || 0, 0), story.levels.length - 1)
      : Math.min(run.level, story.levels.length - 1);
    const level = story.levels[index];

    if (run.phase === 'intro') {
      const card = qs('intro');
      if (card) {
        const box = el('section', null, 'cinema-story');
        box.setAttribute('aria-label', t('بداية القصة', 'Opening story'));
        story.hook.forEach((h, i) => box.append(el('p', tr(t, h), i === 0 ? 'cinema-hook' : null)));
        const stakes = el('p', null, 'cinema-stakes');
        stakes.append(el('strong', t('ما على المحك: ', 'At stake: ')), document.createTextNode(tr(t, story.stakes)));
        box.append(stakes);
        card.prepend(box);
      }
    } else if (run.phase === 'done') {
      const results = qs('results');
      if (results) {
        const box = el('section', null, 'cinema-story cinema-twist');
        box.append(el('h3', t('ما انكشف في النهاية', 'What the end revealed')), el('p', tr(t, story.twist)));
        const anchor = results.querySelector('.' + p + 'rank');
        if (anchor) anchor.after(box); else results.append(box);
        if (!results.textContent.includes('النتيجة') && document.documentElement.lang !== 'en')
          results.prepend(el('h2', t('النتيجة', 'Results')));
      }
    } else {
      const stage = qs('stage');
      if (stage) {
        stage.classList.add('cinema-stage');
        const scene = new URL('./assets/art/' + id + '/scene-1.webp?v=polish-1', import.meta.url).href;
        stage.style.setProperty('--cinema-scene', 'url("' + scene + '")');
        const box = el('section', null, 'cinema-level');
        box.setAttribute('aria-label', t('القصة', 'Story'));
        if (nightly) {
          for (let i = 0; i < index; i++) box.append(el('p', tr(t, story.levels[i].reveal), 'cinema-reveal'));
        }
        box.append(el('p', tr(t, level.intro)));
        stage.prepend(box);
      }
      const end = qs('level-end');
      if (end) {
        const text = run.phase === 'won'
          ? tr(t, nightly ? story.levels[story.levels.length - 1].reveal : level.reveal)
          : tr(t, story.fail);
        const para = el('p', text, 'cinema-story');
        const h = end.querySelector('h2,h3');
        if (h) h.after(para); else end.prepend(para);
      }
      const hints = qs('hints');
      if (hints) hints.prepend(el('div', tr(t, story.hint), 'cinema-flavor'));
    }
  }
  function mistake(id, message, t) {
    return stories[id] ? message + ' ' + tr(t, stories[id].mistake) : message;
  }
  return {decorate, mistake};
}
