// Small, defensive readers shared by the hall and the night desk.
export const store = (key, fallback, area = 'localStorage') => {
  try { return JSON.parse(window[area].getItem('raven.dispatch.' + key)) ?? fallback; }
  catch { return fallback; }
};
export function save(key, value, area = 'localStorage') {
  try { window[area].setItem('raven.dispatch.' + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
export function solved() {
  const won = store('wins.v1', []);
  return new Set(Array.isArray(won) ? won.filter(id => Number.isInteger(id) && id > 0 && id <= 23) : []);
}
export const visits = () => {
  const paths = store('trail', [], 'sessionStorage');
  return ['home','episodes','deleted-name'].filter(v => Array.isArray(paths) && paths.includes(v));
};
export function resume() {
  const done = solved();
  const entries = Object.entries(store('progress.v1', {}))
    .filter(([id,v]) => /^([1-9]|1\d|2[0-3])$/.test(id) && !done.has(+id) && Number.isFinite(v?.at))
    .sort((a,b) => b[1].at - a[1].at);
  const night = store('night', null);
  const path = night?.path;
  if (/^[a-z0-9-]+\.html$/.test(path) && night.at > (entries[0]?.[1].at || 0)) {
    return new URL('../late-night/' + path, import.meta.url).href;
  }
  if (entries.length) return new URL('./#case-' + entries[0][0], import.meta.url).href;
  return '';
}
export function highlight(settings) {
  const quiet = !!settings;
  document.documentElement.toggleAttribute('data-quiet',quiet);
  if(quiet) document.querySelectorAll('#ravenHeroMotion,.archive-intro').forEach(v=>v.pause());
}
// The pages around this one, up to the player: one level for a page of its own, two inside the homepage.
function around() {
  const pages = [];
  for (let page = window; page.parent !== page && !page.RavenSite;) pages.push(page = page.parent);
  return pages.at(-1)?.RavenSite ? pages : [];
}
export function quietMode(quiet) {
  save('quiet', quiet);
  highlight(quiet);
  for (const page of around()) {
    page.document.documentElement.toggleAttribute('data-quiet',quiet);
    if (!page.RavenSite) page.dispatchEvent(new CustomEvent('raven:quiet',{detail:quiet}));
  }
  dispatchEvent(new CustomEvent('raven:quiet',{detail:quiet}));
}
export const reduced = () => document.documentElement.hasAttribute('data-quiet') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function shortcut(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.defaultPrevented ||
     e.target.closest('input,select,textarea,[contenteditable],video,audio,[role="textbox"]') ||
     document.querySelector('dialog[open], [aria-modal=true]:not([hidden])')?.getClientRects().length) return;
  const code = e.code;
  if (code === 'KeyM') {
    if (!window.RavenArchiveAudio) return;
    around().at(-1)?.RavenSite.toggleMusic?.();
  } else if (code === 'KeyT' && document.getElementById('rvnOpenTerminal')) {
    document.getElementById('rvnOpenTerminal').click();
  } else if (code === 'KeyN') quietMode(!document.documentElement.hasAttribute('data-quiet'));
  else if (['KeyE','KeyT','Slash'].includes(code)) {
    const target = new URL('./' + ({KeyE:'#cases',KeyT:'#terminal',Slash:'#guide'})[code], import.meta.url);
    if (window.RavenInside) window.RavenInside.go(target.hash.slice(1));
    else if (target.pathname === location.pathname) location.hash = target.hash;
    else if (!window.ravenNavigate?.(target.href)) location.href = target.href;
  } else return;
  e.preventDefault();
}
