import { isKeyRevoked, isKeyPaused } from './pool.js';
import { isKeyDraining } from './key-drain.js';
// heal.js — self-healing idle cooldowns.
// ponytail: pure function, easy to test, no side effects beyond mutation of passed-in state.

// Returns array of { ref, poolBase } entries that were healed in this tick.
// Mutates `pools` (removes from failedUntil, pushes heal event into events).
// `now` parameter is injectable for tests.
export function healIdleCooldowns(pools, idleMs, now = Date.now()) {
  if (!Array.isArray(pools) || pools.length === 0) return [];
  if (!Number.isFinite(idleMs) || idleMs <= 0) return [];
  const healed = [];
  for (const pool of pools) {
    if (!pool || !pool.state || !pool.base) continue;
    const fu = pool.state.failedUntil;
    const lua = pool.state.lastUsedAt ?? pool.state.lastUsed;
    if (!fu || fu.size === 0) continue;
    const expiredRefs = [];
    for (const [ref, until] of fu.entries()) {
      if (!Number.isFinite(until)) continue;
      if (until > now) continue; // cooldown still active
      const last = typeof lua?.get === 'function' ? lua.get(ref) : undefined;
      if (!Number.isFinite(last)) continue; // never used → no signal, skip
      if (now - last < idleMs) continue; // used recently → don't heal
      expiredRefs.push(ref);
    }
    for (const ref of expiredRefs) {
      fu.delete(ref);
      if (Array.isArray(pool.state.events)) {
        pool.state.events.push({ at: now, ref, reason: 'self-heal', cooldownMs: 0, type: 'heal' });
        if (pool.state.events.length > 50) pool.state.events.shift();
      }
      healed.push({ ref, poolBase: pool.base });
    }
  }
  return healed;
}

/**
 * Background auto-recovery for keys in brokenUntil status.
 * Tests broken keys with a lightweight free probe (e.g. probeModels).
 * If the probe succeeds, clears broken and failure states and records a 'heal' event.
 *
 * @param {Array} pools
 * @param {Function} probeFn async (ref) => { ok: boolean, code?: string, status?: number }
 * @param {number} [now=Date.now()]
 * @param {{ isActive?: () => boolean }} [options] lifecycle guard for delayed results
 * @returns {Promise<Array<{ ref: string, poolBase: string, ok: boolean }>>}
 */
export function isAuthFailureProbe(res) {
  if (!res || typeof res !== 'object') return false;
  const status = Number(res.status);
  if (status === 401 || status === 403) return true;
  const code = String(res.code ?? '').toLowerCase();
  return code === '401' || code === '403' || code === 'auth' || code === 'unauthorized' || code === 'forbidden'
    || code.includes('authentication') || code.includes('invalid_api_key');
}

/**
 * Cold canary probe for sleeping keys — free read-only probeFn only, never LLM inference.
 * Only explicit auth failures (401/403) revoke a key; transient errors are ignored.
 */
