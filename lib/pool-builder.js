// lib/pool-builder.js — provider & per-model pool assembly and cleanup
import { bucketSweep, tpmSweep } from './bucket.js';
import { isValidRef } from './pool.js';
import { normalizeModelQuotas } from './model-quota.js';
import { createPoolIndex, addProviderPools } from './pool-index.js';
import { initializePoolState } from './pool-state.js';

export function parseExpiry(v) {
  if (typeof v === 'number' && Number.isFinite(v) && v > 0) return v;
  if (typeof v === 'string' && v.length > 0) {
    const t = Date.parse(v);
    if (!Number.isNaN(t)) return t;
  }
  return undefined;
}

export function buildPoolItem({
  base,
  keys,
  weights,
  tiers,
  paused,
  revoked,
  poolCooldown,
  poolMax,
  expiresAt,
  poolStrategy,
  poolGuard,
  rpmLimit,
  tpmLimit = 0,
  concurrencyLimit = 0,
  makeState,
  provider = null,
  model = null,
  quotas = null,
  quotaResetWindow = null,
  labels = null,
  pinnedRef = null,
  useKeyRef = null,
  trafficSmoothingBurst = null,
  maxQueueWaitMs = null,
  maxAttempts = null,
  maxDurationMs = null,
  stallDetectionEnabled = true,
  stallTimeoutMs = 15000,
  stallInitialTimeoutMs = 30000,
  adaptiveLatencyRouting = false,
  ttftDegradeThresholdMs = 3000,
  stallPenaltyWeight = 1,
  adaptiveLatencyMinSamples = 3,
  adaptiveLatencyWindowMs = 900000,
  preemptiveRotationEnabled = true,
  preemptiveSafetyMarginTokens = 4000,
  preemptiveSafetyMarginRequests = 2,
  cacheAffinityEnabled = true,
  cacheAffinityTtlMs = 300000,
  cacheAffinityPrefixChars = 2048,
  subagentPartitionsEnabled = true,
  subagentReservedKeysCount = 0,
  subagentPartitionStrategy = 'shared-burst',
  subagentMaxConcurrencyPerKey = 2,
  qosLanesEnabled = false,
  interactiveReservedKeysCount = 1,
  interactiveReservedRatio = 0.4,
  backgroundCascadeTarget = '',
  balanceAutoDrainEnabled = false,
  balanceDrainMinUsd = 1,
  balanceCheckIntervalMs = 300000,
  balanceAutoUndrainOnTopUp = true,
  balanceUndrainHysteresisUsd = 0.25,
  balanceProtectLastKey = true,
  rotateAfterDays = null,
  expiryWarnDays = 7,
  canaryProbeEnabled = false,
  canaryIdleThresholdMs = 604800000,
  canaryIntervalMs = 3600000,
  now = Date.now(),
}) {
  const seen = new Set();
  const indexed = (Array.isArray(keys) ? keys : []).map((key, index) => ({ ref: typeof key === 'string' ? key.trim() : '', index }))
    .filter(({ ref }) => { if (!isValidRef(ref) || seen.has(ref)) return false; seen.add(ref); return true; });
  const refs = indexed.map(item => item.ref);
  if (refs.length === 0) return null;
  const w = indexed.map(({ index }) => {
    const value = Array.isArray(weights) ? weights[index] : undefined;
    return Number.isFinite(value) && value > 0 ? Math.max(1, Math.min(1000, Math.floor(value))) : 1;
  });
  const weightedRefs = [];
  for (let i = 0; i < refs.length; i++) {
    const ww = typeof w[i] === 'number' && w[i] > 0 ? Math.floor(w[i]) : 1;
    for (let k = 0; k < ww; k++) weightedRefs.push(refs[i]);
  }
  const parsedExpiry = {};
  if (Array.isArray(expiresAt)) {
    for (let i = 0; i < refs.length; i++) {
      const exp = parseExpiry(expiresAt[indexed[i].index]);
      if (exp !== undefined) parsedExpiry[refs[i]] = exp;
    }
  } else if (expiresAt && typeof expiresAt === 'object') {
    for (let i = 0; i < refs.length; i++) {
      const exp = parseExpiry(expiresAt[refs[i]]);
      if (exp !== undefined) parsedExpiry[refs[i]] = exp;
    }
  }
  const parsedRotateAfterDays = {};
  if (Array.isArray(rotateAfterDays)) {
    for (let i = 0; i < refs.length; i++) {
      const days = Number(rotateAfterDays[indexed[i].index]);
      if (Number.isFinite(days) && days > 0) parsedRotateAfterDays[refs[i]] = days;
    }
  } else if (rotateAfterDays && typeof rotateAfterDays === 'object') {
    for (let i = 0; i < refs.length; i++) {
      const days = Number(rotateAfterDays[refs[i]]);
      if (Number.isFinite(days) && days > 0) parsedRotateAfterDays[refs[i]] = days;
    }
  }
  const state = makeState(base) || {};
  if (!(state.keyAddedAt instanceof Map)) state.keyAddedAt = new Map();
  for (const ref of refs) {
    if (!state.keyAddedAt.has(ref)) state.keyAddedAt.set(ref, now);
  }
  const parsedPaused = new Set();
  if (Array.isArray(paused)) {
    for (let i = 0; i < refs.length; i++) {
      if (paused[indexed[i].index] === true || paused.includes(refs[i])) parsedPaused.add(refs[i]);
    }
  } else if (paused instanceof Set) {
    for (let i = 0; i < refs.length; i++) {
      if (paused.has(refs[i])) parsedPaused.add(refs[i]);
    }
  }
  const parsedRevoked = new Set();
  if (Array.isArray(revoked)) {
    for (let i = 0; i < refs.length; i++) {
      if (revoked[indexed[i].index] === true || revoked.includes(refs[i])) parsedRevoked.add(refs[i]);
    }
  } else if (revoked instanceof Set) {
    for (let i = 0; i < refs.length; i++) {
      if (revoked.has(refs[i])) parsedRevoked.add(refs[i]);
    }
  }
  
  const tiersMap = {};
  for (let i = 0; i < refs.length; i++) {
    const val = Array.isArray(tiers) ? tiers[indexed[i].index] : (tiers && typeof tiers === 'object' ? tiers[refs[i]] : undefined);
    tiersMap[refs[i]] = Number.isFinite(val) && val >= 1 ? Math.floor(val) : 1;
  }
const weightsMap = {};
  for (let i = 0; i < refs.length; i++) {
    weightsMap[refs[i]] = typeof w[i] === 'number' && w[i] > 0 ? Math.floor(w[i]) : 1;
  }
  const labelsMap = {};
  if (Array.isArray(labels)) {
    for (let i = 0; i < refs.length; i++) {
      const lbl = labels[indexed[i].index];
      if (typeof lbl === 'string' && lbl.trim()) labelsMap[refs[i]] = lbl.trim();
    }
  } else if (labels && typeof labels === 'object') {
    for (let i = 0; i < refs.length; i++) {
      const lbl = labels[refs[i]];
      if (typeof lbl === 'string' && lbl.trim()) labelsMap[refs[i]] = lbl.trim();
    }
  }
  const cleanPinned = typeof pinnedRef === 'string' && pinnedRef.trim()
    ? pinnedRef.trim()
    : (typeof useKeyRef === 'string' && useKeyRef.trim() ? useKeyRef.trim() : null);
  const normalizedQuotas = normalizeModelQuotas(quotas);
  return {
    base,
    provider,
    model,
    quotas: normalizedQuotas,
    hasModelQuota: Object.keys(normalizedQuotas).length > 0,
    quotaResetWindow,
    refs,
    weights: refs.map((_, i) => (typeof w[i] === 'number' && w[i] > 0 ? Math.floor(w[i]) : 1)),
    weightsMap,
    tiers: tiersMap,
    weightedRefs: weightedRefs.length > 0 ? weightedRefs : refs,
    pausedRefs: parsedPaused,
    revokedRefs: parsedRevoked,
    state,
    cooldownMs: poolCooldown,
    maxCooldownMs: poolMax,
    expiresAt: parsedExpiry,
    rotateAfterDays: parsedRotateAfterDays,
    expiryWarnDays: Number.isFinite(Number(expiryWarnDays)) && Number(expiryWarnDays) > 0 ? Math.floor(Number(expiryWarnDays)) : 7,
    rpmLimit,
    tpmLimit: typeof tpmLimit === 'number' && Number.isFinite(tpmLimit) && tpmLimit > 0 ? Math.floor(tpmLimit) : 0,
    concurrencyLimit: typeof concurrencyLimit === 'number' && Number.isFinite(concurrencyLimit) && concurrencyLimit > 0 ? Math.floor(concurrencyLimit) : 0,
    routingStrategy: poolStrategy,
    proactiveRateLimitGuard: poolGuard,
    labels: labelsMap,
    pinnedRef: cleanPinned,
    trafficSmoothingBurst: typeof trafficSmoothingBurst === 'number' && Number.isFinite(trafficSmoothingBurst) && trafficSmoothingBurst > 0
      ? Math.floor(trafficSmoothingBurst)
      : (typeof rpmLimit === 'number' && rpmLimit > 0 ? Math.max(2, Math.ceil(rpmLimit / 12)) : 5),
    maxQueueWaitMs: typeof maxQueueWaitMs === 'number' && Number.isFinite(maxQueueWaitMs) && maxQueueWaitMs >= 0
      ? Math.floor(maxQueueWaitMs)
      : 800,
    maxAttempts: typeof maxAttempts === 'number' && Number.isFinite(maxAttempts) && maxAttempts > 0
      ? Math.floor(maxAttempts)
      : 0,
    maxDurationMs: typeof maxDurationMs === 'number' && Number.isFinite(maxDurationMs) && maxDurationMs > 0
      ? Math.floor(maxDurationMs)
      : 0,
    stallDetectionEnabled: stallDetectionEnabled ?? true,
    stallTimeoutMs: typeof stallTimeoutMs === 'number' && Number.isFinite(stallTimeoutMs) && stallTimeoutMs > 0 ? Math.floor(stallTimeoutMs) : 15000,
    stallInitialTimeoutMs: typeof stallInitialTimeoutMs === 'number' && Number.isFinite(stallInitialTimeoutMs) && stallInitialTimeoutMs > 0 ? Math.floor(stallInitialTimeoutMs) : 30000,
    adaptiveLatencyRouting: adaptiveLatencyRouting === true,
    ttftDegradeThresholdMs: typeof ttftDegradeThresholdMs === 'number' && Number.isFinite(ttftDegradeThresholdMs) && ttftDegradeThresholdMs > 0 ? Math.floor(ttftDegradeThresholdMs) : 3000,
    stallPenaltyWeight: typeof stallPenaltyWeight === 'number' && Number.isFinite(stallPenaltyWeight) && stallPenaltyWeight >= 0 ? stallPenaltyWeight : 1,
    adaptiveLatencyMinSamples: typeof adaptiveLatencyMinSamples === 'number' && Number.isFinite(adaptiveLatencyMinSamples) && adaptiveLatencyMinSamples >= 1 ? Math.floor(adaptiveLatencyMinSamples) : 3,
    adaptiveLatencyWindowMs: typeof adaptiveLatencyWindowMs === 'number' && Number.isFinite(adaptiveLatencyWindowMs) && adaptiveLatencyWindowMs > 0 ? Math.floor(adaptiveLatencyWindowMs) : 900000,
    preemptiveRotationEnabled: preemptiveRotationEnabled ?? true,
    preemptiveSafetyMarginTokens: typeof preemptiveSafetyMarginTokens === 'number' && Number.isFinite(preemptiveSafetyMarginTokens) && preemptiveSafetyMarginTokens >= 0 ? Math.floor(preemptiveSafetyMarginTokens) : 4000,
    preemptiveSafetyMarginRequests: typeof preemptiveSafetyMarginRequests === 'number' && Number.isFinite(preemptiveSafetyMarginRequests) && preemptiveSafetyMarginRequests >= 0 ? Math.floor(preemptiveSafetyMarginRequests) : 2,
    cacheAffinityEnabled: cacheAffinityEnabled ?? true,
    cacheAffinityTtlMs: typeof cacheAffinityTtlMs === 'number' && Number.isFinite(cacheAffinityTtlMs) && cacheAffinityTtlMs > 0 ? Math.floor(cacheAffinityTtlMs) : 300000,
    cacheAffinityPrefixChars: typeof cacheAffinityPrefixChars === 'number' && Number.isFinite(cacheAffinityPrefixChars) && cacheAffinityPrefixChars > 0 ? Math.floor(cacheAffinityPrefixChars) : 2048,
    subagentPartitionsEnabled: subagentPartitionsEnabled ?? true,
    subagentReservedKeysCount: typeof subagentReservedKeysCount === 'number' && Number.isFinite(subagentReservedKeysCount) && subagentReservedKeysCount >= 0 ? Math.floor(subagentReservedKeysCount) : 0,
    subagentPartitionStrategy: subagentPartitionStrategy === 'isolated' ? 'isolated' : 'shared-burst',
    subagentMaxConcurrencyPerKey: typeof subagentMaxConcurrencyPerKey === 'number' && Number.isFinite(subagentMaxConcurrencyPerKey) && subagentMaxConcurrencyPerKey > 0 ? Math.floor(subagentMaxConcurrencyPerKey) : 2,
    qosLanesEnabled: qosLanesEnabled === true,
    interactiveReservedKeysCount: Number.isFinite(Number(interactiveReservedKeysCount)) ? Math.max(0, Math.floor(Number(interactiveReservedKeysCount))) : 1,
    interactiveReservedRatio: Number.isFinite(Number(interactiveReservedRatio)) ? Math.max(0, Math.min(0.95, Number(interactiveReservedRatio))) : 0.4,
    backgroundCascadeTarget: typeof backgroundCascadeTarget === 'string' ? backgroundCascadeTarget.trim() : '',
    balanceAutoDrainEnabled: balanceAutoDrainEnabled === true,
    balanceDrainMinUsd: Number.isFinite(Number(balanceDrainMinUsd)) && Number(balanceDrainMinUsd) > 0 ? Number(balanceDrainMinUsd) : 1,
    balanceCheckIntervalMs: Number.isFinite(Number(balanceCheckIntervalMs)) && Number(balanceCheckIntervalMs) >= 300000 ? Math.floor(Number(balanceCheckIntervalMs)) : 300000,
    balanceAutoUndrainOnTopUp: balanceAutoUndrainOnTopUp !== false,
    balanceUndrainHysteresisUsd: Number.isFinite(Number(balanceUndrainHysteresisUsd)) && Number(balanceUndrainHysteresisUsd) >= 0 ? Number(balanceUndrainHysteresisUsd) : 0.25,
    balanceProtectLastKey: balanceProtectLastKey !== false,
    canaryProbeEnabled: canaryProbeEnabled === true,
    canaryIdleThresholdMs: Number.isFinite(Number(canaryIdleThresholdMs)) && Number(canaryIdleThresholdMs) > 0 ? Math.floor(Number(canaryIdleThresholdMs)) : 604800000,
    canaryIntervalMs: Number.isFinite(Number(canaryIntervalMs)) && Number(canaryIntervalMs) >= 60000 ? Math.floor(Number(canaryIntervalMs)) : 3600000,
    preemptiveRotationEnabled: preemptiveRotationEnabled ?? true,
    preemptiveSafetyMarginTokens: typeof preemptiveSafetyMarginTokens === 'number' && Number.isFinite(preemptiveSafetyMarginTokens) && preemptiveSafetyMarginTokens >= 0 ? Math.floor(preemptiveSafetyMarginTokens) : 4000,
    preemptiveSafetyMarginRequests: typeof preemptiveSafetyMarginRequests === 'number' && Number.isFinite(preemptiveSafetyMarginRequests) && preemptiveSafetyMarginRequests >= 0 ? Math.floor(preemptiveSafetyMarginRequests) : 2,
  };
}

