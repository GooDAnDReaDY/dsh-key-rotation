// lib/shadow-policies.js — Dry-Run (shadow) mode for budget, preemptive-yield and cascade (#677).
// Shadow evaluation records what a policy would do without changing routing or blocking requests.

export function resolveShadowPolicies(runtime = {}) {
  const raw = runtime?.shadowPolicies
  if (!raw || typeof raw !== 'object') {
    return { preemptiveYield: false, cascade: false, budgetBlock: false }
  }
  return {
    preemptiveYield: raw.preemptiveYield === true,
    cascade: raw.cascade === true,
    budgetBlock: raw.budgetBlock === true,
  }
}

const SHADOW_REASON = {
  preemptiveYield: 'SHADOW_PREEMPTIVE_YIELD',
  cascade: 'SHADOW_CASCADE',
  budgetBlock: 'SHADOW_BUDGET_HIT',
}

function bumpShadowHit(pool, kind) {
  if (!pool || !pool.state || !SHADOW_REASON[kind]) return 0
  if (!pool.state.shadowHits || typeof pool.state.shadowHits !== 'object') {
    pool.state.shadowHits = { preemptiveYield: 0, cascade: 0, budgetBlock: 0 }
  }
  const current = Number.isFinite(pool.state.shadowHits[kind]) ? pool.state.shadowHits[kind] : 0
  pool.state.shadowHits[kind] = current + 1
  return pool.state.shadowHits[kind]
}

export function recordShadowOutcome(pool, kind, ref, details, hooks = {}) {
  const reasonCode = SHADOW_REASON[kind]
  if (!reasonCode) return 0
  const count = bumpShadowHit(pool, kind)
  const target = ref || 'pool'
  if (hooks.trace && typeof hooks.trace.addStep === 'function') {
    hooks.trace.addStep(target, 'SHADOW', reasonCode, details || reasonCode)
  }
  if (typeof hooks.logWarn === 'function') {
    hooks.logWarn(`[dsh-key-rotation] shadow ${kind}: ${details || reasonCode}`)
  }
  return count
}
