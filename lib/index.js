import { KeyDrainManager } from './key-drain.js';
import { SelectionTraceStore } from './selection-trace.js';
import { DiagBuffer } from './ops-telemetry.js';
import { createResolver, safeDecrypt } from './resolver.js';
import { PI_AI_REQUEST_HEADERS, attemptAuthorization, normalizePiAiHeaderAuthModels, usesPiAiHeaderAuth } from './pi-ai-auth.js';
import { decryptSecret } from './crypto-storage.js';
// dsh-key-rotation — per-provider API key rotation for DeepSeek Harness.
//
// Transparent key pool rotation: credentials.resolve patch + llm/stream
// interceptor. Provider identity never changes (keeps pi-ai replay state).
// See README.md and docs/design/DESIGN.md for the full contract.

import { AsyncLocalStorage } from 'node:async_hooks';
import Schema from '@deepseek-ai/schemastery';
import { createConfigReader, createProviderProfilesReader, unwrapVolatileConfig } from './config-compat.js';
import { KeyStateMachine, KEY_STATES, VALID_TRANSITIONS } from './key-state-machine.js';
import {
  keyTail, KEY_TAIL_CHARS, KEY_TAIL_PLACEHOLDER, isLoopbackAddress, isTrustedBridgeRequest, isDesktopShellRequest, SWITCHABLE_MESSAGE_PATTERN,
  DEFAULT_SWITCH_CODES, isValidRef, pickNext, applyCooldown, recordFailure,
  recordSuccess, computeBackoff, envValue, sweepExpired, parseRetryAfter,
  computeHealthScore, extractRateLimit, isRateLimited, selectPool, isSwitchableError,
  formatExhaustionMessage, expiringSoon, shouldNotifyDaily, costForDay, costForWeek,
  budgetVerdict, sortAttemptList, isKeyPaused, isKeyRevoked,
} from './pool.js';
import { LatencyHistogram } from './histogram.js';
import { ConcurrencyTracker } from './concurrency.js';
import { QuotaStore } from './quota.js';
import { WebhookSender, AlertDebouncer } from './webhook.js';
import { compactUsage } from './usage-report.js';
import { compactPromptCache } from './prompt-cache.js';
import { CloneLifecycleManager, synchronizeClones } from './clone-lifecycle.js';
import { json, handleConfigBridge } from './http-bridge.js';
import { createRotate } from './rotate.js';
import { initializePoolState } from './pool-state.js';
import { nowMono } from './clock.js';
import { CircuitBreaker } from './circuit-breaker.js';
import { NotifyQueue } from './notify-queue.js';
import { classifyFailure } from './error-taxonomy.js';
import { registerOpsRoutes } from './routes-ops.js';
import { CONFIG_PATH, UPDATE_PATH } from './routes/paths.js';
import { getWebServer } from './routes/guard.js';
import { registerPluginUpdater } from './plugin-updater.js';
import { notifySwitch, notifyExhaustion, notifyEarlyWarning, pushEvent } from './notify-events.js';
import { QUOTA_WINDOW_TYPES } from './quota-window.js';
import { TrafficSmoother } from './traffic-smoother.js';
import { getLogger } from './logger.js';
import { noteSuppressed } from './best-effort.js';
import { createSandboxService } from './sandbox-service.js';
import { checkBudgetAndHealthAlerts } from './budget-monitor.js';
import { cleanupRemovedProviders, buildPools } from './pool-builder.js';
import { resolveRefPool, isQuotaManagedRequest } from './pool-index.js';
import {
  isModelQuotaAvailable,
  hasModelQuotaConfig,
  anyModelQuotaAvailable,
  formatModelQuotaExhaustion,
} from './model-quota.js';
import { LOCAL_QUOTA_CODE } from './rotate.js';
import { setupIdleHealEffect, setupAutoUnbreakEffect, setupPersistence, setupProactiveHealthProbeEffect, setupKeyDrainEffect, setupBalanceAutoDrainEffect, setupCanaryProbeEffect } from './lifecycle.js';

export const name = '@goodandready/dsh-key-rotation';
export const inject = ['llm'];
export { keyTail, KEY_TAIL_CHARS, KEY_TAIL_PLACEHOLDER, isLoopbackAddress, isTrustedBridgeRequest, isDesktopShellRequest, DEFAULT_SWITCH_CODES, isSwitchableError, formatExhaustionMessage, getRuntime };
export { notifySwitch, notifyExhaustion, notifyEarlyWarning };
export { classifyResponseError } from './errors.js';
export { SessionRouter, defaultSessionRouter, unstickFailedKey } from './session-router.js';
export { isContentChunk } from './rotate.js';
export { ModelCatalog, defaultModelCatalog } from './model-catalog.js';
export { KeyStateMachine, KEY_STATES, VALID_TRANSITIONS } from './key-state-machine.js';
export { unwrapVolatileConfig } from './config-compat.js';
export { QuotaRunway, defaultQuotaRunway, estimateRunway } from './quota-runway.js';
export * as transports from './transports/index.js';
export * as core from './core/index.js';