export function buildPools({ cfg = {}, poolState = new Map(), defaultState = initializePoolState } = {}) {
  const rpmLimit = cfg.rpmLimit ?? 0;
  const tpmLimit = cfg.tpmLimit ?? 0;
  const concurrencyLimit = cfg.concurrencyLimit ?? 0;
  const quotaResetWindow = cfg.quotaResetWindow ?? null;
  const poolByRef = new Map();
  const providerToPool = new Map();
  const modelPoolByProvider = new Map();
  const cloneIds = new Set();
  const index = createPoolIndex();

  const makeState = (base) => {
    let st = poolState.get(base);
    if (!st) {
      st = initializePoolState(defaultState());
      poolState.set(base, st);
    }
    return initializePoolState(st);
  };

  const buildPool = (base, keys, weights, paused, revoked, poolCooldown, poolMax, expiresAt, poolStrategy, poolGuard, meta, pRpm = rpmLimit, pTpm = tpmLimit, pConcurrency = concurrencyLimit) =>
    buildPoolItem({
      base, keys, weights, paused, revoked, poolCooldown, poolMax, expiresAt, poolStrategy, poolGuard,
      rpmLimit: pRpm, tpmLimit: pTpm, concurrencyLimit: pConcurrency, makeState, quotaResetWindow, ...meta,
    });

  for (const p of cfg.providers ?? []) {
    const poolCooldown = typeof p.cooldownMs === 'number' ? p.cooldownMs : (cfg.cooldownMs ?? 60000);
    const poolMax = typeof p.maxCooldownMs === 'number' ? p.maxCooldownMs : (cfg.maxCooldownMs ?? undefined);
    const provRpm = typeof p.rpmLimit === 'number' ? p.rpmLimit : rpmLimit;
    const provTpm = typeof p.tpmLimit === 'number' ? p.tpmLimit : tpmLimit;
    const provConcurrency = typeof p.concurrencyLimit === 'number' ? p.concurrencyLimit : concurrencyLimit;
    const poolAttempts = typeof p.maxAttempts === 'number' ? p.maxAttempts : (cfg.maxAttempts ?? 0);
    const poolDuration = typeof p.maxDurationMs === 'number' ? p.maxDurationMs : (cfg.maxDurationMs ?? 0);
    const pool = buildPool(p.provider, p.keys, p.weights, p.paused, p.revoked, poolCooldown, poolMax, p.expiresAt, p.routingStrategy, p.proactiveRateLimitGuard, {
      provider: p.provider,
      model: null,
      labels: p.labels,
      tiers: p.tiers,
      pinnedRef: p.pinnedRef ?? p.useKeyRef,
      trafficSmoothingBurst: p.trafficSmoothingBurst ?? cfg.trafficSmoothingBurst,
      maxQueueWaitMs: p.maxQueueWaitMs ?? cfg.maxQueueWaitMs,
      maxAttempts: poolAttempts,
      maxDurationMs: poolDuration,
      stallDetectionEnabled: p.stallDetectionEnabled ?? cfg.stallDetectionEnabled ?? true,
      stallTimeoutMs: p.stallTimeoutMs ?? cfg.stallTimeoutMs ?? 15000,
      stallInitialTimeoutMs: p.stallInitialTimeoutMs ?? cfg.stallInitialTimeoutMs ?? 30000,
      adaptiveLatencyRouting: p.adaptiveLatencyRouting ?? cfg.adaptiveLatencyRouting ?? false,
      ttftDegradeThresholdMs: p.ttftDegradeThresholdMs ?? cfg.ttftDegradeThresholdMs ?? 3000,
      stallPenaltyWeight: p.stallPenaltyWeight ?? cfg.stallPenaltyWeight ?? 1,
      adaptiveLatencyMinSamples: p.adaptiveLatencyMinSamples ?? cfg.adaptiveLatencyMinSamples ?? 3,
      adaptiveLatencyWindowMs: p.adaptiveLatencyWindowMs ?? cfg.adaptiveLatencyWindowMs ?? 900000,
      preemptiveRotationEnabled: p.preemptiveRotationEnabled ?? cfg.preemptiveRotationEnabled ?? true,
      preemptiveSafetyMarginTokens: p.preemptiveSafetyMarginTokens ?? cfg.preemptiveSafetyMarginTokens ?? 4000,
      preemptiveSafetyMarginRequests: p.preemptiveSafetyMarginRequests ?? cfg.preemptiveSafetyMarginRequests ?? 2,
      cacheAffinityEnabled: p.cacheAffinityEnabled ?? cfg.cacheAffinityEnabled ?? true,
      cacheAffinityTtlMs: p.cacheAffinityTtlMs ?? cfg.cacheAffinityTtlMs ?? 300000,
      cacheAffinityPrefixChars: p.cacheAffinityPrefixChars ?? cfg.cacheAffinityPrefixChars ?? 2048,
      subagentPartitionsEnabled: p.subagentPartitionsEnabled ?? cfg.subagentPartitionsEnabled ?? true,
      subagentReservedKeysCount: p.subagentReservedKeysCount ?? cfg.subagentReservedKeysCount ?? 0,
      subagentPartitionStrategy: p.subagentPartitionStrategy ?? cfg.subagentPartitionStrategy ?? 'shared-burst',
      subagentMaxConcurrencyPerKey: p.subagentMaxConcurrencyPerKey ?? cfg.subagentMaxConcurrencyPerKey ?? 2,
      qosLanesEnabled: p.qosLanesEnabled ?? cfg.qosLanesEnabled ?? false,
      interactiveReservedKeysCount: p.interactiveReservedKeysCount ?? cfg.interactiveReservedKeysCount ?? 1,
      interactiveReservedRatio: p.interactiveReservedRatio ?? cfg.interactiveReservedRatio ?? 0.4,
      backgroundCascadeTarget: p.backgroundCascadeTarget ?? cfg.backgroundCascadeTarget ?? '',
      balanceAutoDrainEnabled: p.balanceAutoDrainEnabled ?? cfg.balanceAutoDrainEnabled ?? false,
      balanceDrainMinUsd: p.balanceDrainMinUsd ?? cfg.balanceDrainMinUsd ?? 1,
      balanceCheckIntervalMs: p.balanceCheckIntervalMs ?? cfg.balanceCheckIntervalMs ?? 300000,
      balanceAutoUndrainOnTopUp: p.balanceAutoUndrainOnTopUp ?? cfg.balanceAutoUndrainOnTopUp ?? true,
      balanceUndrainHysteresisUsd: p.balanceUndrainHysteresisUsd ?? cfg.balanceUndrainHysteresisUsd ?? 0.25,
      balanceProtectLastKey: p.balanceProtectLastKey ?? cfg.balanceProtectLastKey ?? true,
      rotateAfterDays: p.rotateAfterDays,
      expiryWarnDays: p.expiryWarnDays ?? cfg.expiryWarnDays ?? 7,
      canaryProbeEnabled: p.canaryProbeEnabled ?? cfg.canaryProbeEnabled ?? false,
      canaryIdleThresholdMs: p.canaryIdleThresholdMs ?? cfg.canaryIdleThresholdMs ?? 604800000,
      canaryIntervalMs: p.canaryIntervalMs ?? cfg.canaryIntervalMs ?? 3600000,
      preemptiveRotationEnabled: p.preemptiveRotationEnabled ?? cfg.preemptiveRotationEnabled ?? true,
      preemptiveSafetyMarginTokens: p.preemptiveSafetyMarginTokens ?? cfg.preemptiveSafetyMarginTokens ?? 4000,
      preemptiveSafetyMarginRequests: p.preemptiveSafetyMarginRequests ?? cfg.preemptiveSafetyMarginRequests ?? 2,
    }, provRpm, provTpm, provConcurrency);
    if (pool) {
      for (const ref of pool.refs) {
        if (!poolByRef.has(ref)) poolByRef.set(ref, pool);
      }
      for (let i = 1; i < pool.refs.length; i++) cloneIds.add(`${p.provider}-${i + 1}`);
      if (!providerToPool.has(p.provider)) providerToPool.set(p.provider, pool);
    }
    const byModel = new Map();
    for (const [model, mp] of Object.entries(p.models ?? {})) {
      const modelRpm = typeof mp.rpmLimit === 'number' ? mp.rpmLimit : provRpm;
      const modelTpm = typeof mp.tpmLimit === 'number' ? mp.tpmLimit : provTpm;
      const modelConcurrency = typeof mp.concurrencyLimit === 'number' ? mp.concurrencyLimit : provConcurrency;
      const mergedPaused = new Set([
        ...(pool?.pausedRefs ?? []),
        ...(Array.isArray(mp.paused) ? mp.paused : (mp.paused instanceof Set ? [...mp.paused] : [])),
      ]);
      const mergedRevoked = new Set([
        ...(pool?.revokedRefs ?? []),
        ...(Array.isArray(mp.revoked) ? mp.revoked : (mp.revoked instanceof Set ? [...mp.revoked] : [])),
      ]);
      const modelExpiresAt = { ...(pool?.expiresAt ?? {}), ...(typeof mp.expiresAt === 'object' ? mp.expiresAt : {}) };
      const mpool = buildPool(`${p.provider}::${model}`, mp.keys, mp.weights, mergedPaused, mergedRevoked, poolCooldown, poolMax, modelExpiresAt, p.routingStrategy, p.proactiveRateLimitGuard, {
        provider: p.provider,
        model,
        quotas: mp.quotas,
        labels: mp.labels ?? p.labels,
        pinnedRef: mp.pinnedRef ?? mp.useKeyRef ?? p.pinnedRef ?? p.useKeyRef,
        trafficSmoothingBurst: mp.trafficSmoothingBurst ?? p.trafficSmoothingBurst ?? cfg.trafficSmoothingBurst,
        maxQueueWaitMs: mp.maxQueueWaitMs ?? p.maxQueueWaitMs ?? cfg.maxQueueWaitMs,
        maxAttempts: typeof mp.maxAttempts === 'number' ? mp.maxAttempts : poolAttempts,
        maxDurationMs: typeof mp.maxDurationMs === 'number' ? mp.maxDurationMs : poolDuration,
        stallDetectionEnabled: mp.stallDetectionEnabled ?? p.stallDetectionEnabled ?? cfg.stallDetectionEnabled ?? true,
        stallTimeoutMs: mp.stallTimeoutMs ?? p.stallTimeoutMs ?? cfg.stallTimeoutMs ?? 15000,
        stallInitialTimeoutMs: mp.stallInitialTimeoutMs ?? p.stallInitialTimeoutMs ?? cfg.stallInitialTimeoutMs ?? 30000,
        adaptiveLatencyRouting: mp.adaptiveLatencyRouting ?? p.adaptiveLatencyRouting ?? cfg.adaptiveLatencyRouting ?? false,
        ttftDegradeThresholdMs: mp.ttftDegradeThresholdMs ?? p.ttftDegradeThresholdMs ?? cfg.ttftDegradeThresholdMs ?? 3000,
        stallPenaltyWeight: mp.stallPenaltyWeight ?? p.stallPenaltyWeight ?? cfg.stallPenaltyWeight ?? 1,
        adaptiveLatencyMinSamples: mp.adaptiveLatencyMinSamples ?? p.adaptiveLatencyMinSamples ?? cfg.adaptiveLatencyMinSamples ?? 3,
        adaptiveLatencyWindowMs: mp.adaptiveLatencyWindowMs ?? p.adaptiveLatencyWindowMs ?? cfg.adaptiveLatencyWindowMs ?? 900000,
        preemptiveRotationEnabled: mp.preemptiveRotationEnabled ?? p.preemptiveRotationEnabled ?? cfg.preemptiveRotationEnabled ?? true,
        preemptiveSafetyMarginTokens: mp.preemptiveSafetyMarginTokens ?? p.preemptiveSafetyMarginTokens ?? cfg.preemptiveSafetyMarginTokens ?? 4000,
        preemptiveSafetyMarginRequests: mp.preemptiveSafetyMarginRequests ?? p.preemptiveSafetyMarginRequests ?? cfg.preemptiveSafetyMarginRequests ?? 2,
        cacheAffinityEnabled: mp.cacheAffinityEnabled ?? p.cacheAffinityEnabled ?? cfg.cacheAffinityEnabled ?? true,
        cacheAffinityTtlMs: mp.cacheAffinityTtlMs ?? p.cacheAffinityTtlMs ?? cfg.cacheAffinityTtlMs ?? 300000,
        cacheAffinityPrefixChars: mp.cacheAffinityPrefixChars ?? p.cacheAffinityPrefixChars ?? cfg.cacheAffinityPrefixChars ?? 2048,
        subagentPartitionsEnabled: mp.subagentPartitionsEnabled ?? p.subagentPartitionsEnabled ?? cfg.subagentPartitionsEnabled ?? true,
        subagentReservedKeysCount: mp.subagentReservedKeysCount ?? p.subagentReservedKeysCount ?? cfg.subagentReservedKeysCount ?? 0,
        subagentPartitionStrategy: mp.subagentPartitionStrategy ?? p.subagentPartitionStrategy ?? cfg.subagentPartitionStrategy ?? 'shared-burst',
        subagentMaxConcurrencyPerKey: mp.subagentMaxConcurrencyPerKey ?? p.subagentMaxConcurrencyPerKey ?? cfg.subagentMaxConcurrencyPerKey ?? 2,
        qosLanesEnabled: mp.qosLanesEnabled ?? p.qosLanesEnabled ?? cfg.qosLanesEnabled ?? false,
        interactiveReservedKeysCount: mp.interactiveReservedKeysCount ?? p.interactiveReservedKeysCount ?? cfg.interactiveReservedKeysCount ?? 1,
        interactiveReservedRatio: mp.interactiveReservedRatio ?? p.interactiveReservedRatio ?? cfg.interactiveReservedRatio ?? 0.4,
        backgroundCascadeTarget: mp.backgroundCascadeTarget ?? p.backgroundCascadeTarget ?? cfg.backgroundCascadeTarget ?? '',
        balanceAutoDrainEnabled: mp.balanceAutoDrainEnabled ?? p.balanceAutoDrainEnabled ?? cfg.balanceAutoDrainEnabled ?? false,
        balanceDrainMinUsd: mp.balanceDrainMinUsd ?? p.balanceDrainMinUsd ?? cfg.balanceDrainMinUsd ?? 1,
        balanceCheckIntervalMs: mp.balanceCheckIntervalMs ?? p.balanceCheckIntervalMs ?? cfg.balanceCheckIntervalMs ?? 300000,
        balanceAutoUndrainOnTopUp: mp.balanceAutoUndrainOnTopUp ?? p.balanceAutoUndrainOnTopUp ?? cfg.balanceAutoUndrainOnTopUp ?? true,
        balanceUndrainHysteresisUsd: mp.balanceUndrainHysteresisUsd ?? p.balanceUndrainHysteresisUsd ?? cfg.balanceUndrainHysteresisUsd ?? 0.25,
        balanceProtectLastKey: mp.balanceProtectLastKey ?? p.balanceProtectLastKey ?? cfg.balanceProtectLastKey ?? true,
        rotateAfterDays: mp.rotateAfterDays ?? p.rotateAfterDays,
        expiryWarnDays: mp.expiryWarnDays ?? p.expiryWarnDays ?? cfg.expiryWarnDays ?? 7,
        canaryProbeEnabled: mp.canaryProbeEnabled ?? p.canaryProbeEnabled ?? cfg.canaryProbeEnabled ?? false,
        canaryIdleThresholdMs: mp.canaryIdleThresholdMs ?? p.canaryIdleThresholdMs ?? cfg.canaryIdleThresholdMs ?? 604800000,
        canaryIntervalMs: mp.canaryIntervalMs ?? p.canaryIntervalMs ?? cfg.canaryIntervalMs ?? 3600000,
        preemptiveRotationEnabled: mp.preemptiveRotationEnabled ?? p.preemptiveRotationEnabled ?? cfg.preemptiveRotationEnabled ?? true,
        preemptiveSafetyMarginTokens: mp.preemptiveSafetyMarginTokens ?? p.preemptiveSafetyMarginTokens ?? cfg.preemptiveSafetyMarginTokens ?? 4000,
        preemptiveSafetyMarginRequests: mp.preemptiveSafetyMarginRequests ?? p.preemptiveSafetyMarginRequests ?? cfg.preemptiveSafetyMarginRequests ?? 2,
      }, modelRpm, modelTpm, modelConcurrency);
      if (!mpool) continue;
      mpool.basePool = pool;
      byModel.set(model, mpool);
      for (const ref of mpool.refs) {
        if (!poolByRef.has(ref)) poolByRef.set(ref, mpool);
      }
    }
    if (byModel.size > 0) modelPoolByProvider.set(p.provider, byModel);
    addProviderPools(index, p.provider, pool, byModel);
  }

  return {
    index,
    pools: [...index.allPools.values()],
    poolByRef,
    providerToPool,
    modelPoolByProvider,
    cloneIds,
    poolState,
  };
}

