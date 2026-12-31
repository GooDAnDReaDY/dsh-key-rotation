// lib/simulator.js — Offline rotation and cascade simulator (#462).
// Simulates key selection, failovers, cooldowns, and cross-provider cascade
// without network requests, credential resolution, token expenditure, or modifying production state.

import {
  isKeyPaused,
  isKeyRevoked,
  isKeyBroken,
  sortAttemptList,
} from './pool.js';
import { isModelQuotaAvailable, hasModelQuotaConfig } from './model-quota.js';
import { pickCascadeFallback, CASCADE_MAX_DEPTH } from './cascade.js';
import { createSelectionTrace } from './selection-trace.js';
import { applyPreemptiveYield } from './preemptive-yield.js';

const EPHEMERAL_TRACE_STORE = { push() {} };

/**
 * Runs an offline simulation of rotation and cascade.
 * @param {object} params
 * @param {object} params.pool - Simulated pool definition
 * @param {object} [params.runtime] - Simulated runtime with providerToPool, cascade, circuitBreaker
 * @param {Array<object>} [params.events] - Simulated step events
 * @param {number} [params.nowMs] - Simulated current timestamp
 * @param {string} [params.model] - Optional model identifier
 * @param {number} [params.maxAttempts] - Max allowed attempts (from #464)
 * @returns {object} Simulation trace and result
 */