const NS = 'dsh-key-rotation';

// DSH serves a namespace's settings form from the volatile fields of its profile
// entry schema, and a volatile field holds a Volatile box rather than its value.
// Unwrap before any caller reads one, and read lazily: the Loader mutates the
// boxes in place and re-announces them with loader/volatile-update.
export function plainConfig(value) {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(plainConfig)
  if (typeof value.get === 'function') return plainConfig(value.get())
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plainConfig(v)]))
}
const PIAI_NS = 'llm-pi-ai';
const MARKER = '__dshKeyRotation';

const dispatchStorage = new AsyncLocalStorage();
let getRuntime = () => null;

const DEFAULT_PROVIDERS = [];

const SettingsSchema = Schema.object({
  switchCodes: Schema.array(Schema.string()).default([...DEFAULT_SWITCH_CODES]),
  cooldownMs: Schema.number().default(60000),
  maxCooldownMs: Schema.number(),
  notifyWebhook: Schema.string().default(''),
  notifyThreshold: Schema.number().default(3),
  selfHealCooldown: Schema.boolean().default(true),
  selfHealIdleMs: Schema.number().default(3600000),
  latencyEnabled: Schema.boolean().default(true),
  latencyWindow: Schema.number().default(200),
  concurrencyLimit: Schema.number().default(0),
  cascade: Schema.array(Schema.object({
    provider: Schema.string().required(),
    model: Schema.string(),
  })).default([]),
  quotaResetWindow: Schema.object({
    type: Schema.union(QUOTA_WINDOW_TYPES).default('midnight_utc'),
    hour: Schema.number().default(0),
  }),
  rateLimitThreshold: Schema.number().default(0.1),
  proactiveRateLimitGuard: Schema.boolean().default(true),
  selfHealingIntervalMinutes: Schema.number().default(30),
  routingStrategy: Schema.union(['round-robin', 'least-loaded', 'lowest-latency', 'sticky', 'tier-priority']).default('round-robin'),
  rpmLimit: Schema.number().default(0),
  tpmLimit: Schema.number().default(0),
  webhookActionToken: Schema.string().role('secret').default(''),
  expiryWarnDays: Schema.number().default(7),
  switchNotify: Schema.boolean().default(false),
  verboseLogging: Schema.boolean().default(false),
  circuitBreakerEnabled: Schema.boolean().default(true),
  circuitBreakerThreshold: Schema.number().default(5),
  circuitBreakerOpenMs: Schema.number().default(30000),
  circuitBreakerHalfOpenProbes: Schema.number().default(1),
  maxDurationMs: Schema.number().default(0),
  maxAttempts: Schema.number().default(0),
  persistenceEnabled: Schema.boolean().default(true),
  persistencePath: Schema.string().default(''),
  switchNotifyThrottleMs: Schema.number().default(60000),
  proactiveHealthProbing: Schema.boolean().default(false),
  proactiveProbeIntervalMs: Schema.number().default(60000),
  microThrottling: Schema.boolean().default(false),
  microThrottleMaxMs: Schema.number().default(1000),
  earlyWarningNotify: Schema.boolean().default(false),
  earlyWarningKeyThreshold: Schema.number().default(0.25),
  warnBelowHealthy: Schema.number().default(0),
  latencySloMs: Schema.number().default(0),
  showChatHeaderChip: Schema.boolean().default(true),
  stallDetectionEnabled: Schema.boolean().default(true),
  stallTimeoutMs: Schema.number().default(15000),
  stallInitialTimeoutMs: Schema.number().default(30000),
  adaptiveLatencyRouting: Schema.boolean().default(false), ttftDegradeThresholdMs: Schema.number().default(3000),
  stallPenaltyWeight: Schema.number().default(1), adaptiveLatencyMinSamples: Schema.number().default(3),
  adaptiveLatencyWindowMs: Schema.number().default(900000), showLatencyIndicators: Schema.boolean().default(true),
  shadowPolicies: Schema.object({
    preemptiveYield: Schema.boolean().default(false),
    cascade: Schema.boolean().default(false),
    budgetBlock: Schema.boolean().default(false),
  }),
  showShadowIndicators: Schema.boolean().default(true),
  preemptiveRotationEnabled: Schema.boolean().default(true),
  preemptiveSafetyMarginTokens: Schema.number().default(4000),
  preemptiveSafetyMarginRequests: Schema.number().default(2),
  cacheAffinityEnabled: Schema.boolean().default(true),
  cacheAffinityTtlMs: Schema.number().default(300000),
  cacheAffinityPrefixChars: Schema.number().default(2048),
  subagentPartitionsEnabled: Schema.boolean().default(true),
  subagentReservedKeysCount: Schema.number().default(0),
  subagentPartitionStrategy: Schema.union(['shared-burst', 'isolated']).default('shared-burst'),
  subagentMaxConcurrencyPerKey: Schema.number().default(2),
  qosLanesEnabled: Schema.boolean().default(false),
  interactiveReservedKeysCount: Schema.number().default(1),
  interactiveReservedRatio: Schema.number().default(0.4),
  backgroundCascadeTarget: Schema.string().default(''),
  showQosIndicators: Schema.boolean().default(true),
  balanceAutoDrainEnabled: Schema.boolean().default(false),
  balanceDrainMinUsd: Schema.number().default(1),
  balanceCheckIntervalMs: Schema.number().default(300000),
  balanceAutoUndrainOnTopUp: Schema.boolean().default(true),
  balanceUndrainHysteresisUsd: Schema.number().default(0.25),
  balanceProtectLastKey: Schema.boolean().default(true),
  canaryProbeEnabled: Schema.boolean().default(false),
  canaryIdleThresholdMs: Schema.number().default(604800000),
  canaryIntervalMs: Schema.number().default(3600000),
  piAiHeaderAuthModels: Schema.array(Schema.string()).default(['opencode-go/deepseek-v4.1-flash']),
  providers: Schema.array(Schema.object({
    provider: Schema.string().required(),
    keys: Schema.array(Schema.string()).default([]),
    weights: Schema.array(Schema.number()).default([]),
    tiers: Schema.array(Schema.number()).default([]),
    paused: Schema.array(Schema.boolean()).default([]),
    revoked: Schema.array(Schema.boolean()).default([]),
    expiresAt: Schema.array(Schema.union([Schema.number(), Schema.string()])).default([]),
    rotateAfterDays: Schema.array(Schema.number()).default([]),
    expiryWarnDays: Schema.number(),
    tags: Schema.array(Schema.string()).default([]),
    labels: Schema.array(Schema.string()).default([]),
    pinnedRef: Schema.string().default(''),
    costBudgetDaily: Schema.number(),
    costBudgetWeekly: Schema.number(),
    pauseOnBudget: Schema.boolean().default(false),
    models: Schema.dict(Schema.object({
      keys: Schema.array(Schema.string()).default([]),
      weights: Schema.array(Schema.number()).default([]),
      quotas: Schema.dict(Schema.object({
        tokenLimit: Schema.number(),
      })).default({}),
      rpmLimit: Schema.number(),
      tpmLimit: Schema.number(),
    })).default({}),
    cooldownMs: Schema.number(),
    maxCooldownMs: Schema.number(),
    routingStrategy: Schema.union(['round-robin', 'least-loaded', 'lowest-latency', 'sticky', 'tier-priority']),
    adaptiveLatencyRouting: Schema.boolean(), ttftDegradeThresholdMs: Schema.number(),
    stallPenaltyWeight: Schema.number(), adaptiveLatencyMinSamples: Schema.number(), adaptiveLatencyWindowMs: Schema.number(),
    proactiveRateLimitGuard: Schema.boolean(),
    rpmLimit: Schema.number(),
    tpmLimit: Schema.number(),
    stallDetectionEnabled: Schema.boolean(),
    stallTimeoutMs: Schema.number(),
    stallInitialTimeoutMs: Schema.number(),
    preemptiveRotationEnabled: Schema.boolean(),
    preemptiveSafetyMarginTokens: Schema.number(),
    preemptiveSafetyMarginRequests: Schema.number(),
    cacheAffinityEnabled: Schema.boolean(),
    cacheAffinityTtlMs: Schema.number(),
    cacheAffinityPrefixChars: Schema.number(),
    subagentPartitionsEnabled: Schema.boolean(),
    subagentReservedKeysCount: Schema.number(),
    subagentPartitionStrategy: Schema.union(['shared-burst', 'isolated']),
    subagentMaxConcurrencyPerKey: Schema.number(),
    qosLanesEnabled: Schema.boolean(),
    interactiveReservedKeysCount: Schema.number(),
    interactiveReservedRatio: Schema.number(),
    backgroundCascadeTarget: Schema.string(),
    balanceAutoDrainEnabled: Schema.boolean(),
    balanceDrainMinUsd: Schema.number(),
    balanceCheckIntervalMs: Schema.number(),
    balanceAutoUndrainOnTopUp: Schema.boolean(),
    balanceUndrainHysteresisUsd: Schema.number(),
    balanceProtectLastKey: Schema.boolean(),
    canaryProbeEnabled: Schema.boolean(),
    canaryIdleThresholdMs: Schema.number(),
    canaryIntervalMs: Schema.number(),
  })).default([...DEFAULT_PROVIDERS]),
});

