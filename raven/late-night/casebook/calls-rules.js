// المكالمة الأخيرة / The Last Call: rules and seeded generator.
// A call log connects people. Two groups talked only among themselves; exactly one person
// (the hidden connector) had real conversations with both groups.
// Level 0: every logged call counts.
// Level 1: unanswered calls (no answer / busy) are logged but are not conversations.
// Level 2: the connector used a second line; calls from either line belong to the same person.
import {rng, randInt, shuffle} from './kit.js';

export const PEOPLE = [
  ['البواب', 'Gatekeeper'], ['موظف الاستقبال', 'Receptionist'], ['الساعي', 'Courier'], ['أمين الصندوق', 'Cashier'],
  ['الحارس الليلي', 'Night guard'], ['عامل المصعد', 'Lift operator'], ['عامل الهاتف', 'Switchboard operator'],
  ['سائق الأجرة', 'Taxi driver'], ['بائع الصحف', 'News vendor'],
];
export const ALIAS = ['الخط الثاني', 'Second line'];

const pad = n => String(n).padStart(2, '0');

export function create(level, seed) {
  const r = rng((seed ^ Math.imul(level + 7, 0x85EBCA6B)) >>> 0);
  let sizeA = 2 + (level > 0 ? randInt(r, 2) : 0);
  let sizeB = 2 + randInt(r, 2);
  // On the last level the other members of each group can be paired into calls
  // while the second line is in use.
  if (level >= 2) { sizeA = r() < 0.5 ? 2 : 4; sizeB = 3; }
  const names = shuffle(r, PEOPLE);
  const A = names.slice(0, sizeA), B = names.slice(sizeA, sizeA + sizeB);
  const connector = names[sizeA + sizeB];
  const people = shuffle(r, [...A, ...B, connector]);
  const id = p => people.indexOf(p);
  const calls = [];
  let time = 20 * 60 + randInt(r, 4) * 5;
  const add = (x, y, status = 'answered', alias = false) => {
    time += 2 + randInt(r, 9);
    calls.push({from: id(x), to: id(y), at: time, time: pad(Math.floor(time / 60)) + ':' + pad(time % 60), status, alias, dur: status === 'answered' ? 3 + randInt(r, 5) : 0});
  };
  const link = (x, y, status, alias) => r() < 0.5 ? add(x, y, status, alias) : add(y, x, status, alias);
  // within groups: everyone talked with everyone, so only the connector can split the graph
  for (const G of [A, B]) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) link(G[i], G[j]);
  // connector talks to every member of both groups, so no group member becomes a cut point
  for (const x of A) link(connector, x);
  const aliasCalls = level >= 2;
  B.forEach((x, i) => link(connector, x, 'answered', aliasCalls));
  if (level >= 1) {
    // decoys: members of one group "called" the other group but never got through
    const decoy = A[randInt(r, A.length)];
    link(decoy, B[randInt(r, B.length)], r() < 0.5 ? 'no-answer' : 'busy');
    link(B[randInt(r, B.length)], A[randInt(r, A.length)], 'no-answer');
    if (level >= 2) link(A[randInt(r, A.length)], B[randInt(r, B.length)], 'busy');
  }
  let clue = null;
  if (aliasCalls) {
    // The second line made its call while its owner was free and every other person was on a call.
    const c = id(connector);
    const aliasCall = calls.find(x => x.alias);
    const slot = Math.max(...calls.map(x => x.at + x.dur)) + 6;
    aliasCall.at = slot; aliasCall.dur = 3;
    const recipient = aliasCall.from === c ? aliasCall.to : aliasCall.from;
    for (const G of [A, B]) {
      const busy = shuffle(r, G.map(id).filter(p => p !== recipient));
      for (let i = 0; i + 1 < busy.length; i += 2) {
        calls.push({from: busy[i], to: busy[i + 1], at: slot - 1, dur: 5, time: '', status: 'answered', alias: false});
      }
    }
    for (const x of calls) x.time = pad(Math.floor(x.at / 60)) + ':' + pad(x.at % 60);
    clue = slot;
  }
  const order = calls.slice().sort((a, b) => a.at - b.at);
  return {
    level, people, calls: order, answer: id(connector),
    groups: [A.map(id), B.map(id)], alias: aliasCalls, clue,
  };
}

export const fresh = () => ({picked: null, wrong: [], solved: false});
export function valid(game, puzzle) {
  const ok = n => Number.isInteger(n) && n >= 0 && n < puzzle.people.length;
  return !!game && (game.picked === null || ok(game.picked)) && Array.isArray(game.wrong) && game.wrong.every(ok) && typeof game.solved === 'boolean';
}

// Real conversations only: answered calls.
export function neighbours(puzzle) {
  const n = puzzle.people.length;
  const adj = Array.from({length: n}, () => new Set());
  for (const c of puzzle.calls) if (c.status === 'answered') { adj[c.from].add(c.to); adj[c.to].add(c.from); }
  return adj;
}

// People whose answered conversations reach both sides once the connector is removed.
export function connectors(puzzle) {
  const adj = neighbours(puzzle);
  const n = puzzle.people.length;
  const found = [];
  for (let c = 0; c < n; c++) {
    const rest = [...Array(n).keys()].filter(i => i !== c);
    const seen = new Set([rest[0]]);
    const stack = [rest[0]];
    while (stack.length) {
      const x = stack.pop();
      for (const y of adj[x]) if (y !== c && !seen.has(y)) { seen.add(y); stack.push(y); }
    }
    if (seen.size !== rest.length) found.push(c);
  }
  return found;
}
