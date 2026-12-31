// lib/lifecycle.js — background timers and lifecycle effects
import { healIdleCooldowns, autoUnbreakBrokenKeys, runCanaryProbes } from './heal.js';
import { decryptSecret } from './crypto-storage.js';
import { runBalanceAutoDrain } from './balance-drain.js';
import { inspectBalanceForRef } from './balance-inspector.js';
import { StatePersistence, resolveStatePath } from './persistence.js';
import { cleanupStaleTmpFiles } from './atomic-io.js';
import path from 'node:path';
import os from 'node:os';
import { envValue } from './pool.js';
import { clearAllDraining } from './key-drain.js';
import { noteSuppressed } from './best-effort.js';

export function setupIdleHealEffect(ctx, getConfig, buildRuntime, timers = globalThis) {
  return ctx.effect(() => {
    // Keep the cheap scheduler alive so a disabled-at-start preference can be
    // enabled later without restarting the plugin.
    const timer = timers.setInterval(() => {
      try {
        const c = getConfig();
        if (!c || c.selfHealCooldown === false) return;
        const idle = Number.isFinite(c.selfHealIdleMs) && c.selfHealIdleMs > 0 ? c.selfHealIdleMs : 3600000;
        const providers = Array.isArray(c.providers) ? c.providers : [];
        const pools = providers
          .map((p) => buildRuntime().providerToPool.get(p.provider))
          .filter(Boolean);
        healIdleCooldowns(pools, idle);
      } catch (_) {
        noteSuppressed('lib/lifecycle.js:idle-heal', _)
      }
    }, 60000);
    if (typeof timer.unref === 'function') timer.unref();
    return () => timers.clearInterval(timer);
  }, 'dsh-key-rotation: self-healing idle');
}

export function setupAutoUnbreakEffect(ctx, getConfig, buildRuntime, ensureSandboxRunner, logger, timers = globalThis) {
  return ctx.effect(() => {
    let timer, intervalMs;
    let running = false;
    let disposed = false;
    const isActive = () => !disposed && (getConfig()?.selfHealingIntervalMinutes ?? 0) > 0;
    const run = async () => {
      if (running || disposed) return;
      running = true;
      try {
        const c = getConfig();
        if (!c || !c.selfHealingIntervalMinutes || c.selfHealingIntervalMinutes <= 0) return;
        const { pools } = buildRuntime();
        const runner = ensureSandboxRunner(ctx);
        await autoUnbreakBrokenKeys(pools, async (ref) => {
          // A rotating resolver can substitute a healthy neighbor for this
          // quarantined ref, falsely proving that the broken key recovered.
          const credentials = (typeof ctx?.get === 'function' ? ctx.get('credentials') : undefined) ?? (ctx && Object.prototype.hasOwnProperty.call(ctx, 'credentials') ? ctx.credentials : undefined);
          const resolve = credentials?.__dshKeyRotationOriginalResolve ?? credentials?.resolve;
          const hit = await resolve?.call(credentials, ref);
          const raw = typeof hit?.value === 'string' && hit.value.length > 0
            ? hit.value : envValue(ref);
          if (typeof raw === 'string' && raw.startsWith('enc:v1:')) {
            const decrypted = decryptSecret(raw);
            if (!decrypted || decrypted === raw || decrypted.startsWith('enc:v1:')) {
              logger?.warn?.(`[dsh-key-rotation] auto-unbreak: key ${ref} cannot be decrypted (missing or invalid DSH_KEY_SECRET); skipping unbreak probe`);
              return { ok: false };
            }
          }
          const value = raw ? decryptSecret(raw) : raw;
          if (!value || typeof value !== 'string' || value.startsWith('enc:v1:') || !isActive()) return { ok: false };
          return runner.probeModels(ref, value);
        }, Date.now(), { isActive });
      } catch (e) { logger?.warn?.('[dsh-key-rotation] auto-unbreak failed', e); }
      finally { running = false; }
    };
    const configure = () => {
      if (disposed) return;
      const minutes = getConfig()?.selfHealingIntervalMinutes ?? 30;
      const next = Number.isFinite(minutes) && minutes > 0
        ? Math.max(1000, Math.min(2147483647, minutes * 60000)) : 0;
      if (next === intervalMs) return;
      if (timer !== undefined) timers.clearInterval(timer);
      intervalMs = next;
      timer = next ? timers.setInterval(run, next) : undefined;
      timer?.unref?.();
    };
    const changed = () => queueMicrotask(configure);
    const off = [
      typeof ctx?.on === 'function' ? ctx.on('settings/document-updated', changed) : () => {},
      typeof ctx?.on === 'function' ? ctx.on('loader/volatile-update', changed) : () => {},
    ];
    configure();
    return () => { disposed = true; if (timer !== undefined) timers.clearInterval(timer); for (const stop of off) stop(); };

  }, 'dsh-key-rotation: auto-unbreak');
}


