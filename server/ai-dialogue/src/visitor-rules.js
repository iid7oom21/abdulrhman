import {isIP} from 'node:net';
import {SITE_FILES, HOSTED_DIALOGUE_PATHS} from './site-mount.js';

export const VISITOR_MODEL = 'gemini-3.1-flash-lite';
export const VISITOR_ORIGIN = 'https://iid7oom21.github.io';
export const VISITOR_LIMITS = Object.freeze({
  bodyBytes: 40000, messageChars: 1200, historyMessages: 12, historyChars: 9600,
  replyChars: 2400, providerResponseBytes: 65536, outputTokens: 1024,
  bodyTimeoutMs: 5000, timeoutMs: 20000, perMinute: 6, perTenMinutes: 10, perHour: 30,
  daily: 100, concurrent: 2, bodyConcurrent: 8, trackedIPs: 10000,
});
export class VisitorError extends Error {
  constructor(code, status = 400) { super(code); this.code = code; this.status = status; }
}
const check = (ok, code = 'invalid_request', status = 400) => {
  if (!ok) throw new VisitorError(code, status);
};
const exact = (value, keys) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
export const safeText = (value, max) => typeof value === 'string' && value.length <= max &&
  value.trim().length > 0 && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value) &&
  !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value);

// Only reviewed public HTML route names, never file contents, case packs or player state.
const publicPaths = new Set(['/', '/index.html', '/studio/', '/studio/index.html', ...HOSTED_DIALOGUE_PATHS]);
for (const file of SITE_FILES) {
  if (!file.endsWith('.html')) continue;
  publicPaths.add('/' + file);
  if (file.endsWith('/index.html')) publicPaths.add('/' + file.slice(0, -'index.html'.length));
}
export function publicPage(value) {
  check(typeof value === 'string' && value.length <= 200 && value.startsWith('/') &&
    !/[?#%\\\s]/u.test(value) && !value.includes('//') && !value.split('/').some(part => ['.', '..'].includes(part)));
  const page = value.startsWith('/abdulrhman/') ? value.slice('/abdulrhman'.length) : value;
  check(publicPaths.has(page));
  return page;
}
export function validateVisitorRequest(value, limits = VISITOR_LIMITS) {
  check(exact(value, ['message', 'history', 'lang', 'page']));
  check(safeText(value.message, limits.messageChars) && !/\p{Cc}/u.test(value.message));
  check(['ar', 'en'].includes(value.lang));
  check(Array.isArray(value.history) && value.history.length <= limits.historyMessages && value.history.length % 2 === 0);
  let chars = 0;
  const history = value.history.map((turn, index) => {
    const role = index % 2 === 0 ? 'user' : 'assistant';
    check(exact(turn, ['role', 'text']) && turn.role === role &&
      safeText(turn.text, role === 'user' ? limits.messageChars : limits.replyChars));
    chars += turn.text.length;
    return {role, text: turn.text.trim()};
  });
  check(chars <= limits.historyChars);
  return {message: value.message.trim(), history, lang: value.lang, page: publicPage(value.page)};
}
export function visitorContext(page) {
  const section = page.startsWith('/raven/late-night/') ? 'Late Night public activities'
    : page.startsWith('/raven/after-show') ? 'After Show public workshops'
    : page.startsWith('/studio/') ? 'RAVEN Studio public interface'
    : page.startsWith('/raven/deleted-name/') ? 'The Deleted Name public interface'
    : /\/raven-17(?:\/|-preview\/)|\/episodes\//u.test(page) ? 'RAVEN 17 public episodes'
    : page.startsWith('/raven/dialogue/') ? 'Independent dialogue preview'
    : 'RAVEN public website';
  // No scene evidence, puzzle solutions, route query, private progress or claims of live deployment.
  return {owner: 'دحوم', section, languages: ['ar', 'en'],
    activities: [
      {name:'مصعد الطابق 13 / Floor 13', theme:'5 min. Compare a panel, a power log and written intercom statements.'},
      {name:'كاميرا الفوريّة / Instant Camera', theme:'4 min. Choose four exposures and compare developed photos.'},
      {name:'المحقق الكاذب / The Lying Detective', theme:'6 min. Compare eight paragraphs with evidence and identify three misleading claims.'},
      {name:'المذكرة الممزقة / Torn Confession', theme:'4 min. Order paper fragments and exclude one forgery using the up/down buttons.'},
    ],
    scope: [
      'Public navigation, interface help and public activity recommendations only. These include observation techniques and editing feedback without answers. When asked for a library pick, recommend 2–3 experiences matching the visitor’s time and mood. Give a short reason and use only listed durations.',
      'مكتبة رايفن / RAVEN Library (#home-arcade) has 385 entries in total (283 base entries plus 100 Road nights and two side cases).',
      'The 104 games include 100 short games and four featured games: ليلة الاسم المحذوف / The Deleted Name Night (driving and investigation), ليلة الغراب / Night of the Raven (pursuit), صعود رايفن / RAVEN Rise (platforming), مسار الظلال / Trail of Shadows (arena).',
      'أرشيف منتصف الليل / Midnight Archive has 23 challenges plus a notebook and investigator ranks. The music catalogue has 18 tracks. RAVEN 17 has three episodes (1:22, 1:56, 3:58 in order).',
      'Find the four listed mysteries by title in #home-arcade or آخر الليل / Late Night. Other workshops and tools include ليالي الحبر / Ink Nights, مختبر رايفن / RAVEN Lab (9 experiments) and استوديو المشاهد / Scene Studio.',
      'The Deleted Name (الاسم المحذوف) is a standalone playable opening (افتتاح قابل للعب). It ends with a summary of the player’s actual decision; the case remains unsolved, and this release does not offer a connected chapter. Do not direct visitors to check or wait for a continuation server.',
      'As a fair investigation partner, ask what the visitor observed directly and what they assumed. Never spoil events, validate theories, invent evidence or suggest solutions. Activity hints and results are handled by their own deterministic interfaces.',
      'As an editing critic for بعد العرض / After the Show, discuss a 12–20 second opening inspired by تحدّي قطع اللقطة / Cut one shot (20 seconds in the Midnight Archive). Compare how a wide shot establishes space, an over-the-shoulder shot limits perspective and a paper-and-phone close-up focuses attention. Discuss pacing and tension without choosing the winning cut.',
    ].join(' ')};
}
export function exactOrigins(values) {
  check(Array.isArray(values) && values.length > 0 && values.length <= 16, 'visitor_configuration_invalid');
  const origins = new Set();
  for (const value of values) {
    let url;
    try { url = new URL(value); } catch { throw new VisitorError('visitor_configuration_invalid'); }
    check(typeof value === 'string' && url.protocol === 'https:' && url.origin === value &&
      !url.username && !url.password && !url.search && !url.hash, 'visitor_configuration_invalid');
    origins.add(value);
  }
  return origins;
}
export function visitorIP(req, trustProxyHops = 0) {
  const normalize = ip => ip.startsWith('::ffff:') && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip;
  const remote = normalize(req.socket.remoteAddress || 'unknown');
  if (!trustProxyHops) return remote; // Never trust client-supplied forwarding headers by default.
  const header = req.headers['x-forwarded-for'];
  if (typeof header !== 'string' || header.length > 512) return remote;
  const chain = header.split(',').map(ip => ip.trim());
  if (chain.length > 8 || chain.length < trustProxyHops || !chain.every(ip => isIP(ip))) return remote;
  chain.push(remote);
  return normalize(chain[chain.length - 1 - trustProxyHops]);
}
export function createVisitorBudget(limits = VISITOR_LIMITS, now = Date.now) {
  const ips = new Map();
  let day = Math.floor(now() / 86400000), daily = 0, active = 0, bodies = 0;
  const refreshDay = () => {
    const next = Math.floor(now() / 86400000);
    if (next > day) { day = next; daily = 0; }
  };
  const budget = {
    chargeIP(ip) {
      const time = now();
      // Expire, never evict a still-limited IP just to admit a new IP.
      for (const [key, times] of ips) {
        const live = times.filter(stamp => stamp > time - 3600000);
        if (live.length) ips.set(key, live); else ips.delete(key);
      }
      const times = ips.get(ip) || [];
      check(times.length < limits.perHour && times.filter(stamp => stamp > time - 60000).length < limits.perMinute &&
        times.filter(stamp => stamp > time - 600000).length < limits.perTenMinutes,
        'visitor_rate_limited', 429);
      check(ips.has(ip) || ips.size < limits.trackedIPs, 'visitor_busy', 503);
      ips.set(ip, [...times, time]);
    },
    acquireBody() {
      check(bodies < limits.bodyConcurrent, 'visitor_busy', 503);
      bodies++;
      let released = false;
      return () => { if (!released) { released = true; bodies--; } };
    },
    intake(ip) {
      const release = budget.acquireBody();
      try { budget.chargeIP(ip); return release; }
      catch (error) { release(); throw error; }
    },
    reserve() {
      refreshDay();
      check(daily < limits.daily, 'visitor_budget_exhausted', 429);
      check(active < limits.concurrent, 'visitor_busy', 503);
      // Count each started generation, including failure/abort; never refund an unknown provider cost.
      daily++; active++;
      let released = false;
      return () => { if (!released) { released = true; active--; } };
    },
    available() { refreshDay(); return daily < limits.daily && active < limits.concurrent; },
  };
  return budget;
}
