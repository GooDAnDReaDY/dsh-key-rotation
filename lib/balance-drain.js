// lib/balance-drain.js — automatic pre-drain and auto-undrain by balance (#674).
import { shouldNotifyDaily, isKeyPaused, isKeyRevoked } from './pool.js';
import { markKeyDraining, cancelKeyDrain, isKeyDraining, getDrainingStatus } from './key-drain.js';
import { pushEvent } from './notify-events.js';

export const DEFAULT_BALANCE_DRAIN_MIN_USD = 1;
export const DEFAULT_BALANCE_CHECK_INTERVAL_MS = 300000;
export const DEFAULT_BALANCE_UNDRAIN_HYSTERESIS_USD = 0.25;

function finitePositive(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function resolveBalanceDrainConfig(pool, runtime = {}) {
  return {
    enabled: (pool?.balanceAutoDrainEnabled ?? runtime?.balanceAutoDrainEnabled) === true,
    minUsd: finitePositive(pool?.balanceDrainMinUsd ?? runtime?.balanceDrainMinUsd, DEFAULT_BALANCE_DRAIN_MIN_USD),
    checkIntervalMs: Math.max(300000, finitePositive(pool?.balanceCheckIntervalMs ?? runtime?.balanceCheckIntervalMs, DEFAULT_BALANCE_CHECK_INTERVAL_MS)),
    autoUndrain: (pool?.balanceAutoUndrainOnTopUp ?? runtime?.balanceAutoUndrainOnTopUp ?? true) !== false,
    hysteresisUsd: Math.max(0, Number(pool?.balanceUndrainHysteresisUsd ?? runtime?.balanceUndrainHysteresisUsd ?? DEFAULT_BALANCE_UNDRAIN_HYSTERESIS_USD) || 0),
    protectLastKey: (pool?.balanceProtectLastKey ?? runtime?.balanceProtectLastKey ?? true) !== false,
  };
}

function workingKeyCount(pool, now, drainManager) {
  let count = 0;
  for (const ref of pool?.refs ?? []) {
    if (isKeyRevoked(pool, ref) || isKeyPaused(pool, ref)) continue;
    if (isKeyDraining(ref, drainManager)) continue;
    const exp = pool.expiresAt?.[ref];
    if (exp !== undefined && now >= exp) continue;
    const until = pool.state?.failedUntil?.get?.(ref) ?? 0;
    if (until > now) continue;
    count += 1;
  }
  return count;
}

function emitDrainNotification(pool, provider, ref, balance, minUsd, hooks, runtime) {
  const payload = {
    title: `Balance low, key draining: ${provider}`,
    text: `${ref} balance ${Number(balance.total).toFixed(2)} ${balance.currency || ''} is below drain threshold ${minUsd}`.trim(),
    provider,
    ref,
    kind: 'BALANCE_LOW_DRAIN',
    code: 'BALANCE_LOW_DRAIN',
    total: balance.total,
    threshold: minUsd,
    currency: balance.currency || '',
    at: Date.now(),
  };
  if (typeof hooks.notify === 'function') hooks.notify(payload);
  const url = runtime?.notifyWebhook;
  if (url && hooks.notifyQueue && typeof hooks.notifyQueue.enqueue === 'function') {
    hooks.notifyQueue.enqueue(url, payload);
  } else if (url && hooks.webhookSender && typeof hooks.webhookSender.send === 'function') {
    hooks.webhookSender.send(url, payload);
  }
  if (typeof hooks.pushEvent === 'function') {
    hooks.pushEvent(pool, ref, 'BALANCE_LOW_DRAIN', 0, 'drain');
  } else {
    pushEvent(pool, ref, 'BALANCE_LOW_DRAIN', 0, 'drain');
  }
}

/**
 * Apply drain/undrain policy for one freshly inspected balance (no network I/O).
 * Used by both the lifecycle loop and manual /balance refreshes.
 */
export function evaluateBalanceDrainForRef({
  pool,
  provider,
  ref,
  balance,
  runtime = {},
  keyDrainManager = null,
  now = Date.now,
  notifiedAt = new Map(),
  logger,
  notifyQueue,
  webhookSender,
  hooks = {},
} = {}) {
  const nowMs = typeof now === 'function' ? now() : Number(now) || Date.now();
  if (!pool || !pool.state || !balance || balance.ok !== true) return null;
  if (typeof balance.total !== 'number' || !Number.isFinite(balance.total)) return null;
  const cfg = resolveBalanceDrainConfig(pool, runtime);
  if (!cfg.enabled) return null;
  const prov = provider || pool.provider || pool.base;
  if (!pool.state.drainReasons) pool.state.drainReasons = new Map();
  const hasCascade = Array.isArray(runtime.cascade) && runtime.cascade.length > 0;
  const total = balance.total;
  const drainStatus = getDrainingStatus(ref, null, keyDrainManager);
  const autoDrained = drainStatus?.reason === 'BALANCE_LOW_DRAIN';

  if (total < cfg.minUsd) {
    if (isKeyDraining(ref, keyDrainManager)) {
      return { ref, provider: prov, action: 'unchanged', total, threshold: cfg.minUsd };
    }
    if (cfg.protectLastKey && workingKeyCount(pool, nowMs, keyDrainManager) <= 1 && !hasCascade) {
      logger?.warn?.(`[dsh-key-rotation] balance auto-drain skipped ${prov}/${ref}: last working key and no cascade (balance ${total.toFixed(2)} < ${cfg.minUsd})`);
      return { ref, provider: prov, action: 'skipped-last', total, threshold: cfg.minUsd };
    }
    markKeyDraining(ref, prov, keyDrainManager, {
      reason: 'BALANCE_LOW_DRAIN',
      total,
      threshold: cfg.minUsd,
      currency: balance.currency || '',
      at: nowMs,
    });
    pool.state.drainReasons.set(ref, { reason: 'BALANCE_LOW_DRAIN', total, threshold: cfg.minUsd, currency: balance.currency || '', at: nowMs });
    if (shouldNotifyDaily(notifiedAt, `${prov}:${ref}:balance-drain`, nowMs)) {
      emitDrainNotification(pool, prov, ref, balance, cfg.minUsd, {
        ...hooks,
        notifyQueue: notifyQueue ?? hooks.notifyQueue,
        webhookSender: webhookSender ?? hooks.webhookSender,
      }, runtime);
    }
    logger?.warn?.(`[dsh-key-rotation] balance auto-drain ${prov}/${ref}: ${total.toFixed(2)} ${balance.currency || ''} < ${cfg.minUsd}`);
    return { ref, provider: prov, action: 'drained', total, threshold: cfg.minUsd };
  }

  if (cfg.autoUndrain && autoDrained && total >= cfg.minUsd + cfg.hysteresisUsd) {
    cancelKeyDrain(ref, keyDrainManager);
    pool.state.drainReasons.delete(ref);
    if (typeof hooks.pushEvent === 'function') hooks.pushEvent(pool, ref, 'BALANCE_RESTORED_UNDRAIN', 0, 'heal');
    else pushEvent(pool, ref, 'BALANCE_RESTORED_UNDRAIN', 0, 'heal');
    return { ref, provider: prov, action: 'undrained', total, threshold: cfg.minUsd + cfg.hysteresisUsd };
  }
  return { ref, provider: prov, action: 'unchanged', total, threshold: cfg.minUsd };
}

/**
 * Probe balances, drain keys below threshold, and restore them after top-up.
 * Fail-safe: a failed/unsupported/null balance response never drains or undrains.
 */
export async function runBalanceAutoDrain({
  ctx,
  runtime = {},
  keyDrainManager = null,
  inspectFn,
  now = Date.now,
  notifiedAt = new Map(),
  logger,
  inspectOptions = {},
  force = false,
  notifyQueue,
  webhookSender,
  hooks = {},
} = {}) {
  const nowMs = typeof now === 'function' ? now() : Number(now) || Date.now();
  const pools = runtime.pools ?? [...(runtime.providerToPool?.values?.() ?? [])];
  const seen = new Set();
  const results = [];
  if (typeof inspectFn !== 'function') return results;

  for (const pool of pools) {
    if (!pool || !pool.state || pool.model) continue;
    if (seen.has(pool.base)) continue;
    seen.add(pool.base);
    const provider = pool.provider ?? pool.base;
    const cfg = resolveBalanceDrainConfig(pool, runtime);
    if (!cfg.enabled) continue;
    if (!pool.state.balanceCheckAt) pool.state.balanceCheckAt = new Map();

    for (const ref of pool.refs ?? []) {
      const cached = pool.state.balances?.get?.(ref);
      const lastCheck = Math.max(pool.state.balanceCheckAt.get(ref) ?? 0, cached?.at ?? 0);
      let balance;
      if (!force && lastCheck > 0 && nowMs - lastCheck < cfg.checkIntervalMs) {
        if (!cached || typeof cached.total !== 'number' || !Number.isFinite(cached.total)) continue;
        balance = cached;
      } else {
        let res;
        try {
          res = await inspectFn(ctx, ref, provider, inspectOptions);
        } catch (err) {
          res = { ok: false, error: String(err?.message || err) };
        }
        pool.state.balanceCheckAt.set(ref, nowMs);
        if (!res || res.ok !== true || typeof res.total !== 'number' || !Number.isFinite(res.total)) {
          results.push({ ref, provider, action: 'skip-error', error: res?.error || 'invalid balance response' });
          continue;
        }
        balance = { ...res, total: res.total };
        if (!pool.state.balances) pool.state.balances = new Map();
        pool.state.balances.set(ref, { ...balance, at: nowMs });
      }
      const outcome = evaluateBalanceDrainForRef({
        pool, provider, ref, balance, runtime, keyDrainManager,
        now: nowMs, notifiedAt, logger, notifyQueue, webhookSender, hooks,
      });
      if (outcome) results.push(outcome);
    }
  }
  return results;
}
