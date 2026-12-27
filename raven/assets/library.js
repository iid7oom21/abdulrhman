// Public destinations only. Reuse the same labels, routes and music order as the individual rooms.
import { activities } from './world-catalog.js';
import { featuredGames } from './featured-games.js?v=unified-1';
import { TRACKS } from '../../site-audio.js?v=hall-all-2';
import { clean, filterGames } from '../arcade/gallery.js?v=cinema-1';

export const collections = {
  all: ['الكل', 'All'],
  games: ['الألعاب', 'Games'],
  shorts: ['ألعاب قصيرة', 'Quick games'],
  screen: ['الحلقات والمقاطع', 'Films and clips'],
  case: ['التحقيق', 'Investigation'],
  studio: ['الاستوديو', 'Studio'],
  music: ['الموسيقى', 'Music'],
  night: ['آخر الليل', 'Late Night'],
  ink: ['ليالي الحبر', 'Ink Nights'],
  workshops: ['بعد العرض', 'After the Show'],
  cinema: ['تجارب السينما', 'Cinema games'],
  lab: ['المختبر', 'Lab'],
  extras: ['خطط ودفاتر', 'Plans and notebooks']
};

const rooms = [
  ['episode-1', 'screen', 'RAVEN 17 · الحلقة الأولى', 'RAVEN 17 · Episode 1', './episodes/?episode=1', './assets/home/episode-1.webp'],
  ['episode-2', 'screen', 'RAVEN 17 · الحلقة الثانية', 'RAVEN 17 · Episode 2', './episodes/?episode=2', './assets/home/episode-2.webp'],
  ['episode-3', 'screen', 'RAVEN 17 · الحلقة الثالثة', 'RAVEN 17 · Episode 3', './episodes/?episode=3', './assets/home/episode-3.webp'],
  ['opening', 'case', 'الاسم المحذوف', 'The Deleted Name', './deleted-name/', './assets/home/case-record-780.webp'],
  ['cast', 'case', 'شخصيات الاسم المحذوف', 'The Deleted Name cast', '#faces-title', './assets/images/deleted-name/web/claire-600.webp'],
  ['studio', 'studio', 'استوديو المشاهد', 'Scene studio', '../studio/', '../studio/visual-lab/media/poster-landscape.webp'],
  ['visual-lab', 'studio', 'مكتبة الصور والمشاهد', 'Visual gallery', '../studio/visual-lab/', '../studio/visual-lab/assets/02-archive.webp'],
  ['kin', 'studio', 'مساحة رايفن × Kin', 'RAVEN × Kin', './kin/', './kin/media/gallery-places.webp'],
  ['onair', 'studio', 'بوابة رايفن · Onair', 'RAVEN Onair', './onair/', './onair/assets/gallery-posters-BiWNw02X.webp'],
  ['wide', 'screen', 'اللقطة الواسعة', 'Wide shot', '#atmosphere-archive-opening', './assets/atmosphere-v1/archive-opening.webp'],
  ['shoulder', 'screen', 'من فوق الكتف', 'Over the shoulder', '#atmosphere-over-shoulder', './assets/atmosphere-v1/over-shoulder.webp'],
  ['detail', 'screen', 'الورق والهاتف', 'Paper and phone', '#atmosphere-paper-detail', './assets/atmosphere-v1/paper-detail.webp']
].map(([id, group, ar, en, path, image]) => ({id, group, ar, en, path, image}));

const featured = featuredGames.map(([id, ar, en]) =>
  ({id, group:'games', ar, en, path:'#game-' + id, image:'./assets/game-covers/' + id + '.webp'}));

const music = TRACKS.map(({title, file}, index) => ({
  id:'song-' + index, group:'music', ar:title, en:title, path:'../' + file, index
}));

// Start with recognisable items from each section and keep each collection in its own order.
const other = [...rooms, ...activities, ...music];
const queues = Object.keys(collections).map(group => other.filter(item => item.group === group));
const mixed = [];
const longest = Math.max(...queues.map(queue => queue.length));
for (let i = 0; i < longest; i++) {
  for (const queue of queues) if (queue[i]) mixed.push(queue[i]);
}

export function results(value, choice, wins) {
  const term = clean(value);
  if (choice === 'shorts' || !(choice in collections)) return filterGames(value, choice, wins);
  const includeGames = choice === 'all' || choice === 'games';
  const shorts = includeGames ? filterGames(value, 'all', wins) : [];
  // A bare number always opens up the corresponding numbered game, including Eastern Arabic digits.
  if (includeGames && /^\d+$/.test(term)) return shorts;
  function matches(item) {
    if (!term) return true;
    const names = [item.ar, item.en, ...collections[item.group]].join(' ');
    return clean(names).includes(term);
  }
  const covers = includeGames ? featured.filter(matches) : [];
  // The four featured games already appear above the library. Start with a page
  // of quick games on phones, then show the featured covers together.
  if (choice === 'games') return [...shorts.slice(0, 4), ...covers, ...shorts.slice(4)];
  if (choice !== 'all') return other.filter(item => item.group === choice && matches(item));
  if (term) return [...covers, ...shorts, ...mixed.filter(matches)];
  // Keep the four covers in the full inventory as well as the featured row.
  const all = [];
  for (let i = 0; i < Math.max(shorts.length, mixed.length); i += 2) {
    all.push(...shorts.slice(i, i + 2), ...mixed.slice(i, i + 2));
    if (i === 4) all.push(...covers);
  }
  return all;
}

const tiles = new Map();
export function tile(item, english) {
  const {id, group, path, image, index} = item;
  let link = tiles.get(id);
  if (!link) {
    link = document.createElement('a');
    link.className = 'rvnItem';
    link.dataset.entry = id;
    link.dataset.group = group;
    link.id = 'entry-' + id;
    if (image) {
      const art = new Image(320, 200);
      art.alt = '';
      art.loading = 'lazy';
      art.decoding = 'async';
      if (group === 'games') {
        art.addEventListener('error', () => { art.src = './assets/game-icons/' + id + '-sm.webp'; }, {once:true});
      }
      art.src = image;
      link.append(art);
    } else {
      const sleeve = document.createElement('div');
      sleeve.className = 'recordSleeve';
      sleeve.setAttribute('aria-hidden','true');
      sleeve.style.setProperty('--hue', (205 + index * 37) % 360);
      sleeve.textContent = String(index + 1).padStart(2, '0');
      link.append(sleeve);
      link.addEventListener('click', event => {
        if (!window.RavenArchiveAudio?.playTrack || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        window.RavenArchiveAudio.playTrack(index);
      });
    }
    const words = document.createElement('span');
    const name = document.createElement('strong');
    name.dir = 'auto';
    words.append(name, document.createElement('small'));
    link.append(words);
    tiles.set(id, link);
  }
  if (path.startsWith('#') || group === 'music') link.href = path;
  else {
    const url = new URL(path, location.href);
    url.searchParams.set('lang', english ? 'en' : 'ar');
    link.href = url.pathname + url.search + url.hash;
  }
  link.lang = english ? 'en' : 'ar';
  link.dir = english ? 'ltr' : 'rtl';
  link.querySelector('strong').textContent = english ? item.en : item.ar;
  link.querySelector('small').textContent = collections[group][english ? 1 : 0]
    + (group === 'music' ? ' · ' + (index + 1) : '');
  return link;
}
