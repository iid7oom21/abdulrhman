import {CASE_MODEL, CASE_ORIGIN, CASE_CHARACTERS, CASE_LIMITS, VisitorError, exactOrigins, safeText,
  validateCaseInterrogateRequest, visitorIP, createVisitorBudget} from './case-interrogate-rules.js';
import {createCaseGeminiProvider} from './case-interrogate-provider.js';
import {createVisitorReplayCache, visitorIdempotencyKey} from './visitor-idempotency.js';

const TUNABLE_ENV = {
  CASE_AI_TIMEOUT_MS: 'timeoutMs',
  CASE_AI_MAX_DAILY_REQUESTS: 'daily',
  CASE_AI_MAX_CONCURRENT: 'concurrent',
  CASE_AI_IP_PER_MINUTE: 'perMinute',
  CASE_AI_IP_PER_HOUR: 'perHour',
};
const maxima = {...CASE_LIMITS, concurrent: 8, perMinute: 60, perHour: 500, daily: 1000};
const errorCodeMap = {
  visitor_rate_limited: 'case_rate_limited',
  visitor_budget_exhausted: 'case_budget_exhausted',
  visitor_busy: 'case_busy',
  visitor_idempotency_conflict: 'case_idempotency_conflict',
};
const closedErrors = new Set([
  'invalid_request', 'invalid_json', 'json_required', 'body_too_large',
  'case_unavailable', 'case_rate_limited', 'case_budget_exhausted', 'case_busy',
  'case_timeout', 'case_provider_unavailable', 'origin_not_allowed', 'method_not_allowed',
  'case_idempotency_conflict',
]);

function mapErrorCode(code) {
  return errorCodeMap[code] || code;
}

function publicFailure(error) {
  const mapped = error instanceof VisitorError ? mapErrorCode(error.code) : '';
  const safe = error instanceof VisitorError && closedErrors.has(mapped);
  return {
    status: safe ? error.status : 502,
    data: {error: safe ? mapped : 'case_provider_unavailable'},
    ...(safe && error.status === 429 ? {retryAfter: mapped === 'case_budget_exhausted' ? '86400' : '60'} : {}),
  };
}

function limitsOf(values = {}) {
  if (!values || typeof values !== 'object' || Array.isArray(values) ||
    Object.keys(values).some(key => !Object.hasOwn(CASE_LIMITS, key))) {
    throw new VisitorError('case_configuration_invalid');
  }
  const limits = {...CASE_LIMITS, ...values};
  for (const [key, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value < 1 || value > maxima[key]) {
      throw new VisitorError('case_configuration_invalid');
    }
  }
  if (limits.historyMessages % 2 !== 0 || limits.perMinute > limits.perHour) {
    throw new VisitorError('case_configuration_invalid');
  }
  return Object.freeze(limits);
}

export function caseInterrogateFromEnv(env = process.env) {
  // Strictly isolated opt-in: never inherits VISITOR_GEMINI_API_KEY.
  if (env.CASE_AI_ENABLED !== 'true') return {enabled: false};
  try {
    const apiKey = env.CASE_GEMINI_API_KEY;
    if (typeof apiKey !== 'string' || !apiKey.trim() || apiKey !== apiKey.trim() ||
      apiKey.length > 512 || /\s/u.test(apiKey)) {
      throw new VisitorError('case_configuration_invalid');
    }
    const model = env.CASE_GEMINI_MODEL === undefined ? CASE_MODEL : env.CASE_GEMINI_MODEL;
    if (typeof model !== 'string' || !/^gemini-[A-Za-z0-9.-]{1,74}$/u.test(model)) {
      throw new VisitorError('case_configuration_invalid');
    }
    const allowedOrigins = [CASE_ORIGIN];
    const originEnv = env.CASE_AI_ALLOWED_ORIGINS !== undefined
      ? env.CASE_AI_ALLOWED_ORIGINS
      : env.VISITOR_AI_ALLOWED_ORIGINS;
    if (originEnv !== undefined) {
      if (typeof originEnv !== 'string' || !originEnv.trim()) {
        throw new VisitorError('case_configuration_invalid');
      }
      allowedOrigins.push(...originEnv.split(',').map(value => value.trim()));
    }
    exactOrigins(allowedOrigins);
    const limits = {};
    for (const [name, key] of Object.entries(TUNABLE_ENV)) {
      if (env[name] === undefined) continue;
      if (typeof env[name] !== 'string' || !/^\d+$/u.test(env[name])) {
        throw new VisitorError('case_configuration_invalid');
      }
      limits[key] = Number(env[name]);
    }
    limitsOf(limits);
    const hops = env.CASE_AI_TRUST_PROXY_HOPS ?? env.VISITOR_AI_TRUST_PROXY_HOPS ?? '0';
    if (typeof hops !== 'string' || !/^[0-3]$/u.test(hops)) {
      throw new VisitorError('case_configuration_invalid');
    }
    return {enabled: true, apiKey, model, allowedOrigins, limits, trustProxyHops: Number(hops)};
  } catch {
    return {enabled: false};
  }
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
    const timer = setTimeout(() => finish(new VisitorError('case_timeout', 408)), limits.bodyTimeoutMs);
    timer.unref();
    req.on('data', data); req.once('end', end); req.once('error', failed); req.once('aborted', failed);
    res.once('close', closed);
  });
}

