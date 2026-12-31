// lib/attribution.js — safe caller/model attribution buckets (#678).
import { extractSubagentContext } from './subagent-partitions.js';

export const MAX_ATTRIBUTION_SOURCES_PER_DAY = 32;
export const MAX_ATTRIBUTION_MODELS_PER_DAY = 64;
const DAY_MS = 86400000;

function emptyStats() {
  return {
    requests: 0,
    tokensIn: 0,
    tokensOut: 0,
    cachedTokens: 0,
    errors429: 0,
    errors5xx: 0,
    estimatedCostUsd: 0,
  };
}

const NUMERIC_FIELDS = ['requests', 'tokensIn', 'tokensOut', 'cachedTokens', 'errors429', 'errors5xx'];

/** Normalize arbitrary caller identity to an allowlisted bounded lowercase tag. */
function safeTagId(value) {
  if (typeof value !== 'string') return null;
  const s = value.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_.-]{0,31}$/.test(s)) return null;
  return s.slice(0, 32);
}

export function normalizeCallerSource(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const meta = opts.metadata && typeof opts.metadata === 'object' ? opts.metadata
    : (opts.meta && typeof opts.meta === 'object' ? opts.meta : {});
  const rawCandidate = opts.callerSource ?? opts.caller ?? opts.source ?? opts.initiator ??
    meta.callerSource ?? meta.caller ?? meta.source ?? meta.initiator;
  const raw = typeof rawCandidate === 'string' ? rawCandidate.trim().toLowerCase() : '';
  const roleCandidate = opts.subagentRole ?? meta.subagentRole;

  if (raw) {
    if (/^[=+\-@]/.test(raw)) return 'other';
    if (/^(interactive|user|chat)$/.test(raw)) return 'interactive';
    if (/^(cron|schedule|scheduler)$/.test(raw)) return 'cron';
    if (/^(background|swarm|batch|worker-pool|worker)$/.test(raw)) return 'background';
    if (/^(subagent|subtask)$/.test(raw)) return 'subagent';
    let match = raw.match(/^(?:subagent|subtask):(.+)$/);
    if (match) {
      const id = safeTagId(match[1]);
      return id ? 'subagent:' + id : 'subagent';
    }
    match = raw.match(/^(plugin|role|tool|agent):(.+)$/);
    if (match) {
      const id = safeTagId(match[2]);
      return id ? match[1] + ':' + id : 'other';
    }
    return 'other';
  }
  if (typeof roleCandidate === 'string' && roleCandidate.trim()) {
    const id = safeTagId(roleCandidate);
    if (id) return 'subagent:' + id;
  }
  const sub = extractSubagentContext(opts);
  if (sub.isSubagent) {
    const id = safeTagId(sub.subagentId);
    return id ? 'subagent:' + id : 'subagent';
  }
  return 'interactive';
}

export function normalizeModelTag(model) {
  if (typeof model !== 'string' || !model.trim()) return 'unknown';
  const clean = model.trim().toLowerCase().replace(/[^a-z0-9_.:/-]+/g, '_').slice(0, 80);
  return clean || 'unknown';
}

function ensureMap(state, field) {
  if (!(state[field] instanceof Map)) state[field] = new Map();
  return state[field];
}

function countSourcesForDay(attributionDays, dayIso) {
  let count = 0;
  for (const dayMap of attributionDays.values()) {
    if (dayMap instanceof Map && dayMap.has(dayIso)) count++;
  }
  return count;
}

function ensureDayStat(map, key, dayIso) {
  if (!(map instanceof Map)) map = new Map();
  let dayMap = map.get(key);
  if (!(dayMap instanceof Map)) dayMap = new Map();
  let stat = dayMap.get(dayIso);
  if (!stat || typeof stat !== 'object') stat = emptyStats();
  dayMap.set(dayIso, stat);
  map.set(key, dayMap);
  return { dayMap, stat };
}

function isMapLike(value) {
  return value instanceof Map || (value && typeof value === 'object' && !Array.isArray(value));
}

/**
 * Record request attribution for a source and model day bucket.
 * Enforces a hard cardinality cap per day; overflow and invalid tags go to 'other'.
 */
