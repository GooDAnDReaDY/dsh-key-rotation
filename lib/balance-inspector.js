// lib/balance-inspector.js — upstream balance inspector and credit tracking (#495).
import { decryptSecret } from './crypto-storage.js';
import { safeFetchJson } from './safe-fetch.js';

function makeSignal(timeoutMs, external) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  const signal = external && typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function'
    ? AbortSignal.any([external, ac.signal])
    : (external ?? ac.signal);
  return { signal, clear: () => clearTimeout(timer) };
}

async function fetchBalanceJson(url, apiKey, options, timeoutMs) {
  const customFetch = typeof options.fetchImpl === 'function';
  const lookupImpl = options.lookupImpl ?? (customFetch ? async () => [{ address: '93.184.216.34', family: 4 }] : undefined);
  const { signal, clear } = makeSignal(timeoutMs, options.signal);
  try {
    return await safeFetchJson(url, {
      fetchImpl: options.fetchImpl,
      lookupImpl,
      signal,
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        Accept: 'application/json',
      },
    });
  } finally {
    clear();
  }
}

function failure(err) {
  const status = Number.isFinite(Number(err?.status)) ? Number(err.status) : undefined;
  return { ok: false, ...(status ? { status } : {}), error: String(err?.message || err) };
}

/**
 * Inspect upstream balance and credits for a provider API key.
 * @param {string} provider Provider identifier (e.g., 'deepseek', 'siliconflow', 'openrouter', 'openai')
 * @param {string} apiKey Raw API key
 * @param {object} [options]
 * @returns {Promise<{ ok: boolean, total?: number, currency?: string, isAvailable?: boolean, error?: string }>}
 */
export async function checkProviderBalance(provider, apiKey, options = {}) {
  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0 ? options.timeoutMs : 6000;
  const prov = String(provider || '').toLowerCase().trim();

  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return { ok: false, error: 'missing api key' };
  }

  if (prov.includes('deepseek')) {
    try {
      const data = await fetchBalanceJson('https://api.deepseek.com/user/balance', apiKey, options, timeoutMs);
      const info = data?.balance_infos?.[0];
      const total = info ? parseFloat(info.total_balance) : 0;
      const currency = info?.currency || 'CNY';
      const isAvailable = Boolean(data?.is_available && (Number.isNaN(total) || total > 0));
      return {
        ok: true,
        provider: 'deepseek',
        total: Number.isFinite(total) ? total : 0,
        currency,
        isAvailable,
        granted: parseFloat(info?.granted_balance || 0),
        toppedUp: parseFloat(info?.topped_up_balance || 0),
      };
    } catch (err) {
      return failure(err);
    }
  }

  if (prov.includes('siliconflow')) {
    try {
      const json = await fetchBalanceJson('https://api.siliconflow.cn/v1/user/info', apiKey, options, timeoutMs);
      const total = json?.data?.totalBalance !== undefined
        ? parseFloat(json.data.totalBalance)
        : (json?.data?.balance !== undefined ? parseFloat(json.data.balance) : 0);
      const isAvailable = Number.isFinite(total) ? total > 0 : true;
      return {
        ok: true,
        provider: 'siliconflow',
        total: Number.isFinite(total) ? total : 0,
        currency: 'CNY',
        isAvailable,
      };
    } catch (err) {
      return failure(err);
    }
  }

  if (prov.includes('openrouter')) {
    try {
      const json = await fetchBalanceJson('https://openrouter.ai/api/v1/auth/key', apiKey, options, timeoutMs);
      const limit = json?.data?.limit;
      const usage = json?.data?.usage ?? 0;
      const total = limit != null ? Math.max(0, limit - usage) : null;
      return {
        ok: true,
        provider: 'openrouter',
        total: total != null ? total : 999,
        currency: 'USD',
        isAvailable: total == null || total > 0,
      };
    } catch (err) {
      return failure(err);
    }
  }

  if (prov.includes('openai')) {
    try {
      const data = await fetchBalanceJson('https://api.openai.com/v1/dashboard/billing/credit_grants', apiKey, options, timeoutMs);
      const total = parseFloat(data?.total_available ?? 0);
      return {
        ok: true,
        provider: 'openai',
        total: Number.isFinite(total) ? total : 0,
        currency: 'USD',
        isAvailable: total > 0,
      };
    } catch (err) {
      return failure(err);
    }
  }

  return { ok: false, error: `Provider '${provider}' does not support balance inspection` };
}

/**
 * Resolve credential and inspect balance for a given ref.
 */
export async function inspectBalanceForRef(ctx, ref, provider, { testValue, fetchImpl, timeoutMs, lookupImpl, signal } = {}) {
  const base = ctx.get('credentials');
  let hit = await (base?.__dshKeyRotationOriginalResolve ?? base?.resolve)?.call(base, ref);
  let rawValue = testValue || hit?.value;
  if (!rawValue && process.env[ref]) rawValue = process.env[ref];
  if (typeof rawValue === 'string' && rawValue.startsWith('enc:v1:')) {
    try {
      const dec = decryptSecret(rawValue);
      if (!dec || dec === rawValue || dec.startsWith('enc:v1:')) {
        return { ok: false, error: 'failed to decrypt credential: missing or invalid DSH_KEY_SECRET' };
      }
      rawValue = dec;
    } catch (err) {
      return { ok: false, error: `failed to decrypt credential: ${err.message}` };
    }
  }
  if (!rawValue) return { ok: false, error: 'no credential' };
  return checkProviderBalance(provider, rawValue, { fetchImpl, timeoutMs, lookupImpl, signal });
}
