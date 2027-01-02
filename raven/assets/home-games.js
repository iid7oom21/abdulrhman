import { installMix } from './mix.js?v=home-1';
import { featuredSource } from './featured-games.js?v=midnight-1';
import { games, groups } from '../arcade/catalog.js';
import { key, readWins, createCards } from '../arcade/gallery.js?v=midnight-1';
import { collections, results, tile } from './library.js?v=ninth-1';

const $ = id => document.getElementById(id);
const shelf = $('home-shelf');
const filter = $('home-filter');
const query = $('home-query');
const expand = $('home-expand');
const previous = $('home-prev');
const next = $('home-next');
const shuffle = $('home-shuffle');
const progress = $('home-progress');
const progressLabel = document.createElement('small');
progress.append(progressLabel);
const dialog = $('game-dialog');
const screen = dialog.querySelector('.gameScreen');
const fullscreen = $('game-fullscreen');
const view = $('game-view');
const card = createCards('#game-');
const wins = readWins();
const en = () => document.documentElement.lang === 'en';
const text = (ar, english) => en() ? english : ar;
let matches = games;
let active = '';
let closing = false;
let opener;

const mix = installMix({inventory:results('', 'all', wins), shelf, filter, query, redraw:list, text});
const sections = $('library-groups');
// Short labels keep the collection tabs visible at the hall's desktop width.
const compactTabs = {screen:'Films & clips', case:'Case', cinema:'Cinema', extras:'Extras'};
for (const [choice, [label]] of Object.entries(collections)) {
  if (choice !== 'all') filter.add(new Option(label, choice));
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.choice = choice;
  button.setAttribute('aria-controls', 'home-shelf');
  button.onclick = () => {
    filter.value = choice;
    list();
  };
  sections.append(button);
}
const groupLabels = [
  'Laws of space', 'Time and consequences', 'Cars and motion', 'Local life', 'Music and sound',
  'Horror and mystery', 'Management and building', 'Multiplayer', 'Quick challenges', 'RAVEN worlds'
];
const completion = document.createElement('optgroup');
completion.append(filter.querySelector('[value="done"]'), filter.querySelector('[value="new"]'));
const quickGroups = document.createElement('optgroup');
groups.forEach((name, i) => quickGroups.append(new Option(name, String(i))));
filter.append(completion, quickGroups);
// A bookmark already has a hash. The welcome can also select its first
// destination after the hall loads. Only apply the default on fresh entry.
const gameDoor = () => location.hash === '#games' || location.hash.startsWith('#game-');
function enterFromWelcome(event) {
  if (!gameDoor() || new URL(event.oldURL).hash || query.value || filter.value !== 'all') return;
  if (mix.editing || mix.snapshot().personal) return;
  filter.value = 'games';
  list();
}
if (gameDoor()) filter.value = 'games';
else if (!location.hash) window.addEventListener('hashchange', enterFromWelcome, {once:true});

document.querySelector('.arcadeAll')?.addEventListener('click', event => {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  query.value = '';
  filter.value = 'shorts';
  list();
});

function translate() {
  $('home-arcade-title').textContent = text('مكتبة رايفن', 'RAVEN library');
  query.placeholder = text('ابحث في رايفن', 'Search RAVEN');
  query.setAttribute('aria-label', query.placeholder);
  filter.setAttribute('aria-label', text('تصفية المكتبة', 'Filter library'));
  completion.label = text('تقدّم الألعاب القصيرة', 'Quick game progress');
  completion.children[0].text = text('المكتملة', 'Completed');
  completion.children[1].text = text('المتبقية', 'Unfinished');
  quickGroups.label = text('تصنيفات الألعاب القصيرة', 'Quick game categories');
  groups.forEach((name, i) => quickGroups.children[i].text = text(name, groupLabels[i]));
  sections.setAttribute('aria-label', text('أقسام المكتبة', 'Collections'));
  for (const button of sections.children) {
    const choice = button.dataset.choice;
    const label = collections[choice][en() ? 1 : 0];
    button.textContent = en() ? compactTabs[choice] || label : label;
    button.title = button.textContent === label ? '' : label;
    if (choice === 'shorts' || choice === 'tales') {
      const count = document.createElement('small');
      count.textContent = choice === 'shorts' ? games.length : results('', choice).length;
      button.append(count);
    }
    filter.querySelector('[value="' + choice + '"]').text = label;
  }
  const random = text('اختر لي', 'Surprise me');
  shuffle.setAttribute('aria-label', random);
  shuffle.querySelector('span').textContent = random;
  progressLabel.textContent = text('الألعاب القصيرة', 'Quick games');
  progress.title = text('تمثالك وتقدّمك في الألعاب القصيرة', 'Your statue and quick game progress');
  previous.setAttribute('aria-label', text('السابق', 'Previous items'));
  next.setAttribute('aria-label', text('التالي', 'Next items'));
  $('home-no-games').textContent = text('ما فيه نتائج. جرّب اسمًا أو تصنيفًا ثانيًا.', 'No results. Try a different name or filter.');
  $('game-close').querySelector('span').textContent = text('الألعاب', 'Games');
  fullscreen.setAttribute('aria-label', text('ملء الشاشة', 'Full screen'));
  list(false);
  revealSelection();
}

