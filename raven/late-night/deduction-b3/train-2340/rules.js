// قطار 23:40 — timetable deduction.
// Pure rules: a seeded generator builds a case whose answer is fixed by the timetable,
// the walking times and each witness's confirmed sightings. No DOM here.
import {rng, randInt, shuffle} from '../kit.js';

export const STATIONS = [
  ['المرفأ', 'Harbour'],
  ['السوق', 'Market'],
  ['الساعة', 'Clocktower'],
  ['المرصد', 'Observatory'],
  ['المنارة', 'Lighthouse'],
];
export const ROLES = [
  ['حارس الرصيف', 'Platform guard'],
  ['بائع التذاكر', 'Ticket seller'],
  ['عامل الحقائب', 'Porter'],
  ['سائق القطار', 'Train driver'],
  ['مفتش التذاكر', 'Ticket inspector'],
  ['بائعة الصحف', 'Newsstand seller'],
];
export const START = 23 * 60;          // 23:00
export const INCIDENT = START + 40;    // 23:40
export const END = START + 60;         // 00:00
export const TRAIN_LEG = 5;            // minutes per leg by train
export const WALK_LEG = 12;            // minutes per leg on foot
export const DWELL = 1;

// Forward trains leave the Harbour at these minutes past 23:00; backward trains leave the Lighthouse.
const LEVELS = [
  {people: 3, walkers: false, backward: false, second: false, delay: false},
  {people: 4, walkers: true, backward: true, second: false, delay: false},
  {people: 5, walkers: true, backward: true, second: true, delay: true},
];

