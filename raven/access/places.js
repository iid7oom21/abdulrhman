// Only public location IDs are shared. Do not use the page query, a save,
// prompt, character name or account details as a path in the database.
const places = [
  /^(dispatch-(bell|patrol|case-([1-9]|1[0-9]|2[0-5])|short-(5[1-9]|6[0-9]|7[0-5])|club-(7[6-9]|[89][0-9]|100)|entry-(10[1-9]|1[1-9][0-9]|2[0-4][0-9]|250)))$/,
  /^(story-(0[1-9]|[12][0-9]|30)|episode-[1-3])$/,
  /^(gate|case|episodes|archive|studio|night|stories|workshops|laboratory|pier|pier-rescue|ninth-line|deleted-name-night|night-of-the-raven|ravnrise|space-worm)$/,
  /^(game-([1-9]|[1-9][0-9]|100))$/,
  /^(pier-(film|radio)-[0-2])$/,
  /^(pier-ink-[0-2]-([0-9]|1[0-9]|2[0-4]))$/,
  /^(late-night-(ash-harbor|behind-frame|burnt-letter|casebook|cctv-lens|city-radio|coast-map|curtain-party|custody-chain|darkroom-minute|deduction-b3|director-sentence|dome-sky|echo-last-seat|echo-room|echo-two|empty-chairs|episode-ends|fabric-wind|festival-chair|floor-13|handless-clock|harbour-sonar|harbour-watch|idea-to-studio|ink-alley|ink-apology|ink-beacon|ink-camera|ink-courier|ink-cut|ink-ferry|ink-fingerprint|ink-letters|ink-lines|ink-page|ink-paint-room|ink-recordings|ink-room03|ink-stars|ink-studio|instant-camera|inverted-room|last-call|last-minute-auction|lost-and-found|lost-montage|lying-detective|memory-lift|memory-lock|my-notebook|mystery-b2|negative-film|nightshift-ending|nightshift-gift|nightshift-held|nightshift-mirrors|nightshift-paper|nightshift-post|nightshift-ride|nightshift-rivals|nightshift-seat|nightshift-window|one-lie-witness|puzzle-owner|radio-cipher|reading-actor|reel-run|replay-caller|scattered-archive|screening-room|seven-windows|shadow-map|sound-museum|station-shadow|third-witness|three-evening|tide-harbor|time-door|tonight-case|torn-confession|train-2340|weekend|weightless-cam))$/,
  /^(after-show-25-(01-last-send|02-shift|03-light|04-foley|05-archive|06-continuity|07-budget|08-duo|09-daily|10-night|11-brief|12-tweak|13-board|14-subs|15-sound|16-fast-cut|17-memory|18-rhythm|19-shadow|20-fx-time|21-sort|22-rehearsal|23-map|24-curtain|25-picker))$/,
  /^(lab-(chords|game-of-life|kanban|palette|particles|physics|portfolio|probability|warp))$/,
  /^(after-show-(titles|parallax|subtitles|blocking|forced-scale|matte|zoetrope|costume|rainbox|stopmotion|description|wayfinding|leitmotif|shadows|performance|popup|film-ink|scenic-texture|split-screen|branch-film|edit|projection|light|sound|archive|continuity|budget|grade|camera|festival|daily|duo|free|brief|custom|card))$/,
]
export const validPlace = value => typeof value === 'string' && places.some(re => re.test(value))
export const kinds = ['light','caution','feather']
export const tag = (place, kind) => {
  if (!validPlace(place) || !kinds.includes(kind)) throw new Error('Unknown marker')
  return 'raven/v1/' + place
}

export function composePlace(url, root, waypoint = '') {
  if (url.origin !== root.origin) return 'gate'
  if (!url.pathname.startsWith(root.pathname)) return url.pathname.includes('/studio/') ? 'studio' : 'case'
  const path = url.pathname.slice(root.pathname.length).replace(/(?:content|index)\.html$/, '').replace(/\.html$|\/$/,'')
  if (!path || path === 'arcade') {
    const item = path ? url.hash.match(/^#(\d{1,3})$/)?.[1] :
      url.hash.match(/^#game-(\d{1,3}|deleted-name-night|night-of-the-raven|space-worm|ravnrise)$/)?.[1]
    const key = /^\d+$/.test(item) ? 'game-' + item : item
    return validPlace(key) ? key : 'gate'
  }
  if (path === 'dispatch') {
    // A shared activity can have a private variant suffix. Keep the public number only.
    const activity = url.hash.match(/^#(entry-(?:1\d{2}|200))(?:~[a-zA-Z0-9_-]{1,38})?$/)?.[1] ||
      url.hash.match(/^#((?:case|short|club|entry)-\d{1,3}|bell|patrol)$/)?.[1]
    const id = 'dispatch-' + activity
    return validPlace(id) ? id : 'archive'
  }
  if (path === 'short-cases' || path === 'episodes') {
    const story = path === 'short-cases'
    const kind = story ? 'story' : 'episode'
    const id = kind + '-' + url.searchParams.get(kind)
    return validPlace(id) ? id : (story ? 'stories' : 'episodes')
  }
  if (path === 'games/pier-seven') {
    if (validPlace(waypoint) && waypoint.startsWith('pier-')) return waypoint
    return 'pier'
  }
  const [area, item] = path.split('/')
  const key = area === 'games' ? item : area === 'after-show' ? area + '-' + (url.searchParams.get('activity') || '') : path.replace('/','-')
  if (validPlace(key)) return key
  const areas = {
    'after-show':'workshops', 'after-show-25':'workshops', 'late-night':'night', lab:'laboratory',
    'deleted-name':'case', 'short-cases':'stories', 'investigation-lab':'case', dispatch:'archive', episodes:'episodes'
  }
  return Object.hasOwn(areas,area) ? areas[area] : 'gate'
}

// One observer follows the active page. A new movie frame or toolbar render
// never opens a listener of its own, and a replaced page is disconnected.
export function observePlace(onChange) {
  const root = new URL('../', import.meta.url)
  let cleanup = () => {}, previous, scheduled = false, closed = false
  function queue() {
    if (scheduled || closed) return
    scheduled = true
    requestAnimationFrame(scan)
  }
  function scan() {
    scheduled = false
    if (closed) return
    cleanup()
    const watchers = []
    const listen = (node,event) => {
      node.addEventListener(event, queue)
      watchers.push(() => node.removeEventListener(event, queue))
    }
    let frame = window
    for (let i=0; i<3; i++) {
      listen(frame,'hashchange')
      listen(frame,'popstate')
      listen(frame.document,'raven:playing')
      listen(frame.document,'raven:pier')
      listen(frame.document,'raven:checkpoint')
      // The workshop and episode selectors update the URL without hashchange.
      if (/\/(after-show|episodes)\//.test(frame.location.pathname)) listen(frame.document,'click')
      const child = frame.document.querySelector('#site-content, #game-dialog[open] #game-view iframe')
      if (!child) break
      listen(child,'load')
      if (!child.contentDocument || child.contentDocument.URL === 'about:blank') break
      frame = child.contentWindow
    }
    cleanup = () => watchers.forEach(fn => fn())
    const spot = frame.document.querySelector('[data-mark-spot]')
    const location = composePlace(new URL(frame.location.href),root,spot?.dataset.markSpot)
    if (location === previous?.location && previous?.spot === spot) return
    previous = { location, spot }
    onChange(location, spot)
  }
  scan()
  return () => { closed = true; cleanup() }
}
