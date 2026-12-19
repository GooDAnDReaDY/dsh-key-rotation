// lib/pool.js — pure pool arithmetic and selection logic for dsh-key-rotation.
import {
  MAX_SESSION_STICKY_ENTRIES, setSessionSticky, getSessionSticky, clearSessionSticky,
  unstickFailedKey, SessionRouter, defaultSessionRouter, MAX_SESSIONS, SESSION_TTL_MS,
  selectPool, sortAttemptList, expiringSoon, shouldNotifyDaily,
  costForDay, costForWeek, budgetVerdict,
} from './pool-selection.js';

export {
  MAX_SESSION_STICKY_ENTRIES, setSessionSticky, getSessionSticky, clearSessionSticky,
  unstickFailedKey, SessionRouter, defaultSessionRouter, MAX_SESSIONS, SESSION_TTL_MS,
  selectPool, sortAttemptList, expiringSoon, shouldNotifyDaily,
  costForDay, costForWeek, budgetVerdict,
};

import { classifyResponseError, CONTEXT_WINDOW_EXCEEDED_CODE } from './errors.js';
export { classifyResponseError };
import { resetModelQuotaIfNeeded } from './model-quota.js';
import { decryptSecret } from './crypto-storage.js';
import { bestEffort } from './best-effort.js';
// lib/pool.js — pure pool arithmetic and selection logic for dsh-key-rotation.
// Isolated from cordis/dsh runtime so unit tests run in vanilla Node.js.

/** Number of characters shown in masked key tails. */
export const KEY_TAIL_CHARS = 5;

/** Fixed placeholder for short credentials (len <= KEY_TAIL_CHARS) to prevent disclosure (#355). */
export const KEY_TAIL_PLACEHOLDER = '***';

/** Mask key to show only the last KEY_TAIL_CHARS; returns placeholder for short keys (#355). */
export function keyTail(key) {
  if (typeof key !== 'string' || key.length === 0) return '';
  const plain = decryptSecret(key);
  if (plain.length <= KEY_TAIL_CHARS) return KEY_TAIL_PLACEHOLDER;
  return plain.slice(-KEY_TAIL_CHARS);
}