// New settings derives editable forms from volatile entry Config fields. Keep
// initialization-only persistence options ordinary (restart-bound) and retain a
// plain schema for old namespace registration. Older schemastery has no volatile.
export const Config = typeof Schema.number().volatile === 'function'
  ? Schema.object(Object.fromEntries(Object.entries(SettingsSchema.dict).map(([name, field]) => [
    name, ['persistenceEnabled', 'persistencePath'].includes(name) ? field : field.volatile(),
  ])))
  : SettingsSchema;

function registerConfigBridge(ctx, getCloneIds) {
  return getWebServer(ctx).register({
    kind: 'exact',
    path: CONFIG_PATH,
    handler: (req, res, peer) => {
      if (!['GET', 'PUT', 'DELETE', 'OPTIONS'].includes(req.method)) {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        return;
      }
      return handleConfigBridge(ctx, req, res, getCloneIds, peer);
    },
  });
}

export function apply(ctx, config = {}) {
  const logger = getLogger(ctx);
  const readEntryConfig = createConfigReader(config, ctx);
  const getConfig = readEntryConfig;
  const verboseLoggingOn = () => {
    try { return Boolean(getConfig()?.verboseLogging); } catch (_) { return false; }
  };

  let rotationDisabled = false;
  const expiryNotifiedAt = new Map();
  const budgetNotifiedAt = new Map();
  const lowHealthNotifiedAt = new Map();
  const sloNotifiedAt = new Map();
  const balanceDrainNotifiedAt = new Map();

  const latencyHistogram = new LatencyHistogram();
  const quotaStore = new QuotaStore();
  const concurrencyTracker = new ConcurrencyTracker();
  const keyDrainManager = new KeyDrainManager();
  const selectionTraceStore = new SelectionTraceStore();
  const diagBuffer = new DiagBuffer();

  const moduleBreaker = new CircuitBreaker({ threshold: 5, openMs: 30000, halfOpenProbes: 1, now: nowMono });
  const webhookSender = new WebhookSender({ fetchImpl: globalThis.fetch });
  const alertDebouncer = new AlertDebouncer({ sender: webhookSender, debounceMs: 2000 });
  const moduleNotifyQueue = new NotifyQueue({ send: (url, payload) => alertDebouncer.enqueue(url, payload) });
  const trafficSmoother = new TrafficSmoother({ maxQueueWaitMs: 800 });
  const cloneLifecycle = new CloneLifecycleManager({ concurrencyTracker, logger, keyDrainManager });
  ctx.effect(() => () => { cloneLifecycle.destroy(); }, 'dsh-key-rotation: clone lifecycle cleanup');

  const sandboxService = createSandboxService({ getRuntime: () => buildRuntime() });
  const { ensureSandboxRunner, probeRef, lastTestCache } = sandboxService;

  const readProfiles = createProviderProfilesReader(ctx, PIAI_NS);
  ensureSandboxRunner(ctx);

  setupIdleHealEffect(ctx, getConfig, buildRuntime);
  setupProactiveHealthProbeEffect(ctx, getConfig, buildRuntime, ensureSandboxRunner, logger);
  setupKeyDrainEffect(ctx, keyDrainManager);
  ctx.effect(() => () => {
    selectionTraceStore.clear();
    diagBuffer.clear();
  }, 'dsh-key-rotation: telemetry cleanup');

  const poolState = new Map();
  const { schedulePersist, persistenceSnapshot } = setupPersistence(ctx, {
    cfg0: getConfig() ?? config ?? {},
    poolState,
    moduleBreaker,
    verboseLoggingOn,
    logger,
  });

  setupAutoUnbreakEffect(ctx, getConfig, buildRuntime, ensureSandboxRunner, logger);
  setupBalanceAutoDrainEffect(ctx, getConfig, buildRuntime, keyDrainManager, logger, globalThis, {
    notifyQueue: moduleNotifyQueue,
    webhookSender,
    notifiedAt: balanceDrainNotifiedAt,
    pushEvent,
  });
  setupCanaryProbeEffect(ctx, getConfig, buildRuntime, ensureSandboxRunner, logger, globalThis, {
    drainManager: keyDrainManager,
    notifyQueue: moduleNotifyQueue,
    webhookSender,
  });

  // Dynamic webServer registration (#528, #567)
  const setupWebRoutes = (webCtx = ctx) => {
    const target = getWebServer(webCtx) ? webCtx : ctx;
    const ws = getWebServer(target);
    if (!ws) return;
    const mount = (label, fn) => (typeof target.effect === 'function' ? target.effect(fn, label) : fn());
    mount('dsh-key-rotation: config bridge', () => registerConfigBridge(target, () => buildRuntime().cloneIds));
    registerOpsRoutes(target, {
      buildRuntime,
      latencyHistogram,
      lastTestCache,
      ensureSandboxRunner,
      poolState,
      getRotationDisabled: () => rotationDisabled,
      setRotationDisabled: (v) => { rotationDisabled = v; },
      circuitBreaker: moduleBreaker,
      notifyQueue: moduleNotifyQueue,
      quotaStore,
      keyDrainManager,
      selectionTraceStore,
      diagBuffer,
      balanceDrainNotifiedAt,
      logger,
    });
    if (typeof ws?.register === 'function') {
      mount('dsh-key-rotation: plugin updater', () => registerPluginUpdater(target, {
        endpoint: UPDATE_PATH,
        packageName: '@goodandready/dsh-key-rotation',
        manifestUrl: new URL('../package.json', import.meta.url),
      }));
    }
  };

  if (Object.prototype.hasOwnProperty.call(ctx, 'webServer') && ctx.webServer) {
    setupWebRoutes(ctx);
  } else if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], setupWebRoutes);
  } else if (getWebServer(ctx)) {
    setupWebRoutes(ctx);
  }

  // Periodic sweep of expired cooldowns
  ctx.effect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      for (const st of poolState.values()) {
        if (!st || !(st.failedUntil instanceof Map)) continue;
        for (const [ref, until] of [...(st.failedUntil?.entries() ?? [])]) {
          if (until <= now && !st.probedAt?.has(ref)) {
            st.events.push({ at: until, ref, reason: 'probe', cooldownMs: 0, type: 'probe' });
            if (st.events.length > 50) st.events.shift();
            if (!st.probedAt) st.probedAt = new Map();
            st.probedAt.set(ref, until);
          }
        }
      }
      const runtime = buildRuntime();
      const allActiveRefs = Array.from(runtime.poolByRef.keys());
      const n = sweepExpired(poolState, now, allActiveRefs, runtime.quotaResetWindow);
      if (n > 0) logger.warn(`[dsh-key-rotation] sweep: cleared ${n} expired cooldown(s)`);
      for (const pool of (runtime.pools ?? runtime.poolByRef.values())) {
        compactUsage(pool, 30, now);
        compactPromptCache(pool, 30, now);
      }
      checkBudgetAndHealthAlerts({
        runtime,
        poolState,
        now,
        expiryNotifiedAt,
        budgetNotifiedAt,
        lowHealthNotifiedAt,
        sloNotifiedAt,
        latencyHistogram,
        webhookSender,
        notifyQueue: moduleNotifyQueue,
        logger,
      });
    }, 30000);
    if (typeof id.unref === 'function') id.unref();
    return () => clearInterval(id);
  }, 'dsh-key-rotation: sweep expired cooldowns');

  let cachedRuntime = null;
  let lastConfigRef = null;
  let lastProfilesRef = null;

  function buildRuntime() {
    const rawConfig = getConfig();
    // Identity check below stays on the raw object: plainConfig allocates a new
    // object each call, which would defeat the runtime memo cache.
    const cfg = plainConfig(rawConfig ?? {});
    let profilesSnapshot = null;
    try {
      profilesSnapshot = readProfiles();
    } catch {
      profilesSnapshot = null;
    }
    if (cachedRuntime && rawConfig === lastConfigRef && profilesSnapshot === lastProfilesRef) {
      return cachedRuntime;
    }
    lastConfigRef = rawConfig;
    lastProfilesRef = profilesSnapshot;

    moduleBreaker.configure({
      threshold: cfg.circuitBreakerThreshold ?? 5,
      openMs: cfg.circuitBreakerOpenMs ?? 30000,
      halfOpenProbes: cfg.circuitBreakerHalfOpenProbes ?? 1,
    });
    if (cfg.latencyWindow && latencyHistogram.window !== cfg.latencyWindow) {
      latencyHistogram.reconfigure({ window: cfg.latencyWindow });
    }
    const switchCodes = cfg.switchCodes ?? DEFAULT_SWITCH_CODES;
    const cooldownMs = cfg.cooldownMs ?? 60000;
    const maxCooldownMs = cfg.maxCooldownMs;
    const notifyWebhook = cfg.notifyWebhook ?? '';
    const notifyThreshold = cfg.notifyThreshold ?? 3;
    const concurrencyLimit = cfg.concurrencyLimit ?? 0;
    const cascade = cfg.cascade ?? [];
    const quotaResetWindow = cfg.quotaResetWindow ?? { type: 'midnight_utc', hour: 0 };
    const rateLimitThreshold = cfg.rateLimitThreshold ?? 0.1;
    const rpmLimit = cfg.rpmLimit ?? 0;
    const tpmLimit = cfg.tpmLimit ?? 0;
    const webhookActionToken = cfg.webhookActionToken ?? '';

    const built = buildPools({ cfg, poolState, defaultState: initializePoolState });
    const { index, pools, poolByRef, modelPoolByProvider, cloneIds } = built;
    const providerToPool = new Map(built.providerToPool);

    let profiles = {};
    try {
      profiles = profilesSnapshot ?? {};
    } catch (err) {
      noteSuppressed('lib/index.js:profiles', err)
      /* settings not mounted yet */
    }
    for (const [provider, profile] of Object.entries(profiles)) {
      if (profile?.apiKeyEnv && poolByRef.has(profile.apiKeyEnv)) {
        providerToPool.set(provider, poolByRef.get(profile.apiKeyEnv));
      }
    }

    const providerTags = new Map();
    const providerBudgets = new Map();
    for (const p of cfg.providers ?? []) {
      if (Array.isArray(p.tags) && p.tags.length > 0) providerTags.set(p.provider, p.tags);
      const daily = typeof p.costBudgetDaily === 'number' ? p.costBudgetDaily : 0;
      const weekly = typeof p.costBudgetWeekly === 'number' ? p.costBudgetWeekly : 0;
      if (daily > 0 || weekly > 0) providerBudgets.set(p.provider, { costBudgetDaily: daily, costBudgetWeekly: weekly, pauseOnBudget: p.pauseOnBudget ?? false });
    }

    const expectedClones = new Set();
    for (const p of cfg.providers ?? []) {
      const n = (p.keys ?? []).filter((k) => typeof k === 'string' && k.length > 0).length;
      for (let i = 1; i < n; i++) expectedClones.add(`${p.provider}-${i + 1}`);
    }

    cleanupRemovedProviders({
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
    });

    concurrencyTracker.configure({ limit: concurrencyLimit });
    cachedRuntime = {
      switchCodes, cooldownMs, maxCooldownMs, notifyWebhook, notifyThreshold,
      concurrencyLimit, cascade, quotaResetWindow, rateLimitThreshold, rpmLimit, tpmLimit,
      webhookActionToken, expiryWarnDays: cfg.expiryWarnDays ?? 7,
      switchNotify: cfg.switchNotify ?? false, verboseLogging: cfg.verboseLogging ?? false,
      proactiveRateLimitGuard: cfg.proactiveRateLimitGuard ?? true,
      selfHealingIntervalMinutes: cfg.selfHealingIntervalMinutes ?? 30,
      routingStrategy: cfg.routingStrategy ?? 'round-robin',
      adaptiveLatencyRouting: cfg.adaptiveLatencyRouting === true, ttftDegradeThresholdMs: cfg.ttftDegradeThresholdMs ?? 3000,
      stallPenaltyWeight: cfg.stallPenaltyWeight ?? 1, adaptiveLatencyMinSamples: cfg.adaptiveLatencyMinSamples ?? 3,
      adaptiveLatencyWindowMs: cfg.adaptiveLatencyWindowMs ?? 900000, showLatencyIndicators: cfg.showLatencyIndicators !== false,
      shadowPolicies: {
        preemptiveYield: cfg.shadowPolicies?.preemptiveYield === true,
        cascade: cfg.shadowPolicies?.cascade === true,
        budgetBlock: cfg.shadowPolicies?.budgetBlock === true,
      },
      showShadowIndicators: cfg.showShadowIndicators !== false,
      showQosIndicators: cfg.showQosIndicators !== false,
      qosLanesEnabled: cfg.qosLanesEnabled === true,
      interactiveReservedKeysCount: Number.isFinite(Number(cfg.interactiveReservedKeysCount)) ? Math.max(0, Math.floor(Number(cfg.interactiveReservedKeysCount))) : 1,
      interactiveReservedRatio: Number.isFinite(Number(cfg.interactiveReservedRatio)) ? Math.max(0, Math.min(0.95, Number(cfg.interactiveReservedRatio))) : 0.4,
      backgroundCascadeTarget: String(cfg.backgroundCascadeTarget ?? '').trim(),
      balanceAutoDrainEnabled: cfg.balanceAutoDrainEnabled === true,
      balanceDrainMinUsd: Number.isFinite(Number(cfg.balanceDrainMinUsd)) && Number(cfg.balanceDrainMinUsd) > 0 ? Number(cfg.balanceDrainMinUsd) : 1,
      balanceCheckIntervalMs: Number.isFinite(Number(cfg.balanceCheckIntervalMs)) && Number(cfg.balanceCheckIntervalMs) >= 300000 ? Math.floor(Number(cfg.balanceCheckIntervalMs)) : 300000,
      balanceAutoUndrainOnTopUp: cfg.balanceAutoUndrainOnTopUp !== false,
      balanceUndrainHysteresisUsd: Number.isFinite(Number(cfg.balanceUndrainHysteresisUsd)) && Number(cfg.balanceUndrainHysteresisUsd) >= 0 ? Number(cfg.balanceUndrainHysteresisUsd) : 0.25,
      balanceProtectLastKey: cfg.balanceProtectLastKey !== false,
      canaryProbeEnabled: cfg.canaryProbeEnabled === true,
      canaryIdleThresholdMs: Number.isFinite(Number(cfg.canaryIdleThresholdMs)) && Number(cfg.canaryIdleThresholdMs) > 0 ? Math.floor(Number(cfg.canaryIdleThresholdMs)) : 604800000,
      canaryIntervalMs: Number.isFinite(Number(cfg.canaryIntervalMs)) && Number(cfg.canaryIntervalMs) >= 60000 ? Math.floor(Number(cfg.canaryIntervalMs)) : 3600000,
      piAiHeaderAuthModels: normalizePiAiHeaderAuthModels(cfg.piAiHeaderAuthModels),
      showChatHeaderChip: cfg.showChatHeaderChip !== false,
      switchNotifyThrottleMs: cfg.switchNotifyThrottleMs ?? 60000,
      warnBelowHealthy: cfg.warnBelowHealthy ?? 0, latencySloMs: cfg.latencySloMs ?? 0,
      maxAttempts: typeof cfg.maxAttempts === 'number' && cfg.maxAttempts > 0 ? Math.floor(cfg.maxAttempts) : 0,
      maxDurationMs: typeof cfg.maxDurationMs === 'number' && cfg.maxDurationMs > 0 ? Math.floor(cfg.maxDurationMs) : 0,
      index, pools,
      breaker: moduleBreaker, notifyQueue: moduleNotifyQueue, concurrencyTracker, quotaStore, latencyHistogram, trafficSmoother,
      providerTags, providerBudgets, poolByRef, providerToPool, modelPoolByProvider,
      cloneIds, expectedClones,
      circuitBreakerEnabled: cfg.circuitBreakerEnabled ?? true,
      circuitBreakerThreshold: cfg.circuitBreakerThreshold ?? 5,
      circuitBreakerOpenMs: cfg.circuitBreakerOpenMs ?? 30000,
      circuitBreakerHalfOpenProbes: cfg.circuitBreakerHalfOpenProbes ?? 1,
    };
    return cachedRuntime;
  }

  getRuntime = () => buildRuntime();

  ctx.effect(() => {
    const credentials = ctx.get('credentials');
    if (credentials && typeof credentials.resolve === 'function') {
      // Idempotent patch (#638): never wrap our own wrapper on re-apply, and
      // restore the TRUE original on dispose (not the previous wrapper).
      // The presence of __dshKeyRotationOriginalResolve doubles as the patch
      // flag; the field itself remains the documented integration point that
      // sibling modules use to bypass rotation (balance-inspector, lifecycle,
      // resolver, routes/{keys,testing,status}.js), so it stays on the service
      // object instead of a WeakMap.
      if (credentials.__dshKeyRotationOriginalResolve !== undefined) return;
      const original = credentials.resolve.bind(credentials);
      credentials.__dshKeyRotationOriginalResolve = original;
      const resolveOriginal = async (ref) => {
        const hit = await original(ref);
        if (hit && typeof hit.value === 'string' && hit.value.length > 0) {
          return { ...hit, value: safeDecrypt(hit.value) };
        }
        return hit;
      };
      const resolve = createResolver({
        buildRuntime,
        currentPool: () => dispatchStorage.getStore()?.pool,
        currentSession: () => dispatchStorage.getStore()?.sessionId,
        currentModel: () => dispatchStorage.getStore()?.model,
        onPicked: (pool, candidate, meta) => {
          const store = dispatchStorage.getStore();
          if (store && store.pool === pool) {
            store.pickedRef = candidate;
            if (meta?.concurrencyRef) store.concurrencyRef = meta.concurrencyRef;
          }
        },
        latencyHistogram,
        concurrencyTracker,
        currentTrace: () => dispatchStorage.getStore()?.trace,
        currentLane: () => dispatchStorage.getStore()?.lane,
      });
      credentials.resolve = async (ref, opts) => {
        const store = dispatchStorage.getStore();
        // DSH 0.3's pi-ai adapter drops llm.stream's per-call apiKey and reads
        // the native profile credential. Rotate that provider through the
        // request-headers hook instead, without advancing the pool twice.
        if (store?.piAiHeaderAuth || opts?.bypassRotation === true) return resolveOriginal(ref);
        return resolve(ref, original, opts);
      };
      return () => {
        if (credentials.__dshKeyRotationOriginalResolve !== undefined) {
          credentials.resolve = credentials.__dshKeyRotationOriginalResolve;
          delete credentials.__dshKeyRotationOriginalResolve;
        }
      };
    }
  }, 'dsh-key-rotation: patch credentials.resolve');

  const finishError = (code, message) => ({
    type: 'finish',
    reason: { kind: 'error', failure: Object.freeze({ code, message }) },
  });

  let _rotateStartMs = nowMono();
  function recordLatency(pool, reqStore) {
    try {
      const cfg = plainConfig(getConfig());
      if (!cfg || cfg.latencyEnabled === false) return;
      const ref = reqStore?.pickedRef ?? pool?.state?.lastUsed;
      if (!ref) return;
      const startMs = reqStore?.startMs ?? _rotateStartMs;
      const elapsed = nowMono() - startMs;
      if (!Number.isFinite(elapsed) || elapsed < 0) return;
      latencyHistogram.record(ref, elapsed);
    } catch (_) {
      noteSuppressed('lib/index.js:recordLatency', _)
    }
  }

  const rotate = createRotate({
    ctx,
    dispatchStorage,
    buildRuntime,
    schedulePersist,
    pushEvent,
    notifySwitch: (runtime, pool, info) => notifySwitch(runtime, pool, info, { webhookSender, notifyQueue: moduleNotifyQueue, now: () => Date.now() }),
    notifyExhaustion: (runtime, pool, options) => notifyExhaustion(runtime, pool, options, { webhookSender, notifyQueue: moduleNotifyQueue, now: () => Date.now() }),
    notifyEarlyWarning: (runtime, pool, info) => notifyEarlyWarning(runtime, pool, info, { webhookSender, notifyQueue: moduleNotifyQueue, now: () => Date.now() }),
    recordLatency,
    latencyHistogram,
    concurrencyTracker,
    MARKER,
    finishError,
    setRotateStartMs: (v) => { _rotateStartMs = v; },
    trafficSmoother,
    quotaStore,
    keyDrainManager,
    selectionTraceStore,
    circuitBreaker: moduleBreaker,
    now: nowMono,
    logger,
  });