export function simulateRouting(params = {}) {
  const {
    pool,
    runtime = {},
    events = [],
    nowMs = Date.now(),
    model = '',
    maxAttempts = 0,
  } = params;

  if (!pool || !Array.isArray(pool.refs)) {
    throw new Error('simulateRouting: valid pool with refs is required');
  }

  // Clone pool state into isolated mock state so real runtime is never touched (#534)
  const mockFailedUntil = new Map(pool.state?.failedUntil || []);
  const mockFailCounts = new Map(pool.state?.failCounts || []);
  const mockRevokedRefs = new Set(pool.state?.revokedRefs || []);
  const mockBrokenUntil = new Map(pool.state?.brokenUntil || []);
  const mockTokenUsage = pool.state?.tokenUsage ? new Map(pool.state.tokenUsage) : new Map();
  const mockQuotaWindows = pool.state?.quotaWindows ? new Map(pool.state.quotaWindows) : new Map();
  const mockDrainingRefs = new Set(pool.state?.drainingRefs || []);
  const mockQuotaBlockedRefs = new Set(pool.state?.quotaBlockedRefs || []);
  const mockIncapableRefs = new Set(pool.state?.incapableRefs || []);

  const simPool = {
    ...pool,
    state: {
      ...pool.state,
      failedUntil: mockFailedUntil,
      failCounts: mockFailCounts,
      revokedRefs: mockRevokedRefs,
      brokenUntil: mockBrokenUntil,
      tokenUsage: mockTokenUsage,
      quotaWindows: mockQuotaWindows,
      drainingRefs: mockDrainingRefs,
      quotaBlockedRefs: mockQuotaBlockedRefs,
      incapableRefs: mockIncapableRefs,
    },
  };

  const trace = createSelectionTrace(`sim-${nowMs}`, {
    provider: pool.provider || pool.base || 'sim-provider',
    model,
  }, EPHEMERAL_TRACE_STORE);

  const quotaManaged = hasModelQuotaConfig(simPool);
  let attemptList = (simPool.weightedRefs ?? simPool.refs).slice();

  // Filter paused/revoked/broken
  attemptList = attemptList.filter((r) => {
    if (isKeyPaused(simPool, r)) {
      trace.addStep(r, 'SKIPPED', 'PAUSED', 'Key is marked paused');
      return false;
    }
    if (isKeyRevoked(simPool, r)) {
      trace.addStep(r, 'SKIPPED', 'REVOKED', 'Key is revoked');
      return false;
    }
    if (isKeyBroken(simPool, r, nowMs)) {
      trace.addStep(r, 'SKIPPED', 'BROKEN', 'Key is in broken quarantine');
      return false;
    }
    if (simPool.state.drainingRefs?.has?.(r)) {
      trace.addStep(r, 'SKIPPED', 'DRAINING', 'Key is draining active requests');
      return false;
    }
    const exp = simPool.expiresAt?.[r] ?? simPool.basePool?.expiresAt?.[r];
    if (exp !== undefined && nowMs >= exp) {
      trace.addStep(r, 'SKIPPED', 'EXPIRED', 'Key is expired');
      return false;
    }
    if (simPool.state.quotaBlockedRefs?.has?.(r)) {
      trace.addStep(r, 'SKIPPED', 'QUOTA_EXHAUSTED', 'Key local quota exhausted');
      return false;
    }
    if (simPool.state.incapableRefs?.has?.(r)) {
      trace.addStep(r, 'SKIPPED', 'CAPABILITY_MISMATCH', 'Missing capability for model');
      return false;
    }
    const fu = simPool.state.failedUntil.get(r) ?? 0;
    if (fu > nowMs) {
      trace.addStep(r, 'SKIPPED', 'COOLDOWN', `In cooldown for ${Math.round((fu - nowMs) / 1000)}s`);
      return false;
    }
    return true;
  });

  // Prioritize pinnedRef
  if (simPool.pinnedRef && attemptList.includes(simPool.pinnedRef)) {
    const pIdx = attemptList.indexOf(simPool.pinnedRef);
    if (pIdx > 0) {
      attemptList.splice(pIdx, 1);
      attemptList.unshift(simPool.pinnedRef);
      trace.addStep(simPool.pinnedRef, 'PRIORITIZED', 'PINNED', 'Key is pinned');
    }
  }

  // Model quota filter
  if (quotaManaged) {
    attemptList = attemptList.filter((ref) => {
      const ok = isModelQuotaAvailable(simPool, ref, nowMs);
      if (!ok) {
        trace.addStep(ref, 'SKIPPED', 'QUOTA_EXHAUSTED', 'Local model token quota reached');
      }
      return ok;
    });
  }

  const effectiveStrategy = params.strategy || simPool.routingStrategy || 'round-robin';
  attemptList = sortAttemptList(attemptList, effectiveStrategy, {
    pool: simPool,
    weights: params.weights || simPool.weightsMap || simPool.weights,
    tiers: params.tiers || simPool.tiers,
    concurrencyTracker: params.concurrencyTracker,
    latencyHistogram: params.latencyHistogram,
    now: nowMs,
    trace,
  });
  if (params.preemptiveSafetyMarginTokens !== undefined || params.preemptiveSafetyMarginRequests !== undefined) {
    attemptList = applyPreemptiveYield(attemptList, simPool, {
      now: nowMs,
      ...(params.preemptiveSafetyMarginTokens !== undefined ? { safetyMarginTokens: params.preemptiveSafetyMarginTokens } : {}),
      ...(params.preemptiveSafetyMarginRequests !== undefined ? { safetyMarginRequests: params.preemptiveSafetyMarginRequests } : {}),
      trace,
    });
  }

  let attemptCount = 0;
  let finalOutcome = 'EXHAUSTED';
  let finalRef = null;

  for (let i = 0; i < attemptList.length; i++) {
    const candidate = attemptList[i];
    if (maxAttempts > 0 && attemptCount >= maxAttempts) {
      trace.addStep(candidate, 'BLOCKED', 'BUDGET_ATTEMPTS_EXCEEDED', `Max attempts (${maxAttempts}) reached`);
      finalOutcome = 'BUDGET_ATTEMPTS_EXCEEDED';
      break;
    }

    attemptCount++;
    trace.addStep(candidate, 'DISPATCHED', 'ATTEMPT', `Attempt ${attemptCount}`);

    // Check if user specified a synthetic event/error for this candidate
    const ev = events.find((e) => e.ref === candidate || e.attempt === attemptCount);
    if (ev && ev.error) {
      const errCode = ev.error.code || 'SIM_ERROR';
      const errMsg = ev.error.message || 'Simulated failure';
      trace.addStep(candidate, 'FAILED', errCode, errMsg);
      // Apply simulated cooldown
      simPool.state.failedUntil.set(candidate, nowMs + (ev.cooldownMs || 60000));
      continue;
    }

    // Success simulated!
    trace.addStep(candidate, 'SUCCESS', 'OK', 'Candidate served response');
    finalOutcome = 'SUCCESS';
    finalRef = candidate;
    break;
  }

  // Cascade check if exhausted
  if (finalOutcome === 'EXHAUSTED' && runtime.cascade && Array.isArray(runtime.cascade) && runtime.cascade.length > 0) {
    const fb = pickCascadeFallback(simPool.provider || simPool.base, runtime, runtime.providerToPool, model, runtime.modelPoolByProvider);
    if (fb && fb.pool) {
      trace.addStep(fb.provider, 'CASCADE', 'TRIGGERED', `Cascading to fallback provider ${fb.provider}`);
      finalOutcome = 'CASCADE_TRIGGERED';
      finalRef = fb.provider;
    }
  }

  const result = trace.finish(finalOutcome, finalRef);
  return {
    outcome: finalOutcome,
    selectedRef: finalRef,
    attempts: attemptCount,
    trace: result,
  };
}