export function resolveDataDir(env = process.env, home = os.homedir()) {
  const configured = typeof env?.DSH_HOME === 'string' ? env.DSH_HOME.trim() : '';
  return configured || path.join(home, '.dsh');
}

export function setupPersistence(ctx, { cfg0, poolState, moduleBreaker, verboseLoggingOn, logger }) {
  let statePersistence = null;
  try {
    const resolvedPath = resolveStatePath({
      configuredPath: cfg0.persistencePath,
      dataDir: resolveDataDir(),
    });
    if (cfg0.persistenceEnabled !== false && resolvedPath) {
      cleanupStaleTmpFiles(resolvedPath).catch((e) => {
        logger?.warn?.('[dsh-key-rotation] stale tmp cleanup failed', e?.message ?? e);
      });
      statePersistence = new StatePersistence({ filePath: resolvedPath });
      statePersistence.load().then((snap) => {
        if (!snap) return;
        try {
          StatePersistence.restorePools(poolState, snap);
          if (moduleBreaker && snap.circuit) moduleBreaker.restore(snap.circuit, { preserveExisting: true });
          if (verboseLoggingOn?.()) {
            logger?.warn?.(`[dsh-key-rotation] restored ${Object.keys(snap.pools ?? {}).length} pool state(s) from ${path.basename(resolvedPath)}`);
          }
        } catch (e) {
          logger?.warn?.('[dsh-key-rotation] persistence restore failed', e?.message ?? e);
        }
      }).catch((e) => {
        logger?.warn?.('[dsh-key-rotation] persistence load failed', e?.message ?? e);
      });
    } else if (cfg0.persistenceEnabled !== false && !resolvedPath) {
      logger?.warn?.('[dsh-key-rotation] persistence disabled: no data directory');
    }
  } catch (e) {
    logger?.warn?.('[dsh-key-rotation] persistence init failed', e?.message ?? e);
  }

  function persistenceSnapshot() {
    if (!statePersistence) return null;
    return StatePersistence.serialize({
      poolState,
      circuitSnapshot: moduleBreaker ? moduleBreaker.snapshot() : {},
      quotaSnapshot: {},
    });
  }

  function schedulePersist() {
    if (!statePersistence) return;
    const snap = persistenceSnapshot();
    if (snap) statePersistence.save(snap);
  }

  ctx.effect(() => {
    const timer = setInterval(() => {
      try { schedulePersist(); }
      catch (e) { logger?.warn?.('[dsh-key-rotation] periodic persist failed', e); }
    }, 15000);
    if (typeof timer.unref === 'function') timer.unref();
    return () => {
      clearInterval(timer);
      try {
        if (statePersistence) {
          const snap = persistenceSnapshot();
          if (snap) {
            statePersistence.save(snap);
            void statePersistence.flush();
          }
          statePersistence.dispose();
        }
      } catch (e) {
        logger?.warn?.('[dsh-key-rotation] dispose persist failed', e);
      }
    };
  }, 'dsh-key-rotation: state persistence');

  return { schedulePersist, persistenceSnapshot };
}