// routes registered dynamically above via setupWebRoutes

  ctx.effect(() => ctx.on('llm/stream', (options, next) => {
    if (options[MARKER]) return next();
    if (rotationDisabled) return next();
    const runtime = buildRuntime();
    const { providerToPool, modelPoolByProvider } = runtime;
    const pool = selectPool(modelPoolByProvider, providerToPool, options.provider, options.model);
    if (!pool) return next();
    // Do not wrap models whose pi-ai wire auth the header override cannot replace.
    if (pool.provider === 'opencode-go' && !usesPiAiHeaderAuth(pool, options.model, runtime.piAiHeaderAuthModels)) return next();
    if (buildRuntime()?.verboseLogging) {
      logger.warn(`[dsh-key-rotation] rotating ${options.provider}/${options.model} across ${(pool.weightedRefs ?? pool.refs).length} slots (${pool.refs.length} keys)`);
    }
    return rotate(options, pool);
  }), 'dsh-key-rotation: llm/stream');

  ctx.effect(() => ctx.on(PI_AI_REQUEST_HEADERS, (request, headers, next) => {
    const authorization = attemptAuthorization(dispatchStorage.getStore(), request);
    if (authorization && typeof headers?.set === 'function') {
      headers.set('Authorization', authorization);
    }
    return next();
  }), 'dsh-key-rotation: pi-ai per-attempt authorization');

  ctx.effect(() => ctx.on('agent/request-error', async (payload, next) => {
    const provider = payload?.provider ?? payload?.failure?.provider ?? '';
    if (!provider) return next();
    const { providerToPool, modelPoolByProvider, switchCodes } = buildRuntime();
    const model = payload?.model || payload?.failure?.model || '';
    const pool = selectPool(modelPoolByProvider, providerToPool, provider, model);
    if (!pool) return next();
    const code = String(payload?.failure?.code ?? payload?.code ?? '');
    const message = String(payload?.failure?.message ?? payload?.message ?? '');
    const effectiveSwitchCodes = pool.switchCodes ?? switchCodes;
    const cls = classifyFailure(payload);
    const switchable = isSwitchableError(payload, effectiveSwitchCodes);
    if (!switchable) return next();
    if (buildRuntime().circuitBreakerEnabled && moduleBreaker) moduleBreaker.onFailure(provider);
    const ref = pool.state.lastUsed;
    if (ref) {
      const backoff = recordFailure(pool, ref, Date.now(), pool.cooldownMs ?? 60000, undefined, cls.soft, true);
      pushEvent(pool, ref, code || 'UNKNOWN', backoff);
      schedulePersist();
      pool.state.switches = (pool.state.switches ?? 0) + 1;
      pool.state.lastReason = code || 'UNKNOWN';
      pool.state.lastSwitchAt = Date.now();
      logger.warn(`[dsh-key-rotation] ${provider}: key ${String(ref)} failed via agent/request-error (${String(code)} ${String(message).slice(0, 80)}) — retry`);
    }
    const alternativeRef = pickNext(pool, Date.now());
    if (alternativeRef && alternativeRef !== ref) {
      return { kind: 'retry' };
    }
    return next();
  }), 'dsh-key-rotation: agent/request-error');

}
