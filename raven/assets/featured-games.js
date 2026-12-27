// The gate and hall share the same public links. Only the player needs the engine URL.
export const featuredGames = [
  ['deleted-name-night', 'ليلة الاسم المحذوف', 'The Deleted Name Night', 'قيادة وتحقيق', 'Driving and investigation'],
  ['night-of-the-raven', 'ليلة الغراب', 'Night of the Raven', 'أكشن ومطاردة', 'Action and pursuit'],
  ['ravnrise', 'صعود رايفن', 'RAVEN Rise', 'قفز وتسلّق', 'Platformer'],
  ['space-worm', 'مسار الظلال', 'Trail of Shadows', 'منافسة في الساحة', 'Arena battle']
];
const root = new URL('../', import.meta.url);

export function featuredSource(slug) {
  if (!featuredGames.some(([id]) => id === slug)) return null;
  return new URL((slug === 'ravnrise' ? '' : 'games/') + slug + '/', root);
}

export function showGames(container, language, compact = false) {
  const en = language === 'en';
  container.setAttribute('aria-label', en ? 'Play RAVEN games' : 'العب ألعاب رايفن');
  for (const [slug, ar, english, genre, englishGenre] of featuredGames) {
    let link = container.querySelector('[data-game="'+slug+'"]');
    if (!link) {
      link = document.createElement('a');
      link.className = 'gameIcon';
      link.dataset.game = slug;
      link.hreflang = 'ar';
      if (container.id === 'featured-games') link.id = slug === 'space-worm' ? 'rvnSpaceWormDoor' : slug;
      const tile = document.createElement('span');
      tile.className = 'gameArt';
      const image = new Image(627,627);
      const url = new URL('assets/game-icons/'+slug, root).href;
      image.alt = '';
      image.decoding = 'async';
      image.sizes = compact ? '(max-width: 580px) 22vw, 126px' : '(max-width: 640px) 45vw, (max-width: 1200px) 24vw, 270px';
      image.loading = compact ? 'eager' : 'lazy';
      image.srcset = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType)
        ? url+'-sm.webp 270w' : url+'-sm.webp 270w, '+url+'.webp 627w';
      image.src = url+'.webp';
      tile.append(image);
      link.append(tile, document.createElement('strong'));
      if (!compact) link.append(document.createElement('small'));
      container.append(link);
    }
    if (compact) link.href = new URL('?lang=' + (en ? 'en' : 'ar') + '#game-' + slug, root);
    else if (container.id === 'featured-games') link.href = '#game-' + slug;
    else {
      link.href = featuredSource(slug).pathname;
      if (slug === 'ravnrise') link.target = '_top';
    }
    link.querySelector('strong').textContent = en ? english : ar;
    if (!compact) link.querySelector('small').textContent = en ? englishGenre : genre;
  }
}

const shelf = document.querySelector('[data-featured-games]');
if (shelf) {
  const translate = () => showGames(shelf, document.documentElement.lang);
  translate();
  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', translate, { once:true });
  document.addEventListener('raven:language', translate);
}
