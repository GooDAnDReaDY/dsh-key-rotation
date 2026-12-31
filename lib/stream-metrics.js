// lib/stream-metrics.js — streaming success telemetry, usage, cost and token recording (#512, #546, #549).
// Extracted from lib/rotate.js to enforce < 600 line modularity standard.

import { recordSuccess, setSessionSticky, recordFailure, extractRateLimit, isRateLimited } from './pool.js';
import { recordPromptCache } from './prompt-cache.js';
import { getOrCreateCacheAffinityRouter } from './cache-affinity.js';
import { recordRequestOutcome } from './ops-analytics.js';
import { tpmRecord } from './bucket.js';
import { extractUsageTokens, consumeModelTokens } from './model-quota.js';
import { extractProviderLimits } from './provider-limits-detector.js';
import { normalizeUsageTokens } from './transports/tokens.js';
import { noteSuppressed } from './best-effort.js';
import { recordAttribution, normalizeCallerSource } from './attribution.js';
import { qosLaneRecordTokens, classifyTrafficLane } from './qos-lanes.js';

export async function* preserveDispatchContext(iterable, storage, store) {
  if (!storage || typeof storage.getStore !== 'function') {
    yield* iterable;
    return;
  }
  const iterator = iterable[Symbol.asyncIterator]();
  const step = (method, arg) => storage.run(store, () => iterator[method](arg));
  try {
    while (true) {
      const next = await step('next');
      if (next.done) return next.value;
      yield next.value;
    }
  } finally {
    if (typeof iterator.return === 'function') await step('return');
  }
}

/**
 * Records success metrics, token windows, local model quota, limits and proactive pause on finished stream chunk.
 * @param {object} pool
 * @param {string} activeRef
 * @param {object} options request options (provider, model, etc.)
 * @param {object} chunk final streaming chunk with usage/metadata
 * @param {object} deps helpers and runtime configuration
 */