function sanitizeOverrideStrategy(value, fallback) {
  const allowed = new Set(['round-robin', 'least-loaded', 'lowest-latency', 'sticky', 'tier-priority']);
  return typeof value === 'string' && allowed.has(value) ? value : fallback;
}

/**
 * Replay a captured selection snapshot with optional overrides, fully offline.
 * Uses only sanitized candidate ids/tails — never raw credentials or network calls.
 */
export function replayTrace(trace, overrides = {}) {
  const snap = trace?.snapshot;
  if (!trace || !snap || !Array.isArray(snap.candidates) || snap.candidates.length === 0) return null;
  const now = Number.isFinite(snap.capturedAt) ? snap.capturedAt : Date.now();
  const candidates = snap.candidates.filter((c) => c && typeof c.id === 'string');
  if (candidates.length === 0) return null;
  const refs = candidates.map((c) => c.id);
  const weights = {};
  const tiers = {};
  const failedUntil = new Map();
  const revokedRefs = new Set();
  const pausedRefs = new Set();
  const brokenUntil = new Map();
  const detectedLimits = new Map();
  const activeMap = new Map();
  const p95Map = new Map();
  const expiresAt = {};
  const drainingRefs = new Set();
  const quotaBlockedRefs = new Set();
  const incapableRefs = new Set();
  const hasCooldownOverride = typeof overrides.cooldownPeriodMs === 'number'
    && Number.isFinite(overrides.cooldownPeriodMs) && overrides.cooldownPeriodMs >= 0;
  const cooldownOverride = hasCooldownOverride ? overrides.cooldownPeriodMs : 0;
  for (const c of candidates) {
    weights[c.id] = Number.isFinite(Number(c.weight)) && Number(c.weight) > 0 ? Number(c.weight) : 1;
    tiers[c.id] = Number.isFinite(Number(c.tier)) && Number(c.tier) >= 1 ? Number(c.tier) : 1;
    const snapshotCooldownMs = Number(c.cooldownMsLeft) || 0;
    const cooldownMs = hasCooldownOverride
      ? (snapshotCooldownMs > 0 ? cooldownOverride : 0)
      : snapshotCooldownMs;
    if (cooldownMs > 0) failedUntil.set(c.id, now + cooldownMs);
    if (c.revoked) revokedRefs.add(c.id);
    if (c.paused) pausedRefs.add(c.id);
    if (c.broken) brokenUntil.set(c.id, now + 86400000);
    if (c.draining) drainingRefs.add(c.id);
    if (c.expired) expiresAt[c.id] = now - 1;
    if (c.quotaAvailable === false) quotaBlockedRefs.add(c.id);
    if (c.capable === false) incapableRefs.add(c.id);
    if (c.remainingTokens != null || c.remainingRequests != null) {
      detectedLimits.set(c.id, {
        remainingTokens: c.remainingTokens ?? undefined,
        remainingRequests: c.remainingRequests ?? undefined,
        tpmResetMs: Number(c.resetInMs) || 0,
        at: now,
      });
    }
    activeMap.set(c.id, Number(c.active) || 0);
    if (c.p95 != null) p95Map.set(c.id, Number(c.p95));
  }
  if (Array.isArray(overrides.weights)) {
    candidates.forEach((c, i) => {
      const w = Number(overrides.weights[i]);
      if (Number.isFinite(w) && w > 0) weights[c.id] = w;
    });
  } else if (overrides.weights && typeof overrides.weights === 'object') {
    for (const c of candidates) {
      const w = Number(overrides.weights[c.id] ?? overrides.weights[c.tail]);
      if (Number.isFinite(w) && w > 0) weights[c.id] = w;
    }
  }
  const strategy = sanitizeOverrideStrategy(overrides.strategy, snap.strategy || 'round-robin');
  const pool = {
    base: snap.provider || '',
    provider: snap.provider || '',
    refs,
    weights: refs.map((id) => weights[id]),
    weightsMap: weights,
    tiers,
    expiresAt,
    routingStrategy: strategy,
    state: {
      failedUntil,
      failCounts: new Map(),
      revokedRefs,
      brokenUntil,
      pausedRefs,
      drainingRefs,
      quotaBlockedRefs,
      incapableRefs,
      usageCounts: new Map(),
      quotaWindows: new Map(),
      tokenUsage: new Map(),
      detectedLimits,
    },
  };
  const mockTracker = { getActive: (ref) => activeMap.get(ref) ?? 0 };
  const mockHistogram = { snapshot: (ref) => ({ p95: p95Map.get(ref) ?? null }) };
  const cascade = Array.isArray(overrides.cascade) ? overrides.cascade : [];
  const providerToPool = new Map();
  for (const entry of cascade) {
    const fb = typeof entry === 'string' ? { provider: entry } : entry;
    if (!fb?.provider) continue;
    providerToPool.set(fb.provider, {
      base: fb.provider,
      provider: fb.provider,
      model: fb.model || null,
      refs: ['fallback'],
      weights: [1],
      weightsMap: { fallback: 1 },
      tiers: { fallback: 1 },
      state: {
        failedUntil: new Map(),
        failCounts: new Map(),
        revokedRefs: new Set(),
        brokenUntil: new Map(),
        pausedRefs: new Set(),
        quotaWindows: new Map(),
        tokenUsage: new Map(),
      },
    });
  }
  const runtime = { cascade, providerToPool, modelPoolByProvider: new Map() };
  const actualSnap = snap.actual && typeof snap.actual === 'object' ? snap.actual : {};
  const actualSteps = Array.isArray(actualSnap.steps) ? actualSnap.steps : [];
  const failureCooldownMs = hasCooldownOverride ? cooldownOverride : 60000;
  const events = [];
  for (const step of actualSteps) {
    if (step?.decision === 'FAILED' && step.candidateId) {
      events.push({
        ref: step.candidateId,
        error: { code: step.reasonCode || 'SIM_ERROR', message: 'simulated replay failure' },
        cooldownMs: failureCooldownMs,
      });
    }
  }
  const sim = simulateRouting({
    pool,
    runtime,
    events,
    nowMs: now,
    model: snap.model || '',
    strategy,
    concurrencyTracker: mockTracker,
    latencyHistogram: mockHistogram,
    preemptiveSafetyMarginTokens: overrides.preemptiveSafetyMarginTokens,
    preemptiveSafetyMarginRequests: overrides.preemptiveSafetyMarginRequests,
  });
  const simSteps = (sim.trace?.steps ?? []).map((step) => ({
    decision: step.decision,
    reasonCode: step.reasonCode,
    candidateId: refs.includes(step.ref) ? step.ref : null,
  }));
  const changedSteps = [];
  const maxLen = Math.max(actualSteps.length, simSteps.length);
  for (let i = 0; i < maxLen; i++) {
    if (JSON.stringify(actualSteps[i] ?? null) !== JSON.stringify(simSteps[i] ?? null)) {
      changedSteps.push({ index: i, actual: actualSteps[i] ?? null, simulated: simSteps[i] ?? null });
    }
  }
  const actualSelectedId = actualSnap.selectedId ?? null;
  const actualOutcome = actualSnap.outcome ?? trace.outcome ?? null;
  if (actualSelectedId !== sim.selectedRef || actualOutcome !== sim.outcome) {
    changedSteps.unshift({
      step: 'selection',
      actual: { outcome: actualOutcome, selectedId: actualSelectedId, selectedTail: actualSnap.selectedTail ?? null },
      simulated: {
        outcome: sim.outcome,
        selectedId: sim.selectedRef ?? null,
        selectedTail: candidates.find((c) => c.id === sim.selectedRef)?.tail ?? null,
      },
    });
  }
  const actualAttempts = actualSteps.filter((step) => step.decision === 'DISPATCHED').length;
  return {
    traceId: trace.requestId,
    provider: snap.provider || '',
    model: snap.model || '',
    actual: {
      strategy: snap.strategy || 'round-robin',
      outcome: actualOutcome,
      selectedId: actualSelectedId,
      selectedTail: actualSnap.selectedTail ?? null,
      steps: actualSteps,
    },
    simulated: {
      strategy,
      outcome: sim.outcome,
      selectedId: sim.selectedRef ?? null,
      selectedTail: candidates.find((c) => c.id === sim.selectedRef)?.tail ?? null,
      attempts: sim.attempts,
      steps: simSteps,
    },
    changedSteps,
    deltaPreventedAttempts: Math.max(0, actualAttempts - sim.attempts),
  };
}
