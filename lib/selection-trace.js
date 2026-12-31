// lib/selection-trace.js — Request-scoped key selection explanation and attempt history (#461, #544).
// Provides auditable reasoning for key skips, selection, failovers, and cascade with strict secret redaction.

import { keyTail, isKeyPaused, isKeyRevoked, isKeyBroken } from './pool.js';
import { keyExpiryInfo } from './pool-selection.js';

const TRACE_BUFFER_LIMIT = 100;

export class SelectionTraceStore {
  constructor(limit = TRACE_BUFFER_LIMIT) {
    this.limit = limit;
    this.traces = [];
  }

  push(summary) {
    if (this.traces.length >= this.limit) {
      this.traces.shift();
    }
    this.traces.push(summary);
  }

  get(limit = 50) {
    return this.traces.slice(-Math.max(1, Math.min(this.limit, limit)));
  }

  getById(requestId) {
    if (typeof requestId !== 'string' || !requestId) return null;
    for (let i = this.traces.length - 1; i >= 0; i--) {
      if (this.traces[i]?.requestId === requestId) return this.traces[i];
    }
    return null;
  }

  clear() {
    this.traces.length = 0;
  }
}

const defaultSelectionTraceStore = new SelectionTraceStore();

/**
 * Redacts any sensitive tokens from string / object representation (#537).
 */
export function redactSecret(val) {
  if (typeof val !== 'string') return val;
  // Key refs (env names, vault refs) or tails (sk-...1234) are safe.
  // Full raw tokens (sk-..., key-..., etc.) are masked.
  if (/^(?:sk-|key-|Bearer\s+|ghp_)[a-zA-Z0-9_\-\.]{12,}$/i.test(val)) {
    return "..." + keyTail(val);
  }
  return val;
}

/**
 * Aggressively sanitizes arbitrary error/details strings to prevent token/secret leaks in traces (#537).
 */
export function sanitizeTraceDetails(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/(?:sk-|key-|Bearer\s+|ghp_|token[=:\s]+|api[_-]?key[=:\s]+)[a-zA-Z0-9_\-\.]{8,}/gi, '[REDACTED_SECRET]')
    .replace(/https?:\/\/[^\s/$.?#].[^\s]*[?&](?:token|key|api_key|secret|password)=[^\s&]+/gi, '[REDACTED_URL]')
    .slice(0, 300);
}

export function createSelectionTrace(requestId, options = {}, store = null) {
  const reqId = requestId || `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const startTime = Date.now();
  const events = [];
  const targetStore = store || defaultSelectionTraceStore;
  let snapshot = null;
  let refToId = new Map();

  return {
    requestId: reqId,
    provider: options.provider || '',
    model: options.model || '',
    startTime,

    /**
     * Capture a sanitized candidate/state snapshot for offline What-If replay.
     * Candidate ids are opaque index labels; refs are reduced to key tails.
     */
    captureSnapshot(pool, candidateRefs, ctx = {}) {
      if (!pool || !Array.isArray(candidateRefs)) return;
      const now = ctx.now ?? Date.now();
      const refs = [...new Set(candidateRefs)];
      refToId = new Map();
      const candidates = [];
      refs.forEach((ref, index) => {
        const id = 'k' + (index + 1);
        refToId.set(ref, id);
        const fu = pool.state?.failedUntil?.get?.(ref) ?? 0;
        const expiry = keyExpiryInfo(pool, ref, pool.expiryWarnDays ?? 7, now);
        const active = typeof ctx.concurrencyTracker?.getActive === 'function'
          ? (ctx.concurrencyTracker.getActive(ref, now) ?? 0) : 0;
        const p95 = typeof ctx.latencyHistogram?.snapshot === 'function'
          ? (ctx.latencyHistogram.snapshot(ref)?.p95 ?? null) : null;
        const limits = pool.state?.detectedLimits?.get?.(ref) ?? null;
        candidates.push({
          id,
          tail: keyTail(ref),
          weight: pool.weightsMap?.[ref] ?? 1,
          tier: pool.tiers?.[ref] ?? 1,
          cooldownMsLeft: fu > now ? Math.max(0, Math.round(fu - now)) : 0,
          paused: isKeyPaused(pool, ref),
          revoked: isKeyRevoked(pool, ref),
          broken: isKeyBroken(pool, ref, now),
          draining: typeof ctx.isDraining === 'function' ? Boolean(ctx.isDraining(ref)) : false,
          expired: expiry ? expiry.expired : false,
          capable: typeof ctx.capable === 'function' ? ctx.capable(ref) !== false : true,
          active,
          p95: Number.isFinite(p95) ? p95 : null,
          quotaAvailable: ctx.quotaAvailable ? ctx.quotaAvailable(ref) !== false : true,
          remainingTokens: limits?.remainingTokens ?? limits?.tpmRemaining ?? null,
          remainingRequests: limits?.remainingRequests ?? limits?.rpmRemaining ?? null,
          resetInMs: limits
            ? (limits.tpmResetMs || limits.rpmResetMs || (typeof limits.resetTokens === 'number' ? limits.resetTokens * 1000 : 0))
            : 0,
        });
      });
      snapshot = {
        provider: pool.provider ?? pool.base ?? options.provider ?? '',
        model: options.model || '',
        strategy: ctx.strategy || pool.routingStrategy || 'round-robin',
        capturedAt: now,
        candidates,
      };
    },

    /**
     * Record a candidate evaluation (selected, skipped, cooling, quota, etc.)
     * @param {string} ref - Key identifier
     * @param {string} decision - 'SELECTED' | 'SKIPPED' | 'DISPATCHED' | 'FAILED' | 'CASCADE'
     * @param {string} reasonCode - Machine code e.g. 'COOLDOWN' | 'QUOTA' | 'PINNED_PRIORITY'
     * @param {string} [details] - User-readable explanation
     */
    addStep(ref, decision, reasonCode, details = '') {
      events.push({
        at: Date.now(),
        ref: redactSecret(ref),
        decision,
        reasonCode,
        details: sanitizeTraceDetails(details),
      });
    },

    /**
     * Complete the trace and store into bounded history
     */
    finish(outcome, finalRef = null) {
      const summary = {
        requestId: reqId,
        provider: options.provider || '',
        model: options.model || '',
        startTime,
        durationMs: Date.now() - startTime,
        outcome, // 'SUCCESS' | 'EXHAUSTED' | 'TIMEOUT' | 'CASCADE' | 'ERROR'
        selectedRef: finalRef ? redactSecret(finalRef) : null,
        steps: events,
      };
      if (snapshot) {
        const selectedId = finalRef ? (refToId.get(finalRef) ?? null) : null;
        const actualSteps = events.map((ev) => ({
          decision: ev.decision,
          reasonCode: ev.reasonCode,
          candidateId: refToId.get(ev.ref) ?? null,
        }));
        summary.snapshot = {
          ...snapshot,
          actual: {
            outcome,
            selectedId,
            selectedTail: finalRef ? keyTail(finalRef) : null,
            steps: actualSteps,
          },
        };
      }
      targetStore.push(summary);
      return summary;
    }
  };
}

export function getSelectionTraces(limit = 50, store = null) {
  return (store || defaultSelectionTraceStore).get(limit);
}

export function clearSelectionTraces(store = null) {
  (store || defaultSelectionTraceStore).clear();
}

export function getSelectionTraceById(requestId, store = null) {
  const target = store || defaultSelectionTraceStore;
  if (typeof target.getById === 'function') return target.getById(requestId);
  const list = target.get?.(target.limit ?? 100) ?? [];
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i]?.requestId === requestId) return list[i];
  }
  return null;
}