/** Check if an IP address is a loopback address. */
export function isLoopbackAddress(ip) {
  if (!ip || typeof ip !== 'string') return false;
  if (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') return true;
  if (/^127(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(ip) && ip.split('.').every(part => Number(part) <= 255)) return true;
  return false;
}

/** Check if request contains non-loopback forwarding headers (e.g. proxied from LAN/Tailscale) (#516). */
export function hasNonLoopbackForwarding(req) {
  const xff = req?.headers?.['x-forwarded-for'];
  if (xff && typeof xff === 'string') {
    const ips = xff.split(',').map((s) => s.trim());
    if (ips.some((ip) => ip && !isLoopbackAddress(ip))) return true;
  }
  const xRealIp = req?.headers?.['x-real-ip'];
  if (xRealIp && typeof xRealIp === 'string' && !isLoopbackAddress(xRealIp.trim())) {
    return true;
  }
  return false;
}

/** Check if an incoming HTTP request is from an authentic local Desktop shell (#516). */
export function isDesktopShellRequest(req) {
  if (hasNonLoopbackForwarding(req)) return false;
  const agent = req?.headers?.['user-agent'] || '';
  const cookie = req?.headers?.cookie || '';
  return typeof agent === 'string' && agent.includes('@deepseek-ai/dsh-desktop/') &&
         typeof cookie === 'string' && cookie.includes('dsh-auth-');
}

/** Strip an optional :port and IPv6 brackets from a Host header value. */
function hostNameOf(hostHeader) {
  return String(hostHeader).replace(/:\d+$/, '').replace(/^\[|\]$/g, '').toLowerCase();
}

/** Check if an incoming HTTP request is from a trusted local bridge origin (#353 fail-closed, #378 method-aware, #516 write-origin-guard). */
export function isTrustedBridgeRequest(req, peer = undefined) {
  const remoteAddress = req?.socket?.remoteAddress;
  if (!isLoopbackAddress(remoteAddress)) return false;
  if (req?.headers?.['sec-fetch-site'] === 'cross-site') return false;
  const hostHeader = req?.headers?.host;
  if (!hostHeader) return false;
  const hostName = hostNameOf(hostHeader);
  if (!(isLoopbackAddress(hostName) || hostName === 'localhost')) return false;
  if (peer !== undefined && (!(Boolean(peer) && peer.principal?.kind === 'owner') || hasNonLoopbackForwarding(req))) return false;

  const origin = req?.headers?.origin;
  const referer = req?.headers?.referer;

  if (origin !== undefined) {
    if (!origin) return false; // Explicit empty string or null-like falsy
    try {
      const originUrl = new URL(origin);
      // Official Desktop build shell origin (#22, #465, #516) - requires authentic local Desktop shell (rejects LAN forwarding)
      if (originUrl.protocol === 'dsh-app:' && (originUrl.host === 'app' || originUrl.hostname === 'app' || originUrl.host === 'localhost')) {
        return !hasNonLoopbackForwarding(req);
      }
      if (originUrl.host !== hostHeader) return false;
      const hostname = originUrl.hostname.replace(/^\[|\]$/g, '');
      return ['http:', 'https:'].includes(originUrl.protocol) && (isLoopbackAddress(hostname) || hostname === 'localhost');
    } catch (_) {
      return false;
    }
  }

  // Absent Origin:
  const method = String(req?.method || 'GET').toUpperCase();
  const mutating = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';
  if (!mutating) {
    // Browsers omit Origin on same-origin read navigations (GET/HEAD/OPTIONS).
    return true;
  }

  // Mutating requests without Origin: allow admitted DSH 0.3 owner peer or legacy Desktop shell.
  if (peer !== undefined) return true;
  if (isDesktopShellRequest(req)) {
    return true;
  }

  if (referer) {
    try {
      const refUrl = new URL(referer);
      if (refUrl.protocol === 'dsh-app:' && (refUrl.host === 'app' || refUrl.hostname === 'app' || refUrl.host === 'localhost')) {
        return !hasNonLoopbackForwarding(req);
      }
      if (refUrl.host !== hostHeader) return false;
      const hostname = refUrl.hostname.replace(/^\[|\]$/g, '');
      return ['http:', 'https:'].includes(refUrl.protocol) && (isLoopbackAddress(hostname) || hostname === 'localhost');
    } catch (_) {
      return false;
    }
  }

  return false;
}

/** Regex matching error phrases that warrant switching to the next key. */
export const SWITCHABLE_MESSAGE_PATTERN = new RegExp([
  /\b(?:quota|usage[\s_-]+limit|rate[\s_-]?limit)\b/i,
  /\binsufficient[\s_-]+(?:quota|balance|credits?)\b/i,
  /\bout[\s_-]+of[\s_-]+(?:credits?|budget)\b/i,
  /\b(?:exceeded|exceeds|exhausted|exhausts)[\s_-]+(?:quota|limit|budget|rpm|tpm|inference)\b/i,
  /\b(?:rpm|tpm)[\s_-]*(?:limit|quota|exceeded|exceeds|reached|throttl\w*)\b/i,
  /\bbilling\b/i,
  /\bresource[\s_-]+exhausted\b/i,
  /\bcapacity[\s_-]+(?:limit|exceeded|reached)\b/i,
  /\bfree[\s_-]+tier[\s_-]+(?:limit|exceeded)\b/i,
  /\bconcurrent[\s_-]+(?:requests?|limit)[\s_-]+exceeded\b/i,
  /\b429\b|\b(?:http|status|code|error)[\s:=]*5\d\d\b|\b5\d\d\b(?!\s*(?:ms|s|secs?|seconds|tokens?|chars?|bytes?|kb|mb|px)\b)/i,
  /\btime(?:d)?\s*out\b|timeout/i,
  /\b(?:network|connection|socket|fetch|ECONN[A-Z]+)\b/i,
  /\bother side closed|premature close|stream ended (?:before|without)\b/i,
  /\b401\b|\b403\b/i,
  /\b(?:invalid|expired|revoked|unauthorized)[\s_-]+(?:api[\s_-]?key|token)\b/i,
  /\bapi[\s_-]?key[\s_-]+(?:is[\s_-]+)?(?:invalid|expired|revoked|unauthorized)\b/i,
  /\b(?:authentication|unauthorized|not[\s_-]+authorized)\b/i,
  /\b(?:overloaded|server[\s_-]+busy)\b/i,
].map((r) => r.source).join('|'), 'i');

/** Default switch codes used by lib/index.js. */
export const DEFAULT_SWITCH_CODES = [
  'QUOTA', 'RATE_LIMIT', 'SERVER', 'TIMEOUT', 'TRANSPORT',
  'EMPTY_RESPONSE', 'UNKNOWN_MODEL', 'AUTH',
];

/** Soft failure codes: transient infrastructure drops where progressive exponential penalty is unwarranted. */
export const SOFT_FAILURE_CODES = new Set([
  'SERVER', 'TIMEOUT', 'TRANSPORT', 'EMPTY_RESPONSE', '500', '502', '503', '504',
]);


/** Ref name validator. Same rule lib/index.js enforces in PUT/DELETE /key. */
const REF_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
export function isValidRef(ref) {
  return typeof ref === 'string' && REF_RE.test(ref);
}

/** Apply full jitter to a duration (+- factor, e.g. +-12.5%). */
export function applyJitter(ms, factor = 0.125) {
  if (!Number.isFinite(ms) || ms <= 0) return ms;
  const spread = (Math.random() * 2 - 1) * factor; // -factor .. +factor
  return Math.max(100, Math.round(ms * (1 + spread)));
}

/** Pick the next healthy ref in a round-robin pool. */
export function pickNext(pool, now, refsCount = pool.refs.length) {
  if (refsCount === 0) return undefined;
  const start = pool.state.pointer ?? 0;
  for (let i = 0; i < refsCount; i++) {
    const index = (start + i) % refsCount;
    const candidate = pool.refs[index];
    const until = pool.state.failedUntil.get(candidate);
    if (until !== undefined && until > now) continue;
    return candidate;
  }
  return undefined; // all cooled
}

/** Apply a failed-key cooldown to pool state. Pure: returns next state shape. */
export function applyCooldown(pool, ref, cooldownMs, now = Date.now()) {
  unstickFailedKey(pool, ref);
  pool?.state?.keyStateMachine?.transitionToCooldown(ref, { cooldownMs }, now);
  return {
    ...pool,
    state: {
      ...pool.state,
      failedUntil: new Map(pool.state.failedUntil).set(ref, now + cooldownMs),
    },
  };
}

/**
 * Backoff calculation with soft/hard failure support.
 * failCount 1 => baseMs, 2 => baseMs*2, 3 => baseMs*4, capped at baseMs*8 (or maxMs).
 * Soft failures use a short base cooldown without exponential multiplier.
 */
export function computeBackoff(baseMs, failCount, maxMs, isSoft = false) {
  if (isSoft) {
    return Math.min(baseMs, 10000);
  }
  const cap = maxMs ?? baseMs * 8;
  if (failCount <= 1) return Math.min(baseMs, cap);
  // Bit shifts wrap/sign-flip at 32 failures. Floating-point exponentiation
  // saturates at Infinity, which the configured cap safely bounds.
  const backoff = baseMs === 0 ? 0 : baseMs * (2 ** (failCount - 1));
  return Math.min(backoff, cap);
}

/** Record a failure for `ref` in `pool.state`. */
export function recordFailure(pool, ref, now, baseMs, maxMs, isSoft = false, jitter = false) {
  unstickFailedKey(pool, ref);
  if (!pool.state.failCounts) pool.state.failCounts = new Map();
  let next = pool.state.failCounts.get(ref) ?? 0;
  if (!isSoft) {
    next += 1;
    pool.state.failCounts.set(ref, next);
  }
  let backoff = computeBackoff(baseMs, next || 1, maxMs, isSoft);
  if (jitter) backoff = applyJitter(backoff);
  pool.state.failedUntil.set(ref, now + backoff);
  pool.state?.keyStateMachine?.transitionToCooldown(ref, { cooldownMs: backoff, reason: isSoft ? 'SOFT_FAILURE' : 'FAILURE' }, now);
  return backoff;
}

/** Record a success for `ref`. */
export function recordSuccess(pool, ref, now = Date.now()) {
  if (pool.state.failCounts) pool.state.failCounts.delete(ref);
  pool.state.failedUntil?.delete(ref);
  pool.state.quotaWindows?.delete(ref);
  if (!pool.state.lastSuccessAt) pool.state.lastSuccessAt = new Map();
  pool.state.lastSuccessAt.set(ref, now);
  pool.state?.keyStateMachine?.activate(ref, { reason: 'SUCCESS' }, now);
}

/** Decay penalty failCounts for stable keys that haven't failed in decayIntervalMs. */
export function decayPenalties(pool, now = Date.now(), decayIntervalMs = 3600_000) {
  if (!pool?.state?.failCounts || !pool?.state?.lastSuccessAt) return 0;
  let decayed = 0;
  for (const [ref, count] of [...pool.state.failCounts.entries()]) {
    if (count <= 0) {
      pool.state.failCounts.delete(ref);
      continue;
    }
    const lastOk = pool.state.lastSuccessAt.get(ref);
    if (lastOk && now - lastOk >= decayIntervalMs) {
      const next = count - 1;
      if (next <= 0) {
        pool.state.failCounts.delete(ref);
      } else {
        pool.state.failCounts.set(ref, next);
      }
      pool.state.lastSuccessAt.set(ref, now);
      decayed++;
    }
  }
  return decayed;
}

/** Return env value for ref if present in process.env, else undefined. */
export function envValue(ref) {
  const v = typeof process !== 'undefined' ? process.env?.[ref] : undefined;
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

/** Sweep expired cooldown entries and prune stale deleted refs from poolState. Returns count of cleared refs. */
export function sweepExpired(poolState, now = Date.now(), activeRefs = null, quotaResetWindow = null) {
  let cleared = 0;
  const activeSet = activeRefs ? new Set(activeRefs) : null;
  for (const st of poolState.values()) {
    if (!st || !(st.failedUntil instanceof Map)) continue;
    // #338: decay penalty failCounts for stable keys in maintenance sweep
    decayPenalties({ state: st }, now);
    for (const [ref, until] of [...st.failedUntil.entries()]) {
      if (until <= now) {
        st.failedUntil.delete(ref);
        st.quotaWindows?.delete(ref);
        cleared++;
      }
    }
    // Local model token budgets roll over on their own wall-clock window, never
    // on a cooldown. Recomputing the boundary here keeps a long-lived idle pool
    // from carrying an expired resetAt until its next request.
    if (st.tokenUsage instanceof Map && quotaResetWindow) {
      for (const ref of [...st.tokenUsage.keys()]) {
        resetModelQuotaIfNeeded({ state: st, quotaResetWindow }, ref, quotaResetWindow, now);
      }
    }
    // Prune stale entries for keys no longer in active configuration
    if (activeSet) {
      for (const map of [st.failedUntil, st.failCounts, st.authFailCounts, st.brokenUntil, st.costPerKey, st.lastUsedAt, st.usageCounts, st.byModel, st.usageDays, st.quotaWindows, st.rpmWindows, st.probedAt, st.tokenUsage]) {
        if (map && typeof map.keys === 'function') {
          for (const k of [...map.keys()]) {
            if (!activeSet.has(k)) map.delete(k);
          }
        }
      }
    }
  }
  return cleared;
}

/** Parse Retry-After value from a header string or message. */
export function parseRetryAfter(value) {
  if (typeof value !== 'string' || !value) return undefined;
  const m = value.match(/retry-after\s*[:=]\s*(.+)/i);
  const raw = m ? m[1].trim().split(/[\n\r;]/)[0].trim() : value.trim();
  if (/^\d+$/.test(raw)) {
    const sec = Number(raw);
    if (sec >= 0 && sec <= 86400 * 7) return sec * 1000;
  }
  const ts = Date.parse(raw);
  if (!Number.isNaN(ts)) {
    const diff = ts - Date.now();
    if (diff > 0 && diff < 86400 * 7 * 1000) return diff;
  }
  return undefined;
}

/** Pick a key pool for a (provider, model) pair. */
export function parseExpiry(v) {
  if (typeof v === 'number' && v > 0) return v;
  if (typeof v === 'string' && v.length > 0) { const ts = Date.parse(v); return Number.isNaN(ts) ? undefined : ts; }
  return undefined;
}

/** Compute a 0..100 health score for a pool based on its runtime state. */
export function computeHealthScore(state) {
  if (!state || typeof state !== 'object') return 100;
  const switches = state.switches ?? 0;
  const exhaustions = state.exhaustionCount ?? 0;
  const broken = state.brokenUntil ? state.brokenUntil.size : 0;
  return Math.max(0, Math.min(100, 100 - (switches * 5) - (exhaustions * 10) - (broken * 15)));
}


/** Parse duration strings (e.g. '1.5s', '500ms', '2m', '1h'), numbers, or ISO dates into seconds. */
export function parseDurationToSeconds(v) {
  if (typeof v === 'number') {
    if (!Number.isFinite(v) || v < 0) return null;
    return v;
  }
  if (!v || typeof v !== 'string') return null;
  const s = v.trim();
  const m = s.match(/^([0-9]+(?:\.[0-9]+)?)\s*(ms|s|m|h|d)?$/i);
  if (m) {
    const val = parseFloat(m[1]);
    const unit = (m[2] || 's').toLowerCase();
    if (unit === 'ms') return val / 1000;
    if (unit === 's') return val;
    if (unit === 'm') return val * 60;
    if (unit === 'h') return val * 3600;
    if (unit === 'd') return val * 86400;
  }
  const dt = Date.parse(s);
  if (!Number.isNaN(dt)) {
    return Math.max(0, (dt - Date.now()) / 1000);
  }
  return null;
}

/** Check if a key reference is in maintenance/paused mode. */
export function isKeyPaused(pool, ref) {
  if (!pool || !ref) return false;
  if (pool.pausedRefs?.has?.(ref) || pool.pausedRefs?.includes?.(ref)) return true;
  if (pool.state?.pausedRefs?.has?.(ref) || pool.state?.pausedRefs?.includes?.(ref)) return true;
  return pool.basePool ? isKeyPaused(pool.basePool, ref) : false;
}

/** Extract rate-limit info from an object that may carry response headers. */
export function extractRateLimit(headers) {
  if (!headers || typeof headers !== 'object') return null;
  let remaining, limit, reset, retryAfter;
  for (const k in headers) {
    const lower = k.toLowerCase();
    const v = headers[k];
    if (v == null) continue;
    if (lower === 'retry-after') {
      const dur = parseDurationToSeconds(v);
      if (dur !== null) retryAfter = Math.ceil(dur);
    } else if (
      lower === 'x-ratelimit-remaining' ||
      lower === 'x-ratelimit-remaining-requests' ||
      lower === 'anthropic-ratelimit-requests-remaining' ||
      lower === 'openai-ratelimit-remaining-requests' ||
      lower === 'ratelimit-remaining'
    ) {
      const n = Number(String(v));
      if (Number.isFinite(n)) remaining = n;
    } else if (
      (lower === 'x-ratelimit-remaining-tokens' || lower === 'anthropic-ratelimit-tokens-remaining' || lower === 'openai-ratelimit-remaining-tokens') &&
      remaining === undefined
    ) {
      const n = Number(String(v));
      if (Number.isFinite(n)) remaining = n;
    } else if (
      lower === 'x-ratelimit-limit' ||
      lower === 'x-ratelimit-limit-requests' ||
      lower === 'anthropic-ratelimit-requests-limit' ||
      lower === 'openai-ratelimit-limit-requests' ||
      lower === 'ratelimit-limit'
    ) {
      const n = Number(String(v));
      if (Number.isFinite(n)) limit = n;
    } else if (
      lower === 'x-ratelimit-reset' ||
      lower === 'x-ratelimit-reset-requests' ||
      lower === 'x-ratelimit-reset-tokens' ||
      lower === 'anthropic-ratelimit-requests-reset' ||
      lower === 'anthropic-ratelimit-tokens-reset' ||
      lower === 'ratelimit-reset'
    ) {
      const dur = parseDurationToSeconds(v);
      if (dur !== null) {
        reset = dur;
      }
    }
  }
  if (remaining === undefined && limit === undefined && retryAfter === undefined && reset === undefined) return null;
  const out = { remaining, limit, reset };
  if (retryAfter !== undefined) out.retryAfter = retryAfter;
  return out;
}

/** True if remaining is below the given threshold fraction of limit (e.g. 0.1) or retry-after is active. */
export function isRateLimited(rate, threshold = 0.1) {
  if (!rate) return false;
  if (typeof rate.retryAfter === 'number' && rate.retryAfter > 0) return true;
  if (rate.remaining !== undefined && rate.remaining <= 1) return true;
  if (rate.limit && rate.limit > 0 && rate.remaining !== undefined) {
    return rate.remaining < rate.limit * threshold;
  }
  if (rate.remaining !== undefined) return rate.remaining <= 0;
  return false;
}

/**
 * Sort or prioritize an attempt list of refs according to routing strategy.
 * Strategies:
 * - 'round-robin': preserves order
 * - 'least-loaded': keys with lowest active concurrency count first
 * - 'lowest-latency': keys with lowest p95 (or avg) latency first; unsampled keys neutral
 */
const SOCKET_TRANSPORT_CODES = new Set([
  'ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'EPIPE', 'EAI_AGAIN', 'ENOTFOUND',
  'ECONNABORTED', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET', 'UND_ERR_HEADERS_TIMEOUT',
]);

/**
 * Codes isSwitchableError/classifyFailure recognize. Once a failure
 * carries one of these, the operator's switchCodes verdict is final and the
 * message-regex fallback must not run (it would resurrect excluded codes).
 */
const RECOGNIZED_SWITCH_CODES = new Set([
  'QUOTA', 'RATE_LIMIT', 'SERVER', 'TIMEOUT', 'TRANSPORT', 'EMPTY_RESPONSE',
  'UNKNOWN_MODEL', 'AUTH', 'RESOURCE_EXHAUSTED', 'UNAVAILABLE', 'INTERNAL',
  'DEADLINE_EXCEEDED', 'UNAUTHENTICATED', 'PERMISSION_DENIED', 'ABORTED',
  'LOCAL_POOL_EXHAUSTED', 'LOCAL_MODEL_QUOTA_EXHAUSTED', 'CIRCUIT_OPEN',
  '429', '401', '403', '408', '425', '500', '502', '503', '504',
]);

export function isSwitchableError(failureOrPayload, switchCodes = new Set(DEFAULT_SWITCH_CODES)) {
  if (!failureOrPayload) return false;
  // Runtime switch codes arrive as an array (cfg.switchCodes is a schema array,
  // and DEFAULT_SWITCH_CODES is exported as an array); normalize before .has().
  if (!(switchCodes instanceof Set)) switchCodes = new Set(Array.isArray(switchCodes) ? switchCodes : DEFAULT_SWITCH_CODES);
  const failure = failureOrPayload.failure ?? failureOrPayload;
  let status = Number(failure.status ?? failure.statusCode ?? failure.httpStatus ?? 0);
  let rawCode = String(failure.code ?? failure.reason ?? '').trim();
  let code = rawCode.toUpperCase();
  if (code && SOCKET_TRANSPORT_CODES.has(code)) code = 'TRANSPORT';
  if (code === 'STREAM_STALLED' || code === 'STALL_TIMEOUT' || code === 'INTER_TOKEN_STALL') code = 'TIMEOUT';
  const message = String(failure.message ?? failureOrPayload.message ?? '');

  // Treat numeric failure.code (e.g. code: "429") as HTTP status if status was not set (#545)
  if (!status && /^\d{3}$/.test(rawCode)) {
    status = Number(rawCode);
  }

  // 0. Structured response error classification (#547)
  if (status || failure.body || message.startsWith('{') || (code && code !== 'ERROR')) {
    const typed = classifyResponseError(status, failure.body ?? message, failure.headers ?? failure.response?.headers);
    if (typed.code === CONTEXT_WINDOW_EXCEEDED_CODE) return false;
    if ((typed.code === 'QUOTA' || typed.code === 'ACCOUNT_QUOTA') && (switchCodes.has('QUOTA') || switchCodes.has('RATE_LIMIT') || switchCodes.has('429'))) return true;
    if (typed.code === 'RATE_LIMIT' && (switchCodes.has('RATE_LIMIT') || switchCodes.has('429'))) return true;
    if ((typed.code === 'AUTH' || typed.code === 'INVALID_CREDENTIAL') && (switchCodes.has('AUTH') || switchCodes.has('401') || switchCodes.has('403'))) return true;
    if (typed.code === 'SERVER' && (switchCodes.has('SERVER') || (status >= 500 && status <= 504 && switchCodes.has(String(status))))) return true;
    if (typed.code === 'TIMEOUT' && (switchCodes.has('TIMEOUT') || switchCodes.has('408') || switchCodes.has('504'))) return true;
    if (switchCodes.has(typed.code)) return true;
  }

  // 1. Direct HTTP status codes (#267: also 408/425 transient, #545: numeric status/code mapped to semantic switch codes)
  if ((status === 429 || status === 408 || status === 425) && (switchCodes.has('RATE_LIMIT') || switchCodes.has('QUOTA') || switchCodes.has('429') || switchCodes.has('TIMEOUT') || switchCodes.has(String(status)))) return true;
  if ((status === 401 || status === 403) && (switchCodes.has('AUTH') || switchCodes.has('401') || switchCodes.has('403') || switchCodes.has(String(status)))) return true;
  if ((status >= 500 && status <= 504) && (switchCodes.has('SERVER') || switchCodes.has(String(status)))) return true;

  // 2. Standard gRPC / cloud error codes
  if ((code === 'RESOURCE_EXHAUSTED' || code === 'INSUFFICIENT_QUOTA') && (switchCodes.has('QUOTA') || switchCodes.has('RATE_LIMIT'))) return true;
  if ((code === 'UNAVAILABLE' || code === 'INTERNAL') && switchCodes.has('SERVER')) return true;
  if (code === 'DEADLINE_EXCEEDED' && switchCodes.has('TIMEOUT')) return true;
  if ((code === 'UNAUTHENTICATED' || code === 'PERMISSION_DENIED') && switchCodes.has('AUTH')) return true;

  // 3. Named switch code matching
  if (code && switchCodes.has(code)) return true;

  // 4. Fallback text pattern matching — switchCodes is the operator's
  // explicit contract for which failures rotate keys. Once the failure has a
  // recognized code, that decision is final: message sniffing must not
  // resurrect codes the operator deliberately excluded (e.g. TIMEOUT).
  if (code && RECOGNIZED_SWITCH_CODES.has(code)) return false;
  return SWITCHABLE_MESSAGE_PATTERN.test(message);
}

/**
 * Format an informative user-facing exhaustion message with recovery countdown.
 */
export function formatExhaustionMessage(provider, pool, now = Date.now()) {
  const list = pool.refs ?? [];
  const total = list.length;
  let minWaitMs = Infinity;
  if (pool.state && pool.state.failedUntil) {
    for (const ref of list) {
      const until = pool.state.failedUntil.get(ref) ?? 0;
      if (until > now) {
        const wait = until - now;
        if (wait < minWaitMs) minWaitMs = wait;
      }
    }
  }
  const sec = Number.isFinite(minWaitMs) && minWaitMs > 0 ? Math.ceil(minWaitMs / 1000) : 60;
  return `[dsh-key-rotation] All ${total} keys for provider '${provider}' are temporarily exhausted. Next key recovers in ~${sec}s.`;
}


/**
 * Keys of pool whose expiresAt falls within the next warnDays.
 * Returns [{ ref, expiresInDays, expiresAt }], soonest first.
 */
export function resetCircuitForProvider(circuitBreaker, provider) {
  if (!circuitBreaker || !provider) return false;
  const ok = bestEffort('resetCircuitForProvider', () => {
    if (typeof circuitBreaker.reset === 'function') {
      circuitBreaker.reset(provider);
      return true;
    }
    if (typeof circuitBreaker.onSuccess === 'function') {
      circuitBreaker.onSuccess(provider);
      return true;
    }
    return false;
  });
  return ok === true;
}

/** Check if a key reference is permanently revoked due to auth/401 failure (#369). */
export function isKeyRevoked(pool, ref) {
  if (!pool || !ref) return false;
  if (pool.revokedRefs?.has?.(ref) || pool.revokedRefs?.includes?.(ref)) return true;
  if (pool.state?.revokedRefs?.has?.(ref) || pool.state?.revokedRefs?.includes?.(ref)) return true;
  return pool.basePool ? isKeyRevoked(pool.basePool, ref) : false;
}

/** Check if a key reference is in active recoverable or permanent quarantine (#427). */
export function isKeyBroken(pool, ref, now = Date.now()) {
  if (!pool || !ref) return false;
  const bu = pool.state?.brokenUntil?.get(ref);
  if (bu !== undefined && bu > now) return true;
  if (pool.basePool) return isKeyBroken(pool.basePool, ref, now);
  return false;
}

