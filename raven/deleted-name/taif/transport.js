import { invitation, edition } from './edition.js';
import { initial, createReader, menu } from './reader.js';

const slot = 'raven.taif.' + edition;
const directory = new URL('./' + edition + '/', import.meta.url);
let transient;
let cannotSave = false;

const move = createReader(invitation, async name => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(new URL(name + '.bin', directory), {
        credentials: 'omit', referrerPolicy: 'no-referrer',
        cache: attempt ? 'reload' : 'default', signal: controller.signal
      });
      if (response.ok) return new Uint8Array(await response.arrayBuffer());
    } catch {
      // A short interruption may resolve without another tap.
    } finally {
      clearTimeout(timer);
    }
    if (!navigator.onLine) break;
  }
  throw new Error('page_unavailable');
});

async function checksum(record) {
  const bytes = new TextEncoder().encode(record);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

async function readRecord(value) {
  if (!value) return null;
  try {
    const { stamp, text } = JSON.parse(value);
    if (!text || stamp !== await checksum(text)) return null;
    const data = JSON.parse(text);
    if (data.edition !== edition || !Number.isSafeInteger(data.rev)) return null;
    if (!data.doubt?.point?.[0] || !Array.isArray(data.endings)) return null;
    return data;
  } catch {
    return null;
  }
}

async function current() {
  if (!cannotSave) {
    let raw, previous;
    try {
      raw = localStorage.getItem(slot);
      previous = localStorage.getItem(slot + '.previous');
    } catch {
      cannotSave = true;
    }
    if (!cannotSave) {
      if (!raw && !previous) return { data: initial(edition), raw };
      const record = await readRecord(raw);
      if (record) return { data: record, raw };
      const fallback = await readRecord(previous);
      if (fallback) return { data: fallback, raw, recovered: true };
      // Leave both unreadable records alone. A guest can still play in memory.
      cannotSave = true;
    }
  }
  return { data: transient || initial(edition) };
}

async function commit(state, before, restart) {
  const text = JSON.stringify(state);
  const encoded = JSON.stringify({ text, stamp: await checksum(text) });
  if (!cannotSave) {
    try {
      // Without Web Locks, still reject a write if another tab progressed during a fetch.
      if (localStorage.getItem(slot) !== before.raw) throw new Error('revision_conflict');
      if (before.raw && !before.recovered && !restart) {
        try { localStorage.setItem(slot + '.previous', before.raw); } catch { /* Prioritize the current turn. */ }
      }
      localStorage.setItem(slot, encoded);
      if (restart) localStorage.removeItem(slot + '.previous');
    } catch (error) {
      if (error.message === 'revision_conflict') throw error;
      cannotSave = true;
    }
  }
  transient = state;
}

async function visit(request) {
  const before = await current();
  if (!request) {
    transient = before.data;
    return { ...menu(before.data), volatile: cannotSave, recovered: before.recovered };
  }
  const { save, view } = await move(before.data, request);
  if (save !== before.data) await commit(save, before, request.op === 'begin');
  return { ...view, volatile: cannotSave };
}

export async function send(request) {
  if (!globalThis.crypto?.subtle || !globalThis.structuredClone) throw new Error('incompatible');
  if (!cannotSave && navigator.locks) {
    let entered = false;
    try {
      return await navigator.locks.request(slot, () => {
        entered = true;
        return visit(request);
      });
    } catch (error) {
      if (entered) throw error;
    }
  }
  return visit(request);
}
