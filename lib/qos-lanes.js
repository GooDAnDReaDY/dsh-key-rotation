// lib/qos-lanes.js — traffic QoS lanes, reserved interactive keys/quota (#673).
import { extractSubagentContext } from './subagent-partitions.js';

export const QOS_LANES = ['interactive', 'subagent', 'background'];
export const DEFAULT_INTERACTIVE_RESERVED_KEYS = 1;
export const DEFAULT_INTERACTIVE_RESERVED_RATIO = 0.4;
export const QOS_WINDOW_MS = 60000;

function emptyLaneCounts() {
  return { interactive: 0, subagent: 0, background: 0 };
}

function clampInt(value, fallback, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function clampRatio(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(0.95, n));
}

function normalizeLane(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (v === 'interactive' || v === 'chat' || v === 'user') return 'interactive';
  if (v === 'subagent' || v === 'subtask' || v === 'worker') return 'subagent';
  if (v === 'background' || v === 'cron' || v === 'swarm' || v === 'batch') return 'background';
  return null;
}

export function classifyTrafficLane(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const meta = opts.metadata && typeof opts.metadata === 'object' ? opts.metadata
    : (opts.meta && typeof opts.meta === 'object' ? opts.meta : {});
  for (const candidate of [opts.qosLane, opts.trafficLane, meta.qosLane, meta.trafficLane]) {
    const lane = normalizeLane(candidate);
    if (lane) return { lane, isInteractive: lane === 'interactive', isSubagent: lane === 'subagent', isBackground: lane === 'background' };
  }
  const source = String(
    opts.initiator ?? opts.source ?? opts.callerSource ?? opts.caller ??
    meta.initiator ?? meta.source ?? meta.callerSource ?? meta.caller ?? ''
  ).toLowerCase();
  const tags = [
    ...(Array.isArray(opts.tags) ? opts.tags : []),
    ...(Array.isArray(meta.tags) ? meta.tags : []),
  ].map((tag) => String(tag).toLowerCase());
  if (/cron|schedul|swarm|background|batch|worker-pool/.test(source) || tags.some((tag) => /^(cron|swarm|background|batch)$/.test(tag))) {
    return { lane: 'background', isInteractive: false, isSubagent: false, isBackground: true };
  }
  if (/^(?:subagent|subtask|agent:sub)(?::|-|$)/.test(source) || tags.some((tag) => /^(subagent|subtask)$/.test(tag))) {
    const role = source.includes(':') ? source.slice(source.indexOf(':') + 1) : undefined;
    return { lane: 'subagent', isInteractive: false, isSubagent: true, isBackground: false, ...(role ? { subagentId: role } : {}) };
  }
  const sub = extractSubagentContext(opts);
  if (sub.isSubagent) {
    return { lane: 'subagent', isInteractive: false, isSubagent: true, isBackground: false, ...(sub.subagentId ? { subagentId: sub.subagentId } : {}) };
  }
  return { lane: 'interactive', isInteractive: true, isSubagent: false, isBackground: false };
}

export function resolveQosConfig(pool, runtime = {}) {
  const enabled = (pool?.qosLanesEnabled ?? runtime?.qosLanesEnabled) === true;
  return {
    enabled,
    reservedKeysCount: clampInt(pool?.interactiveReservedKeysCount ?? runtime?.interactiveReservedKeysCount, DEFAULT_INTERACTIVE_RESERVED_KEYS, 0, 100000),
    reservedRatio: clampRatio(pool?.interactiveReservedRatio ?? runtime?.interactiveReservedRatio, DEFAULT_INTERACTIVE_RESERVED_RATIO),
    backgroundCascadeTarget: String(pool?.backgroundCascadeTarget ?? runtime?.backgroundCascadeTarget ?? '').trim(),
  };
}