export function recordStreamSuccessMetrics(pool, activeRef, options, chunk, deps) {
  if (!activeRef || !pool?.state) return;

  const {
    now,
    sessionId,
    attempt,
    runtime0,
    quotaManaged,
    schedulePersist,
    logWarn,
    rawHdrs,
    pushEvent,
    quotaStore,
    cacheKey,
  } = deps;

  const nowMs = typeof now === 'function' ? now() : Date.now();
  const wallNow = Date.now();

  // 1. Record success for active key, pool lastUsed, usage counts and session sticky
  recordSuccess(pool, activeRef, nowMs);
  pool.state.lastUsed = activeRef;
  if (!pool.state.usageCounts) pool.state.usageCounts = new Map();
  pool.state.usageCounts.set(activeRef, (pool.state.usageCounts.get(activeRef) ?? 0) + 1);
  if (sessionId) setSessionSticky(pool, sessionId, activeRef);

  // 2. Prompt cache and analytics outcome
  const usagePayload = chunk?.usage ?? chunk?.metadata?.usage;
  recordPromptCache(pool, activeRef, options.model, usagePayload, wallNow);
  if (cacheKey) {
    const affinityRouter = getOrCreateCacheAffinityRouter(pool);
    affinityRouter.recordAffinity(cacheKey, activeRef, { now: wallNow, model: options.model });
  }
  recordRequestOutcome(pool, {
    ref: activeRef,
    success: true,
    attempts: attempt + 1,
    failovers: attempt,
    cascaded: Boolean(options.__isCascade),
  }, wallNow);

  // 3. TPM sliding window bucket recording & token normalization (#546, #549)
  const normUsage = normalizeUsageTokens(usagePayload);
  const usedTokens = normUsage.totalTokens > 0 ? normUsage.totalTokens : extractUsageTokens(usagePayload);
  if (usedTokens && usedTokens > 0) {
    if (!pool.state.tpmWindows) pool.state.tpmWindows = new Map();
    tpmRecord(pool.state.tpmWindows, activeRef, usedTokens, wallNow);
    if (pool.state.quotaRunway && typeof pool.state.quotaRunway.recordUsage === 'function') {
      pool.state.quotaRunway.recordUsage(activeRef, usedTokens, wallNow);
    }
  }
  recordAttribution(pool, {
    source: normalizeCallerSource(options),
    model: options.model,
    now: wallNow,
    requests: 1,
    tokensIn: normUsage.inputTokens,
    tokensOut: normUsage.outputTokens,
    cachedTokens: (normUsage.cacheReadTokens || 0) + (normUsage.cacheWriteTokens || 0),
    estimatedCostUsd: Number(chunk?.usage?.cost) || 0,
  });
  if (pool.qosLanesEnabled === true) {
    qosLaneRecordTokens(pool, deps.lane ?? classifyTrafficLane(options).lane, usedTokens, wallNow);
  }

  // 4. Local model quota consumption
  if (quotaManaged) {
    const charged = consumeModelTokens(
      pool, activeRef, usedTokens,
      runtime0.quotaResetWindow, wallNow,
    );
    if (charged) {
      if (typeof schedulePersist === 'function') {
        try { schedulePersist(); } catch (_) { noteSuppressed('lib/stream-metrics.js:schedulePersist', _) }
      }
      if (charged.exhausted && typeof logWarn === 'function') {
        logWarn(`[dsh-key-rotation] ${options.provider}/${options.model ?? '-'}: key ${activeRef} reached its local token budget (${charged.used}/${charged.limit}) — excluded from this model only`);
      }
    }
  }

  // 5. Provider rate limit headers detection & predictive runway (#503, #549)
  if (rawHdrs) {
    const detected = extractProviderLimits(rawHdrs);
    if (detected) {
      if (!pool.state.detectedLimits) pool.state.detectedLimits = new Map();
      pool.state.detectedLimits.set(activeRef, { ...detected, at: nowMs });
      if (pool.state.quotaRunway && typeof pool.state.quotaRunway.updateLimits === 'function') {
        pool.state.quotaRunway.updateLimits(activeRef, detected, wallNow);
      }
    }
  }

  // 6. Proactive rate-limit guard (#115, #303)
  const guardEnabled = pool.proactiveRateLimitGuard ?? runtime0.proactiveRateLimitGuard ?? true;
  const rate = extractRateLimit(chunk?.metadata?.headers ?? chunk?.headers);
  if (guardEnabled && rate) {
    if (isRateLimited(rate, runtime0.rateLimitThreshold ?? 0.1)) {
      let cool;
      if (typeof rate.retryAfter === 'number' && rate.retryAfter > 0) {
        cool = rate.retryAfter * 1000;
      } else if (rate.reset && rate.reset > nowMs) {
        cool = rate.reset - nowMs;
      } else if (rate.reset && rate.reset > 0 && rate.reset < 86400) {
        cool = Math.round(rate.reset * 1000);
      } else {
        cool = pool.cooldownMs ?? runtime0.cooldownMs;
      }
      const maxCool = pool.maxCooldownMs ?? runtime0.maxCooldownMs;
      const effCool = Math.min(cool, maxCool ?? cool);
      recordFailure(pool, activeRef, nowMs, effCool, maxCool);
      pool.state.proactiveSwitches = (pool.state.proactiveSwitches ?? 0) + 1;
      if (typeof pushEvent === 'function') pushEvent(pool, activeRef, 'RATE_LIMIT', effCool);
      if (typeof logWarn === 'function') {
        logWarn(`[dsh-key-rotation] ${options.provider}: key ${activeRef} proactive pause (remaining ${String(rate.remaining ?? '?')}/${String(rate.limit ?? '?')}, cool ${Math.round(effCool / 1000)}s) — next request will rotate`);
      }
    }
  }

  // 7. Persist quota snapshot
  if (rate && Number.isFinite(rate.remaining) && quotaStore) {
    quotaStore.set(activeRef, { remaining: rate.remaining, limit: rate.limit, reset: rate.reset, at: nowMs });
  }
}
