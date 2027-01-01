// lib/pi-ai-auth.js — DSH 0.3 pi-ai request credentials and round-robin order.
//
// dsh-llm-pi-ai resolves the profile's apiKeyEnv itself and ignores the
// apiKey and headers on llm.stream options. It does call this waterfall for
// every request, so the attempt key can be applied there instead.

export const PI_AI_REQUEST_HEADERS = 'llm-pi-ai/request-headers';

// Only the verified OpenAI-compatible wire model is enabled by default: its
// options Authorization overrides the native apiKey-derived header. Other
// OpenCode Go models use Anthropic, Google, or other protocols with different
// auth headers, so leave them on the native path instead of attributing their
// traffic to a rotated key. Users can extend this list with provider/model
// glob patterns after verifying their wire protocol.
export const DEFAULT_PI_AI_HEADER_AUTH_MODELS = ['opencode-go/deepseek-v4.1-flash'];

export function normalizePiAiHeaderAuthModels(value) {
  if (value === undefined || value === null) return [...DEFAULT_PI_AI_HEADER_AUTH_MODELS];
  const list = Array.isArray(value) ? value : (typeof value === 'string' ? value.split(/[,\n]/) : []);
  return list
    .filter((entry) => typeof entry === 'string' && entry.trim() !== '')
    .map((entry) => entry.trim());
}

function globToRegExp(pattern) {
  const escaped = String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\*/g, '.*').replace(/\\\?/g, '.');
  return new RegExp('^' + escaped + '$', 'i');
}

/** True when the `provider/model` glob pattern matches this pool and model. */
export function matchesPiAiHeaderAuthPattern(pattern, provider, model) {
  const raw = String(pattern || '').trim();
  const slash = raw.indexOf('/');
  if (slash <= 0 || slash === raw.length - 1) return false;
  if (!provider || !model) return false;
  const providerPattern = raw.slice(0, slash);
  const modelPattern = raw.slice(slash + 1);
  return globToRegExp(providerPattern).test(String(provider)) && globToRegExp(modelPattern).test(String(model));
}

/** True only when rotation can replace the effective pi-ai credential. */
export function usesPiAiHeaderAuth(pool, model, patterns = DEFAULT_PI_AI_HEADER_AUTH_MODELS) {
  const provider = pool?.provider;
  if (!provider || !model) return false;
  const list = normalizePiAiHeaderAuthModels(patterns);
  return list.some((pattern) => matchesPiAiHeaderAuthPattern(pattern, provider, model));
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
