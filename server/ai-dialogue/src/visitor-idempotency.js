import {createHash} from 'node:crypto';
import {VisitorError} from './visitor-rules.js';

export const VISITOR_REPLAY_LIMITS = Object.freeze({ttlMs: 15 * 60000, entries: 1000});
export function visitorIdempotencyKey(value) {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{16,96}$/u.test(value)) {
    throw new VisitorError('invalid_request');
  }
  return value;
}
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

// Input MUST be validateVisitorRequest's canonical, normalized object. Never retain
// prompts, cookies, credentials, raw keys or provider metadata in this cache.
export function createVisitorReplayCache(now = Date.now) {
  const entries = new Map();
  return {
    claim(ip, origin, key, input) {
      const time = now();
      // A full sweep is bounded by the hard 1000-entry cap. Pending work is never
      // evicted: the provider deadline completes its public response independently.
      for (const [scope, entry] of entries) {
        if (entry.expiresAt <= time) entries.delete(scope);
      }
      const scope = hash([ip, origin, key]), bodyHash = hash(input);
      const previous = entries.get(scope);
      if (previous) {
        if (previous.bodyHash !== bodyHash) throw new VisitorError('visitor_idempotency_conflict', 409);
        return {fresh: false, promise: previous.promise};
      }
      if (entries.size >= VISITOR_REPLAY_LIMITS.entries) throw new VisitorError('visitor_busy', 503);
      let resolve;
      const promise = new Promise(done => { resolve = done; });
      const entry = {bodyHash, promise, expiresAt: Infinity};
      entries.set(scope, entry);
      return {fresh: true, promise, complete(response) {
        if (entry.expiresAt !== Infinity) return;
        entry.expiresAt = now() + VISITOR_REPLAY_LIMITS.ttlMs;
        resolve(response); // Only the bounded, sanitized public HTTP result, including errors.
      }};
    },
    clear() { entries.clear(); },
  };
}
