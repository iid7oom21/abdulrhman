import {kinds, tag, observePlace, validPlace} from './places.js'

// The public object has just three integer counters. The per-user receipt has
// its own read rule. Both writes must pass together or neither one is stored.
export function followBeacons(api, database, user, render, showTile) {
  let detach = () => {}, closed = false, connected = false
  let place, waypoint, mine, counters, busy = false, failed = false, rev = 0
  function display() {
    if (closed || !place) return
    render({
      place, waypoint, mine, counters,
      busy, failed, connected,
      ready: connected && counters !== undefined && mine !== undefined && !failed
    })
  }
  const disconnect = api.onValue(api.ref(database, '.info/connected'), snap => {
    connected = snap.val() === true
    display()
  })
  const unwatch = observePlace((id, target) => {
    rev++
    const current = rev
    detach()
    place = id
    waypoint = target
    counters = undefined
    mine = undefined
    failed = false
    busy = false
    display()
    const base = tag(id,kinds[0])
    const error = () => { if (rev === current) { failed = true; display() } }
    const marks = api.onValue(api.ref(database,base+'/marks'), snap => {
      if (current !== rev) return
      const raw = snap.val() || {}
      counters = Object.fromEntries(kinds.map(k => [k,Number.isSafeInteger(raw[k]) ? raw[k] : 0]))
      display()
    }, error)
    const receipt = api.onValue(api.ref(database,base+'/by/'+user.uid),snap => {
      if (current !== rev) return
      mine = snap.val() || null
      display()
    }, error)
    // The courier sees the next step before taking it. Listen only to the
    // current tile and up to four neighbouring squares, never to another UID.
    const adjacent = []
    if (target && place.startsWith('pier-ink-')) {
      const chart = target.ownerDocument.querySelector('#chart')
      const actor = chart?.querySelector('[data-kind="@"]')
      const from = Number(actor?.dataset.square)
      for (const cell of chart?.querySelectorAll('[data-map-place]') || []) {
        const n = Number(cell.dataset.square)
        const distance = Math.abs(n % 5 - from % 5) + Math.abs(Math.floor(n/5) - Math.floor(from/5))
        const point = cell.dataset.mapPlace
        if (!validPlace(point) || !point.startsWith('pier-ink-') || !(distance <= 1)) continue
        const stop = api.onValue(api.ref(database,tag(point,kinds[0])+'/marks'), snap => {
          if (current === rev) showTile(cell, snap.val())
        }, () => { if (current === rev) showTile(cell,null) })
        adjacent.push(() => { stop(); showTile(cell,null) })
      }
    }
    detach = () => { marks(); receipt(); adjacent.forEach(fn => fn()) }
  })
  return {
    async leave(kind) {
      if (closed || !connected || failed || busy || mine !== null || !counters || !kinds.includes(kind)) return
      const current = rev
      const base = tag(place,kind)
      busy = true
      display()
      try {
        await api.update(api.ref(database,base), {
          ['marks/'+kind]:api.increment(1),
          ['by/'+user.uid]:kind
        })
      } catch {
        // Rollbacks and lost permissions must not look like a saved sign.
        if (current === rev && !closed) failed = true
      } finally {
        if (current === rev) { busy = false; display() }
      }
    },
    close() {
      closed = true
      rev++
      unwatch()
      detach()
      disconnect()
    }
  }
}
