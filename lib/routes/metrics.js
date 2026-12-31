import { getWebServer } from './guard.js';
// lib/ops-metrics.js — Prometheus / OpenMetrics export route (#373).
import { METRICS_PATH } from './paths.js';
import { isTrustedBridgeRequest, isKeyPaused, isKeyRevoked } from '../pool.js';
import { hasModelQuotaConfig, isModelQuotaAvailable } from '../model-quota.js';
import { qosLaneSnapshot } from '../qos-lanes.js';

/**
 * @param {object} ctx cordis context
 * @param {object} deps live dependencies from apply()
 */
export function registerMetricsRoutes(ctx, deps) {
  const { buildRuntime, poolState } = deps;

  ctx.effect(() => getWebServer(ctx).register({
    kind: 'exact',
    path: METRICS_PATH,
    handler: async (req, res, peer) => {
      if (req.method !== 'GET') {
        res.statusCode = 405;
        res.setHeader('content-type', 'text/plain');
        res.end('Method Not Allowed\n');
        return;
      }
      if (!isTrustedBridgeRequest(req, peer)) {
        res.statusCode = 403;
        res.setHeader('content-type', 'text/plain');
        res.end('Forbidden: local only\n');
        return;
      }

      const lines = [];
      const runtime = buildRuntime();
      const pools = runtime.pools ?? [];
      const now = Date.now();

      lines.push('# HELP dsh_key_rotation_pools_total Total configured provider pools');
      lines.push('# TYPE dsh_key_rotation_pools_total gauge');
      lines.push(`dsh_key_rotation_pools_total ${pools.length}`);

      lines.push('# HELP dsh_key_rotation_active_keys Number of currently active and ready keys');
      lines.push('# TYPE dsh_key_rotation_active_keys gauge');

      lines.push('# HELP dsh_key_rotation_cooldown_keys Number of keys in cooldown');
      lines.push('# TYPE dsh_key_rotation_cooldown_keys gauge');

      lines.push('# HELP dsh_key_rotation_paused_keys Number of paused keys');
      lines.push('# TYPE dsh_key_rotation_paused_keys gauge');

      lines.push('# HELP dsh_key_rotation_revoked_keys Number of permanently revoked keys');
      lines.push('# TYPE dsh_key_rotation_revoked_keys gauge');

      lines.push('# HELP dsh_key_rotation_expired_keys Number of expired keys');
      lines.push('# TYPE dsh_key_rotation_expired_keys gauge');

      lines.push('# HELP dsh_key_rotation_quota_exhausted_keys Number of keys blocked by model token quota');
      lines.push('# TYPE dsh_key_rotation_quota_exhausted_keys gauge');

      lines.push('# HELP dsh_key_rotation_proactive_switches_total Number of proactive rate-limit switches');
      lines.push('# TYPE dsh_key_rotation_proactive_switches_total counter');

      lines.push('# HELP dsh_key_rotation_cascade_switches_total Number of multi-vendor cascade switches');
      lines.push('# TYPE dsh_key_rotation_cascade_switches_total counter');

      for (const pool of pools) {
        const p = pool.base;
        const st = poolState.get(p);
        const quotaAware = hasModelQuotaConfig(pool);
        let active = 0, cooling = 0, paused = 0, revoked = 0, expired = 0, quotaExhausted = 0;
        for (const r of (pool.refs ?? [])) {
          if (isKeyRevoked(pool, r)) { revoked++; continue; }
          if (isKeyPaused(pool, r)) { paused++; continue; }
          if (pool.expiresAt?.[r] !== undefined && now >= pool.expiresAt[r]) { expired++; continue; }
          if (quotaAware && !isModelQuotaAvailable(pool, r, now)) { quotaExhausted++; continue; }
          const fu = st?.failedUntil?.get(r) ?? 0;
          if (fu > now) cooling++;
          else active++;
        }
        lines.push(`dsh_key_rotation_active_keys{provider="${p}"} ${active}`);
        lines.push(`dsh_key_rotation_cooldown_keys{provider="${p}"} ${cooling}`);
        lines.push(`dsh_key_rotation_paused_keys{provider="${p}"} ${paused}`);
        lines.push(`dsh_key_rotation_revoked_keys{provider="${p}"} ${revoked}`);
        lines.push(`dsh_key_rotation_expired_keys{provider="${p}"} ${expired}`);
        lines.push(`dsh_key_rotation_quota_exhausted_keys{provider="${p}"} ${quotaExhausted}`);
        lines.push(`dsh_key_rotation_proactive_switches_total{provider="${p}"} ${st?.proactiveSwitches ?? 0}`);
        lines.push(`dsh_key_rotation_cascade_switches_total{provider="${p}"} ${st?.cascadeCount ?? 0}`);
        const qos = qosLaneSnapshot(pool, now, runtime);
        if (qos.enabled) {
          for (const lane of ['interactive', 'subagent', 'background']) {
            lines.push(`dsh_key_rotation_qos_lane_active{provider="${p}",lane="${lane}"} ${qos.stats.active[lane] ?? 0}`);
            lines.push(`dsh_key_rotation_qos_lane_requests_total{provider="${p}",lane="${lane}"} ${qos.stats.requests[lane] ?? 0}`);
            lines.push(`dsh_key_rotation_qos_lane_throttled_total{provider="${p}",lane="${lane}"} ${qos.stats.throttled[lane] ?? 0}`);
            lines.push(`dsh_key_rotation_qos_lane_cascades_total{provider="${p}",lane="${lane}"} ${qos.stats.cascades[lane] ?? 0}`);
          }
        }
      }

      res.statusCode = 200;
      res.setHeader('content-type', 'text/plain; version=0.0.4; charset=utf-8');
      res.end(lines.join('\n') + '\n');
    }
  }), 'dsh-key-rotation: metrics');
}