export function recordAttribution(pool, { source, model, now = Date.now(), requests = 0, tokensIn = 0, tokensOut = 0, cachedTokens = 0, errors429 = 0, errors5xx = 0, estimatedCostUsd = 0 } = {}) {
  if (!pool || !pool.state) return;
  const state = pool.state;
  const dayIso = new Date(now).toISOString().slice(0, 10);
  const attributionDays = ensureMap(state, 'attributionDays');
  let tag = normalizeCallerSource({ callerSource: source });
  const existingForDay = attributionDays.get(tag) instanceof Map && attributionDays.get(tag).has(dayIso);
  if (!existingForDay && tag !== 'other' && countSourcesForDay(attributionDays, dayIso) >= MAX_ATTRIBUTION_SOURCES_PER_DAY - 1) {
    tag = 'other';
  }
  const target = ensureDayStat(attributionDays, tag, dayIso);
  attributionDays.set(tag, target.dayMap);
  const stat = target.stat;
  stat.requests += Math.max(0, Math.floor(Number(requests) || 0));
  stat.tokensIn += Math.max(0, Math.floor(Number(tokensIn) || 0));
  stat.tokensOut += Math.max(0, Math.floor(Number(tokensOut) || 0));
  stat.cachedTokens += Math.max(0, Math.floor(Number(cachedTokens) || 0));
  stat.errors429 += Math.max(0, Math.floor(Number(errors429) || 0));
  stat.errors5xx += Math.max(0, Math.floor(Number(errors5xx) || 0));
  const cost = Number(estimatedCostUsd);
  if (Number.isFinite(cost) && cost > 0) stat.estimatedCostUsd += cost;

  if (model) {
    const modelDays = ensureMap(state, 'modelDays');
    let modelKey = normalizeModelTag(model);
    const modelExisting = modelDays.get(modelKey) instanceof Map && modelDays.get(modelKey).has(dayIso);
    if (!modelExisting && modelKey !== 'other' && countSourcesForDay(modelDays, dayIso) >= MAX_ATTRIBUTION_MODELS_PER_DAY - 1) {
      modelKey = 'other';
    }
    const mTarget = ensureDayStat(modelDays, modelKey, dayIso);
    modelDays.set(modelKey, mTarget.dayMap);
    mTarget.stat.requests += Math.max(0, Math.floor(Number(requests) || 0));
    mTarget.stat.tokensIn += Math.max(0, Math.floor(Number(tokensIn) || 0));
    mTarget.stat.tokensOut += Math.max(0, Math.floor(Number(tokensOut) || 0));
    mTarget.stat.cachedTokens += Math.max(0, Math.floor(Number(cachedTokens) || 0));
    mTarget.stat.errors429 += Math.max(0, Math.floor(Number(errors429) || 0));
    mTarget.stat.errors5xx += Math.max(0, Math.floor(Number(errors5xx) || 0));
    if (Number.isFinite(cost) && cost > 0) mTarget.stat.estimatedCostUsd += cost;
  }
}

export function recordAttributionError(pool, options, model, code, now = Date.now()) {
  if (!pool || !pool.state) return;
  const c = String(code ?? '').toUpperCase();
  const errors429 = c === '429' || c.includes('RATE_LIMIT') || c.includes('QUOTA') ? 1 : 0;
  const errors5xx = /^5\d\d$/.test(c) || c.includes('SERVER') || c.includes('TIMEOUT') || c.includes('TRANSPORT') ? 1 : 0;
  if (!errors429 && !errors5xx) return;
  recordAttribution(pool, { source: normalizeCallerSource(options), model, now, requests: 1, errors429, errors5xx });
}

function dayKeys(days, now) {
  const n = Math.max(1, Math.min(90, Math.floor(Number(days) || 7)));
  const out = [];
  for (let i = 0; i < n; i++) out.push(new Date(now - i * DAY_MS).toISOString().slice(0, 10));
  return out;
}

function sumMapForDays(map, keys, includeKey = true) {
  const rows = [];
  if (!isMapLike(map)) return rows;
  const entries = map instanceof Map ? map.entries() : Object.entries(map);
  for (const [key, dayMap] of entries) {
    if (!isMapLike(dayMap)) continue;
    const totals = emptyStats();
    const dayEntries = dayMap instanceof Map ? dayMap.entries() : Object.entries(dayMap);
    for (const [day, stat] of dayEntries) {
      if (!keys.includes(day) || !stat || typeof stat !== 'object') continue;
      for (const field of NUMERIC_FIELDS) totals[field] += Math.max(0, Number(stat[field]) || 0);
      totals.estimatedCostUsd += Math.max(0, Number(stat.estimatedCostUsd) || 0);
    }
    if (totals.requests || totals.tokensIn || totals.tokensOut || totals.cachedTokens || totals.errors429 || totals.errors5xx || totals.estimatedCostUsd) {
      rows.push({ ...(includeKey ? { key } : {}), ...totals, estimatedCostUsd: Math.round(totals.estimatedCostUsd * 100) / 100 });
    }
  }
  return rows;
}

export function attributionRows(pool, days = 7, now = Date.now(), groupBy = 'source') {
  const keys = dayKeys(days, now);
  if (!pool?.state) return [];
  if (groupBy === 'model') {
    return sumMapForDays(pool.state.modelDays, keys).map((r) => {
      const { key, ...rest } = r;
      return { model: key, ...rest };
    });
  }
  return sumMapForDays(pool.state.attributionDays, keys).map((r) => {
    const { key, ...rest } = r;
    return { source: key, ...rest };
  });
}

export function attributionSummary(pool, days = 7, now = Date.now()) {
  const keys = dayKeys(days, now);
  const rows = sumMapForDays(pool?.state?.attributionDays, keys, false);
  const totals = emptyStats();
  for (const row of rows) {
    for (const field of NUMERIC_FIELDS) totals[field] += row[field];
    totals.estimatedCostUsd += row.estimatedCostUsd;
  }
  totals.estimatedCostUsd = Math.round(totals.estimatedCostUsd * 100) / 100;
  return totals;
}

export function csvSafeCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@]/.test(s.trimStart())) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function attributionCsv(rows, groupBy = 'source') {
  const keyCol = groupBy === 'provider' ? 'provider' : (groupBy === 'model' ? 'model' : 'source');
  const head = [keyCol, 'requests', 'tokensIn', 'tokensOut', 'cachedTokens', 'errors429', 'errors5xx', 'estimatedCostUsd'];
  const lines = [head.join(',')];
  for (const r of rows) {
    lines.push([
      csvSafeCell(r[keyCol] ?? r.source ?? r.model ?? r.provider),
      r.requests || 0,
      r.tokensIn || 0,
      r.tokensOut || 0,
      r.cachedTokens || 0,
      r.errors429 || 0,
      r.errors5xx || 0,
      typeof r.estimatedCostUsd === 'number' ? Math.round(r.estimatedCostUsd * 100) / 100 : 0,
    ].join(','));
  }
  return lines.join('\n');
}

export { emptyStats as emptyAttributionStats };
