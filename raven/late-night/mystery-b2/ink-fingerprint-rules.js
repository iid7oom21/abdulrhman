// بصمة الحبر / The Ink Print — procedural print features (no DOM).
import {rng, randInt, shuffle} from './kit.js';

export const PATTERNS = [['قوس', 'arch'], ['قوس خيمي', 'tented arch'], ['عروة يسارية', 'left loop'], ['عروة يمينية', 'right loop'], ['دوامة', 'whorl']];
export const CORES = [['نقطة', 'dot'], ['قضيب', 'rod'], ['حلقة', 'ring']];
export const SCARS = [['بلا ندبة', 'no scar'], ['ندبة رأسية', 'vertical scar'], ['ندبة أفقية', 'horizontal scar'], ['ندبة مائلة', 'diagonal scar']];

const SPEC = [
  {cards: 3, diffs: [2, 3], partial: false, rotate: false},
  {cards: 4, diffs: [1, 2], partial: false, rotate: true},
  {cards: 6, diffs: [1, 1], partial: true, rotate: true},
];

function randomPrint(r) {
  return {pattern: randInt(r, PATTERNS.length), core: randInt(r, CORES.length), scar: randInt(r, SCARS.length), ridges: 1 + randInt(r, 4), rot: 0, seed: randInt(r, 1e9)};
}
export const sameFeatures = (a, b) => a.pattern === b.pattern && a.core === b.core && a.scar === b.scar && a.ridges === b.ridges;
export function differences(a, b) {
  return ['pattern', 'core', 'scar', 'ridges'].filter(k => a[k] !== b[k]);
}

function mutate(r, base, count) {
  const keys = shuffle(r, ['pattern', 'core', 'scar', 'ridges']).slice(0, count);
  const out = {...base, seed: randInt(r, 1e9)};
  for (const k of keys) {
    if (k === 'ridges') out.ridges = 1 + ((base.ridges - 1 + 1 + randInt(r, 3)) % 4);
    else {
      const n = k === 'pattern' ? PATTERNS.length : k === 'core' ? CORES.length : SCARS.length;
      out[k] = (base[k] + 1 + randInt(r, n - 1)) % n;
    }
    
  }
  return out;
}

export function create(level, seed) {
  const spec = SPEC[level];
  const r = rng((seed ^ Math.imul(level + 5, 0x165667b1)) >>> 0);
  const target = randomPrint(r);
  if (spec.rotate) target.rot = [-12, -8, 8, 12][randInt(r, 4)];
  const match = {...target, rot: spec.rotate ? [0, -6, 6, 14, -14][randInt(r, 5)] : 0, seed: randInt(r, 1e9)};
  if (match.rot === target.rot && spec.rotate) match.rot = target.rot + 10;
  const cards = [match];
  let guard = 0;
  while (cards.length < spec.cards && guard++ < 500) {
    const d = spec.diffs[randInt(r, spec.diffs.length)];
    const c = mutate(r, target, d);
    c.rot = spec.rotate ? [-10, 0, 10][randInt(r, 3)] : 0;
    if (sameFeatures(c, target)) continue;
    if (cards.some(x => sameFeatures(x, c))) continue;
    cards.push(c);
  }
  const order = shuffle(r, cards);
  return {level, target, cards: order, answer: order.indexOf(match), partial: spec.partial};
}

export const fresh = () => ({pick: null, ruled: [], wrong: 0});
export function valid(game, puzzle) {
  if (!game) return false;
  const ok = v => Number.isInteger(v) && v >= 0 && v < puzzle.cards.length;
  if (!(game.pick === null || ok(game.pick))) return false;
  if (!Array.isArray(game.ruled) || !game.ruled.every(ok)) return false;
  return Number.isInteger(game.wrong) && game.wrong >= 0;
}

