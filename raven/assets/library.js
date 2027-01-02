// Public destinations only. Reuse the same labels, routes and music order as the individual rooms.
import { activities } from './world-catalog.js?v=desk-1';
import { roads, roadCover, roadTitle, roadFilter, groups, groupOf } from '../dispatch/wave/catalog.js?v=atlas-1';
import { items as shadowFiles, shadowCover, shadowTitle, shadowFilter, groups as shadowRooms, groupOf as roomOf } from '../dispatch/third/catalog.js?v=home-1';
import { tales } from '../short-cases/catalog.js';
import { CASES } from '../dispatch/cases/catalog.js';
import { duration } from '../arcade/labels.js';
import { featuredGames } from './featured-games.js?v=midnight-1';
import { TRACKS } from '../../site-audio.js?v=midnight-1';
import { clean, filterGames } from '../arcade/gallery.js?v=midnight-1';

export const collections = {
  all: ['الكل', 'All'],
  games: ['الألعاب', 'Games'],
  shorts: ['ألعاب قصيرة', 'Quick games'],
  roads: ['ليالي الطريق', 'Road nights'],
  shadow: ['ملفات الظل', 'Shadow files'],
  tales: ['ألغاز الحكايات', 'Story puzzles · Arabic'],
  files: ['ملفات الليل','Files'],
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
  ['taif', 'case', 'الاسم المحذوف · مكتبة طيف', 'The Deleted Name · Taif Library (Arabic)', './deleted-name/taif/', './assets/home/moon/journal-480.webp'],
  ['opening', 'case', 'الاسم المحذوف · افتتاح قصير مستقل', 'The Deleted Name · Separate opening', './deleted-name/', './assets/home/case-record-780.webp'],
  ['patrol', 'case', 'الوردية الأخيرة', 'The Last Shift', './dispatch/#patrol', './assets/home/last-shift-sm.webp', 5],
  ['bell', 'case', 'مفتاح النزيل', 'The Guest Key', './dispatch/#bell', './dispatch/bell/tile.webp', 1],
  ['cast', 'case', 'شخصيات الاسم المحذوف', 'The Deleted Name cast', '#faces-title', './assets/images/deleted-name/web/claire-600.webp'],
  ['studio', 'studio', 'استوديو المشاهد', 'Scene studio', '../studio/', '../studio/visual-lab/assets/02-archive.webp'],
  ['visual-lab', 'studio', 'مكتبة الصور والمشاهد', 'Visual gallery', '../studio/visual-lab/', './assets/home/tile-ink.webp'],
  ['kin', 'studio', 'مساحة رايفن × Kin', 'RAVEN × Kin', './kin/', './kin/media/gallery-places.webp'],
  ['onair', 'studio', 'بوابة رايفن · Onair', 'RAVEN Onair', './onair/', './onair/assets/gallery-posters-BiWNw02X.webp'],
  ['pier-seven', 'night', 'نداء الرصيف ٧', 'Pier Seven', './games/pier-seven/', './games/pier-seven/art/channel.webp'],
  ['wide', 'screen', 'اللقطة الواسعة', 'Wide shot', '#atmosphere-archive-opening', './assets/atmosphere-v1/archive-opening.webp'],
  ['shoulder', 'screen', 'من فوق الكتف', 'Over the shoulder', '#atmosphere-over-shoulder', './assets/atmosphere-v1/over-shoulder.webp'],
  ['detail', 'screen', 'الورق والهاتف', 'Paper and phone', '#atmosphere-paper-detail', './assets/atmosphere-v1/paper-detail.webp']
].map(([id, group, ar, en, path, image, minutes]) => ({id, group, ar, en, path, image, minutes}));

const featured = featuredGames.map(([id, ar, en]) =>
  ({id, group:'games', ar, en, path:'#game-' + id, image:'./assets/game-covers/' + id + '.webp'}));

featured.push({id:'ninth-line', group:'games', ar:'الخط التاسع', en:'The Ninth Line',
  path:'./games/ninth-line/', image:'./assets/game-covers/ninth-line.webp'});
const music = TRACKS.map(({title, file}, index) => ({
  id:'song-' + index, group:'music', ar:title, en:title, path:'../' + file, index
}));

