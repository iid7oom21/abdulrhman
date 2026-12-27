import { featuredSource } from './featured-games.js?v=home-1';
import { games, groups } from '../arcade/catalog.js';
import { key, readWins, createCards, filterGames } from '../arcade/gallery.js';

const $ = id => document.getElementById(id);
const shelf = $('home-shelf');
const filter = $('home-filter');
const query = $('home-query');
const expand = $('home-expand');
const previous = $('home-prev');
const next = $('home-next');
const shuffle = $('home-shuffle');
const progress = $('home-progress');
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

groups.forEach((name, i) => filter.add(new Option(name, String(i))));

function translate() {
  $('home-arcade-title').textContent = text('الألعاب المئة', '100 games in Arabic');
  query.placeholder = text('اسم اللعبة أو رقمها', 'Arabic title or number');
  query.setAttribute('aria-label', text('ابحث عن لعبة', 'Find a game'));
  filter.setAttribute('aria-label', text('تصفية الألعاب', 'Filter games'));
  const labels = en() ? ['All games', 'Completed', 'Unfinished'] : ['كل الألعاب', 'المكتملة', 'المتبقية'];
  labels.forEach((label, i) => filter.options[i].text = label);
  const random = text('اختر لي لعبة', 'Surprise me');
  shuffle.setAttribute('aria-label', random);
  shuffle.querySelector('span').textContent = random;
  progress.title = text('تمثالك وتقدّمك', 'Your statue and progress');
  progress.setAttribute('aria-label', progress.title + ' ' + wins.size + ' / 100');
  previous.setAttribute('aria-label', text('الألعاب السابقة', 'Previous games'));
  next.setAttribute('aria-label', text('الألعاب التالية', 'Next games'));
  $('home-no-games').textContent = text('ما فيه نتائج. جرّب اسمًا أو تصنيفًا ثانيًا.', 'No games found. Try a different name or filter.');
  $('game-close').querySelector('span').textContent = text('الألعاب', 'Games');
  fullscreen.setAttribute('aria-label', text('ملء الشاشة', 'Full screen'));
  updateRail();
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
  shelf.scrollBy({left: -direction * step * columns, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function list(reset = true) {
  const left = shelf.scrollLeft;
  matches = filterGames(query.value, filter.value, wins);
  shelf.replaceChildren(...matches.map(game => card(game, wins)));
  shelf.scrollLeft = reset ? 0 : left;
  $('home-no-games').hidden = !!matches.length;
  shuffle.disabled = !matches.length;
  progress.querySelector('span').textContent = wins.size + ' / 100';
  progress.setAttribute('aria-label', progress.title + ' ' + wins.size + ' / 100');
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
filter.onchange = () => { query.value = ''; list(); };
shuffle.onclick = () => launch(matches[Math.floor(Math.random() * matches.length)].id, shuffle);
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
function launch(id, from) {
  if (!active) {
    opener = from;
    from?.focus({preventScroll:true});
    if (location.hash !== '#games') history.replaceState(null, '', '#games');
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
    const fullscreenExit = document.fullscreenElement && document.exitFullscreen();
    view.replaceChildren();
    dialog.close();
    theater(false);
    if (location.hash === '#games' && opener?.isConnected) {
      opener.focus({preventScroll:true});
      opener.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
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
$('games').addEventListener('click', event => {
  const link = event.target.closest('a[href^="#game-"]');
  if (!link || event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  launch(link.hash.slice(6), link);
});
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
  list();
  syncPlayer();
});