export function setupProactiveHealthProbeEffect(ctx, getConfig, buildRuntime, ensureSandboxRunner, logger, timers = globalThis) {
  return ctx.effect(() => {
    let timer;
    let running = false;
    let disposed = false;

    const run = async () => {
      if (running || disposed) return;
      running = true;
      try {
        const c = getConfig();
        if (!c) return;
        const { pools } = buildRuntime();
        const hasCalendarLocks = (pools || []).some(p => p?.state?.quotaWindows?.size > 0);
        if (c.proactiveHealthProbing !== true && !hasCalendarLocks) return;
        const runner = ensureSandboxRunner(ctx);
        const now = Date.now();
        for (const pool of (pools || [])) {
          if (!pool || !pool.state) continue;
          const fu = pool.state.failedUntil;
          const bu = pool.state.brokenUntil;
          const candidates = new Set();
          if (fu) {
            for (const [ref, until] of fu.entries()) {
              if (until > now && until !== Infinity) candidates.add(ref);
            }
          }
          if (bu) {
            for (const [ref, until] of bu.entries()) {
              if (until > now) candidates.add(ref);
            }
          }
          for (const ref of candidates) {
            if (disposed) break;
            try {
              const credentials = (typeof ctx?.get === 'function' ? ctx.get('credentials') : undefined) ?? (ctx && Object.prototype.hasOwnProperty.call(ctx, 'credentials') ? ctx.credentials : undefined);
              const resolve = credentials?.__dshKeyRotationOriginalResolve ?? credentials?.resolve;
              const hit = await resolve?.call(credentials, ref);
              const raw = typeof hit?.value === 'string' && hit.value.length > 0 ? hit.value : envValue(ref);
              const val = raw ? decryptSecret(raw) : raw;
              if (!val || typeof val !== 'string' || val.startsWith('enc:v1:')) continue;
              const res = await runner.probeModels(ref, val);
              if (res && res.ok) {
                pool.state.failedUntil?.delete(ref);
                pool.state.brokenUntil?.delete(ref);
                pool.state.quotaWindows?.delete(ref);
                pool.state.failCounts?.delete(ref);
                if (Array.isArray(pool.state.events)) {
                  pool.state.events.push({ at: Date.now(), ref, reason: 'proactive-probe-heal', cooldownMs: 0, type: 'heal' });
                  if (pool.state.events.length > 50) pool.state.events.shift();
                }
                logger?.warn?.(`[dsh-key-rotation] proactive-probe: restored key ${ref} in pool ${pool.base}`);
              }
            } catch (err) {
              logger?.debug?.(`[dsh-key-rotation] proactive-probe failed for ${ref}: ${err?.message || err}`);
            }
          }
        }
      } catch (e) {
        logger?.warn?.('[dsh-key-rotation] proactive probe failed', e);
      } finally {
        running = false;
      }
    };

    const configure = () => {
      if (disposed) return;
      const c = getConfig();
      const intervalMs = (c && Number.isFinite(c.proactiveProbeIntervalMs) && c.proactiveProbeIntervalMs >= 1000)
        ? c.proactiveProbeIntervalMs : 60000;
      if (timer !== undefined) timers.clearInterval(timer);
      if (c?.proactiveHealthProbing === true) {
        timer = timers.setInterval(run, intervalMs);
        timer?.unref?.();
      }
    };

    const changed = () => queueMicrotask(configure);
    const off = [
      typeof ctx?.on === 'function' ? ctx.on('settings/document-updated', changed) : () => {},
      typeof ctx?.on === 'function' ? ctx.on('loader/volatile-update', changed) : () => {},
    ];
    configure();
    return () => {
      disposed = true;
      if (timer !== undefined) timers.clearInterval(timer);
      for (const stop of off) stop();
    };
  }, 'dsh-key-rotation: proactive health probing');
}

export function setupBalanceAutoDrainEffect(ctx, getConfig, buildRuntime, keyDrainManager, logger, timers = globalThis, hooks = {}) {
  return ctx.effect(() => {
    let timer;
    let running = false;
    let disposed = false;
    const notifiedAt = hooks.notifiedAt ?? new Map();
    const run = async () => {
      if (running || disposed) return;
      running = true;
      try {
        const c = getConfig();
        if (!c || c.balanceAutoDrainEnabled !== true) return;
        const runtime = buildRuntime();
        await runBalanceAutoDrain({
          ctx,
          runtime,
          keyDrainManager,
          inspectFn: hooks.inspectFn ?? inspectBalanceForRef,
          now: hooks.now ?? Date.now,
          notifiedAt,
          logger,
          notifyQueue: hooks.notifyQueue,
          webhookSender: hooks.webhookSender,
          inspectOptions: hooks.inspectOptions ?? {},
          force: hooks.force === true,
          hooks: { pushEvent: hooks.pushEvent, notify: hooks.notify },
        });
      } catch (err) {
        logger?.warn?.('[dsh-key-rotation] balance auto-drain failed', err);
      } finally {
        running = false;
      }
    };
    const configure = () => {
      if (disposed) return;
      const c = getConfig();
      if (timer !== undefined) {
        timers.clearInterval(timer);
        timer = undefined;
      }
      if (c?.balanceAutoDrainEnabled === true) {
        const intervalMs = Math.max(300000, Number.isFinite(Number(c.balanceCheckIntervalMs)) ? Number(c.balanceCheckIntervalMs) : 300000);
        timer = timers.setInterval(run, intervalMs);
        timer?.unref?.();
      }
    };
    const changed = () => queueMicrotask(configure);
    const off = [
      typeof ctx?.on === 'function' ? ctx.on('settings/document-updated', changed) : () => {},
      typeof ctx?.on === 'function' ? ctx.on('loader/volatile-update', changed) : () => {},
    ];
    configure();
    return () => {
      disposed = true;
      if (timer !== undefined) timers.clearInterval(timer);
      for (const stop of off) stop();
    };
  }, 'dsh-key-rotation: balance auto-drain');
}

