// Theme changes only select a source. The browser keeps the existing image,
// its request priorities and its native choice of resolution.
const root = document.documentElement;

function selectLight(source) {
  const media = root.dataset.reading === 'amber' ? source.dataset.amber : 'not all';
  if (source.media !== media) source.media = media;
}

function syncCovers() {
  document.querySelectorAll('source[data-amber]').forEach(selectLight);
}

syncCovers();
new MutationObserver(syncCovers).observe(root, { attributes: true, attributeFilter: ['data-reading'] });

// The gate and the two workshop directories create their covers after load.
export function cover(image, moon, gold) {
  const picture = document.createElement('picture');
  picture.className = 'rvn-cover';
  const warm = document.createElement('source');
  warm.dataset.amber = 'all';
  selectLight(warm);
  warm.srcset = new URL('gold/' + gold, import.meta.url).href;
  // A failed variant must not keep a later, healthy variant hidden.
  image.addEventListener('error', () => { image.hidden = true; });
  image.addEventListener('load', () => { image.hidden = false; });
  picture.append(warm, image);
  image.src = new URL('moon/' + moon, import.meta.url).href;
  return picture;
}
