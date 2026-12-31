import {tales} from './catalog.js';

// A calendar day in Saudi Arabia (UTC+3 all year). Step by seven, coprime
// to this edition's 30 IDs, so a full month of picks has no repeats.
const day = 86400000;
const epoch = Date.parse('2027-01-01T00:00:00+03:00');
const index = now => Math.floor((now - epoch) / day);
const schedule = [...tales].sort((a,b)=>a.id.localeCompare(b.id));

export function nightly(now = Date.now()) {
  const n = (index(now) * 7 + 6) % schedule.length;
  return schedule[(n + schedule.length) % schedule.length];
}

export function untilNextNight(now = Date.now()) {
  return epoch + (index(now) + 1) * day - now;
}
