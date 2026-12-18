import {VisitorError, safeText} from './visitor-rules.js';

// Gemini 3 rejects an explicit thinking level; the flash-lite models we pin accept one.
const THINKING_MODELS = new Set(['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']);

export function thinkingConfigFor(model) {
  return THINKING_MODELS.has(model) ? {thinkingConfig: {thinkingLevel: 'MINIMAL'}} : {};
}

// Shared with the Claude reader: the same byte cap and deadline apply to every provider body.
export async function responseBytes(response, max, {providerCode, timeoutCode}, signal) {
  const declared = response.headers?.get('content-length');
  if (declared && (!/^\d+$/u.test(declared) || Number(declared) > max)) {
    await response.body?.cancel().catch(() => {});
    throw new VisitorError(providerCode, 502);
  }
  if (!response.body?.getReader) throw new VisitorError(providerCode, 502);
  const reader = response.body.getReader(), chunks = [];
  let total = 0;
  try {
    for (;;) {
      if (signal.aborted) throw new VisitorError(timeoutCode, 504);
      const {done, value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) throw new VisitorError(providerCode, 502);
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks, total);
  } catch (error) {
    // Do not await cancellation: an uncooperative transport must not defeat the outer deadline.
    void reader.cancel().catch(() => {});
    throw error;
  } finally { reader.releaseLock(); }
}

// One Gemini generateContent reader: byte cap, single candidate, STOP or MAX_TOKENS,
// text-only parts with bounded thoughtSignature, and reply text that passes safeText.
export async function readGeminiText(response, limits, codes, signal) {
  const providerCode = codes.providerCode;
  const bytes = await responseBytes(response, limits.providerResponseBytes, codes, signal);
  let data;
  try { data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch { throw new VisitorError(providerCode, 502); }
  const candidate = data?.candidates?.[0];
  if (data?.candidates?.length !== 1 || !['STOP', 'MAX_TOKENS'].includes(candidate?.finishReason) ||
    !Array.isArray(candidate.content?.parts) || !candidate.content.parts.length ||
    !candidate.content.parts.every(part => part && typeof part.text === 'string' &&
      Object.keys(part).every(key => key === 'text' || key === 'thoughtSignature') &&
      (part.thoughtSignature === undefined || (typeof part.thoughtSignature === 'string' &&
        part.thoughtSignature.length > 0 && part.thoughtSignature.length <= limits.providerResponseBytes)))) {
    throw new VisitorError(providerCode, 502);
  }
  // Gemini 3 attaches an opaque signature to final text parts. It is metadata,
  // not a thought summary or visitor content. These text-only, tool-free surfaces
  // intentionally do not retain/return signatures or expose them to clients.
  const text = candidate.content.parts.map(part => part.text).join('').trim();
  if (!safeText(text, limits.replyChars)) throw new VisitorError(providerCode, 502);
  return text;
}