// Two rows by default, with native touch scrolling and an optional full grid.
function updateRail() {
  const expanded = shelf.classList.contains('expanded');
  const columns = Number(getComputedStyle(shelf).getPropertyValue('--cols'));
  const step = shelf.firstElementChild?.offsetWidth + parseFloat(getComputedStyle(shelf).columnGap);
  const start = step && !expanded ? Math.round(Math.abs(shelf.scrollLeft) / step) * 2 : 0;
  const total = matches.length;
  const count = expanded ? total : Math.min(total, start + columns * 2);
  $('home-count').textContent = count && total > columns * 2 && !expanded
    ? (start + 1) + '–' + count + ' / ' + total : String(total);
  previous.disabled = start === 0;
  next.disabled = count === total;
  previous.hidden = next.hidden = expanded || total <= columns * 2;
  expand.hidden = total <= columns * 2;
  expand.textContent = expanded ? text('عرض مختصر', 'Show less') : text('عرض الكل', 'Show all');
  expand.setAttribute('aria-expanded', String(expanded));
}
function pageBy(direction) {
  const first = shelf.firstElementChild;
  if (!first) return;
  const step = first.offsetWidth + parseFloat(getComputedStyle(shelf).columnGap);
  const columns = Number(getComputedStyle(shelf).getPropertyValue('--cols'));
  const distance = (en() ? direction : -direction) * step * columns;
  // Keep both rows visible when a short iframe also reserves space for the guide.
  const bounds = shelf.getBoundingClientRect();
  if (bounds.height <= innerHeight && (bounds.top < 0 || bounds.bottom > innerHeight)) {
    shelf.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }
  shelf.scrollBy({left: distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function revealSelection() {
  const box = sections.querySelector('[aria-pressed="true"]').getBoundingClientRect();
  const parent = sections.getBoundingClientRect();
  if (box.left < parent.left || box.right > parent.right) {
    sections.scrollLeft += box.left - parent.left - (parent.width - box.width) / 2;
  }
}
function list(reset = true) {
  const left = Math.abs(shelf.scrollLeft);
  matches = mix.narrow(results(query.value, filter.value, wins));
  mix.render();
  const choice = filter.value in collections ? filter.value : 'shorts';
  for (const button of sections.children) {
    const selected = button.dataset.choice === choice;
    button.setAttribute('aria-pressed', String(selected));
  }
  if (reset) revealSelection();
  const english = en();
  shelf.dir = english ? 'ltr' : 'rtl';
  shelf.replaceChildren(...matches.map(item => {
    const quick = typeof item.id === 'number';
    const link = quick ? card(item, wins) : tile(item, english);
    if (quick) {
      link.id = 'short-' + item.id;
      link.lang = english ? 'en' : 'ar';
    }
    mix.mark(link, String(item.id));
    return link;
  }));
  shelf.scrollLeft = reset ? 0 : (english ? left : -left);
  $('home-no-games').hidden = !!matches.length || mix.empty;
  shuffle.disabled = !matches.length || mix.editing;
  const score = wins.size + ' / ' + games.length;
  progress.querySelector('span').textContent = score;
  progress.setAttribute('aria-label', progress.title + ' ' + score);
  updateRail();
}
previous.onclick = () => pageBy(-1);
next.onclick = () => pageBy(1);
expand.onclick = () => {
  shelf.classList.toggle('expanded');
  shelf.scrollLeft = 0;
  updateRail();
};
shelf.addEventListener('scroll', updateRail, {passive:true});
new ResizeObserver(updateRail).observe(shelf);
query.oninput = () => list();
filter.onchange = () => list();
shuffle.onclick = () => {
  const index = Math.floor(Math.random() * matches.length);
  const item = matches[index];
  if (!item) return;
  if (typeof item.id === 'number') launch(item.id, shuffle);
  else shelf.children[index].click();
};

// The bridge saves this small view alongside the scroll/focus history of the hall.
// Search text is kept in the current history entry and never put in a public URL.
window.RavenLibrary = {
  snapshot() {
    const box = $('home-arcade').getBoundingClientRect();
    return {
      tape: mix.snapshot(), query: query.value, filter: filter.value, expanded: shelf.classList.contains('expanded'),
      left: shelf.scrollLeft, tabs: sections.scrollLeft, inView: box.top < innerHeight && box.bottom > 0
    };
  },
  restore(saved) {
    window.removeEventListener('hashchange', enterFromWelcome);
    mix.restore(saved.tape);
    query.value = saved.query || '';
    filter.value = saved.filter;
    if (!filter.value) filter.value = 'all';
    shelf.classList.toggle('expanded', Boolean(saved.expanded));
    list(false);
    const direction = en() ? 1 : -1;
    shelf.scrollLeft = direction * Math.abs(saved.left || 0);
    sections.scrollLeft = direction * Math.abs(saved.tabs || 0);
    updateRail();
  }
};
document.addEventListener('raven:language', translate);
document.addEventListener('raven:game-win', () => list(false));
window.addEventListener('storage', event => {
  if (event.key !== key && event.key !== null) return;
  wins.clear();
  readWins().forEach((score, id) => wins.set(id, score));
  list(false);
});

// The shell owns Back/Forward. A game entered from the gallery gets one history
// entry, even if the visitor plays several rounds or follows a next-game link.
function focusCover(link) {
  if (!link?.isConnected) return;
  link.focus({preventScroll:true});
  const row = link.closest('#featured-games');
  if (row) row.scrollIntoView({block:'start', behavior:'instant'});
  else link.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
}

function launch(id, from) {
  if (!active) {
    opener = from;
    // The shell will restore the exact scroll position saved by pushState.
    focusCover(from);
    if (!mix.keepHash && location.hash !== '#games' && !from?.closest('#hero-games')) history.replaceState(null, '', '#games');
    history.pushState({fromGames:true}, '', '#game-' + id);
  } else {
    history.replaceState(history.state, '', '#game-' + id);
  }
  syncPlayer();
}
function returnToGames() {
  // A canvas can report one tap twice, before the browser finishes Back.
  if (!active || closing) return;
  closing = true;
  if (history.state?.fromGames) {
    history.back();
  } else {
    // Direct bookmarks and the entrance also work without a preceding grid.
    history.replaceState(null, '', '#games');
    syncPlayer();
  }
}
window.RavenGames = {wins, navigate:launch, close:returnToGames};

function theater(open) {
  document.body.classList.toggle('rvnViewing', open);
  document.body.classList.toggle('rvnGaming', open);
  window.RavenArchiveAudio?.hold('home-game', open);
  document.dispatchEvent(new CustomEvent('raven:theater', {detail:{open,dialog}}));
}
function syncPlayer() {
  const id = location.hash.match(/^#game-([a-z0-9-]+)$/)?.[1];
  if (id === active) return;
  closing = false;
  const game = games[Number(id) - 1];
  const url = game ? new URL('./arcade/?embed=1&v=home-1#' + game.id, location.href) : featuredSource(id);
  if (!url) {
    if (!active) return;
    active = '';
    document.dispatchEvent(new CustomEvent('raven:playing'));
    const fullscreenExit = document.fullscreenElement && document.exitFullscreen();
    view.replaceChildren();
    dialog.close();
    theater(false);
    if (opener?.isConnected && (location.hash === '#games' || mix.keepHash || opener.closest('#hero-games'))) {
      focusCover(opener);
      const target = opener;
      fullscreenExit?.then(() => {
        if (!active) target.focus({preventScroll:true});
      }).catch(() => {});
    }
    opener = null;
    return;
  }
  if (!active) {
    opener ??= $('games').querySelector('a.gameIcon[data-game="' + id + '"], #home-shelf a[href="#game-' + id + '"]');
    dialog.showModal();
    theater(true);
  }
  active = id;
  document.dispatchEvent(new CustomEvent('raven:playing'));
  const frame = document.createElement('iframe');
  frame.title = game?.title || $('featured-games').querySelector('[data-game="' + id + '"] strong').textContent;
  $('playing-name').textContent = frame.title;
  frame.allow = 'autoplay; fullscreen; gamepad';
  frame.allowFullscreen = true;
  frame.src = url.href;
  frame.addEventListener('load', () => {
    if (!frame.isConnected || !frame.contentDocument) return;
    // The standalone engines have their own RAVEN exit links. Keep the
    // current gallery, search and scroll position when they run in the hall.
    if (!game) {
      const page = frame.contentDocument;
      if (id === 'ravnrise') {
        // Godot's hall button opens this exact public URL from its canvas.
        const gameWindow = frame.contentWindow;
        const open = gameWindow.open.bind(gameWindow);
        gameWindow.open = (target, ...args) => {
          if (target !== 'https://iid7oom21.github.io/abdulrhman/raven/?v=hall-1') return open(target, ...args);
          if (frame.isConnected) returnToGames();
          return window;
        };
      }
      page.addEventListener('click', event => {
        if (!event.target.closest('.raven-hub-link, .portal-link, #loading-back')) return;
        event.preventDefault();
        returnToGames();
      }, true);
    }
    frame.focus({preventScroll:true});
  });
  view.replaceChildren(frame);
}
function pickGame(event) {
  const link = event.target.closest('a[href^="#game-"], a[data-progress-game]');
  if (!link || event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  launch(link.dataset.progressGame || link.hash.slice(6), link);
}
$('games').addEventListener('click', pickGame);
$('hero-games')?.addEventListener('click', pickGame);
$('game-close').onclick = returnToGames;
dialog.addEventListener('cancel', event => { event.preventDefault(); returnToGames(); });
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await screen.requestFullscreen();
  } catch { fullscreen.hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
  fullscreen.setAttribute('aria-pressed', String(!!document.fullscreenElement));
});
window.addEventListener('hashchange', syncPlayer);
document.addEventListener('DOMContentLoaded', () => {
  translate();
  mix.readHash(true);
  syncPlayer();
});