export function createCaseInterrogator(options = null) {
  let enabled = false, provider = null, origins = exactOrigins([CASE_ORIGIN]);
  let limits = CASE_LIMITS, trustProxyHops = 0, now = Date.now;
  try {
    if (options?.enabled === true) {
      limits = limitsOf(options.limits);
      origins = exactOrigins(options.allowedOrigins || [CASE_ORIGIN]);
      trustProxyHops = options.trustProxyHops ?? 0;
      if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 3 ||
        (options.now !== undefined && typeof options.now !== 'function')) {
        throw new VisitorError('case_configuration_invalid');
      }
      now = options.now || Date.now;
      provider = options.provider || createCaseGeminiProvider({
        apiKey: options.apiKey,
        model: options.model ?? CASE_MODEL,
        limits,
      });
      if (typeof provider !== 'function') throw new VisitorError('case_configuration_invalid');
      enabled = true;
    }
  } catch {
    enabled = false; provider = null; origins = exactOrigins([CASE_ORIGIN]); limits = CASE_LIMITS;
  }

  const budget = createVisitorBudget(limits, now);
  const replays = createVisitorReplayCache(now);
  const activeGenerations = new Set();
  let disposed = false;

  async function generate(input, res = null) {
    const release = budget.reserve(), controller = new AbortController();
    const disconnected = () => { if (!res.writableEnded) controller.abort(); };
    res?.once('close', disconnected);
    const task = Promise.resolve().then(() => {
      if (controller.signal.aborted) throw new VisitorError('case_unavailable', 503);
      return provider(input, {signal: controller.signal});
    });
    task.then(release, release);
    let timer, stop;
    try {
      const result = await Promise.race([task, new Promise((_resolve, fail) => {
        stop = () => { controller.abort(); fail(new VisitorError('case_unavailable', 503)); };
        activeGenerations.add(stop);
        timer = setTimeout(() => { controller.abort(); fail(new VisitorError('case_timeout', 504)); }, limits.timeoutMs);
        timer.unref();
      })]);
      if (!result || typeof result !== 'object' || Array.isArray(result) ||
        result.character !== input.character || !safeText(result.text, limits.replyChars)) {
        throw new VisitorError('case_provider_unavailable', 502);
      }
      return {status: 200, data: {character: input.character, text: result.text.trim()}};
    } finally {
      clearTimeout(timer);
      activeGenerations.delete(stop);
      res?.off('close', disconnected);
    }
  }

  return {
    close() { disposed = true; replays.clear(); for (const stop of activeGenerations) stop(); },
    async handle(req, res, url) {
      if (!['/api/case/interrogate/status', '/api/case/interrogate'].includes(url.pathname)) return false;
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
          (headers !== undefined && (typeof headers !== 'string' ||
            headers.split(',').some(value => !allowedHeaders.includes(value.trim().toLowerCase()))))) {
          reject(403, 'origin_not_allowed'); return true;
        }
        res.writeHead(204, {
          'Access-Control-Allow-Methods': expected,
          'Access-Control-Allow-Headers': expected === 'POST' ? 'Content-Type, Idempotency-Key' : 'Content-Type',
          'Access-Control-Max-Age': '600',
          'Cache-Control': 'no-store',
        });
        res.end(); return true;
      }
      if (req.method !== expected) {
        res.setHeader('Allow', expected + ', OPTIONS'); reject(405, 'method_not_allowed'); return true;
      }
      if (expected === 'GET') {
        json(200, {
          enabled: enabled && !disposed,
          available: enabled && !disposed && budget.available(),
          characters: CASE_CHARACTERS,
          limits: {
            messageChars: limits.messageChars,
            historyMessages: limits.historyMessages,
            historyChars: limits.historyChars,
            replyChars: limits.replyChars,
          },
        });
        return true;
      }
      if (!origin) { reject(403, 'origin_not_allowed'); return true; }
      if (!enabled || disposed) { reject(503, 'case_unavailable'); return true; }

      const ip = visitorIP(req, trustProxyHops);
      let releaseBody = null, charged = false, shared = false;
      const charge = () => { charged = true; budget.chargeIP(ip); };
      try {
        releaseBody = budget.acquireBody();
        const key = visitorIdempotencyKey(req.headers['idempotency-key']);
        if (!key) charge();
        if (typeof req.headers['content-type'] !== 'string' ||
          !/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?\s*$/iu.test(req.headers['content-type']) ||
          (req.headers['content-encoding'] !== undefined && req.headers['content-encoding'] !== 'identity')) {
          throw new VisitorError('json_required', 415);
        }
        const length = req.headers['content-length'];
        if (length !== undefined && (!/^\d+$/u.test(length) || Number(length) > limits.bodyBytes)) {
          res.setHeader('Connection', 'close'); throw new VisitorError('body_too_large', 413);
        }
        const input = validateCaseInterrogateRequest(await readBody(req, res, limits), limits);
        if (res.destroyed || disposed) throw new VisitorError('case_unavailable', 503);
        if (key) {
          const claim = replays.claim(ip, origin, key, input);
          shared = true;
          if (claim.fresh) {
            let response;
            try { charge(); response = await generate(input); }
            catch (error) { response = publicFailure(error); }
            claim.complete(response);
          }
          respond(await claim.promise);
        } else {
          releaseBody(); releaseBody = null;
          respond(await generate(input, res));
        }
      } catch (error) {
        if (!charged && !shared && releaseBody && mapErrorCode(error?.code) !== 'case_idempotency_conflict') {
          try { charge(); } catch (limited) { if (mapErrorCode(error?.code) !== 'case_busy') error = limited; }
        }
        respond(publicFailure(error));
      } finally { releaseBody?.(); }
      return true;
    },
  };
}
