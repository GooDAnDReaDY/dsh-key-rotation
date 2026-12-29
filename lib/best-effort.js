/** Run a non-critical side effect; never throw. Logs at debug when a logger is provided. */
let logging = false

function redactSuppressed(error) {
  const raw = typeof error === 'string' ? error : String(error?.message || error || '')
  return raw
    .replace(/\b(?:token|api[_-]?key|apikey|secret|password)\s*[=:]\s*[^\s&]+/gi, '[REDACTED_SECRET]')
    .replace(/\b(?:sk-|pk-|rk-|ghp_|gho_|ghu_|ghs_|github_pat_)[A-Za-z0-9_.\-]{8,}/gi, '[REDACTED_SECRET]')
    .replace(/\bBearer\s+[A-Za-z0-9_.\-]{6,}/gi, 'Bearer [REDACTED_SECRET]')
    .replace(/([?&](?:token|key|api_key|secret|password)=)[^&\s]+/gi, '$1[REDACTED]')
    .slice(0, 300)
}

export function bestEffort(label, fn, logger) {
  const log = (err) => {
    if (logging) return
    logging = true
    try {
      logger?.debug?.(`dsh-key-rotation: best-effort ${label}: ${redactSuppressed(err)}`)
    } catch (logErr) {
      return
    } finally {
      logging = false
    }
  }
  try {
    const result = fn()
    if (result && typeof result.then === 'function') {
      return result.then(
        (value) => value,
        (err) => {
          log(err)
          return undefined
        },
      )
    }
    return result
  } catch (err) {
    log(err)
    return undefined
  }
}

export function noteSuppressed(label, error) {
  if (process.env.DSH_KEY_ROTATION_DEBUG !== '1') return
  try {
    process.stderr.write('[dsh-key-rotation] ' + label + ': ' + redactSuppressed(error) + '\n')
  } catch (writeErr) {
    return
  }
}