export function cleanupRemovedProviders({
  cfg,
  poolState,
  poolByRef,
  pools,
  providerToPool,
  expectedClones,
  moduleBreaker,
  lowHealthNotifiedAt,
  budgetNotifiedAt,
  cloneLifecycle,
}) {
  const live = Array.isArray(pools) ? pools : [...(pools?.values?.() ?? (poolByRef?.values?.() ? [...poolByRef.values()] : []))];
  const liveBases = new Set(live.map((p) => p.base));
  for (const key of [...poolState.keys()]) {
    if (!liveBases.has(key)) {
      poolState.delete(key);
      lowHealthNotifiedAt?.delete?.(key);
      budgetNotifiedAt?.delete?.(`${key}:budget`);
    }
  }
  const liveRefs = new Set();
  for (const pool of live) {
    if (Array.isArray(pool?.refs)) {
      for (const ref of pool.refs) liveRefs.add(ref);
    }
  }
  for (const st of poolState.values()) {
    if (st.rpmWindows) bucketSweep(st.rpmWindows, liveRefs);
    if (st.tpmWindows) tpmSweep(st.tpmWindows, liveRefs);
    if (st.tokenUsage instanceof Map) {
      for (const ref of [...st.tokenUsage.keys()]) {
        if (!liveRefs.has(ref)) st.tokenUsage.delete(ref);
      }
    }
  }
  if (moduleBreaker) {
    for (const key of Object.keys(moduleBreaker.snapshot())) {
      if (![...providerToPool.keys()].includes(key) && !expectedClones.has(key)) {
        const still = (cfg.providers ?? []).some((p) => p.provider === key);
        if (!still) moduleBreaker.reset(key);
      }
    }
  }
  if (cloneLifecycle && typeof cloneLifecycle.reconcileClones === 'function') {
    for (const p of cfg.providers ?? []) {
      const liveClones = new Set([...expectedClones].filter(c => c.startsWith(`${p.provider}-`)));
      cloneLifecycle.reconcileClones(p.provider, liveClones);
    }
  }
}