// Start with recognisable items from each section and keep each collection in its own order.
const headings = ['Cut one shot','Missing seconds','The fourth signature','Night watch','Light table','Witness angles','Light signals','Archive message','Three threads','Late platform','Remove a line','The time conflict','Mute the score','The other side','Waiting or fleeing','Desk microscope','Three questions','Rain courier','Opening shot','Silent witness','The signature safe','Cost of a clue','Hidden frequency','Hypotheses','Detective rank'];
const times = [20,45,30,120,60,45,50,30,90,120,30,60,30,120,45,60,90,60,30,45,45,60,40,60,30];
const files = CASES.map(({id,title,cover,tag},i)=>({
  id:'file-'+id,group:'files',ar:title,en:headings[i],tag,seconds:times[i],
  path:'./dispatch/#case-'+id,image:'./dispatch/'+cover.slice(2)
}));
const nights = roads.map(({id,title}) => {
  const cover = roadCover(id);
  return {
    id:'road-' + id, group:'roads', ar:title, en:roadTitle(id,true), number:id,
    path:'./dispatch/#entry-' + id,
    image:cover.startsWith('../') ? cover.slice(1) : './dispatch/' + cover.slice(2)
  };
});
const shadows = shadowFiles.map(({id,title}) => ({
  id:'shadow-' + id, group:'shadow', ar:title, en:shadowTitle(id,true), number:id,
  path:'./dispatch/#entry-' + id, image:'./dispatch/' + shadowCover(id).slice(2)
}));
const numbered = [...nights, ...shadows];
const stories = tales.map(({id, ar, en, art}) => ({
  id:'tale-' + id, group:'tales', ar, en,
  path:'./short-cases/?story=' + id, image:'./' + art
}));
const other = [...rooms, ...activities, ...music, ...files, ...numbered, ...stories];
const songTimes = [234,226,203,241,248,272,218,208,220,202,217,283,212,218,237,212,238,255];
const filmTimes = {'episode-1':82,'episode-2':116,'episode-3':238,wide:10,shoulder:10,detail:10};
function runtime(item,en) {
  if (item.id === 'ninth-line') return en ? '9 chapters' : '٩ فصول';
  if (item.id === 'taif') return en ? '8 chapters' : '٨ فصول';
  const sec = item.group==='music'?songTimes[item.index]:filmTimes[item.id];
  if (sec) return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  const estimated = item.seconds || 60*item.minutes;
  if (!estimated) return '';
  return (item.seconds && [1,4,10].includes(+item.id.slice(5))?'':'≈ ')+duration(estimated,en);
}
const queues = Object.keys(collections).map(group => other.filter(item => item.group === group));
// In the mixed shelf the five Shadow file rooms take turns, starting with the film scenes.
const turn = ({number}) => (number - 1) % 10 * 5 + (roomOf(number) + 3) % 5;
queues[Object.keys(collections).indexOf('shadow')].sort((a, b) => turn(a) - turn(b));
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
  // 1–100 are quick games, 101–200 Road nights and 201–250 Shadow files, even with Arabic digits.
  const volumes = {roads:roadFilter(term), shadow:shadowFilter(term)};
  if (includeGames && /^\d+$/.test(term)) {
    if (choice === 'all' && +term > 100) return numbered.filter(item => item.number === +term);
    return shorts;
  }
  function matches(item) {
    if (!term) return true;
    if (item.id === 'ninth-line' && clean('رعب نفسي غرفة البدالة الغرفة محبوس ألغاز الشقة ١٧ مراقبة إيفلين فيرا الخط ٩ Psychological horror locked room apartment Evelyn Vera').includes(term)) return true;
    if (item.id === 'pier-seven' && clean('شريط العودة ساعي الحبر صوت الموجة Return reel Ink courier Radio watch Pier 7').includes(term)) return true;
    if (volumes[item.group]) return volumes[item.group](item.number);
    const names = [item.ar, item.en, ...collections[item.group]].join(' ');
    return clean(names).includes(term);
  }
  const covers = includeGames ? featured.filter(matches) : [];
  // The featured games already appear above the library. Start with a page
  // of quick games on phones, then show the featured covers together.
  if (choice === 'games') return [...shorts.slice(0, 4), ...covers, ...shorts.slice(4)];
  if (choice !== 'all') return other.filter(item => item.group === choice && matches(item));
  if (term) return [...covers, ...shorts, ...mixed.filter(matches)];
  // Keep the covers in the full inventory as well as the featured row.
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
      if (id === 'ninth-line') {
        art.addEventListener('error', () => { art.src = './games/ninth-line/art/card.webp'; }, {once:true});
      } else if (group === 'games') {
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
  const type = !english && item.tag || collections[group][english ? 1 : 0];
  const room = group === 'roads' ? groups[groupOf(item.number)] : group === 'shadow' && shadowRooms[roomOf(item.number)];
  link.querySelector('small').textContent = room
    ? room[english ? 2 : 1] + ' · ' + item.number
    : [type, runtime(item,english)].filter(Boolean).join(' · ');
  return link;
}