// Draw a print. Features are geometric so they can be compared by eye.
export function drawPrint(canvas, print, {partial = false, label = ''} = {}) {
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const size = canvas.clientWidth || 160;
  canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * 1.2 * dpr);
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  const w = size, h = size * 1.2;
  c.fillStyle = '#e9dfc8'; c.fillRect(0, 0, w, h);
  c.save();
  c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.44, h * 0.45, 0, 0, Math.PI * 2); c.clip();
  c.translate(w / 2, h / 2); c.rotate(print.rot * Math.PI / 180); c.translate(-w / 2, -h / 2);
  const cx = w / 2, cy = h * 0.5;
  const ink = 'rgba(28,38,64,.86)';
  c.strokeStyle = ink; c.lineWidth = Math.max(1.2, w / 90); c.lineCap = 'round';
  const gap = w * 0.036;
  const rnd = rng(print.seed);
  const jitter = () => (rnd() - 0.5) * w * 0.006;
  const count = print.ridges;
  for (let i = 1; i <= count + 3; i++) {
    const rx = i * gap * 0.9, ry = i * gap * 1.15;
    c.beginPath();
    if (print.pattern === 4) {
      c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    } else if (print.pattern === 0 || print.pattern === 1) {
      const lift = print.pattern === 1 ? 1.9 : 1.15;
      for (let a = 0; a <= 40; a++) {
        const x = cx - rx * 1.6 + (a / 40) * rx * 3.2;
        const dx = (x - cx) / (rx * 1.6);
        const peak = Math.exp(-dx * dx * (print.pattern === 1 ? 6 : 2.2)) * ry * lift;
        const y = cy + ry * 0.9 - peak + jitter();
        if (a === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
    } else {
      const dir = print.pattern === 2 ? -1 : 1;
      // loop: ridges curve over the core and open toward one side
      c.ellipse(cx + dir * rx * 0.15, cy, rx, ry, 0, Math.PI * (dir < 0 ? 0.05 : 0.95), Math.PI * (dir < 0 ? 1.55 : 2.45), dir < 0);
      const ex = cx + dir * rx * 0.15, ey = cy;
      const openX = ex - dir * rx * (dir < 0 ? -1 : 1) * 0.0;
      c.moveTo(ex + (dir < 0 ? -rx : rx) * 0.98, ey + ry * 0.3);
      c.lineTo(ex + (dir < 0 ? -rx : rx) * 1.2, h);
      void openX;
    }
    c.stroke();
  }
  // core
  c.fillStyle = ink; c.strokeStyle = ink;
  if (print.core === 0) { c.beginPath(); c.arc(cx, cy, w * 0.022, 0, Math.PI * 2); c.fill(); }
  if (print.core === 1) { c.fillRect(cx - w * 0.012, cy - h * 0.07, w * 0.024, h * 0.14); }
  if (print.core === 2) { c.beginPath(); c.arc(cx, cy, w * 0.04, 0, Math.PI * 2); c.lineWidth = Math.max(1.5, w / 70); c.stroke(); }
  // scar
  c.strokeStyle = '#e9dfc8'; c.lineWidth = Math.max(3, w / 32);
  if (print.scar) {
    c.beginPath();
    if (print.scar === 1) { c.moveTo(cx + w * 0.2, cy - h * 0.32); c.lineTo(cx + w * 0.17, cy + h * 0.3); }
    if (print.scar === 2) { c.moveTo(cx - w * 0.34, cy - h * 0.2); c.lineTo(cx + w * 0.34, cy - h * 0.16); }
    if (print.scar === 3) { c.moveTo(cx - w * 0.3, cy + h * 0.3); c.lineTo(cx + w * 0.28, cy - h * 0.28); }
    c.stroke();
  }
  // Ink dots: a countable row of 1-4 dots along the bottom edge, drawn upright so tilt never hides them.
  c.fillStyle = '#1c2640';
  const dots = Math.max(1, Math.min(4, print.ridges));
  for (let i = 0; i < dots; i++) {
    const x = w / 2 + (i - (dots - 1) / 2) * w * 0.11;
    c.beginPath(); c.arc(x, h * 0.9, w * 0.032, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  if (partial) {
    c.fillStyle = 'rgba(20,16,12,.78)';
    c.beginPath(); c.ellipse(w * 0.7, h * 0.28, w * 0.26, h * 0.2, 0.5, 0, Math.PI * 2); c.fill();
  }
  if (label) {
    c.fillStyle = '#3a3026'; c.font = Math.round(w * 0.08) + 'px NightPlex, sans-serif'; c.textAlign = 'center';
    c.fillText(label, w / 2, h - 4);
  }
}
