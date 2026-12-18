import {VISITOR_ORIGIN, VisitorError, exactOrigins, safeText, visitorIP, createVisitorBudget} from './visitor-rules.js';

export const CASE_MODEL = 'gemini-3.5-flash-lite';
// Opt-in alternative to Gemini, chosen with CASE_AI_PROVIDER=anthropic.
export const CASE_PROVIDER_KINDS = Object.freeze(['gemini', 'anthropic']);
// Claude models that accept the case request exactly as sent: adaptive thinking by default,
// output_config.effort, no sampling parameters, and server-side refusal fallbacks.
export const CASE_CLAUDE_MODELS = Object.freeze(['claude-opus-5-5', 'claude-sonnet-5-5']);
export const CASE_CLAUDE_MODEL = 'claude-opus-5-5';
// xhigh and max think too long for the case timeout.
export const CASE_CLAUDE_EFFORTS = Object.freeze(['low', 'medium', 'high']);
export const CASE_CLAUDE_EFFORT = 'low';
// Claude's thinking counts toward max_tokens, so this covers the reasoning and the short reply.
export const CASE_CLAUDE_MAX_TOKENS = 4096;
export const CASE_ORIGIN = VISITOR_ORIGIN;
export const CASE_CHARACTERS = Object.freeze(['claire', 'jonas', 'elena', 'mateo', 'noah']);
export const CASE_CHOICES = Object.freeze(['precise', 'wait', 'refuse', 'lie']);
export const CASE_RECIPIENTS = Object.freeze(['jonas', 'both', 'draft']);
export const CASE_LIMITS = Object.freeze({
  bodyBytes: 48000,
  messageChars: 1000,
  historyMessages: 16,
  historyChars: 12000,
  replyChars: 1800,
  providerResponseBytes: 65536,
  outputTokens: 512,
  bodyTimeoutMs: 5000,
  timeoutMs: 22000,
  perMinute: 10,
  perTenMinutes: 25,
  perHour: 60,
  daily: 250,
  concurrent: 3,
  bodyConcurrent: 8,
  trackedIPs: 10000,
});

const check = (ok, code = 'invalid_request', status = 400) => {
  if (!ok) throw new VisitorError(code, status);
};
const exact = (value, keys) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));

export function validateCaseInterrogateRequest(value, limits = CASE_LIMITS) {
  check(exact(value, ['character', 'message', 'history', 'lang', 'opening']));
  check(typeof value.character === 'string' && CASE_CHARACTERS.includes(value.character));
  check(safeText(value.message, limits.messageChars) && !/\p{Cc}/u.test(value.message));
  check(['ar', 'en'].includes(value.lang));

  check(exact(value.opening, ['choice', 'recipient']));
  check(typeof value.opening.choice === 'string' && CASE_CHOICES.includes(value.opening.choice));
  const writesDraft = value.opening.choice === 'precise' || value.opening.choice === 'lie';
  if (writesDraft) {
    check(typeof value.opening.recipient === 'string' && CASE_RECIPIENTS.includes(value.opening.recipient));
  } else {
    check(value.opening.recipient === null);
  }

  check(Array.isArray(value.history) && value.history.length <= limits.historyMessages && value.history.length % 2 === 0);
  let chars = 0;
  const history = value.history.map((turn, index) => {
    const role = index % 2 === 0 ? 'user' : 'character';
    check(exact(turn, ['role', 'text']) && turn.role === role &&
      safeText(turn.text, role === 'user' ? limits.messageChars : limits.replyChars));
    chars += turn.text.length;
    return {role, text: turn.text.trim()};
  });
  check(chars <= limits.historyChars);

  return {
    character: value.character,
    message: value.message.trim(),
    history,
    lang: value.lang,
    opening: {choice: value.opening.choice, recipient: value.opening.recipient},
  };
}

export {VisitorError, exactOrigins, safeText, visitorIP, createVisitorBudget};
