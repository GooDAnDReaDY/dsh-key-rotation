// lib/pi-ai-auth.js — DSH 0.3 pi-ai request credentials and round-robin order.
//
// dsh-llm-pi-ai resolves the profile's apiKeyEnv itself and ignores the
// apiKey and headers on llm.stream options. It does call this waterfall for
// every request, so the attempt key can be applied there instead.

export const PI_AI_REQUEST_HEADERS = 'llm-pi-ai/request-headers';

/** Providers whose pi-ai wire client authenticates with a Bearer header. */
export function usesPiAiHeaderAuth(pool) {
  return pool?.provider === 'opencode-go';
}

/** Authorization for the attempt in the current async dispatch, if any. */
export function attemptAuthorization(store, request) {
  if (!store?.piAiHeaderAuth || !store.attemptRef || !store.attemptSecret) return undefined;
  if (request?.provider !== store.pool?.provider) return undefined;
  return `Bearer ${store.attemptSecret}`;
}

/** Rotate a request's candidate order to start at the persisted pool pointer. */
export function rotateAttemptsByPointer(attempts, pointer) {
  if (!Array.isArray(attempts) || attempts.length <= 1) return { attempts: attempts?.slice?.() ?? [], start: null };
  const start = Math.max(0, Number(pointer) || 0) % attempts.length;
  if (start === 0) return { attempts: attempts.slice(), start };
  return { attempts: attempts.slice(start).concat(attempts.slice(0, start)), start };
}
