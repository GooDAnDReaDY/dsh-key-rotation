// lib/adaptive-latency.js — TTFT/stall aware adaptive key ordering (#672).
// Pure module: per-key streaming outcome telemetry, decayed penalty metrics and order helper.

const DEFAULT_TTFT_DEGRADE_THRESHOLD_MS = 3000
const DEFAULT_ADAPTIVE_MIN_SAMPLES = 3
const DEFAULT_ADAPTIVE_WINDOW_MS = 900000
const DEFAULT_STALL_PENALTY_WEIGHT = 1
const MAX_OUTCOMES_PER_KEY = 100

function positiveNumber(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function positiveInt(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback
}

function ensureOutcomes(pool) {
  if (!pool || !pool.state) return null
  if (!(pool.state.keyOutcomes instanceof Map)) pool.state.keyOutcomes = new Map()
  return pool.state.keyOutcomes
}

function pushOutcome(pool, ref, outcome) {
  if (!pool || !ref) return
  const outcomes = ensureOutcomes(pool)
  if (!outcomes) return
  const list = outcomes.get(ref)
  const next = Array.isArray(list) ? list : []
  next.push(outcome)
  if (next.length > MAX_OUTCOMES_PER_KEY) next.shift()
  outcomes.set(ref, next)
}

export function recordKeyTtft(pool, ref, ttftMs, at = Date.now()) {
  if (!Number.isFinite(ttftMs) || ttftMs < 0) return
  pushOutcome(pool, ref, { at, ttftMs: Math.round(ttftMs), stall: false })
}

export function recordKeyStall(pool, ref, at = Date.now()) {
  pushOutcome(pool, ref, { at, ttftMs: null, stall: true })
}

export function computeKeyAdaptiveMetrics(pool, ref, options = {}) {
  const now = typeof options.now === 'function'
    ? options.now()
    : (typeof options.now === 'number' ? options.now : Date.now())
  const windowMs = positiveNumber(options.windowMs ?? pool?.adaptiveLatencyWindowMs, DEFAULT_ADAPTIVE_WINDOW_MS)
  const minSamples = positiveInt(options.minSamples ?? pool?.adaptiveLatencyMinSamples, DEFAULT_ADAPTIVE_MIN_SAMPLES)
  const thresholdMs = positiveNumber(options.thresholdMs ?? pool?.ttftDegradeThresholdMs, DEFAULT_TTFT_DEGRADE_THRESHOLD_MS)
  const stallWeight = Number.isFinite(options.stallPenaltyWeight)
    ? options.stallPenaltyWeight
    : (typeof pool?.stallPenaltyWeight === 'number' ? pool.stallPenaltyWeight : DEFAULT_STALL_PENALTY_WEIGHT)

  const empty = { samples: 0, ttftSamples: 0, ttftEwmaMs: null, stallRate: 0, stallCount: 0, penalized: false, penaltyScore: 0, reason: null }
  const list = pool?.state?.keyOutcomes?.get?.(ref)
  if (!Array.isArray(list) || list.length === 0) return empty

  const cutoff = now - windowMs
  const recent = list.filter((s) => s && typeof s.at === 'number' && s.at >= cutoff)
  if (recent.length === 0) return empty

  let stalls = 0
  let ttftSamples = 0
  let ewma = null
  for (const sample of recent) {
    if (sample.stall) { stalls += 1; continue }
    if (Number.isFinite(sample.ttftMs)) {
      ttftSamples += 1
      ewma = ewma === null ? sample.ttftMs : (0.3 * sample.ttftMs + 0.7 * ewma)
    }
  }
  const ttftEwmaMs = ewma === null ? null : Math.round(ewma)
  const stallRate = stalls / recent.length
  const ttftSlow = ttftSamples >= minSamples && ttftEwmaMs !== null && ttftEwmaMs > thresholdMs
  const stallPenalized = stalls >= minSamples && stallWeight > 0

  const reasons = []
  if (ttftSlow) reasons.push(`HIGH_TTFT (${ttftEwmaMs}ms > ${thresholdMs}ms)`)
  if (stallPenalized) reasons.push(`STALL_RATE (${Math.round(stallRate * 100)}%)`)
  const penalized = ttftSlow || stallPenalized
  let penaltyScore = 0
  if (ttftSlow) penaltyScore += (ttftEwmaMs - thresholdMs) / thresholdMs
  if (stallPenalized) penaltyScore += stallRate * stallWeight

  return {
    samples: recent.length,
    ttftSamples,
    ttftEwmaMs,
    stallRate,
    stallCount: stalls,
    penalized,
    penaltyScore,
    reason: penalized ? reasons.join(' + ') : null,
  }
}

/**
 * Reorder candidates so penalized (slow/stalling) keys move behind healthy ones.
 * Order is unchanged when adaptive routing is disabled or no key is penalized.
 */
export function adaptiveLatencyOrder(refs, deps = {}) {
  const pool = deps.pool
  if (!pool || !Array.isArray(refs) || refs.length <= 1) return (refs ?? []).slice()
  const enabled = deps.adaptiveLatencyRouting !== undefined
    ? deps.adaptiveLatencyRouting === true
    : pool.adaptiveLatencyRouting === true
  if (!enabled) return refs.slice()

  const now = typeof deps.now === 'function' ? deps.now() : (Number.isFinite(deps.now) ? deps.now : Date.now())
  const options = {
    now,
    windowMs: deps.adaptiveLatencyWindowMs ?? pool.adaptiveLatencyWindowMs,
    minSamples: deps.adaptiveLatencyMinSamples ?? pool.adaptiveLatencyMinSamples,
    thresholdMs: deps.ttftDegradeThresholdMs ?? pool.ttftDegradeThresholdMs,
    stallPenaltyWeight: deps.stallPenaltyWeight ?? pool.stallPenaltyWeight,
  }
  const healthy = []
  const penalized = []
  for (const ref of refs) {
    const metrics = computeKeyAdaptiveMetrics(pool, ref, options)
    if (!metrics.penalized) { healthy.push(ref); continue }
    penalized.push({ ref, metrics })
    if (deps.trace && typeof deps.trace.addStep === 'function') {
      deps.trace.addStep(ref, 'DEPRIORITIZED', 'ADAPTIVE_LATENCY', metrics.reason || 'adaptive latency penalty')
    }
  }
  if (penalized.length === 0) return refs.slice()
  penalized.sort((a, b) => a.metrics.penaltyScore - b.metrics.penaltyScore)
  return healthy.concat(penalized.map((item) => item.ref))
}
