import {CASE_MODEL, CASE_ORIGIN, CASE_CHARACTERS, CASE_LIMITS, CASE_PROVIDER_KINDS, CASE_CLAUDE_MODEL,
  CASE_CLAUDE_MODELS, CASE_CLAUDE_EFFORT, CASE_CLAUDE_EFFORTS, VisitorError, exactOrigins, safeText,
  validateCaseInterrogateRequest} from './case-interrogate-rules.js';
import {createCaseGeminiProvider, createCaseClaudeProvider} from './case-interrogate-provider.js';
import {createHttpSurface, sharedLimitsOf} from './visitor-http.js';

const TUNABLE_ENV = {
  CASE_AI_TIMEOUT_MS: 'timeoutMs',
  CASE_AI_MAX_DAILY_REQUESTS: 'daily',
  CASE_AI_MAX_CONCURRENT: 'concurrent',
  CASE_AI_IP_PER_MINUTE: 'perMinute',
  CASE_AI_IP_PER_HOUR: 'perHour',
};
const MAXIMA = {...CASE_LIMITS, concurrent: 8, perMinute: 60, perHour: 500, daily: 1000};
// The shared runtime and budget raise visitor_* codes; this surface answers with case_*.
const errorCodeMap = {
  visitor_rate_limited: 'case_rate_limited',
  visitor_budget_exhausted: 'case_budget_exhausted',
  visitor_busy: 'case_busy',
  visitor_idempotency_conflict: 'case_idempotency_conflict',
};

function mapErrorCode(code) {
  return errorCodeMap[code] || code;
}

function limitsOf(values = {}) {
  return sharedLimitsOf(values, {base: CASE_LIMITS, maxima: MAXIMA, configurationCode: 'case_configuration_invalid'});
}
export function caseInterrogateFromEnv(env = process.env) {
  // Strictly isolated opt-in: never inherits VISITOR_GEMINI_API_KEY, and each provider
  // reads only its own CASE_* key.
  if (env.CASE_AI_ENABLED !== 'true') return {enabled: false};
  try {
    const providerKind = env.CASE_AI_PROVIDER === undefined ? 'gemini' : env.CASE_AI_PROVIDER;
    if (!CASE_PROVIDER_KINDS.includes(providerKind)) throw new VisitorError('case_configuration_invalid');
    const claude = providerKind === 'anthropic';
    const apiKey = claude ? env.CASE_ANTHROPIC_API_KEY : env.CASE_GEMINI_API_KEY;
    if (typeof apiKey !== 'string' || !apiKey.trim() || apiKey !== apiKey.trim() ||
      apiKey.length > 512 || /\s/u.test(apiKey)) {
      throw new VisitorError('case_configuration_invalid');
    }
    let model, effort;
    if (claude) {
      model = env.CASE_CLAUDE_MODEL === undefined ? CASE_CLAUDE_MODEL : env.CASE_CLAUDE_MODEL;
      effort = env.CASE_CLAUDE_EFFORT === undefined ? CASE_CLAUDE_EFFORT : env.CASE_CLAUDE_EFFORT;
      if (!CASE_CLAUDE_MODELS.includes(model) || !CASE_CLAUDE_EFFORTS.includes(effort)) {
        throw new VisitorError('case_configuration_invalid');
      }
    } else {
      model = env.CASE_GEMINI_MODEL === undefined ? CASE_MODEL : env.CASE_GEMINI_MODEL;
      if (typeof model !== 'string' || !/^gemini-[A-Za-z0-9.-]{1,74}$/u.test(model)) {
        throw new VisitorError('case_configuration_invalid');
      }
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
    return {enabled: true, providerKind, apiKey, model, ...(claude ? {effort} : {}),
      allowedOrigins, limits, trustProxyHops: Number(hops)};
  } catch {
    return {enabled: false};
  }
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
      const providerKind = options.providerKind ?? 'gemini';
      if (!CASE_PROVIDER_KINDS.includes(providerKind)) throw new VisitorError('case_configuration_invalid');
      provider = options.provider || (providerKind === 'anthropic'
        ? createCaseClaudeProvider({
          apiKey: options.apiKey,
          model: options.model ?? CASE_CLAUDE_MODEL,
          effort: options.effort ?? CASE_CLAUDE_EFFORT,
          limits,
        })
        : createCaseGeminiProvider({
          apiKey: options.apiKey,
          model: options.model ?? CASE_MODEL,
          limits,
        }));
      if (typeof provider !== 'function') throw new VisitorError('case_configuration_invalid');
      enabled = true;
    }
  } catch {
    enabled = false; provider = null; origins = exactOrigins([CASE_ORIGIN]); limits = CASE_LIMITS;
  }

  return createHttpSurface({
    statusPath: '/api/case/interrogate/status',
    chatPath: '/api/case/interrogate',
    errorPrefix: 'case',
    enabled, provider, origins, limits, trustProxyHops, now, mapErrorCode,
    validate: validateCaseInterrogateRequest,
    statusExtra: () => ({characters: CASE_CHARACTERS}),
    resultOf(input, result) {
      if (!result || typeof result !== 'object' || Array.isArray(result) ||
        result.character !== input.character || !safeText(result.text, limits.replyChars)) {
        throw new VisitorError('case_provider_unavailable', 502);
      }
      return {status: 200, data: {character: input.character, text: result.text.trim()}};
    },
  });
}
