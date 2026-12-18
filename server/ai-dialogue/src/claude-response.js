import {VisitorError, safeText} from './visitor-rules.js';
import {responseBytes} from './gemini-response.js';

// Blocks a text-only, tool-free reply may carry besides text. Thinking blocks come back
// empty under the default display, and a fallback block marks a server-side retry on
// another model after a refusal. Neither is returned to the client.
const PASSIVE_BLOCKS = new Set(['thinking', 'redacted_thinking', 'fallback']);

// One Claude Messages reader: byte cap, an assistant message that ended with end_turn or
// max_tokens, text plus passive blocks only, and reply text that passes safeText.
// A refusal (stop_reason "refusal") or a tool call is an unavailable reply, never shown text.
export async function readClaudeText(response, limits, codes, signal) {
  const providerCode = codes.providerCode;
  const bytes = await responseBytes(response, limits.providerResponseBytes, codes, signal);
  let data;
  try { data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch { throw new VisitorError(providerCode, 502); }
  if (data?.type !== 'message' || data.role !== 'assistant' ||
    !['end_turn', 'max_tokens'].includes(data.stop_reason) || !Array.isArray(data.content) ||
    !data.content.every(block => block && (block.type === 'text'
      ? typeof block.text === 'string'
      : PASSIVE_BLOCKS.has(block.type)))) {
    throw new VisitorError(providerCode, 502);
  }
  const text = data.content.filter(block => block.type === 'text').map(block => block.text).join('').trim();
  if (!safeText(text, limits.replyChars)) throw new VisitorError(providerCode, 502);
  return text;
}
