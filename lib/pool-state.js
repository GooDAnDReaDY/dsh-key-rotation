// Shared runtime shape for fresh and persisted pools. Hydrate in place so cached
// runtime pools, persistence and timers continue to observe the same object.
import { KeyStateMachine } from './key-state-machine.js';

const MAP_FIELDS = [
  'failedUntil', 'failCounts', 'authFailCounts', 'brokenUntil', 'costPerKey',
  'lastUsedAt', 'usageCounts', 'byModel', 'usageDays', 'quotaWindows', 'costDays',
  'tokenUsage', 'rpmWindows', 'tpmWindows', 'sessionSticky', 'modelCapabilities', 'pauseReasons', 'detectedLimits', 'balances', 'resetReasons', 'headerResetTimes', 'keyOutcomes',
  'attributionDays', 'modelDays', 'keyAddedAt', 'lastCanaryAt',
];

const SET_FIELDS = ['pausedRefs', 'revokedRefs'];
// Ephemeral telemetry must not count as pool activity, otherwise a single
// TTFT/stall sample before async restore cancels persisted state restoration.
const EPHEMERAL_MAP_FIELDS = new Set(['keyOutcomes', 'keyAddedAt', 'lastCanaryAt']);

export function initializePoolState(state = {}) {
  for (const key of MAP_FIELDS) {
    if (!(state[key] instanceof Map)) state[key] = new Map();
  }
  for (const key of SET_FIELDS) {
    if (!(state[key] instanceof Set)) state[key] = new Set(Array.isArray(state[key]) ? state[key] : []);
  }
  if (!Array.isArray(state.events)) state.events = [];
  if (!state.shadowHits || typeof state.shadowHits !== 'object') {
    state.shadowHits = { preemptiveYield: 0, cascade: 0, budgetBlock: 0 };
  }
  if (!state.qosLaneStats || typeof state.qosLaneStats !== 'object') {
    state.qosLaneStats = {
      active: { interactive: 0, subagent: 0, background: 0 },
      requests: { interactive: 0, subagent: 0, background: 0 },
      throttled: { interactive: 0, subagent: 0, background: 0 },
      cascades: { interactive: 0, subagent: 0, background: 0 },
      lastInteractiveAt: 0,
    };
  }
  if (!state.qosLaneWindow || typeof state.qosLaneWindow !== 'object') {
    state.qosLaneWindow = {
      start: 0,
      used: { interactive: 0, subagent: 0, background: 0 },
      tokens: { interactive: 0, subagent: 0, background: 0 },
    };
  }
  if (!Number.isSafeInteger(state.pointer) || state.pointer < 0) state.pointer = 0;
  if (typeof state.lastUsed !== 'string') state.lastUsed = null;
  if (!state.keyStateMachine) state.keyStateMachine = new KeyStateMachine();
  return state;
}

// Startup disk I/O can finish after requests have already used a pool. In that
// case the live state wins: replaying an older cooldown/cursor can undo success.
export function hasPoolActivity(state) {
  return state.pointer !== 0 || state.lastUsed !== null || state.events.length > 0 ||
    MAP_FIELDS.some((key) => !EPHEMERAL_MAP_FIELDS.has(key) && state[key].size > 0) ||
    (state.lastSuccessAt?.size ?? 0) > 0 ||
    (state.pausedRefs?.size ?? 0) > 0 ||
    (state.revokedRefs?.size ?? 0) > 0;
}
