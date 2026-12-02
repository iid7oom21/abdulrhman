import {VISITOR_MODEL, VISITOR_ORIGIN, VISITOR_LIMITS, VisitorError, exactOrigins, safeText,
  validateVisitorRequest} from './visitor-rules.js';
import {createVisitorGeminiProvider} from './visitor-provider.js';
import {createHttpSurface, sharedLimitsOf} from './visitor-http.js';

const TUNABLE_ENV = {
  VISITOR_AI_TIMEOUT_MS: 'timeoutMs', VISITOR_AI_MAX_DAILY_REQUESTS: 'daily',
  VISITOR_AI_MAX_CONCURRENT: 'concurrent', VISITOR_AI_IP_PER_MINUTE: 'perMinute',
  VISITOR_AI_IP_PER_HOUR: 'perHour',
};
const MAXIMA = {...VISITOR_LIMITS, concurrent: 8, perMinute: 60, perHour: 500};
function limitsOf(values = {}) {
  return sharedLimitsOf(values, {base: VISITOR_LIMITS, maxima: MAXIMA, configurationCode: 'visitor_configuration_invalid'});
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
  return createHttpSurface({
    statusPath: '/api/visitor/status',
    chatPath: '/api/visitor/chat',
    errorPrefix: 'visitor',
    enabled, provider, origins, limits, trustProxyHops, now,
    validate: validateVisitorRequest,
    resultOf(input, result) {
      if (!result || typeof result !== 'object' || Array.isArray(result) ||
        Object.keys(result).length !== 1 || !safeText(result.text, limits.replyChars)) {
        throw new VisitorError('visitor_provider_unavailable', 502);
      }
      return {status: 200, data: {text: result.text.trim()}};
    },
  });
}