export function clock(minute) {
  const m = ((minute % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

function timetable(level, r) {
  const spec = LEVELS[level];
  const trains = [];
  const fwd = shuffle(r, [0, 6, 12, 18, 24, 30]).slice(0, 3).sort((a, b) => a - b);
  for (const d of fwd) trains.push({dir: 1, dep: START + d, delay: 0});
  if (spec.backward) {
    const back = shuffle(r, [2, 8, 14, 20, 26, 32]).slice(0, 3).sort((a, b) => a - b);
    for (const d of back) trains.push({dir: -1, dep: START + d, delay: 0});
  }
  if (spec.delay) {
    const victim = trains[randInt(r, trains.length)];
    victim.delay = 4 + randInt(r, 4);
  }
  return trains;
}

// Arrival/departure of a train at each station.
export function trainStops(train) {
  const last = STATIONS.length - 1;
  const stops = [];
  for (let k = 0; k <= last; k++) {
    const s = train.dir === 1 ? k : last - k;
    const arrive = train.dep + train.delay + k * TRAIN_LEG;
    stops.push({station: s, arrive, depart: k === last ? arrive : arrive + DWELL});
  }
  return stops;
}

// Earliest arrival at every station starting from (station, time), moving only forward in time.
export function earliest(puzzle, station, time, walks = true) {
  const n = STATIONS.length;
  const best = Array(n).fill(Infinity);
  best[station] = time;
  const legs = [];
  for (const train of puzzle.trains) {
    const stops = trainStops(train);
    for (let i = 0; i + 1 < stops.length; i++) legs.push({from: stops[i].station, dep: stops[i].depart, to: stops[i + 1].station, arr: stops[i + 1].arrive});
  }
  for (let iter = 0; iter < n * 3; iter++) {
    let changed = false;
    for (let s = 0; s < n; s++) {
      if (best[s] === Infinity) continue;
      for (const d of [-1, 1]) {
        const to = s + d;
        if (to < 0 || to >= n) continue;
        const walk = best[s] + WALK_LEG;
        if (walks && walk < best[to]) { best[to] = walk; changed = true; }
      }
      for (const leg of legs) {
        if (leg.from === s && leg.dep >= best[s] && leg.arr < best[leg.to]) { best[leg.to] = leg.arr; changed = true; }
      }
    }
    if (!changed) break;
  }
  return best;
}

// Could this person have been at the scene at 23:40?
export function couldBeThere(puzzle, person) {
  if (!person.walks && person.sightings.some(s => s.time === INCIDENT && s.station === puzzle.scene)) return true;
  for (const s of person.sightings) {
    if (s.time <= INCIDENT) {
      if (earliest(puzzle, s.station, s.time, person.walks)[puzzle.scene] > INCIDENT) return false;
    } else {
      if (earliest(puzzle, puzzle.scene, INCIDENT, person.walks)[s.station] > s.time) return false;
    }
  }
  return true;
}

// Two sightings of one person must be reachable from each other, otherwise the record itself is impossible.
export function consistent(puzzle, person) {
  const [a, b] = person.sightings;
  if (!b) return true;
  return earliest(puzzle, a.station, a.time, person.walks)[b.station] <= b.time;
}

export function answer(puzzle) {
  return puzzle.people.map(p => couldBeThere(puzzle, p));
}

function sightingCandidates(puzzle, person, r) {
  const out = [];
  for (let s = 0; s < STATIONS.length; s++) {
    for (let t = START; t <= END; t += 2) {
      if (Math.abs(t - INCIDENT) < 4) continue;
      out.push({station: s, time: t});
    }
  }
  return shuffle(r, out);
}

export function create(level, seed) {
  const spec = LEVELS[level];
  for (let attempt = 0; attempt < 400; attempt++) {
    const r = rng((seed + attempt * 7919) >>> 0);
    const trains = timetable(level, r);
    const scene = 1 + randInt(r, STATIONS.length - 2);
    const roles = shuffle(r, ROLES).slice(0, spec.people);
    const puzzle = {level, scene, trains, people: []};
    const wantPossible = 1 + randInt(r, Math.max(1, spec.people - 2));
    const flags = shuffle(r, Array.from({length: spec.people}, (_, i) => i < wantPossible));
    let ok = true;
    for (let i = 0; i < spec.people; i++) {
      const walks = spec.walkers && r() < 0.45;
      const person = {role: roles[i], walks, sightings: []};
      const cands = sightingCandidates(puzzle, person, r);
      let chosen = null;
      for (const c of cands) {
        const trial = {...person, sightings: [c]};
        if (couldBeThere(puzzle, trial) === flags[i]) { chosen = [c]; break; }
      }
      if (!chosen && spec.second) {
        outer: for (const a of cands.slice(0, 40)) for (const b of cands.slice(0, 40)) {
          if (a.time >= b.time) continue;
          const trial = {...person, sightings: [a, b]};
          if (couldBeThere(puzzle, trial) === flags[i]) { chosen = [a, b]; break outer; }
        }
      }
      if (!chosen && !flags[i]) {
        // Allow a second sighting to rule someone out when one is not enough.
        outer2: for (const a of cands.slice(0, 30)) for (const b of cands.slice(0, 30)) {
          if (a.time >= b.time) continue;
          const trial = {...person, sightings: [a, b]};
          if (couldBeThere(puzzle, trial) === false) { chosen = [a, b]; break outer2; }
        }
      }
      if (!chosen) { ok = false; break; }
      if (spec.second && chosen.length === 1 && r() < 0.5) {
        // Add a redundant second sighting that does not change the verdict.
        for (const b of cands.slice(0, 30)) {
          const pair = [...chosen, b].sort((x, y) => x.time - y.time);
          if (pair[0].time === pair[1].time) continue;
          if (couldBeThere(puzzle, {...person, sightings: pair}) === flags[i]) { chosen = pair; break; }
        }
      }
      person.sightings = chosen.sort((x, y) => x.time - y.time);
      if (!consistent(puzzle, person)) { ok = false; break; }
      puzzle.people.push(person);
    }
    if (!ok) continue;
    const ans = answer(puzzle);
    const yes = ans.filter(Boolean).length;
    if (yes < 1 || yes >= spec.people) continue;
    return puzzle;
  }
  throw new Error('could not build a train case');
}

export function fresh(puzzle) {
  return {marks: puzzle.people.map(() => null), solved: false};
}

export function valid(game, puzzle) {
  return !!game && Array.isArray(game.marks) && game.marks.length === puzzle.people.length &&
    game.marks.every(m => m === null || m === 'yes' || m === 'no') && typeof game.solved === 'boolean';
}

export function check(game, puzzle) {
  const ans = answer(puzzle);
  const wrong = [];
  game.marks.forEach((m, i) => { if ((m === 'yes') !== ans[i]) wrong.push(i); });
  return {correct: wrong.length === 0 && game.marks.every(m => m !== null), wrong, complete: game.marks.every(m => m !== null)};
}

// Why a person could or could not be at the scene, as a short bilingual explanation.
export function explain(puzzle, i) {
  const p = puzzle.people[i];
  const sceneName = STATIONS[puzzle.scene];
  const yes = couldBeThere(puzzle, p);
  const parts = {ar: [], en: []};
  for (const s of p.sightings) {
    const st = STATIONS[s.station];
    if (s.time <= INCIDENT) {
      const e = earliest(puzzle, s.station, s.time, p.walks)[puzzle.scene];
      if (e > INCIDENT) {
        parts.ar.push('شوهد في ' + st[0] + ' الساعة ' + clock(s.time) + '، وأسرع وصول ممكن منه إلى ' + sceneName[0] + ' هو ' + (e === Infinity ? 'غير ممكن' : clock(e)) + '، أي بعد 23:40');
        parts.en.push('seen at the ' + st[1] + ' at ' + clock(s.time) + '; the earliest arrival from there at the ' + sceneName[1] + ' is ' + (e === Infinity ? 'impossible' : clock(e)) + ', after 23:40');
      } else {
        parts.ar.push('شوهد في ' + st[0] + ' الساعة ' + clock(s.time) + '، ويمكنه الوصول إلى ' + sceneName[0] + ' بحلول ' + clock(e));
        parts.en.push('seen at the ' + st[1] + ' at ' + clock(s.time) + ', and could reach the ' + sceneName[1] + ' by ' + clock(e));
      }
    } else {
      const e = earliest(puzzle, puzzle.scene, INCIDENT, p.walks)[s.station];
      if (e > s.time) {
        parts.ar.push('شوهد لاحقًا في ' + st[0] + ' الساعة ' + clock(s.time) + '، ومن كان في ' + sceneName[0] + ' عند 23:40 لا يصل إلى هناك قبل ' + (e === Infinity ? 'وقت غير ممكن' : clock(e)));
        parts.en.push('seen later at the ' + st[1] + ' at ' + clock(s.time) + '; anyone at the ' + sceneName[1] + ' at 23:40 cannot get there before ' + (e === Infinity ? 'an impossible time' : clock(e)));
      } else {
        parts.ar.push('شوهد لاحقًا في ' + st[0] + ' الساعة ' + clock(s.time) + '، وهو وقت يكفي لمن غادر ' + sceneName[0] + ' بعد 23:40');
        parts.en.push('seen later at the ' + st[1] + ' at ' + clock(s.time) + ', late enough for someone who left the ' + sceneName[1] + ' after 23:40');
      }
    }
  }
  return {
    yes,
    ar: (yes ? 'الحضور ممكن: ' : 'الحضور مستحيل: ') + parts.ar.join('؛ ') + '.',
    en: (yes ? 'Could have been there: ' : 'Could not have been there: ') + parts.en.join('; ') + '.',
  };
}