export function ensureQosState(pool, now = Date.now()) {
  if (!pool.state) pool.state = {};
  let stats = pool.state.qosLaneStats;
  if (!stats || typeof stats !== 'object') {
    stats = { active: emptyLaneCounts(), requests: emptyLaneCounts(), throttled: emptyLaneCounts(), cascades: emptyLaneCounts(), lastInteractiveAt: 0 };
    pool.state.qosLaneStats = stats;
  } else {
    for (const field of ['active', 'requests', 'throttled', 'cascades']) {
      stats[field] = { ...emptyLaneCounts(), ...(stats[field] || {}) };
    }
  }
  let win = pool.state.qosLaneWindow;
  if (!win || typeof win !== 'object' || !Number.isFinite(win.start) || now - win.start >= QOS_WINDOW_MS || now < win.start) {
    win = { start: now, used: emptyLaneCounts(), tokens: emptyLaneCounts() };
    pool.state.qosLaneWindow = win;
  } else {
    win.used = { ...emptyLaneCounts(), ...(win.used || {}) };
    win.tokens = { ...emptyLaneCounts(), ...(win.tokens || {}) };
  }
  return { stats, win };
}

export function reservedKeysForPool(pool) {
  const refs = Array.isArray(pool?.refs) ? pool.refs : [];
  if (refs.length <= 1) return [];
  const { reservedKeysCount } = resolveQosConfig(pool);
  const count = Math.min(reservedKeysCount, refs.length - 1);
  return count > 0 ? refs.slice(refs.length - count) : [];
}

/**
 * Reorder or filter candidate keys for the request's QoS lane.
 * Interactive requests prefer reserved keys; background/subagent traffic avoids
 * them unless shared-burst borrowing is safe (no active/current interactive load).
 */
export function applyQosLaneSelection(attemptList, pool, options = {}) {
  const listIn = Array.isArray(attemptList) ? attemptList : [];
  const cfg = resolveQosConfig(pool, options.runtime);
  if (!cfg.enabled || !pool || listIn.length === 0) return listIn.slice();
  const laneInfo = options.lane ? { lane: options.lane } : classifyTrafficLane(options.reqOptions);
  const lane = laneInfo.lane || 'interactive';
  const reserved = new Set(reservedKeysForPool(pool));
  if (reserved.size === 0) return listIn.slice();

  let list = listIn.slice();
  if (lane === 'interactive') {
    const preferred = list.filter((ref) => reserved.has(ref));
    if (preferred.length === 0) return list;
    const rest = list.filter((ref) => !reserved.has(ref));
    list = preferred.concat(rest);
  } else {
    const nonReserved = list.filter((ref) => !reserved.has(ref));
    const reservedList = list.filter((ref) => reserved.has(ref));
    const tracker = options.concurrencyTracker;
    const now = options.now ?? Date.now();
    const { stats, win } = ensureQosState(pool, now);
    const reservedBusy = reservedList.some((ref) => (typeof tracker?.getActive === 'function' ? tracker.getActive(ref, now) : 0) > 0);
    const interactiveBusy = (stats.active.interactive ?? 0) > 0 || (win.used.interactive ?? 0) > 0 || reservedBusy;
    const sharedBurst = (pool.subagentPartitionStrategy ?? 'shared-burst') !== 'isolated';
    const allowBorrow = sharedBurst && !interactiveBusy;
    if (nonReserved.length === 0) {
      list = allowBorrow ? reservedList : [];
    } else {
      list = nonReserved.concat(allowBorrow ? reservedList : []);
    }
  }

  if (options.trace && typeof options.trace.addStep === 'function' && list[0] !== undefined && list[0] !== listIn[0]) {
    options.trace.addStep(list[0], 'PRIORITIZED', lane === 'interactive' ? 'QOS_INTERACTIVE_RESERVE' : 'QOS_LANE_SELECTION',
      `QoS lane ${lane} candidate ordering`);
  }
  return list;
}

