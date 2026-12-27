import {games, groups} from './catalog.js';
import {portrait} from './portraits.js';

export const key = 'raven.arcade.v1';

export function readWins() {
  const wins = new Map();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) for (const entry of saved) {
      if (!Array.isArray(entry)) continue;
      const [id, score] = entry;
      if (Number.isInteger(id) && games[id-1] && Number.isFinite(score)) wins.set(id, score);
    }
  } catch { /* Private browsing can disable storage. */ }
  return wins;
}

const number = n => String(n).padStart(2,'0');
export const clean = s => s.replace(/[أإآ]/g,'ا').replace(/[ً-ْ]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase().trim();

export function filterGames(queryString, choice, wins) {
  const term = clean(queryString);
  return games.filter(({id,title,group}) => {
    if (choice === 'done' && !wins.has(id) || choice === 'new' && wins.has(id)) return false;
    if (choice !== '' && Number.isInteger(+choice) && group !== +choice) return false;
    return !term || clean(title).includes(term) || +term === id;
  });
}

// Each gallery owns its nodes. Filtering can move them without rebuilding the illustrations.
export function createCards(prefix) {
  const previews = new Map();
  return ({id,title,group}, wins) => {
    if (!previews.has(id)) {
      const link = document.createElement('a');
      link.href = prefix+id;
      link.className = 'game';
      link.innerHTML = '<img width="320" height="200" alt="" loading="lazy" decoding="async">'+
        '<b dir="ltr"></b><span><strong></strong><small></small></span>';
      // Both the standalone arcade and the hall resolve covers from this module.
      // The original illustrations still work when a cover cannot be fetched.
      const image = link.querySelector('img');
      image.addEventListener('error', () => { image.src = portrait(id); }, {once:true});
      image.src = new URL('../assets/game-covers/' + String(id).padStart(3, '0') + '.webp', import.meta.url).href;
      link.querySelector('b').textContent = number(id);
      link.querySelector('strong').textContent = title;
      previews.set(id,link);
    }
    const item = previews.get(id);
    item.classList.toggle('done',wins.has(id));
    item.querySelector('small').textContent = groups[group]+(wins.has(id)?' · مكتملة':'');
    return item;
  };
}
