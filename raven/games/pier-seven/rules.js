// A shift is reproducible after a reload. All three desks use the same shift.
export const desks = ['film', 'ink', 'radio']
export const signals = ['.−.−', '−..−', '..−−', '−.−.', '.−−.', '−−..']
const mod = (n, m) => ((n % m) + m) % m
const value = (seed, i, limit) => {
  let v = (seed ^ Math.imul(i + 1, 0x9e3779b9)) >>> 0
  v = Math.imul(v ^ v >>> 16, 0x7feb352d)
  v = Math.imul(v ^ v >>> 15, 0x846ca68b)
  return ((v ^ v >>> 16) >>> 0) % limit
}

export function createShift(seed) {
  return { seed, film: 0, ink: 0, radio: 0, misses: 0, rescued: false }
}
export function restoreShift(raw) {
  try {
    const saved = JSON.parse(raw)
    if (!Number.isSafeInteger(saved.seed) || saved.seed < 0 || saved.seed > 0xffffffff) return
    const shift = createShift(saved.seed)
    for (const d of desks) {
      if (![0, 1, 2, 3].includes(saved[d])) return
      shift[d] = saved[d]
    }
    if (Number.isSafeInteger(saved.misses) && saved.misses > 0) shift.misses = saved.misses
    shift.rescued = saved.rescued === true && desks.every(d => shift[d] === 3)
    return shift
  } catch {
    return undefined
  }
}

export function answer(seed) {
  return { film: value(seed, 0, 3), ink: value(seed, 1, 3), radio: signals[value(seed, 2, signals.length)] }
}

export function dispatch(shift, order) {
  const expected = answer(shift.seed)
  if (shift.rescued || !desks.every(d => shift[d] === 3)) return
  const error = desks.find(d => expected[d] !== order[d])
  if (error) return { ...shift, misses: shift.misses + 1, error }
  return { ...shift, rescued: true }
}

// Time in tenths of a second. Pulling the film in either direction finds the same image.
export function clips(seed, reel) {
  const missing = answer(seed).film
  const order = [1, 2, 0].map(i => (i + missing) % 3)
  const start = value(seed, 4 + reel, 3)
  return [0, 1, 2].map(i => {
    const j = mod(start + i * (1 + value(seed, 8 + reel, 2)), 3)
    return {
      crest: order[j],
      heading: reel === 2 ? -1 : (j === reel || j === 2 ? 1 : -1) * (reel ? -1 : 1),
      lamps: reel === 2 ? j % 2 + 1 : j === 2 ? 2 - reel : 1 + reel,
      at: 20 + 40 * i + value(seed, 16 + i + reel * 3, 9) - 4
    }
  })
}

export function frame(seed, reel, time) {
  const boats = clips(seed, reel).map(c => ({
    ...c,
    x: 0.5 + c.heading * (time - c.at) / 50,
    aligned: Math.abs(c.at - time) <= 5
  }))
  const boat = boats.reduce((a, b) => Math.abs(a.x - 0.5) < Math.abs(b.x - 0.5) ? a : b)
  const match = reel === 2 ? boat.crest === answer(seed).film :
    boat.heading === (reel === 0 ? 1 : -1) && boat.lamps === reel + 1
  return { boats, boat, match: match && boat.aligned }
}

// North is always up. The printed plates may be reflected, but the canonical
// cell numbers used for shared wayfinding are the same for every player.
const streets = [
  ['S..#E', '.#...', '.###.', '...#.', '##.L.'],
  ['S#.DE', '..T##', '#.#L.', 'B...T', '##...'],
  ['S#E#L', 'T#D#.', '.#..T', '..##.', '#.B..']
]
export const reflect = (index, mode) => {
  const x = index % 5, y = Math.floor(index / 5)
  return (mode & 1 ? 4 - x : x) + 5 * (mode & 2 ? 4 - y : y)
}
export function chart(seed, level) {
  const mode = value(seed, 28 + level, 4)
  const plan = streets[level].join('')
  const cells = Array.from({ length: 25 }, (_, i) => plan[reflect(i, mode)])
  return { level, mode, cells, start: cells.indexOf('S'), limit: [13, 22, 24][level] }
}
export const begin = map => ({ at: map.start, carried: false, bridge: false, turns: 0, won: false })
export function move(map, state, index) {
  const tile = map.cells[index]
  const distance = Math.abs((state.at % 5) - (index % 5)) + Math.abs(Math.floor(state.at / 5) - Math.floor(index / 5))
  if (!tile || distance > 1 || tile === '#' || state.won) return { error: 'path' }
  if (state.turns >= map.limit) return { error: 'limit' }
  if (tile === 'T' && index !== state.at && state.turns % 2 === 0) return { error: 'tide' }
  if (tile === 'D' && !state.bridge && map.cells.includes('B')) return { error: 'bridge' }
  if (tile === 'E' && !state.carried) return { error: 'letter' }
  return {
    at: index,
    carried: state.carried || tile === 'L',
    bridge: state.bridge || tile === 'B',
    turns: state.turns + 1,
    won: tile === 'E'
  }
}

export const channel = seed => 895 + value(seed, 31, 172)
export const strength = (seed, dial) => Math.max(3, Math.round(100 - 9 * Math.sqrt(Math.abs(channel(seed) - dial)) - Math.abs(channel(seed) - dial) / 3))
export const rotate = n => (n << 1 & 15) | (n >> 3)
// A 4 × 3 patch board. The four bits on each jack are N, E, S and W.
const leads = [
  [4, 0, 1, 5, 9, 10, 6, 7],
  [4, 8, 9, 5, 1, 2, 6, 7],
  [4, 5, 1, 2, 6, 10, 11, 7]
]
export function board(seed) {
  const route = leads[value(seed, 32, leads.length)]
  const edge = diff => ({ '-4': 1, '1': 2, '4': 4, '-1': 8 })[diff]
  const pieces = Array.from({ length: 12 }, (_, i) => value(seed, 33 + i, 2) ? 3 : 5)
  route.forEach((i, k) => {
    pieces[i] = edge((route[k - 1] ?? 3) - i) | edge((route[k + 1] ?? 8) - i)
  })
  return pieces.map((piece, i) => {
    // Always begin with an unconnected input so a fresh board never solves itself.
    const turns = value(seed, 47 + i, 4)
    for (let r = 0; r < turns; r++) piece = rotate(piece)
    if (i === 4) while (piece & 8) piece = rotate(piece)
    return piece
  })
}
export function circuit(pieces) {
  const live = new Set()
  function visit(index, incoming) {
    if (live.has(index) || !(pieces[index] & incoming)) return
    live.add(index)
    if (index >= 4 && pieces[index] & 1) visit(index - 4, 4)
    if (index % 4 < 3 && pieces[index] & 2) visit(index + 1, 8)
    if (index < 8 && pieces[index] & 4) visit(index + 4, 1)
    if (index % 4 && pieces[index] & 8) visit(index - 1, 2)
  }
  visit(4, 8)
  return { live, linked: live.has(7) && !!(pieces[7] & 2) }
}
