import {VisitorError, visitorIP, createVisitorBudget} from './visitor-rules.js';
import {createVisitorReplayCache, visitorIdempotencyKey} from './visitor-idempotency.js';

const JSON_CONTENT_TYPE = /^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?\s*$/iu;

// One admission policy for every AI surface: CORS, method, bounded body, idempotency,
// IP/budget charging, provider deadline and closed-error mapping. A surface supplies
// only its paths, its limits and its error-code prefix.
export function sharedLimitsOf(values = {}, {base, maxima, configurationCode}) {
  if (!values || typeof values !== 'object' || Array.isArray(values) ||
    Object.keys(values).some(key => !Object.hasOwn(base, key))) throw new VisitorError(configurationCode);
  const limits = {...base, ...values};
  for (const [key, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value < 1 || value > maxima[key]) throw new VisitorError(configurationCode);
  }
  if (limits.historyMessages % 2 !== 0 || limits.perMinute > limits.perHour) throw new VisitorError(configurationCode);
  return Object.freeze(limits);
}

export function readBoundedBody(req, res, limits, timeoutCode) {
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
    const timer = setTimeout(() => finish(new VisitorError(timeoutCode, 408)), limits.bodyTimeoutMs);
    timer.unref();
    req.on('data', data); req.once('end', end); req.once('error', failed); req.once('aborted', failed);
    res.once('close', closed);
  });
}

export function createHttpSurface({
  statusPath, chatPath, errorPrefix,
  enabled, provider, origins, limits, trustProxyHops = 0, now = Date.now,
  validate, resultOf, statusExtra = () => ({}), mapErrorCode = code => code,
}) {
  const codes = {
    unavailable: `${errorPrefix}_unavailable`,
    budgetExhausted: `${errorPrefix}_budget_exhausted`,
    busy: `${errorPrefix}_busy`,
    timeout: `${errorPrefix}_timeout`,
    providerUnavailable: `${errorPrefix}_provider_unavailable`,
    idempotencyConflict: `${errorPrefix}_idempotency_conflict`,
    rateLimited: `${errorPrefix}_rate_limited`,
  };
  const closedErrors = new Set(['invalid_request', 'invalid_json', 'json_required', 'body_too_large',
    codes.unavailable, codes.rateLimited, codes.budgetExhausted, codes.busy, codes.timeout,
    codes.providerUnavailable, 'origin_not_allowed', 'method_not_allowed', codes.idempotencyConflict]);
  function publicFailure(error) {
    const mapped = error instanceof VisitorError ? mapErrorCode(error.code) : '';
    const safe = error instanceof VisitorError && closedErrors.has(mapped);
    return {status: safe ? error.status : 502,
      data: {error: safe ? mapped : codes.providerUnavailable},
      ...(safe && error.status === 429 ? {retryAfter: mapped === codes.budgetExhausted ? '86400' : '60'} : {})};
  }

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
      if (controller.signal.aborted) throw new VisitorError(codes.unavailable, 503);
      return provider(input, {signal: controller.signal});
    });
    // Keep the slot until actual work settles, even when transport ignores abort.
    task.then(release, release);
    let timer, stop;
    try {
      const result = await Promise.race([task, new Promise((resolve, fail) => {
        stop = () => { controller.abort(); fail(new VisitorError(codes.unavailable, 503)); };
        activeGenerations.add(stop);
        timer = setTimeout(() => { controller.abort(); fail(new VisitorError(codes.timeout, 504)); }, limits.timeoutMs);
        timer.unref();
      })]);
      return resultOf(input, result);
    } finally {
      clearTimeout(timer);
      activeGenerations.delete(stop);
      res?.off('close', disconnected);
    }
  }

  return {
    close() { disposed = true; replays.clear(); for (const stop of activeGenerations) stop(); },
    async handle(req, res, url) {
      if (![statusPath, chatPath].includes(url.pathname)) return false;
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
      const requestOrigin = req.headers.origin;
      if (requestOrigin !== undefined && (typeof requestOrigin !== 'string' || !origins.has(requestOrigin))) {
        reject(403, 'origin_not_allowed'); return true;
      }
      if (requestOrigin !== undefined) res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      if (url.search || req.url !== url.pathname) { reject(400, 'invalid_request'); return true; }

      const expected = url.pathname === statusPath ? 'GET' : 'POST';
      if (req.method === 'OPTIONS') {
        const headers = req.headers['access-control-request-headers'];
        const allowedHeaders = expected === 'POST' ? ['content-type', 'idempotency-key'] : ['content-type'];
        if (!requestOrigin || req.headers['access-control-request-method'] !== expected ||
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
          ...statusExtra(),
          limits: {
            messageChars: limits.messageChars,
            historyMessages: limits.historyMessages,
            historyChars: limits.historyChars,
            replyChars: limits.replyChars,
          },
        });
        return true;
      }
      if (!requestOrigin) { reject(403, 'origin_not_allowed'); return true; }
      if (!enabled || disposed) { reject(503, codes.unavailable); return true; }

      const ip = visitorIP(req, trustProxyHops);
      let releaseBody = null, charged = false, shared = false;
      const charge = () => { charged = true; budget.chargeIP(ip); };
      try {
        // Even cache hits read and validate a bounded body; never trust a key alone.
        releaseBody = budget.acquireBody();
        const key = visitorIdempotencyKey(req.headers['idempotency-key']);
        if (!key) charge(); // Preserve charging invalid legacy requests before parsing.
        if (typeof req.headers['content-type'] !== 'string' ||
          !JSON_CONTENT_TYPE.test(req.headers['content-type']) ||
          (req.headers['content-encoding'] !== undefined && req.headers['content-encoding'] !== 'identity')) {
          throw new VisitorError('json_required', 415);
        }
        const length = req.headers['content-length'];
        if (length !== undefined && (!/^\d+$/u.test(length) || Number(length) > limits.bodyBytes)) {
          res.setHeader('Connection', 'close'); throw new VisitorError('body_too_large', 413);
        }
        const input = validate(await readBoundedBody(req, res, limits, codes.timeout), limits);
        if (res.destroyed || disposed) throw new VisitorError(codes.unavailable, 503);
        if (key) {
          const claim = replays.claim(ip, requestOrigin, key, input);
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
        let failure = error;
        if (!charged && !shared && releaseBody && mapErrorCode(error?.code) !== codes.idempotencyConflict) {
          try { charge(); } catch (limited) { if (mapErrorCode(error?.code) !== codes.busy) failure = limited; }
        }
        respond(publicFailure(failure));
      } finally { releaseBody?.(); }
      return true;
    },
  };
}