export function setupCanaryProbeEffect(ctx, getConfig, buildRuntime, ensureSandboxRunner, logger, timers = globalThis, hooks = {}) {
  return ctx.effect(() => {
    let timer;
    let running = false;
    let disposed = false;
    const isActive = () => !disposed && getConfig()?.canaryProbeEnabled === true;
    const resolveKeyValue = async (ref) => {
      const credentials = (typeof ctx?.get === 'function' ? ctx.get('credentials') : undefined)
        ?? (ctx && Object.prototype.hasOwnProperty.call(ctx, 'credentials') ? ctx.credentials : undefined);
      const resolve = credentials?.__dshKeyRotationOriginalResolve ?? credentials?.resolve;
      const hit = await resolve?.call(credentials, ref);
      const raw = typeof hit?.value === 'string' && hit.value.length > 0 ? hit.value : envValue(ref);
      if (!raw) return null;
      const val = decryptSecret(raw);
      return val && typeof val === 'string' && !val.startsWith('enc:v1:') ? val : null;
    };
    const run = async () => {
      if (running || disposed) return;
      running = true;
      try {
        const c = getConfig();
        if (!c || c.canaryProbeEnabled !== true) return;
        const runtime = buildRuntime();
        const pools = (runtime.pools ?? []).filter((pool) => pool && !pool.model && (pool.canaryProbeEnabled ?? c.canaryProbeEnabled) === true);
        if (pools.length === 0) return;
        const runner = ensureSandboxRunner(ctx);
        const now = typeof hooks.now === 'function' ? hooks.now() : Date.now();
        const probeDefault = async (ref) => {
          const value = await resolveKeyValue(ref);
          if (!value || !isActive()) return { ok: false, code: 'no-credential' };
          return typeof runner.probeModelsSafe === 'function'
            ? runner.probeModelsSafe(ref, value)
            : runner.probeModels(ref, value);
        };
        const probeFn = typeof hooks.probeFn === 'function' ? hooks.probeFn : probeDefault;
        let remaining = 2;
        for (const pool of pools) {
          if (!isActive() || remaining <= 0) break;
          const results = await runCanaryProbes([pool], probeFn, {
            now,
            idleThresholdMs: pool.canaryIdleThresholdMs ?? c.canaryIdleThresholdMs ?? 604800000,
            maxPerTick: remaining,
            isActive,
            drainManager: hooks.drainManager,
          });
          remaining -= results.length;
          for (const result of results) {
            if (!result.revoked) continue;
            const provider = pool.provider ?? pool.base;
            logger?.warn?.(`[dsh-key-rotation] canary probe revoked ${provider}/${result.ref} (${result.code || 'auth'})`);
            const payload = {
              title: `Canary probe revoked key: ${provider}`,
              text: `${result.ref} failed canary authentication probe (${result.code || 'auth'})`,
              provider,
              ref: result.ref,
              kind: 'CANARY_AUTH_FAILED',
              code: 'CANARY_AUTH_FAILED',
              at: now,
            };
            if (typeof hooks.notify === 'function') hooks.notify(payload);
            const url = runtime.notifyWebhook;
            if (url && hooks.notifyQueue && typeof hooks.notifyQueue.enqueue === 'function') hooks.notifyQueue.enqueue(url, payload);
            else if (url && hooks.webhookSender?.send) hooks.webhookSender.send(url, payload);
          }
        }
      } catch (err) {
        logger?.warn?.('[dsh-key-rotation] canary probe failed', err);
      } finally {
        running = false;
      }
    };
    const configure = () => {
      if (disposed) return;
      const c = getConfig();
      const enabled = c?.canaryProbeEnabled === true;
      const intervalMs = Math.max(60000, Number.isFinite(Number(c?.canaryIntervalMs)) ? Number(c.canaryIntervalMs) : 3600000);
      if (timer !== undefined) {
        timers.clearInterval(timer);
        timer = undefined;
      }
      if (enabled) {
        timer = timers.setInterval(run, intervalMs);
        timer?.unref?.();
      }
    };
    const changed = () => queueMicrotask(configure);
    const off = [
      typeof ctx?.on === 'function' ? ctx.on('settings/document-updated', changed) : () => {},
      typeof ctx?.on === 'function' ? ctx.on('loader/volatile-update', changed) : () => {},
    ];
    configure();
    return () => {
      disposed = true;
      if (timer !== undefined) timers.clearInterval(timer);
      for (const stop of off) stop();
    };
  }, 'dsh-key-rotation: cold canary probe');
}

export function setupKeyDrainEffect(ctx, keyDrainManager = null) {
  return ctx.effect(() => {
    return () => {
      clearAllDraining(keyDrainManager);
    };
  }, 'dsh-key-rotation: clear draining keys on teardown');
}
