// lib/pi-ai-auth.js — DSH 0.3 pi-ai request credentials and round-robin order.
//
// dsh-llm-pi-ai resolves the profile's apiKeyEnv itself and ignores the
// apiKey and headers on llm.stream options. It does call this waterfall for
// every request, so the attempt key can be applied there instead.

export const PI_AI_REQUEST_HEADERS = 'llm-pi-ai/request-headers';

// Only this model was verified against the installed adapter: it uses an
// OpenAI-compatible wire client whose options Authorization overrides the
// native apiKey-derived header. Other OpenCode Go models use Anthropic,
// Google, or other protocols with different auth headers, so leave them on
// the native path instead of attributing their traffic to a rotated key.
const VERIFIED_PI_AI_BEARER_MODELS = new Set(['deepseek-v4.1-flash']);

/** True only when rotation can replace the effective pi-ai credential. */
export function usesPiAiHeaderAuth(pool, model) {
  return pool?.provider === 'opencode-go' && VERIFIED_PI_AI_BEARER_MODELS.has(model);
}

/** Authorization for the attempt in the current async dispatch, if any. */
export function attemptAuthorization(store, request) {
  if (!store?.piAiHeaderAuth || !store.attemptRef || !store.attemptSecret) return undefined;
  if (request?.provider !== store.pool?.provider) return undefined;
  return `Bearer ${store.attemptSecret}`;
}

/** Rotate the current healthy candidates to follow the last successful key. */
export function rotateAttemptsAfterLastUsed(attempts, lastUsed) {
  if (!Array.isArray(attempts) || attempts.length <= 1) return { attempts: attempts?.slice?.() ?? [], start: null };
  const lastIndex = lastUsed ? attempts.indexOf(lastUsed) : -1;
  const start = lastIndex < 0 ? 0 : (lastIndex + 1) % attempts.length;
  if (start === 0) return { attempts: attempts.slice(), start };
  return { attempts: attempts.slice(start).concat(attempts.slice(0, start)), start };
}
