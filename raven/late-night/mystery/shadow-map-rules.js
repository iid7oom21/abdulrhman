// خريطة الظلال — rules: sun position by hour, shadow direction and length.
import {rng, randInt, shuffle} from './kit.js';

export const HOURS = {
  0: [8, 12, 16],
  1: [8, 10, 12, 14, 16],
  2: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
};
// Compass points, degrees clockwise from north.
// Direction choices are the sun azimuths that the level's hours can produce, so every puzzle is answerable.
export const POINTS = Object.fromEntries(Object.entries(HOURS).map(([level, hours]) =>
  [level, [...new Set(hours.map(h => Math.round(sunAzimuth(h)) % 360))].sort((a, b) => a - b)]));
export const POINT_NAMES = {
  0: ['الشمال', 'North'], 45: ['الشمال الشرقي', 'North-east'], 90: ['الشرق', 'East'], 135: ['الجنوب الشرقي', 'South-east'],
  180: ['الجنوب', 'South'], 225: ['الجنوب الغربي', 'South-west'], 270: ['الغرب', 'West'], 315: ['الشمال الغربي', 'North-west'],
};

// Total lookup: every angle gets a bilingual name, including in-between azimuths such as 120° and 240°.
const EXTRA_NAMES = {
  15: ['الشمال بميل نحو الشرق', 'North, slightly east'], 30: ['شمال الشمال الشرقي', 'North-north-east'],
  60: ['شرق الشمال الشرقي', 'East-north-east'], 75: ['الشرق بميل نحو الشمال', 'East, slightly north'],
  105: ['الشرق بميل نحو الجنوب', 'East, slightly south'], 120: ['شرق الجنوب الشرقي', 'East-south-east'],
  150: ['جنوب الجنوب الشرقي', 'South-south-east'], 165: ['الجنوب بميل نحو الشرق', 'South, slightly east'],
  195: ['الجنوب بميل نحو الغرب', 'South, slightly west'], 210: ['جنوب الجنوب الغربي', 'South-south-west'],
  240: ['غرب الجنوب الغربي', 'West-south-west'], 255: ['الغرب بميل نحو الجنوب', 'West, slightly south'],
  285: ['الغرب بميل نحو الشمال', 'West, slightly north'], 300: ['غرب الشمال الغربي', 'West-north-west'],
  330: ['شمال الشمال الغربي', 'North-north-west'], 345: ['الشمال بميل نحو الغرب', 'North, slightly west'],
};
export function pointName(deg) {
  const d = ((Math.round(Number(deg) || 0) % 360) + 360) % 360;
  if (POINT_NAMES[d]) return POINT_NAMES[d];
  if (EXTRA_NAMES[d]) return EXTRA_NAMES[d];
  const near = (Math.round(d / 15) * 15) % 360;
  return POINT_NAMES[near] || EXTRA_NAMES[near] || ['الشمال', 'North'];
}

// Simplified northern-hemisphere sun: rises in the east, peaks in the south at noon, sets in the west.
export function sunAzimuth(hour) { return 90 + (hour - 6) * 15; }
export function sunElevation(hour) { return Math.max(8, 72 * Math.sin(Math.PI * (hour - 6) / 12)); }
export const shadowDirection = hour => (sunAzimuth(hour) + 180) % 360;
// Shadow length as a multiple of object height.
export const shadowRatio = hour => 1 / Math.tan(sunElevation(hour) * Math.PI / 180);

export function create(level, seed) {
  const r = rng((seed ^ Math.imul(level + 23, 0xC2B2AE35)) >>> 0);
  const hours = HOURS[level] ?? HOURS[2];
  const hour = hours[randInt(r, hours.length)];
  // Level 3: the compass rose is missing; a road runs east–west and the sea lies to the north.
  const northOffset = 0; // north stays at the top; level 3 hides the compass rose instead
  const objects = shuffle(r, ['post', 'sign', 'tree', 'bench']).slice(0, level >= 1 ? 2 : 1);
  return {level, hour, northOffset, objects, heights: objects.map(() => 1 + randInt(r, 3))};
}

export const fresh = () => ({hour: null, dir: null, tries: 0, revealed: false});
export function valid(game) {
  return Boolean(game && typeof game === 'object' && (game.hour === null || Number.isInteger(game.hour))
    && (game.dir === null || Number.isInteger(game.dir)) && Number.isInteger(game.tries));
}
export const answerDir = puzzle => Math.round(sunAzimuth(puzzle.hour)) % 360;
