import {VISITOR_MODEL, VISITOR_ORIGIN, VISITOR_LIMITS, VisitorError, exactOrigins, safeText,
  validateVisitorRequest, visitorIP, createVisitorBudget} from './visitor-rules.js';
import {createVisitorGeminiProvider} from './visitor-provider.js';
import {createVisitorReplayCache, visitorIdempotencyKey} from './visitor-idempotency.js';

const TUNABLE_ENV = {
  VISITOR_AI_TIMEOUT_MS: 'timeoutMs', VISITOR_AI_MAX_DAILY_REQUESTS: 'daily',
  VISITOR_AI_MAX_CONCURRENT: 'concurrent', VISITOR_AI_IP_PER_MINUTE: 'perMinute',
  VISITOR_AI_IP_PER_HOUR: 'perHour',
};
const maxima = {...VISITOR_LIMITS, concurrent: 8, perMinute: 60, perHour: 500};
const closedErrors = new Set(['invalid_request', 'invalid_json', 'json_required', 'body_too_large',
  'visitor_unavailable', 'visitor_rate_limited', 'visitor_budget_exhausted', 'visitor_busy',
  'visitor_timeout', 'visitor_provider_unavailable', 'origin_not_allowed', 'method_not_allowed',
  'visitor_idempotency_conflict']);
function publicFailure(error) {
  const safe = error instanceof VisitorError && closedErrors.has(error.code);
  return {status: safe ? error.status : 502,
    data: {error: safe ? error.code : 'visitor_provider_unavailable'},
    ...(safe && error.status === 429 ? {retryAfter: error.code === 'visitor_budget_exhausted' ? '86400' : '60'} : {})};
}
function limitsOf(values = {}) {
  if (!values || typeof values !== 'object' || Array.isArray(values) ||
    Object.keys(values).some(key => !Object.hasOwn(VISITOR_LIMITS, key))) throw new VisitorError('visitor_configuration_invalid');
  const limits = {...VISITOR_LIMITS, ...values};
  for (const [key, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value < 1 || value > maxima[key]) throw new VisitorError('visitor_configuration_invalid');
  }
  if (limits.historyMessages % 2 !== 0 || limits.perMinute > limits.perHour) throw new VisitorError('visitor_configuration_invalid');
  return Object.freeze(limits);
}
export function visitorAssistantFromEnv(env = process.env) {
  // Opt-in is literal. Inherited OpenAI/Grok keys and existing dialogue controls do not enable this unit.
  if (env.VISITOR_AI_ENABLED !== 'true') return {enabled: false};
  try {
    const apiKey = env.VISITOR_GEMINI_API_KEY;
    if (typeof apiKey !== 'string' || !apiKey.trim() || apiKey !== apiKey.trim() || apiKey.length > 512 ||
      /\s/u.test(apiKey)) throw new VisitorError('visitor_configuration_invalid');
    const model = env.VISITOR_GEMINI_MODEL === undefined ? VISITOR_MODEL : env.VISITOR_GEMINI_MODEL;
    if (typeof model !== 'string' || !/^gemini-[A-Za-z0-9.-]{1,74}$/u.test(model)) throw new VisitorError('visitor_configuration_invalid');
    const allowedOrigins = [VISITOR_ORIGIN];
    if (env.VISITOR_AI_ALLOWED_ORIGINS !== undefined) {
      if (typeof env.VISITOR_AI_ALLOWED_ORIGINS !== 'string' || !env.VISITOR_AI_ALLOWED_ORIGINS.trim()) throw new VisitorError('visitor_configuration_invalid');
      allowedOrigins.push(...env.VISITOR_AI_ALLOWED_ORIGINS.split(',').map(value => value.trim()));
    }
    exactOrigins(allowedOrigins);
    const limits = {};
    for (const [name, key] of Object.entries(TUNABLE_ENV)) {
      if (env[name] === undefined) continue;
      if (typeof env[name] !== 'string' || !/^\d+$/u.test(env[name])) throw new VisitorError('visitor_configuration_invalid');
      limits[key] = Number(env[name]);
    }
    limitsOf(limits);
    const hops = env.VISITOR_AI_TRUST_PROXY_HOPS ?? '0';
    if (typeof hops !== 'string' || !/^[0-3]$/u.test(hops)) throw new VisitorError('visitor_configuration_invalid');
    return {enabled: true, apiKey, model, allowedOrigins, limits, trustProxyHops: Number(hops)};
  } catch { return {enabled: false}; } // Fail closed without exposing malformed values or breaking the written case.
}

