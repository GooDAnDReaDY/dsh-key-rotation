/** Run a non-critical side effect; never throw. Logs at debug when a logger is provided. */
export function bestEffort(label, fn, logger) {
  const log = (err) => {
    try {
      logger?.debug?.(`dsh-key-rotation: best-effort ${label}`, err);
    } catch (err) { if (err) { /* best-effort */ }
      /* logger itself must not throw */
    }
  };
  try {
    const result = fn();
    if (result && typeof result.then === 'function') {
      return result.then(
        (value) => value,
        (err) => {
          log(err);
          return undefined;
        },
      );
    }
    return result;
  } catch (err) {
    log(err);
    return undefined;
  }
}

export function noteSuppressed(label, error) {
  if (process.env.DSH_KEY_ROTATION_DEBUG !== '1') return;
  process.stderr.write('[dsh-key-rotation] ' + label + ': ' + String(error?.message || error) + '\n');
}
