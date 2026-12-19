import { getWebServer } from './guard.js';
// lib/ops-test.js — sandbox test + sandbox cache routes (#312 split from routes-ops.js).
import {
  json,
  readJson,
} from '../http-bridge.js';
import {
  isTrustedBridgeRequest,
  isValidRef,
  keyTail,
  envValue,
} from '../pool.js';
import { bestEffort } from '../best-effort.js';
import {
  TEST_PATH,
  SANDBOX_CACHE_PATH,
  TEST_MATRIX_PATH,
} from './paths.js';
import { decryptSecret } from '../crypto-storage.js';

/**
 * @param {object} ctx cordis context
 * @param {object} deps live dependencies from apply()
 */
export function registerTestRoutes(ctx, deps) {
  const {
    lastTestCache,
    ensureSandboxRunner,
    poolState,
  } = deps;

// ── test route: dry-run a single key without rotation ──
ctx.effect(() => getWebServer(ctx).register({
  kind: 'exact',
  path: TEST_PATH,
  handler: async (req, res, peer) => {
    if (req.method !== 'POST') { json(res, 405, { error: { code: 'method', message: 'POST only' } }); return; }
    if (!isTrustedBridgeRequest(req, peer)) { json(res, 403, { error: { code: 'forbidden', message: 'dsh-key-rotation: test is local-only' } }); return; }
    let body; try { body = await readJson(req); } catch (e) { json(res, 400, { error: { code: 'bad-request', message: String(e?.message ?? e) } }); return; }
    const ref = typeof body?.ref === 'string' ? body.ref.trim() : '';
    if (!isValidRef(ref)) { json(res, 400, { error: { code: 'bad-ref', message: 'dsh-key-rotation: ref must be an environment variable name' } }); return; }
    // Optional value for pre-save validation (issue #118)
    const testValue = typeof body?.value === 'string' && body.value.length > 0 ? body.value : undefined;
    const probe = body?.probe === 'models' || body?.probe === 'chat' ? body.probe : undefined;
    const base = ctx.get('credentials');
    try {
      let hit = await (base?.__dshKeyRotationOriginalResolve ?? base?.resolve)?.call(base, ref);
      let present = Boolean(hit && typeof hit.value === 'string' && hit.value.length > 0);
      const rawValue = testValue || hit?.value;
      if (typeof rawValue === 'string' && rawValue.startsWith('enc:v1:')) {
        const decrypted = decryptSecret(rawValue);
        if (!decrypted || decrypted === rawValue || decrypted.startsWith('enc:v1:')) {
          json(res, 200, { ok: false, ref, code: 'decryption-failed', message: 'dsh-key-rotation: failed to decrypt credential (missing or invalid DSH_KEY_SECRET)' });
          return;
        }
      }
      const effectiveValue = rawValue ? decryptSecret(rawValue) : rawValue;
      const valid = present ? Boolean(effectiveValue && typeof effectiveValue === 'string' && effectiveValue.length > 0) : Boolean(testValue);
      const tail = valid ? keyTail(effectiveValue) : '';
      let source = null;
      await bestEffort('credentials.describe', async () => { const d = await base?.describe?.(ref); source = d?.source ?? null; }, ctx.logger);
      if (!present && !testValue) { json(res, 200, { ok: false, ref, code: 'no-credential', message: 'no such credential' }); return; }
      if (!present && testValue) { source = 'pre-save'; }
      else if (!present) {
        const ev = envValue(ref);
        if (ev !== undefined) { present = true; json(res, 200, { ok: true, ref, tail: keyTail(ev), source: 'env' }); return; }
      }
      // sandbox probe (models is free; chat is hook-only, see sandbox.js)
      if (probe) {
        const keyForProbe = effectiveValue;
        const runner = ensureSandboxRunner(ctx);
        const result = probe === 'chat' ? await runner.probeChat(ref, keyForProbe) : await runner.probeModels(ref, keyForProbe);
        const cached = { ...result, at: Date.now() };
        lastTestCache.set(ref, cached);
        if (cached.ok) {
          for (const st of poolState.values()) {
            st.failedUntil?.delete(ref);
            st.failCounts?.delete(ref);
            st.authFailCounts?.delete(ref);
            st.brokenUntil?.delete(ref);
            st.revokedRefs?.delete(ref);
            if (st.pausedRefs instanceof Set) st.pausedRefs.delete(ref);
            else if (Array.isArray(st.pausedRefs)) {
              const pIdx = st.pausedRefs.indexOf(ref);
              if (pIdx >= 0) st.pausedRefs.splice(pIdx, 1);
            }
            st.pauseReasons?.delete(ref);
            if (Array.isArray(cached.models) && cached.models.length > 0) {
              if (!st.modelCapabilities) st.modelCapabilities = new Map();
              st.modelCapabilities.set(ref, new Set(cached.models));
            }
          }
        }
        json(res, 200, { ok: cached.ok, ref, tail, source, probe, code: cached.code, latencyMs: cached.latencyMs, modelsCount: cached.modelsCount, models: cached.models ?? [] });
        return;
      }
      json(res, 200, { ok: true, ref, tail, source });
    } catch (e) {
      json(res, 200, { ok: false, ref, code: 'error', message: String(e?.message ?? e) });
    }
  },
}), 'dsh-key-rotation: test route');

// Intercept the llm/stream waterfall: rotate any request whose provider maps
// to a configured key pool; pass everything else (and internal dispatches)
// straight through.
// Read-only cache snapshot for clients (badge polling).

ctx.effect(() => getWebServer(ctx).register({
  kind: 'exact',
  path: SANDBOX_CACHE_PATH,
  handler: (req, res, peer) => {
    if (req.method !== 'GET') { json(res, 405, { error: { code: 'method', message: 'GET only' } }); return; }
    if (!isTrustedBridgeRequest(req, peer)) { json(res, 403, { error: { code: 'forbidden', message: 'dsh-key-rotation: cache is local-only' } }); return; }
    const cacheSnap = typeof lastTestCache?.snapshot === 'function'
      ? lastTestCache.snapshot()
      : (lastTestCache instanceof Map ? Object.fromEntries(lastTestCache) : (lastTestCache ?? {}));
    json(res, 200, cacheSnap);
  },
}), 'dsh-key-rotation: sandbox cache');



// #199 webhook-action: interactive webhook buttons call back here.
// Auth: bearer token from Config (external services like Telegram/Discord
// cannot be same-origin, so a shared secret is the gate).

// ── test matrix route: batch probe all configured keys (#490) ──
ctx.effect(() => getWebServer(ctx).register({
  kind: 'exact',
  path: TEST_MATRIX_PATH,
  handler: async (req, res, peer) => {
    if (req.method !== 'GET' && req.method !== 'POST') {
      json(res, 405, { error: { code: 'method', message: 'GET or POST only' } });
      return;
    }
    if (!isTrustedBridgeRequest(req, peer)) {
      json(res, 403, { error: { code: 'forbidden', message: 'dsh-key-rotation: test-matrix is local-only' } });
      return;
    }
    const base = ctx.get('credentials');
    const runner = ensureSandboxRunner(ctx);
    const runtime = deps.buildRuntime?.() ?? {};
    const pools = runtime.pools || [];

    const keyItems = [];
    const seen = new Set();
    for (const p of pools) {
      const pName = p.provider ?? p.base ?? 'unknown';
      for (const ref of (p.refs || [])) {
        const id = `${pName}:${ref}`;
        if (!seen.has(id)) {
          seen.add(id);
          keyItems.push({ provider: pName, ref });
        }
      }
    }

    const CONCURRENCY = 5;
    const results = [];
    let idx = 0;

    async function worker() {
      while (idx < keyItems.length) {
        const item = keyItems[idx++];
        if (!item) break;
        const { provider, ref } = item;
        try {
          let hit = await (base?.__dshKeyRotationOriginalResolve ?? base?.resolve)?.call(base, ref);
          let rawValue = hit?.value;
          if (!rawValue) {
            const ev = envValue(ref);
            if (ev !== undefined) rawValue = ev;
          }
          if (typeof rawValue === 'string' && rawValue.startsWith('enc:v1:')) {
            const dec = decryptSecret(rawValue);
            if (!dec || dec === rawValue || dec.startsWith('enc:v1:')) {
              results.push({ provider, ref, keyTail: '', ok: false, code: 'decryption-failed', message: 'failed to decrypt credential', latencyMs: 0 });
              continue;
            }
            rawValue = dec;
          }
          let effectiveValue = rawValue;
          const tail = effectiveValue ? keyTail(effectiveValue) : '';
          if (!effectiveValue) {
            results.push({ provider, ref, keyTail: tail, ok: false, code: 'no-credential', latencyMs: 0 });
            continue;
          }
          const probeRes = await runner.probeModels(ref, effectiveValue);
          const cached = { ...probeRes, at: Date.now() };
          lastTestCache.set(ref, cached);
          if (cached.ok) {
            for (const st of poolState.values()) {
              st.failedUntil?.delete(ref);
              st.failCounts?.delete(ref);
              st.authFailCounts?.delete(ref);
              st.brokenUntil?.delete(ref);
              st.revokedRefs?.delete(ref);
              if (st.pausedRefs instanceof Set) st.pausedRefs.delete(ref);
              else if (Array.isArray(st.pausedRefs)) {
                const pIdx = st.pausedRefs.indexOf(ref);
                if (pIdx >= 0) st.pausedRefs.splice(pIdx, 1);
              }
              st.pauseReasons?.delete(ref);
              if (Array.isArray(cached.models) && cached.models.length > 0) {
                if (!st.modelCapabilities) st.modelCapabilities = new Map();
                st.modelCapabilities.set(ref, new Set(cached.models));
              }
            }
          }
          results.push({
            provider,
            ref,
            keyTail: tail,
            ok: cached.ok,
            code: cached.code,
            latencyMs: cached.latencyMs,
            modelsCount: cached.modelsCount,
            models: cached.models ?? [],
          });
        } catch (err) {
          results.push({
            provider,
            ref,
            keyTail: '',
            ok: false,
            code: 'error',
            error: String(err?.message ?? err),
            latencyMs: 0,
          });
        }
      }
    }

    const workers = [];
    for (let i = 0; i < Math.min(CONCURRENCY, keyItems.length); i++) {
      workers.push(worker());
    }
    await Promise.all(workers);

    const total = results.length;
    const healthy = results.filter((r) => r.ok).length;
    const failed = total - healthy;

    json(res, 200, {
      ok: true,
      at: Date.now(),
      total,
      healthy,
      failed,
      results,
    });
  },
}), 'dsh-key-rotation: test matrix route');

}