function readBody(req, res, limits) {
  return new Promise((resolve, reject) => {
    const chunks = []; let bytes = 0, settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      req.off('data', data); req.off('end', end); req.off('error', failed); req.off('aborted', failed);
      res.off('close', closed);
      if (error) { req.pause(); res.setHeader('Connection', 'close'); reject(error); } else resolve(value);
    };
    const data = chunk => {
      bytes += chunk.length;
      if (bytes > limits.bodyBytes) return finish(new VisitorError('body_too_large', 413));
      chunks.push(chunk);
    };
    const end = () => {
      try { finish(null, JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(chunks, bytes)))); }
      catch { finish(new VisitorError('invalid_json')); }
    };
    const failed = () => finish(new VisitorError('invalid_request'));
    const closed = () => { if (!res.writableEnded) failed(); };
    const timer = setTimeout(() => finish(new VisitorError('visitor_timeout', 408)), limits.bodyTimeoutMs);
    timer.unref();
    req.on('data', data); req.once('end', end); req.once('error', failed); req.once('aborted', failed);
    res.once('close', closed);
  });
}

export function createVisitorAssistant(options = null) {
  let enabled = false, provider = null, origins = exactOrigins([VISITOR_ORIGIN]);
  let limits = VISITOR_LIMITS, trustProxyHops = 0, now = Date.now;
  try {
    if (options?.enabled === true) {
      limits = limitsOf(options.limits);
      origins = exactOrigins(options.allowedOrigins || [VISITOR_ORIGIN]);
      trustProxyHops = options.trustProxyHops ?? 0;
      if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 3 ||
        (options.now !== undefined && typeof options.now !== 'function')) throw new VisitorError('visitor_configuration_invalid');
      now = options.now || Date.now;
      // Explicit in-process stub injection is independent of environment and never reaches the live provider.
      provider = options.provider || createVisitorGeminiProvider({apiKey: options.apiKey,
        model: options.model ?? VISITOR_MODEL, limits});
      if (typeof provider !== 'function') throw new VisitorError('visitor_configuration_invalid');
      enabled = true;
    }
  } catch { enabled = false; provider = null; origins = exactOrigins([VISITOR_ORIGIN]); limits = VISITOR_LIMITS; }
  const budget = createVisitorBudget(limits, now), replays = createVisitorReplayCache(now);
  const activeGenerations = new Set();
  let disposed = false;
  async function generate(input, res = null) {
    const release = budget.reserve(), controller = new AbortController();
    const disconnected = () => { if (!res.writableEnded) controller.abort(); };
    // A keyed generation belongs to the shared claim, not its first HTTP connection.
    // Disconnecting that connection must not abort a retry's only provider call.
    res?.once('close', disconnected);
    const task = Promise.resolve().then(() => {
      if (controller.signal.aborted) throw new VisitorError('visitor_unavailable', 503);
      return provider(input, {signal: controller.signal});
    });
    // Keep the slot until actual work settles, even when transport ignores abort.
    task.then(release, release);
    let timer, stop;
    try {
      const result = await Promise.race([task, new Promise((resolve, fail) => {
        stop = () => { controller.abort(); fail(new VisitorError('visitor_unavailable', 503)); };
        activeGenerations.add(stop);
        timer = setTimeout(() => { controller.abort(); fail(new VisitorError('visitor_timeout', 504)); }, limits.timeoutMs);
        timer.unref();
      })]);
      if (!result || typeof result !== 'object' || Array.isArray(result) ||
        Object.keys(result).length !== 1 || !safeText(result.text, limits.replyChars)) {
        throw new VisitorError('visitor_provider_unavailable', 502);
      }
      return {status: 200, data: {text: result.text.trim()}};
    } finally {
      clearTimeout(timer);
      activeGenerations.delete(stop);
      res?.off('close', disconnected);
    }
  }
  return {
    close() { disposed = true; replays.clear(); for (const stop of activeGenerations) stop(); },
    async handle(req, res, url) {
      if (!['/api/visitor/status', '/api/visitor/chat'].includes(url.pathname)) return false;
      const json = (status, data) => {
        if (res.destroyed || res.writableEnded) return;
        res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
        res.end(JSON.stringify(data));
      };
      const reject = (status, error) => {
        if (req.method === 'POST' && !req.readableEnded) res.setHeader('Connection', 'close');
        json(status, {error});
      };
      const respond = response => {
        if (res.destroyed || res.writableEnded) return;
        if (response.retryAfter) res.setHeader('Retry-After', response.retryAfter);
        if (response.status === 200) json(response.status, response.data);
        else reject(response.status, response.data.error);
      };
      res.setHeader('Vary', 'Origin, Access-Control-Request-Method, Access-Control-Request-Headers');
      const origin = req.headers.origin;
      if (origin !== undefined && (typeof origin !== 'string' || !origins.has(origin))) {
        reject(403, 'origin_not_allowed'); return true;
      }
      if (origin !== undefined) res.setHeader('Access-Control-Allow-Origin', origin);
      if (url.search || req.url !== url.pathname) { reject(400, 'invalid_request'); return true; }
      const expected = url.pathname.endsWith('/status') ? 'GET' : 'POST';
      if (req.method === 'OPTIONS') {
        const headers = req.headers['access-control-request-headers'];
        const allowedHeaders = expected === 'POST' ? ['content-type', 'idempotency-key'] : ['content-type'];
        if (!origin || req.headers['access-control-request-method'] !== expected ||
          (headers !== undefined && (typeof headers !== 'string' || headers.split(',').some(value => !allowedHeaders.includes(value.trim().toLowerCase()))))) {
          reject(403, 'origin_not_allowed'); return true;
        }
        res.writeHead(204, {'Access-Control-Allow-Methods': expected,
          'Access-Control-Allow-Headers': expected === 'POST' ? 'Content-Type, Idempotency-Key' : 'Content-Type',
          'Access-Control-Max-Age': '600', 'Cache-Control': 'no-store'});
        res.end(); return true;
      }
      if (req.method !== expected) {
        res.setHeader('Allow', expected + ', OPTIONS'); reject(405, 'method_not_allowed'); return true;
      }
      if (expected === 'GET') {
        json(200, {enabled: enabled && !disposed, available: enabled && !disposed && budget.available(),
          limits: {messageChars: limits.messageChars, historyMessages: limits.historyMessages,
            historyChars: limits.historyChars, replyChars: limits.replyChars}});
        return true;
      }
      if (!origin) { reject(403, 'origin_not_allowed'); return true; }
      if (!enabled || disposed) { reject(503, 'visitor_unavailable'); return true; }
      const ip = visitorIP(req, trustProxyHops);
      let releaseBody = null, charged = false, shared = false;
      const charge = () => { charged = true; budget.chargeIP(ip); };
      try {
        // Even cache hits read and validate a bounded body; never trust a key alone.
        releaseBody = budget.acquireBody();
        const key = visitorIdempotencyKey(req.headers['idempotency-key']);
        if (!key) charge(); // Preserve charging invalid legacy requests before parsing.
        if (typeof req.headers['content-type'] !== 'string' ||
          !/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?\s*$/iu.test(req.headers['content-type']) ||
          (req.headers['content-encoding'] !== undefined && req.headers['content-encoding'] !== 'identity')) {
          throw new VisitorError('json_required', 415);
        }
        const length = req.headers['content-length'];
        if (length !== undefined && (!/^\d+$/u.test(length) || Number(length) > limits.bodyBytes)) {
          res.setHeader('Connection', 'close'); throw new VisitorError('body_too_large', 413);
        }
        const input = validateVisitorRequest(await readBody(req, res, limits), limits);
        if (res.destroyed || disposed) throw new VisitorError('visitor_unavailable', 503);
        if (key) {
          const claim = replays.claim(ip, origin, key, input);
          shared = true;
          if (claim.fresh) {
            let response;
            try { charge(); response = await generate(input); }
            catch (error) { response = publicFailure(error); }
            claim.complete(response);
          }
          // Hold this reader/admission slot while waiting: duplicate waiters are
          // bounded too, not an unbounded list of promises retaining request bodies.
          respond(await claim.promise);
        } else {
          releaseBody(); releaseBody = null;
          respond(await generate(input, res));
        }
      } catch (error) {
        // Malformed keyed attempts cannot bypass IP limits. A conflicting payload
        // always gets 409, never a replay or a generation, even when quota is spent.
        if (!charged && !shared && releaseBody && error?.code !== 'visitor_idempotency_conflict') {
          try { charge(); } catch (limited) { if (error?.code !== 'visitor_busy') error = limited; }
        }
        respond(publicFailure(error));
      } finally { releaseBody?.(); }
      return true;
    },
  };
}