export async function runCanaryProbes(pools, probeFn, options = {}) {
  const now = options.now ?? Date.now();
  const idleThresholdMs = Math.max(0, Number(options.idleThresholdMs) || 0);
  if (!Array.isArray(pools) || pools.length === 0 || typeof probeFn !== 'function' || idleThresholdMs <= 0) return [];
  const maxPerTick = Math.max(1, Math.floor(Number(options.maxPerTick) || 2));
  const isActive = typeof options.isActive === 'function' ? options.isActive : () => true;
  const drainManager = options.drainManager ?? null;
  const candidates = [];
  for (const pool of pools) {
    if (!pool || !pool.state || !pool.base) continue;
    const lastUsedAt = pool.state.lastUsedAt;
    const lastCanaryAt = pool.state.lastCanaryAt;
    for (const ref of pool.refs ?? []) {
      if (isKeyRevoked(pool, ref) || isKeyPaused(pool, ref) || isKeyDraining(ref, drainManager)) continue;
      const failedUntil = pool.state.failedUntil?.get?.(ref) ?? 0;
      if (failedUntil > now) continue;
      const exp = pool.expiresAt?.[ref];
      if (exp !== undefined && now >= exp) continue;
      const lastUsed = lastUsedAt?.get?.(ref) ?? 0;
      const lastCanary = lastCanaryAt?.get?.(ref) ?? 0;
      const lastSignal = Math.max(lastUsed, lastCanary);
      if (now - lastSignal < idleThresholdMs) continue;
      candidates.push({ pool, ref, lastSignal });
    }
  }
  candidates.sort((a, b) => a.lastSignal - b.lastSignal);
  const results = [];
  for (const { pool, ref } of candidates.slice(0, maxPerTick)) {
    if (!isActive()) return results;
    let res;
    try {
      res = await probeFn(ref);
    } catch (err) {
      res = { ok: false, code: 'network', error: String(err?.message || err) };
    }
    if (!isActive()) return results;
    if (!pool.state.lastCanaryAt) pool.state.lastCanaryAt = new Map();
    pool.state.lastCanaryAt.set(ref, now);
    if (res && res.ok) {
      results.push({ ref, poolBase: pool.base, ok: true });
      continue;
    }
    if (isAuthFailureProbe(res)) {
      if (!(pool.state.revokedRefs instanceof Set)) pool.state.revokedRefs = new Set();
      pool.state.revokedRefs.add(ref);
      if (!(pool.state.brokenUntil instanceof Map)) pool.state.brokenUntil = new Map();
      pool.state.brokenUntil.set(ref, now + 86400000);
      if (!(pool.state.authFailCounts instanceof Map)) pool.state.authFailCounts = new Map();
      pool.state.authFailCounts.set(ref, (pool.state.authFailCounts.get(ref) ?? 0) + 1);
      if (Array.isArray(pool.state.events)) {
        pool.state.events.push({ at: now, ref, reason: 'canary-auth-failed', cooldownMs: 0, type: 'fail' });
        if (pool.state.events.length > 50) pool.state.events.shift();
      }
      results.push({ ref, poolBase: pool.base, ok: false, revoked: true, authFailure: true, code: res.code });
    } else {
      results.push({ ref, poolBase: pool.base, ok: false, revoked: false, transient: true, code: res?.code || 'unknown' });
    }
  }
  return results;
}

export async function autoUnbreakBrokenKeys(pools, probeFn, now = Date.now(), { isActive = () => true } = {}) {
  if (!Array.isArray(pools) || pools.length === 0 || typeof probeFn !== 'function') return [];
  const results = [];
  for (const pool of pools) {
    if (!pool || !pool.state || !pool.base) continue;
    const bu = pool.state.brokenUntil;
    const qw = pool.state.quotaWindows;
    const candidates = new Set();
    if (bu && bu.size > 0) {
      for (const [ref, until] of bu.entries()) {
        if (!isKeyRevoked(pool, ref) && !isKeyPaused(pool, ref) && Number.isFinite(until) && until > now) {
          candidates.add(ref);
        }
      }
    }
    if (qw && qw.size > 0) {
      for (const [ref, until] of qw.entries()) {
        if (!isKeyRevoked(pool, ref) && !isKeyPaused(pool, ref) && Number.isFinite(until) && until > now) {
          candidates.add(ref);
        }
      }
    }
    if (candidates.size === 0) continue;

    for (const ref of candidates) {
      if (!isActive()) return results;
      const state = pool.state;
      const fields = ['brokenUntil', 'failedUntil', 'quotaWindows', 'failCounts', 'authFailCounts'];
      const observed = fields.map(field => [field, state[field], state[field]?.get(ref)]);
      // An earlier await may have removed this key from the captured worklist.
      if (!((bu && bu.has(ref)) || (qw && qw.has(ref)))) continue;
      try {
        const res = await probeFn(ref);
        if (!isActive()) return results;
        // Do not let a late success erase a newer failure or replaced state.
        if (pool.state !== state || observed.some(([field, map, value]) =>
          state[field] !== map || map?.get(ref) !== value)) continue;
        if (res && res.ok) {
          bu?.delete(ref);
          qw?.delete(ref);
          pool.state.quotaWindows?.delete(ref);
          pool.state.failedUntil?.delete(ref);
          pool.state.failCounts?.delete(ref);
          pool.state.authFailCounts?.delete(ref);
          if (Array.isArray(res.models) && res.models.length > 0) {
            if (!pool.state.modelCapabilities) pool.state.modelCapabilities = new Map();
            pool.state.modelCapabilities.set(ref, new Set(res.models));
          }
          if (Array.isArray(pool.state.events)) {
            pool.state.events.push({ at: now, ref, reason: 'auto-unbreak', cooldownMs: 0, type: 'heal' });
            if (pool.state.events.length > 50) pool.state.events.shift();
          }
          results.push({ ref, poolBase: pool.base, ok: true });
        } else {
          results.push({ ref, poolBase: pool.base, ok: false });
        }
      } catch (_) {
        results.push({ ref, poolBase: pool.base, ok: false });
      }
    }
  }
  return results;
}