/** Enforce the reserved quota share for non-interactive lanes within the 60s window. */
export function qosLaneQuotaCheck(pool, lane, now = Date.now(), runtime = null) {
  const cfg = resolveQosConfig(pool, runtime || {});
  if (!cfg.enabled || lane === 'interactive' || cfg.reservedRatio <= 0) return { allowed: true };
  if (!pool?.refs || pool.refs.length === 0) return { allowed: true };
  const { win } = ensureQosState(pool, now);
  const refCount = Math.max(1, pool.refs.length);
  const nonInteractiveRequests = (win.used.subagent ?? 0) + (win.used.background ?? 0);
  const nonInteractiveTokens = (win.tokens.subagent ?? 0) + (win.tokens.background ?? 0);
  const retryMs = Math.max(0, win.start + QOS_WINDOW_MS - now);

  const rpmLimit = Number(pool.rpmLimit) || 0;
  if (rpmLimit > 0) {
    const share = Math.floor(rpmLimit * refCount * (1 - cfg.reservedRatio));
    if (nonInteractiveRequests >= share) {
      return { allowed: false, reason: `QOS_BACKGROUND_REQUESTS (${nonInteractiveRequests} >= ${share})`, retryMs };
    }
  }
  const tpmLimit = Number(pool.tpmLimit) || 0;
  if (tpmLimit > 0) {
    const share = Math.floor(tpmLimit * refCount * (1 - cfg.reservedRatio));
    if (nonInteractiveTokens >= share) {
      return { allowed: false, reason: `QOS_BACKGROUND_TOKENS (${nonInteractiveTokens} >= ${share})`, retryMs };
    }
  }
  return { allowed: true };
}

export function qosLaneEnter(pool, lane, now = Date.now()) {
  if (!pool || !QOS_LANES.includes(lane)) return;
  const { stats, win } = ensureQosState(pool, now);
  stats.active[lane] = (stats.active[lane] ?? 0) + 1;
  stats.requests[lane] = (stats.requests[lane] ?? 0) + 1;
  win.used[lane] = (win.used[lane] ?? 0) + 1;
  if (lane === 'interactive') stats.lastInteractiveAt = now;
}

export function qosLaneRecordRequest(pool, lane, now = Date.now(), runtime = null) {
  if (!pool || !QOS_LANES.includes(lane)) return;
  if (!resolveQosConfig(pool, runtime || {}).enabled) return;
  const { stats, win } = ensureQosState(pool, now);
  stats.requests[lane] = (stats.requests[lane] ?? 0) + 1;
  win.used[lane] = (win.used[lane] ?? 0) + 1;
  if (lane === 'interactive') stats.lastInteractiveAt = now;
}

export function qosLaneLeave(pool, lane) {
  if (!pool?.state?.qosLaneStats || !QOS_LANES.includes(lane)) return;
  const stats = pool.state.qosLaneStats;
  stats.active[lane] = Math.max(0, (stats.active[lane] ?? 0) - 1);
}

export function qosLaneRecordTokens(pool, lane, tokens, now = Date.now()) {
  if (!pool || !QOS_LANES.includes(lane)) return;
  const n = Number(tokens);
  if (!Number.isFinite(n) || n <= 0) return;
  const { win } = ensureQosState(pool, now);
  win.tokens[lane] = (win.tokens[lane] ?? 0) + Math.floor(n);
}

export function qosLaneRecordThrottle(pool, lane) {
  if (!pool || !QOS_LANES.includes(lane)) return;
  const { stats } = ensureQosState(pool);
  stats.throttled[lane] = (stats.throttled[lane] ?? 0) + 1;
}

export function qosLaneRecordCascade(pool, lane) {
  if (!pool || !QOS_LANES.includes(lane)) return;
  const { stats } = ensureQosState(pool);
  stats.cascades[lane] = (stats.cascades[lane] ?? 0) + 1;
}

export function qosLaneSnapshot(pool, now = Date.now(), runtime = null) {
  const cfg = resolveQosConfig(pool, runtime || {});
  const { stats, win } = ensureQosState(pool, now);
  return {
    ...cfg,
    reservedKeys: reservedKeysForPool(pool),
    stats: {
      active: { ...stats.active },
      requests: { ...stats.requests },
      throttled: { ...stats.throttled },
      cascades: { ...stats.cascades },
    },
    window: { start: win.start, used: { ...win.used }, tokens: { ...win.tokens } },
  };
}

export function resetQosWindow(pool, now = Date.now()) {
  if (!pool?.state) return;
  pool.state.qosLaneWindow = { start: now, used: emptyLaneCounts(), tokens: emptyLaneCounts() };
}
