# 📦 @goodandready/dsh-key-rotation

<div align="center">

<h3>Enterprise-Grade Transparent API Key Rotation, Rate-Limit Pre-emption & Failover Cascade for DeepSeek Harness</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/@goodandready/dsh-key-rotation"><img src="https://img.shields.io/npm/v/@goodandready/dsh-key-rotation.svg?style=for-the-badge&color=6366f1&labelColor=1e1b4b" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/GooDAnDReaDY/dsh-key-rotation.svg?style=for-the-badge&color=10b981&labelColor=064e3b" alt="license"></a>
  <a href="https://github.com/topics/dsh-plugin"><img src="https://img.shields.io/badge/DSH-Plugin-8b5cf6.svg?style=for-the-badge&labelColor=2e1065" alt="DSH Plugin"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-18%2B-f59e0b.svg?style=for-the-badge&labelColor=451a03" alt="Node version"></a>
</p>

<!-- Showcase Link -->
<p align="center">
  <a href="https://goodandready.app/"><img src="https://img.shields.io/badge/🌐_DSH_Hub-goodandready.app-ff4500.svg?style=for-the-badge&labelColor=1a1a2e" alt="GoodAndReady Showcase"></a>
</p>

<p align="center">
  <a href="README.md"><b>🇬🇧 English</b></a> •
  <a href="README.ru.md"><b>🇷🇺 Русский</b></a> •
  <a href="README.zh.md"><b>🇨🇳 中文说明</b></a>
</p>

<table align="center">
  <tr>
    <td align="center">
      ⭐ <strong>If you like this plugin, please star it on GitHub</strong> — it shows me that the plugin is useful to you and motivates me to keep developing it.
      <br><br>
      🐛 <strong>If you find a bug or would like to request a feature</strong>, open a GitHub issue in any language — I will review your proposal and implement useful suggestions in a future plugin version.
    </td>
  </tr>
</table>

</div>

---

## ⚡ Overview & The Problem

### 🚀 What's New in v0.8.11 (One-click Updater & Quality Gate)

- **Plugin updater in Settings**: see current/latest version and update from the card without leaving DSH (`#307`).
- **Safer best-effort side effects**: intentional non-critical failures log at debug instead of silent empty `catch` (`#315`).
- **Theme-only client colors** and production-path test cleanup (`#311`, `#314`).
- **Leaner publication set**: agent-only files no longer ship in git/npm (`#308`).

### 🚀 What's New in v0.8.10 (Stream Concurrency Hardening & Auto-Pruning)
- **Zero Concurrency Leaks**: Guaranteed release of stream concurrency slots via deterministic `try ... finally` block, preventing key starvation during clean finishes or client stream aborts.
- **Robust Probe Retry**: Added transient network socket error retry (`PROBE_RETRY_DELAY_MS`) in `SandboxRunner.probeModels` before marking keys as broken.
- **Memory & State Pruning**: Automated pruning of removed/stale keys from internal pool maps during periodic sweep cycles.

### 🚀 What's New in v0.8.9 (Routing Evolution & UI)
- **Proactive Rate-Limit Guard**: Automatic key pausing based on `x-ratelimit-remaining-*` and `Retry-After` headers before hitting 429 errors.
- **Self-Healing / Auto-Unbreak**: Periodic background probe via free `/models` endpoint to automatically revive broken keys without token burn.
- **Latency-Aware Routing**: Selectable strategies: `round-robin`, `least-loaded` (concurrency), and `lowest-latency` (p95 latency).
- **UI Evolution in `dsh-clinebot` Style**: Sequential batch "Test All Keys" runner with live progress, Live Event Stream drawer, and Quota Reset countdown badge.
- **Native Dual Language Support**: Native English (`en`) and Chinese (`zh`) UI dictionaries.

### 🛠️ What's New in v0.8.0 (Stability)
- **🔌 Circuit breaker**: after N consecutive provider failures the circuit opens and requests fail fast (`CIRCUIT_OPEN`) until a cool-down; half-open probes recover automatically.
- **🕒 Monotonic clock**: cooldown/breaker durations use process monotonic time so NTP steps cannot invert remaining times.
- **📮 Non-blocking webhooks**: alerts go through a bounded queue with backoff — stream rotation never waits on webhook HTTP.
- **🧱 Atomic I/O helpers**: crash-safe writes; corrupt JSON never overwrites previous in-memory state.
- **🧹 Clone-route GC**: orphaned auto-created clone routes are dropped from the runtime set.
- **🧭 Error taxonomy**: explicit switch/surface/soft classification for 408/425/429/5xx, sockets and gRPC codes.
- **📡 Status extras**: per-provider `circuit` plus `meta.expectedClones` / `meta.notifyQueue`.
- **🧪 Smoke harness**: scripted 429 → next-key → success path in `test/smoke-rotation-080.test.mjs`.

### 🚀 What's New in v0.8.67
- **📥 Full Pool Config Export & Import (#504)**: Masked export for safe sharing, full backup export with AES-256-GCM encryption (PBKDF2), diff preview mode, and import with merge/replace strategies.
- **⚡ Quick Actions in Chat Header Popover (#499)**: Instant key management directly from the conversation toolbar — skip to next key, reset cooldowns, or pause problematic keys via `/dsh-key-rotation/quick-action`.

### 🚀 What's New in v0.8.66
- **⏳ Dynamic Reset Scheduler (#498)**: Reads upstream `retry-after` and `x-ratelimit-reset-*` headers to set exact cooldowns (+250ms safety jitter) and schedules immediate unref wake-up timers when the upstream reset window rolls over.
- **💰 Upstream Balance Inspector & Credit Tracking (#495)**: Live balance checks for DeepSeek, SiliconFlow, OpenRouter, and OpenAI via `/dsh-key-rotation/balance`, pre-emptive empty balance protection (`EMPTY_BALANCE_PAUSED`), persistent balance cache, and WebUI `💰 Balance` pills.

### 🚀 What's New in v0.8.65
- **⚡ Leaky Bucket Traffic Smoothing (#496)**: Micro-queue smoothing absorbs rapid multi-agent burst spikes ($\le 1$s) without triggering unnecessary 429 errors or cooldown churning, with zero-delay burst capacity and early failover rotation on queue overflow.
- **📊 Dynamic Upstream Rate Limits & Presets (#503)**: Dynamic parsing of provider rate limit headers (`x-ratelimit-*`, `anthropic-ratelimit-*`, `retry-after`), live badge display on keys, and 1-click `⚡ Preset Limits` button applying canonical RPM/TPM presets for DeepSeek, Groq, Anthropic, OpenAI, Gemini, and more.

### 🛠️ What's New in v0.7.33 (Stability & Bugfix Release)
- **🔍 Resolved Key Probing BaseURL**: Fixed `resolveBaseUrl` to map key credential refs to owning provider pools, restoring live `probeModels` testing.
- **🛡️ Guarded Cascade Recursion**: Prevented call stack overflow in cross-provider failover when circular cascade chains occur.
- **🕒 Accurate Midnight PST Resets**: Corrected UTC-8 timezone calculation offset sign for calendar quota reset windows.
- **🧹 Lifecycle Timer Cleanup**: Wrapped `canaryTimer` and `selfHealTimer` in Cordis effect scopes, eliminating background orphaned intervals on hot reload.
- **⚡ Stale Lock Recovery in Load Balancer**: Added expired lock detection to `pickLeastLoaded` for uninterrupted least-connections routing.
- **📊 Load Distribution & Modals (Changed in v0.8.5)**: Interactive segmented load distribution charts per pool, modal action confirmation, and 429/5xx backoff jitter (#283, #284).
- **🎨 Native Design System (Changed in v0.8.3)**: Unified with `dsh-clinebot` baseline: modular section cards, live pool telemetry stat boxes, pill badges, and complete semantic theme token styling (#281).
- **🌐 Localization (Changed in v0.8.2)**: Source strings are English-only. Russian/Chinese UI comes from the DSH core locale service and translation plugins (`props.t`). Active locale: host snapshot → first `navigator.languages` entry → `en` (#277).

### 🚀 What's New in v0.7.31
- **⚡ O(1) TokenBucket Accumulator**: Upgraded rate limiting math to O(1) time and zero-allocation memory with adaptive header synchronization.
- **🛡️ Soft vs Hard Backoff**: Differentiates transient infrastructure drops (502/503/timeouts: 10s flat cooldown) from hard quota errors (progressive doubling).
- **⏳ Penalty Decay**: Stable keys that operate cleanly automatically decay their failure penalty multiplier every hour.
- **🎲 Cooldown Jitter**: Adds ±12.5% random dispersion to recovery timers, eliminating thundering herd stampedes.
- **🎯 Addressable Canary Probing**: Support for probing target pool models with lightweight single-token verification pings.
- **📊 TTFT Percentiles (p50 / p95 / p99)**: Sub-second high-resolution latency percentile tracking across all key pools.
- **🔔 Webhook Alert Digest**: Aggregates multiple rapid switch/cooldown events into consolidated incident digests for Telegram, Discord, and Slack.
- **🧹 30-Day Usage Compaction**: Automatic bounded memory management with 30-day rolling window data pruning.
- **✨ Optimistic UI & Filter Pills**: Instant zero-latency UI updates on reset, plus `All`, `Ready`, `In Cooldown`, and `With Errors` quick filter chips.

High-throughput autonomous agent workflows, parallel subagent swarms, and multi-turn tool loops inevitably hit upstream API rate limits (HTTP 429, RPM/TPM exhaustion, daily quotas, or sudden provider outages). In standard DeepSeek Harness deployments, a single exhausted API key breaks the entire agent execution chain, requiring manual intervention and destroying the session's replay state.

**`dsh-key-rotation`** provides a seamless, enterprise-ready **transparent API key pooling, pre-emptive rate-limiting, and cross-provider failover engine** built natively on the Cordis microkernel architecture.

Unlike naive routing proxies that alter provider identifiers, `dsh-key-rotation` hooks into `ctx.credentials.resolve` and intercepts `llm/stream` at runtime:
* **The provider identity never changes**: Agent replay states, multi-call turns, and tool schemas remain 100% consistent.
* **Pre-emptive Token Bucket**: Throttled keys are skipped *before* issuing network calls, eliminating retry latency.
* **Least-Connections Concurrency Control**: Balances in-flight streams across keys to prevent burst saturation.
* **Autonomous Self-Healing & Cascades**: Lifts expired quarantines on idle keys and smoothly escalates to fallback providers if an entire pool is exhausted.

---

## 🏗️ Architecture & Request Lifecycle

```mermaid
graph LR
    subgraph ClientLayer ["Client & Agent Turn"]
        UserMsg["User / Subagent Message"] --> Adapter["pi-ai Model Adapter"]
    end

    subgraph RotationEngine ["dsh-key-rotation Core Engine"]
        Adapter --> StreamHook["llm/stream Interceptor"]
        StreamHook --> BucketCheck{"Token Bucket\nRPM / TPM Check"}
        BucketCheck -->|Under Limit| ConcurrencyCheck{"Concurrency Tracker\nLeast-Connections"}
        BucketCheck -->|Exceeded| NextKey1["Pick Next Healthy Key"]
        ConcurrencyCheck -->|Slot Available| KeyResolver["ctx.credentials.resolve"]
        ConcurrencyCheck -->|Saturated| NextKey1
        
        KeyResolver --> ActiveKey["Active Key (In Use)"]
        
        ActiveKey -.->|HTTP 429 / Quota / Error| Failover["Instant Failover Handler"]
        Failover --> BackoffCalc["Exponential Backoff & Quarantine"]
        Failover --> NextKey2["Retry Next Key (Zero Token Loss)"]
        Failover -.->|All Pool Keys Exhausted| CascadeEngine["Cross-Provider Cascade"]
        
        BackoffCalc --> QuotaWindow["Calendar Reset / Midnight Window"]
        BackoffCalc --> SelfHeal["Self-Heal Idle Sweep"]
        SelfHeal -->|Cooldown Expired| PoolReady["Restored to Ready Pool"]
    end

    subgraph UpstreamLayer ["Model Provider Endpoints"]
        ActiveKey --> UpstreamAPI["Primary Provider API"]
        CascadeEngine --> FallbackAPI["Backup Provider API"]
    end

    style ClientLayer fill:#1e1e2e,stroke:#89b4fa,stroke-width:2px,color:#cdd6f4
    style RotationEngine fill:#181825,stroke:#cba6f7,stroke-width:2px,color:#cdd6f4
    style UpstreamLayer fill:#11111b,stroke:#a6e3a1,stroke-width:2px,color:#cdd6f4
```

---

## ✨ Full Feature Breakdown

### 🔄 1. Transparent Rotation & Failover
* **Unchanged Provider Identity**: Rotates only the underlying resolved API credential ref, never the provider ID. Prevents `INVALID_REPLAY_STATE` crashes in `pi-ai` multi-turn sessions.
* **Zero-Token-Loss Stream Retries**: If an API key encounters an error before the first content chunk is emitted, the request is transparently re-dispatched to the next healthy key in the pool.
* **Comprehensive Switch Codes**: Automatically fails over on `QUOTA`, `RATE_LIMIT`, `SERVER`, `TIMEOUT`, `TRANSPORT`, `EMPTY_RESPONSE`, `UNKNOWN_MODEL`, `AUTH`, and `INVALID` error codes.
* **Intelligent Message Pattern Matching**: Fallback regex classifier (`SWITCHABLE_MESSAGE_PATTERN`) identifies text-based quota/rate-limit errors thrown as generic exceptions by upstream SDKs.
* **Non-Streaming Safety Net**: Synchronous calls (e.g., embeddings, batch evaluations) are protected via the `agent/request-error` lifecycle hook.

### ⏱️ 2. Rate-Limit Pre-emption & Concurrency Control
* **Token Bucket / Leaky Bucket (`lib/bucket.js`)**: Sliding-window tracking of Requests Per Minute (`rpmLimit`) and Tokens Per Minute (`tpmLimit`). Quarantines saturated keys *before* dispatching network requests, preventing 429 roundtrips.
* **Least-Connections Balancer (`lib/concurrency.js`)**: Tracks active in-flight streams per key (`inFlight`). Distributes concurrent requests evenly across available credentials and enforces `maxConcurrency` limits.
* **Stale Lock Auto-Release**: Deadlocks from disconnected clients or aborted network sockets are automatically purged after 5 minutes.

### 🛡️ 3. Autonomous Healing & Cascade Escalation
* **Cross-Provider Failover Cascade (`lib/cascade.js`)**: If all keys for a selected provider are in cooldown, requests automatically cascade to an alternative fallback provider pool (e.g., primary provider → fallback proxy / secondary provider).
* **Sandbox Key Probes (`lib/sandbox.js`)**: On-demand `/models` probes validate a key before returning it to rotation; idle cooldowns are lifted by the self-heal sweep.
* **Calendar & Rolling Quota Reset Windows (`lib/quota-window.js`)**: Supports scheduled quota reset alignments (`midnight_utc`, `midnight_pst`, and `rolling_24h`) so daily free/tier quotas unfreeze exactly when upstream resets them.
* **Adaptive Exponential Backoff (`lib/pool.js`)**: Successive failures on a key double its quarantine duration (base → ×2 → ×4 → cap ×8). Successful requests gradually restore healthy status.

### 🎯 4. Model-Aware Routing
* **Model Sub-Pools (`lib/pool.js`)**: Configure dedicated key pools for specific model tiers (e.g. reasoning/heavy models vs fast/cheap utility models).
* **Per-Model Per-Key Token Quotas (`lib/model-quota.js`)**: Give one credential its own local token budget for one model. A key that spends its budget is skipped **for that model only** — an exhausted `claude-sonnet` budget never disables the same key for `claude-opus`.
* **Tag-Based Routing**: Assign operational tags (`production`, `background`, `eval`) to match key usage with workload priorities.

#### Per-Model Per-Key Token Quotas

`tokenLimit` applies to **one credential in one configured model pool**. The same
credential can hold an independent budget in every model pool it belongs to:

```yaml
dsh-key-rotation:
  quotaResetWindow:
    type: midnight_utc
    hour: 0

  providers:
    - provider: anthropic

      keys:
        - CLAUDE_KEY_A
        - CLAUDE_KEY_B

      models:
        claude-sonnet:
          keys:
            - CLAUDE_KEY_A
            - CLAUDE_KEY_B
          quotas:
            CLAUDE_KEY_A:
              tokenLimit: 1000000
            CLAUDE_KEY_B:
              tokenLimit: 1000000

        claude-opus:
          keys:
            - CLAUDE_KEY_A
            - CLAUDE_KEY_B
          quotas:
            CLAUDE_KEY_A:
              tokenLimit: 200000
            CLAUDE_KEY_B:
              tokenLimit: 200000
```

Behaviour:

```text
claude-sonnet request
  → CLAUDE_KEY_A still has Sonnet budget
  → dispatched on CLAUDE_KEY_A
  → actual usage is charged to CLAUDE_KEY_A / Sonnet
  → CLAUDE_KEY_A / Sonnet reaches its limit
  → later Sonnet requests skip CLAUDE_KEY_A and use CLAUDE_KEY_B
  → claude-opus requests may still use CLAUDE_KEY_A
```

Rules and limits worth knowing:

* **`tokenLimit`** is the number of tokens one credential may spend on one model
  pool within the current quota window. A missing, `null`, non-numeric or
  non-positive value means **no local model token limit** — omitting `quotas`
  entirely leaves behaviour byte-identical to previous releases.
* **`quotaResetWindow`** controls reset timing for these budgets, reusing the
  existing `midnight_utc` / `midnight_pst` / `rolling_24h` settings. Resets are
  lazy: the counter returns to zero when the window elapses, with no per-key timer.
* **Usage is tracked from the usage returned by successful LLM responses.** Only a
  completed request with usable `usage` is charged. Failed, aborted or refused
  requests are never billed.
* **Providers that do not report usage cannot be tracked precisely.** Such
  requests are **not guessed at and not deducted**, so a model budget can only be
  exhausted by responses that actually reported token usage.
* The final request that fits is allowed to overshoot the configured limit
  slightly, and concurrent in-flight requests can also overshoot. This is expected
  behaviour in this version — there is no token reservation.
* Local model quotas **fail closed**: when no credential has budget left, the
  request is not sent upstream and the original credential is **not** used as a
  fallback. The pool enters the existing exhaustion / cascade flow instead.
* Exhaustion is a **budget** state, not a credential failure. It never sets a
  cooldown, a failure count or a broken flag, and upstream QUOTA errors stay
  isolated to the model pool that served the request.
* Editing a limit takes effect immediately: lowering it below the tokens already
  spent marks the credential exhausted at once, raising it restores headroom
  without clearing usage, and deleting `quotas.<REF>` restores `Unlimited`.
* Only credential **refs** and counters are stored in the state file. The limit
  itself stays in Settings Config, and no API key value is ever written to disk or
  returned by the status API.

### 📊 5. Observability, Telemetry & Webhooks
* **Interactive Multi-Platform Webhooks (`lib/webhook.js`)**: Dispatches rich notifications with HMAC-signed action buttons for **Telegram** (Inline Keyboards), **Discord** (Action Rows), and **Slack** (Block Kit). Administrators can click buttons to reset cooldowns or pause providers directly from their mobile chat.
* **Usage & Cost Reporting (`lib/usage-report.js`)**: Per-key daily request counters and estimated cost breakdown with one-click CSV/JSON export (`GET /dsh-key-rotation/usage`).
* **Latency SLO & Histogram (`lib/histogram.js`)**: Tracks Time-To-First-Token (TTFT) and stream durations with health score degradation scoring (`0..100`).

### 🎚️ 6. Adaptive TTFT & Stall Routing
* **Per-key streaming telemetry (`lib/adaptive-latency.js`)**: records the time-to-first-token from the first content chunk (monotonic clock) and `StreamStallError` outcomes per key, then computes EWMA TTFT and stall rate over a sliding decay window.
* **Opt-in modifier**: with `adaptiveLatencyRouting: true` (default `false`), keys whose EWMA TTFT exceeds `ttftDegradeThresholdMs` or that accumulate `adaptiveLatencyMinSamples` stalls move behind healthy keys. Cold start (fewer than `adaptiveLatencyMinSamples` samples) and non-streaming requests never degrade a key; the penalty fades as samples age out of `adaptiveLatencyWindowMs` or fresh fast samples lower the EWMA.
* **Observability & display**: `/dsh-key-rotation/status` exposes per-key `ttftEwmaMs`, `stallRate`, `adaptivePenalized`, selection traces record `DEPRIORITIZED / ADAPTIVE_LATENCY`, and provider rows show TTFT/stall badges gated by `showLatencyIndicators` (independent of enabling the routing modifier).

### 🎭 7. Shadow (Dry-Run) Policies
* **Side-effect-free evaluation (`lib/shadow-policies.js`)**: `shadowPolicies.preemptiveYield`, `shadowPolicies.cascade`, and `shadowPolicies.budgetBlock` (all off by default) evaluate what a policy would do and record `SHADOW_PREEMPTIVE_YIELD`, `SHADOW_CASCADE`, or `SHADOW_BUDGET_HIT` in selection traces and per-provider `shadowHits` counters.
* **No routing change**: shadow preemptive yield keeps the original candidate order, shadow cascade computes the fallback target without calling another provider or mutating routing state, and shadow budget block lets the request proceed (resolver and periodic budget sweep alike). Disabled shadow policies are byte-for-byte existing behavior.
* **Status & display**: `/dsh-key-rotation/status` exposes `shadowPolicies` and `shadowHits` (process-lifetime counters, reset on restart); the provider row counter line is gated by `showShadowIndicators`.

---


### 🔁 8. One-click Plugin Updater

The settings card includes an **Updater** section:

1. **Check for updates** — `GET /api/dsh-key-rotation/update` returns `currentVersion`, `latestVersion`, `updateAvailable`, `canAutoUpdate` (version metadata only; no secrets).
2. **Update now** — `POST` with the same path installs the exact latest npm version through the standard `dsh plugin add` flow. The request is accepted only from loopback with a matching same-origin `Origin`/`Host` (and the dedicated header). Cross-origin or missing-origin POST is rejected with `403`.
3. After a successful install the UI tells you to **restart DSH** so the new host code loads.

No `--force`, no raw shell, no install from worktree/DEV paths. Update runs only after an explicit click. The updater resolves the profile directory by the same rule as the DSH core (`DSH_HOME` when set, otherwise `~/.dsh`, then `profiles/<name>`), honors an explicit `DSH_PROFILE_DIR`, and disables automatic installation when a selected profile name conflicts with that directory's basename.

### 🧭 9. QoS Lanes, Balance Auto-Drain, What-If Replay, Key Lifetime & Source Attribution
- **QoS traffic lanes**: with `qosLanesEnabled: true`, requests are classified as `interactive`, `subagent` or `background` (from `qosLane`, subagent markers, initiator/source and tags). Interactive traffic gets `interactiveReservedKeysCount` reserved keys first and a protected share (`interactiveReservedRatio`, default 0.4) of RPM/TPM capacity. Background/subagent traffic uses shared keys only; when no interactive traffic is active and `shared-burst` is configured, free capacity can be borrowed. Throttled background work cascades to `backgroundCascadeTarget` (or configured `cascade`) or returns controlled `QOS_BACKGROUND_THROTTLED`; a single-key pool never deadlocks interactive traffic. `/status` exposes `qosLanes` counters and `/metrics` exports per-lane active/request/throttled/cascade counters.
- **Automatic pre-drain on low balance**: opt-in `balanceAutoDrainEnabled` (default `false`). When a key's provider balance is below `balanceDrainMinUsd`, it enters reversible draining (`KeyDrainManager`) so active streams finish and new requests select other keys; top-up above threshold plus `balanceUndrainHysteresisUsd` auto-undrains when `balanceAutoUndrainOnTopUp` is enabled. `balanceProtectLastKey` skips draining the last working key when no cascade exists. Balance requests use `safeFetchJson` + DNS/SSRF validation and cached checks respect `balanceCheckIntervalMs` (minimum 300000 ms). Failures/null/unsupported responses are fail-safe (no drain). Manual `/balance` refreshes apply the same policy immediately from the fresh result. `BALANCE_LOW_DRAIN` is sent through the notify queue with daily dedupe; key cards and the header chip show the drain reason.
- **What-If Replay**: selection traces capture a sanitized snapshot (opaque candidate ids, key tails, weights/tiers, cooldown/draining/expiry/active/p95/headroom state — never raw secrets). `POST /dsh-key-rotation/simulate` accepts `{ traceId, overrides: { strategy, weights, cascade, preemptiveSafetyMarginTokens, cooldownPeriodMs, ... } }` and returns `actual`, `simulated` and `changedSteps` offline with no network calls (captured FAILED steps are replayed as failures; `cooldownPeriodMs` adjusts existing cooldowns and simulated failure cooldowns); unknown/stale ids return `404 trace-not-found`. The trace panel adds a Replay / What-If button and an Escape-dismissible comparison modal with `en`/`zh` labels.
- **Key TTL and cold canary probes**: per-key `expiresAt` and `rotateAfterDays` (aligned with `keys`) plus `expiryWarnDays` (default 7) produce effective expiry, `daysLeft`/`expirySoon` in `/status`, a warning badge in key rows and daily-deduped alerts at 7/3/1-day thresholds. Opt-in `canaryProbeEnabled` periodically probes up to two sleeping keys per tick (`canaryIdleThresholdMs`, `canaryIntervalMs`) with the free `/models` probe via `safeFetchJson` only; explicit `401`/`403` revokes the key and alerts via the notify queue, while transient/5xx/network errors never revoke. Timers are `unref()`ed and cleared on dispose.
- **Safe source attribution**: `GET /dsh-key-rotation/usage` now accepts `groupBy=provider|source|model` (JSON or CSV); caller tags are normalized to allowlisted safe tags (`interactive`, `subagent[:role]`, `cron`, `background`, `plugin|role|tool|agent:<id>`; unknown/PII strings → `other`), capped at `MAX_ATTRIBUTION_SOURCES_PER_DAY` (overflow → `other`), and buckets record requests, input/output/cached tokens, 429/5xx errors and estimated cost with 30-day compaction and persistence. CSV output prefixes formula-leading values (`=`, `+`, `-`, `@`, including after leading whitespace) with an apostrophe; invalid `groupBy`/`days` return `400` and untrusted requests `403`. The provider card includes a compact usage group selector for CSV export.

## 🖥️ Rich Web GUI & Dashboard

Access full visual management under **Settings → Key Rotation** or via the Header quick-widget.

| Interface Feature | Description |
|---|---|
| **Header Status Widget** | Compact live badge in DSH header: 🟢 `All Healthy` \| 🟡 `Cooldown Active` \| 🔴 `Pool Exhausted` with quick popover actions. |
| **1-Click Health Matrix** | "Health Matrix" dashboard running parallel sandbox probes across all providers, keys, and models with TTFT latency and status badges. |
| **Instant Key Provisioning** | Add keys with auto-generated names (`<PROVIDER>_API_KEY`, `_2`, `_3`) and automatic key-tail disambiguation. |
| **Live Status Badges** | Visual states: `In Use`, `Ready`, `Cooling Down` (with live countdown timer), and `Not Found`. |
| **Drag & Priority Ordering** | Reorder keys with <kbd>↑</kbd> and <kbd>↓</kbd> buttons to fine-tune selection precedence. |
| **Switch Code Toggles** | Interactive checkboxes for switchable error conditions. |
| **Secret Leak Detector** | Real-time input sanitizer (`lib/keycheck.js`) catching accidental pastes of private keys, SSH keys, or misplaced tokens. |
| **Batch `.env` Import** | Parse standard `.env` key-value pairs directly into corresponding provider pools. |
| **5-Second Undo Bar** | Non-destructive undo bar for accidental key or pool removals. |
| **Model Sub-Pools & Token Quota Editing** | Maintain per-model key lists under each provider, with per-key token limits, live used/limit, percentage, remaining tokens and reset countdown. |
| **Usage Analytics Chart** | Interactive breakdown of lifetime requests and daily trends per key. |
| **Adaptive Latency & Shadow Controls** | Card settings for opt-in TTFT/stall adaptive routing and dry-run shadow policy toggles, plus per-key TTFT/stall badges and a per-provider shadow counter line (each indicator independently disableable). |

---

## 🔒 Security & Safe Storage

* **Zero Plaintext Secrets in Plugin Config**: Configuration files store only environment variable reference names (e.g. `MY_PROVIDER_API_KEY`).
* **Secure Vault Storage**: Actual secret values reside securely in `$DSH_HOME/.credentials.yaml` managed by the DSH `Credentials` service.
* **5-Character Masking (`keyTail`)**: Full secret values are never sent to the client browser; only the trailing 5 characters are exposed for visual identification. Short keys (<= 5 characters) return a fixed masked placeholder (`***`) to prevent credential disclosure.
* **Fail-Closed Loopback, Same-Origin & Write-Origin Guard**: Administrative endpoints strictly enforce loopback checks (`isTrustedBridgeRequest`): the socket peer and the `Host` header must both be loopback (`127.0.0.1`, `::1`, `localhost`), and `sec-fetch-site: cross-site` is always refused. An attached `Origin` must be an http(s) loopback origin matching `Host` exactly. `Origin` is required on mutating methods (`POST`/`PUT`/`PATCH`/`DELETE`) — requests without `Origin` pass only if they carry positive Desktop shell identification (`@deepseek-ai/dsh-desktop/` in `User-Agent` AND `dsh-auth-` session cookie) or a same-origin `Referer`. `GET`/`HEAD`/`OPTIONS` remain unrestricted as browsers omit `Origin` on same-origin reads.
* **Fail-Closed Resolver on Pool Exhaustion**: When all credentials in a managed pool are exhausted, paused, expired, or blocked by RPM/TPM limits, the resolver fails closed with `LOCAL_POOL_EXHAUSTED` error rather than falling back to leaking unmanaged credentials.
* **SSRF Protection & Rebinding Guard**: Remote provider pool import strictly enforces HTTPS-only URLs, validates all resolved IP addresses including IPv4-mapped and IPv4-compatible IPv6 addresses (`::ffff:127.0.0.1`, `::ffff:7f00:1`, `64:ff9b::/96`), and enforces connect-time DNS validation via undici agent dispatchers to prevent TOCTOU DNS rebinding.
* **Cross-Pool Revocation & Inheritance**: Model pools automatically inherit pause, revoke, and expiry states from their base provider; runtime 401 permanent authentication failures revoke the credential across all shared pools immediately.

---

## Requirements

- **DeepSeek Harness (DSH)**: `>=0.2.1-rc.2 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0 || >=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=18`
- **Core Services**: `@deepseek-ai/dsh-llm`, `@deepseek-ai/dsh-settings`, `@deepseek-ai/dsh-host-webserver`, `@deepseek-ai/dsh-session-projection`, `@deepseek-ai/dsh-credentials`

### DSH 0.3 pi-ai compatibility

DSH 0.3's `dsh-llm-pi-ai` adapter resolves the profile's `apiKeyEnv` credential itself and ignores the `apiKey` and `headers` passed on `llm.stream` options. The plugin adds credential substitution in the adapter's `llm-pi-ai/request-headers` waterfall for the verified OpenAI-compatible model `opencode-go/deepseek-v4.1-flash`. The plugin sets that request's `Authorization` header from the selected attempt, so the wire credential agrees with the plugin's accounting and failover choice.

The override is limited by default to that verified model. `piAiHeaderAuthModels` is the editable `provider/model` glob list (`*`/`?` wildcards; editable in the settings card); an empty list disables the override. Other OpenCode Go models use Anthropic, Google, OpenAI Responses, or other wire protocols whose auth headers this hook does not replace. They stay on the native credential path instead of being rotated with incorrect accounting. Add a `provider/model` pattern only after verifying its protocol.

On the verified dispatch path, keys still in cooldown are skipped. Automatic round-robin continues after the last successful key in the current healthy candidate list, so cooling a key does not skip another healthy key. Pinned keys and other routing strategies are unchanged. When every candidate is cooling, an open circuit breaker still reports `CIRCUIT_OPEN` (with cascade fallback).

Exact per-ref reads can call `credentials.resolve(ref, { bypassRotation: true })`. That bypasses pool selection and uses the existing fail-closed decryption path; it never returns ciphertext as a credential. The sibling `dsh-opencode-go-usage` plugin uses it to read each key's usage separately.

Run the focused compatibility tests with:

```bash
node --test test/dsh-pi-ai-auth.test.mjs
```

## 📦 Installation

```bash
# Install via DSH Plugin Manager (Web Profile):
dsh plugin --profile web add @goodandready/dsh-key-rotation

# Or directly from GitHub:
dsh plugin --profile web add github:GooDAnDReaDY/dsh-key-rotation
```

> [!IMPORTANT]
> Restart DeepSeek Harness web service after installation and refresh your browser tab:
> ```bash
> systemctl --user restart dsh-web
> ```

---

## ⚙️ Configuration Reference (`settings.yaml`)

```yaml
dsh-key-rotation:
  switchCodes:
    - QUOTA
    - RATE_LIMIT
    - SERVER
    - TIMEOUT
    - TRANSPORT
    - EMPTY_RESPONSE
    - UNKNOWN_MODEL
    - AUTH
  cooldownMs: 60000
  # v0.8.0 circuit breaker
  circuitBreakerEnabled: true
  circuitBreakerThreshold: 5
  circuitBreakerOpenMs: 30000
  circuitBreakerHalfOpenProbes: 1
  concurrencyLimit: 5
  quotaResetWindow:
    type: midnight_utc
    hour: 0
  # Adaptive TTFT/stall routing (opt-in)
  adaptiveLatencyRouting: false
  ttftDegradeThresholdMs: 3000
  stallPenaltyWeight: 1
  adaptiveLatencyMinSamples: 3
  adaptiveLatencyWindowMs: 900000
  showLatencyIndicators: true
  # Shadow policies (dry-run)
  shadowPolicies:
    preemptiveYield: false
    cascade: false
    budgetBlock: false
  showShadowIndicators: true
  cascade:
    - provider: backup-provider-id
      model: your-backup-model-id
  notifyWebhook: "https://api.telegram.org/bot<TOKEN>/sendMessage?chat_id=<CHAT_ID>"
  providers:
    - provider: your-primary-provider
      rpmLimit: 60
      tpmLimit: 100000
      keys:
        - PRIMARY_API_KEY
        - PRIMARY_API_KEY_2
        - PRIMARY_API_KEY_BACKUP
      models:
        reasoning-model-id:
          keys:
            - PRIMARY_API_KEY
            - PRIMARY_API_KEY_2
          quotas:
            PRIMARY_API_KEY:
              tokenLimit: 500000
            PRIMARY_API_KEY_2:
              tokenLimit: 1000000
    - provider: secondary-provider
      keys:
        - SECONDARY_API_KEY
        - SECONDARY_API_KEY_2
```

### Parameter Reference

| Parameter | Type | Default | Description |
|---|---|---|---|
| `switchCodes` | `string[]` | `[QUOTA, RATE_LIMIT, ...]` | List of error codes that immediately trigger failover. |
| `cooldownMs` | `number` | `60000` (1 min) | Base penalty duration (in ms) for quarantined keys. |
| `circuitBreakerEnabled` | `boolean` | `true` | Enable per-provider circuit breaker (v0.8.0). |
| `circuitBreakerThreshold` | `number` | `5` | Consecutive failures before opening the circuit. |
| `circuitBreakerOpenMs` | `number` | `30000` | How long the circuit stays open (ms). |
| `circuitBreakerHalfOpenProbes` | `number` | `1` | Probe requests allowed in half-open state. |
| `verboseLogging` | `boolean` | `false` | Per-request rotation logs (noisy; off by default). |
| `showChatHeaderChip` | `boolean` | `true` | Show or hide the pool status button in conversation header toolbar (#25). |
| `concurrencyLimit` | `number` | `0` (disabled) | Max concurrent in-flight streams per key (0 = unlimited). |
| `quotaResetWindow` | `object` | `{ type: 'midnight_utc', hour: 0 }` | Calendar reset alignment for both provider-reported quota cooldowns and local per-model token budgets (`midnight_utc`, `midnight_pst`, `rolling_24h`). |
| `adaptiveLatencyRouting` | `boolean` | `false` | Opt-in TTFT/stall adaptive ordering: slow or stalling keys move behind healthy ones. |
| `ttftDegradeThresholdMs` | `number` | `3000` | EWMA TTFT above this threshold penalizes a key once enough samples exist. |
| `stallPenaltyWeight` | `number` | `1` | Weight of stream-stall rate in the adaptive penalty score (`0` disables the stall penalty). |
| `adaptiveLatencyMinSamples` | `number` | `3` | Minimum samples before TTFT or stall degradation applies (cold-start safe). |
| `adaptiveLatencyWindowMs` | `number` | `900000` | Sliding window/decay interval for per-key TTFT and stall samples. |
| `showLatencyIndicators` | `boolean` | `true` | Show TTFT and stall badges in provider key rows (display only). |
| `shadowPolicies` | `object` | `{preemptiveYield:false,cascade:false,budgetBlock:false}` | Dry-run policy evaluation: records shadow hits without reordering, blocking or cascading. |
| `showShadowIndicators` | `boolean` | `true` | Show the shadow hit counter line in provider rows (display only). |
| `providers[].adaptiveLatencyRouting` | `boolean` | inherits | Per-provider override for adaptive latency routing. |
| `providers[].ttftDegradeThresholdMs` | `number` | inherits | Per-provider TTFT threshold override. |
| `providers[].stallPenaltyWeight` | `number` | inherits | Per-provider stall penalty weight override. |
| `providers[].adaptiveLatencyMinSamples` | `number` | inherits | Per-provider minimum sample override. |
| `providers[].adaptiveLatencyWindowMs` | `number` | inherits | Per-provider decay window override. |
| `cascade` | `array` | `[]` | Fallback provider chain when primary pool is completely exhausted. |
| `notifyWebhook` | `string` | `""` | Target URL for interactive Telegram, Discord, Slack, or generic alerts. |
| `providers` | `array` | `[]` | List of `{ provider, keys, rpmLimit, tpmLimit, models }` definitions. |
| `providers[].models` | `object` | `{}` | Per-model sub-pools: `{ <model>: { keys: [...], weights: [...], quotas: { <REF>: { tokenLimit } } } }`. A model pool may also use credentials the provider base pool does not list. |
| `providers[].models.<model>.quotas` | `object` | `{}` | Local token budgets keyed by credential ref. Omit for unlimited. See [Per-Model Per-Key Token Quotas](#per-model-per-key-token-quotas). |

#### Additional top-level settings

| Parameter | Type | Default | Description |
|---|---|---|---|
| `maxCooldownMs` | `number` | unset | Upper cap for per-key failure cooldowns (ms). |
| `notifyThreshold` | `number` | `3` | Pool-exhaustion count before a webhook alert is sent. |
| `selfHealCooldown` / `selfHealIdleMs` | `boolean` / `number` | `true` / `3600000` | Periodically lift cooldowns of idle keys; idle threshold in ms. |
| `latencyEnabled` / `latencyWindow` | `boolean` / `number` | `true` / `200` | Record per-key latency histograms; sample window size. |
| `rateLimitThreshold` / `proactiveRateLimitGuard` | `number` / `boolean` | `0.1` / `true` | Remaining-rate ratio and master switch for proactive rate-limit pausing. |
| `selfHealingIntervalMinutes` | `number` | `30` | Self-heal probe interval in minutes. |
| `routingStrategy` | `string` | `round-robin` | Default strategy: `round-robin`, `least-loaded`, `lowest-latency`, `sticky`, `tier-priority`. |
| `rpmLimit` / `tpmLimit` | `number` | `0` / `0` | Default per-key RPM / TPM limits (0 = off). |
| `webhookActionToken` | `string` | `""` | Secret token for interactive webhook callbacks (masked). |
| `expiryWarnDays` | `number` | `7` | Warn when a key expires within this many days. |
| `switchNotify` / `switchNotifyThrottleMs` | `boolean` / `number` | `false` / `60000` | Webhook on each key switch; minimum interval per provider (ms). |
| `maxDurationMs` / `maxAttempts` | `number` | `0` / `0` | Per-request duration / attempt budgets (0 = unlimited). |
| `persistenceEnabled` / `persistencePath` | `boolean` / `string` | `true` / `""` | Persist state across restarts; optional custom state file path. |
| `proactiveHealthProbing` / `proactiveProbeIntervalMs` | `boolean` / `number` | `false` / `60000` | Periodic idle-key probes and interval (ms). |
| `microThrottling` / `microThrottleMaxMs` | `boolean` / `number` | `false` / `1000` | Short wait instead of skip near window reset; max wait (ms). |
| `earlyWarningNotify` / `earlyWarningKeyThreshold` | `boolean` / `number` | `false` / `0.25` | Webhook when healthy-key ratio drops below threshold. |
| `warnBelowHealthy` | `number` | `0` | Low-health alert threshold (0 = off). |
| `latencySloMs` | `number` | `0` | Latency SLO alert threshold in ms (0 = off). |
| `stallDetectionEnabled` / `stallTimeoutMs` / `stallInitialTimeoutMs` | `boolean` / `number` / `number` | `true` / `15000` / `30000` | Stream stall watchdog and inter-chunk / first-chunk timeouts (ms). |
| `preemptiveRotationEnabled` / `preemptiveSafetyMarginTokens` / `preemptiveSafetyMarginRequests` | `boolean` / `number` / `number` | `true` / `4000` / `2` | Pre-emptive yield before low remaining quota; token and request margins. |
| `cacheAffinityEnabled` / `cacheAffinityTtlMs` / `cacheAffinityPrefixChars` | `boolean` / `number` / `number` | `true` / `300000` / `2048` | Prompt-prefix cache affinity, TTL and prefix length. |
| `subagentPartitionsEnabled` / `subagentReservedKeysCount` / `subagentPartitionStrategy` / `subagentMaxConcurrencyPerKey` | `boolean` / `number` / `string` / `number` | `true` / `0` / `shared-burst` / `2` | Subagent partitions, reserved interactive keys, strategy, per-key cap. |
| `qosLanesEnabled` / `interactiveReservedKeysCount` / `interactiveReservedRatio` | `boolean` / `number` / `number` | `false` / `1` / `0.4` | Enable QoS traffic lanes; reserved interactive keys and interactive quota share (0–0.95). |
| `backgroundCascadeTarget` / `showQosIndicators` | `string` / `boolean` | `""` / `true` | Optional provider target for background lane cascade; QoS indicator display toggle. |
| `balanceAutoDrainEnabled` / `balanceDrainMinUsd` / `balanceCheckIntervalMs` | `boolean` / `number` / `number` | `false` / `1` / `300000` | Auto-drain keys below USD threshold; cached balance check interval (min 300000 ms). |
| `balanceAutoUndrainOnTopUp` / `balanceUndrainHysteresisUsd` / `balanceProtectLastKey` | `boolean` / `number` / `boolean` | `true` / `0.25` / `true` | Auto-undrain after top-up beyond hysteresis; keep last working key when no cascade. |
| `canaryProbeEnabled` / `canaryIdleThresholdMs` / `canaryIntervalMs` | `boolean` / `number` / `number` | `false` / `604800000` / `3600000` | Cold canary probe for sleeping keys (free models probe; 401/403 revokes). |
| `piAiHeaderAuthModels` | `array` | `["opencode-go/deepseek-v4.1-flash"]` | DSH 0.3 pi-ai `provider/model` glob patterns that receive the selected attempt's Bearer credential via `llm-pi-ai/request-headers`; empty disables the override. |

#### Provider entry fields

| Parameter | Type | Default | Description |
|---|---|---|---|
| `providers[].weights` / `tiers` | `number[]` | `[]` | Round-robin weights / priority tiers aligned with `keys`. |
| `providers[].paused` / `revoked` | `boolean[]` | `[]` | Per-key paused / revoked flags aligned with `keys`. |
| `providers[].expiresAt` | `(number\|string)[]` | `[]` | Per-key expiry timestamps/ISO dates aligned with `keys`. |
| `providers[].tags` / `labels` | `string[]` | `[]` | Provider tags and key display labels. |
| `providers[].pinnedRef` | `string` | `""` | Key ref preferred first. |
| `providers[].costBudgetDaily` / `costBudgetWeekly` / `pauseOnBudget` | `number` / `number` / `boolean` | unset / unset / `false` | Daily/weekly USD cost budgets and pause-on-exceed toggle. |
| `providers[].cooldownMs` / `maxCooldownMs` | `number` | inherits | Per-provider cooldown and upper cap (ms). |
| `providers[].routingStrategy` | `string` | inherits | Per-provider routing strategy override. |
| `providers[].proactiveRateLimitGuard` | `boolean` | inherits | Per-provider proactive rate-limit guard override. |
| `providers[].rpmLimit` / `tpmLimit` | `number` | inherits | Per-provider per-key RPM / TPM limits. |
| `providers[].stallDetectionEnabled` / `stallTimeoutMs` / `stallInitialTimeoutMs` | `boolean` / `number` / `number` | inherits | Per-provider stall watchdog overrides. |
| `providers[].preemptiveRotationEnabled` / `preemptiveSafetyMarginTokens` / `preemptiveSafetyMarginRequests` | `boolean` / `number` / `number` | inherits | Per-provider pre-emptive yield overrides. |
| `providers[].cacheAffinityEnabled` / `cacheAffinityTtlMs` / `cacheAffinityPrefixChars` | `boolean` / `number` / `number` | inherits | Per-provider cache affinity overrides. |
| `providers[].subagentPartitionsEnabled` / `subagentReservedKeysCount` / `subagentPartitionStrategy` / `subagentMaxConcurrencyPerKey` | `boolean` / `number` / `string` / `number` | inherits | Per-provider subagent partition overrides. |
| `providers[].models.<model>.keys` / `weights` | `string[]` / `number[]` | `[]` | Model sub-pool credentials and weights. |
| `providers[].models.<model>.rpmLimit` / `tpmLimit` | `number` | inherits | Per-model per-key RPM / TPM limits. |
| `providers[].rotateAfterDays` / `providers[].expiryWarnDays` | `number[]` / `number` | `[]` / inherits | Per-key rotation-age TTL aligned with `keys` and expiry warning window. |
| `providers[].qosLanesEnabled` / `interactiveReservedKeysCount` / `interactiveReservedRatio` / `backgroundCascadeTarget` | `boolean` / `number` / `number` / `string` | inherits | Per-provider QoS lane overrides. |
| `providers[].balanceAutoDrainEnabled` / `balanceDrainMinUsd` / `balanceCheckIntervalMs` / `balanceAutoUndrainOnTopUp` / `balanceUndrainHysteresisUsd` / `balanceProtectLastKey` | `boolean` / `number` / `number` / `boolean` / `number` / `boolean` | inherits | Per-provider balance auto-drain overrides. |
| `providers[].canaryProbeEnabled` / `canaryIdleThresholdMs` / `canaryIntervalMs` | `boolean` / `number` / `number` | inherits | Per-provider cold canary probe overrides. |

---

## 🔌 HTTP Bridge API Reference

All management routes require loopback authentication (`127.0.0.1` / `::1`) with same-origin validation (unless noted as token-authenticated):

| Route | Method | Description |
|---|---|---|
| `/dsh-key-rotation/status` | `GET` | Real-time health, keys, cooldowns. Since v0.8.0 also `providers[].circuit` and `meta` (`expectedClones`, `notifyQueue`). Model sub-pools appear as their own entries with an additive `model` field, and each key carries `modelQuota` (`null` = unlimited). Also exposes per-key `ttftEwmaMs`, `stallRate`, `adaptivePenalized`, `daysLeft`/`expirySoon`, `draining`/`drainReason`, per-provider adaptive settings, `shadowPolicies`, `shadowHits`, `qosLanes`, `attribution`, and the `showLatencyIndicators` / `showShadowIndicators` / `showQosIndicators` toggles. |
| `/dsh-key-rotation/health` | `GET` | Liveness and aggregated health counters (draining keys and drain reasons included). |
| `/dsh-key-rotation/usage` | `GET` | Aggregated usage metrics in JSON or CSV format (`?format=csv`); supports `days` (1–90), `format`, `provider`, and `groupBy=provider|source|model` (source/model attribution with tokens, cache, 429/5xx and cost; CSV provides injection protection). Invalid parameters return 400. |
| `/dsh-key-rotation/snapshot` | `GET` / `POST` | Read a state snapshot or import a validated snapshot. |
| `/dsh-key-rotation/config` | `GET` / `PUT` / `DELETE` | Read, update, or reset active key rotation settings and provider pools. |
| `/dsh-key-rotation/key` | `PUT` / `DELETE` | Add, update, or remove credentials in host storage and pool (`GET` returns 403). |
| `/dsh-key-rotation/reset` | `POST` | Instantly resets cooldowns, adaptive samples and pool errors, restoring keys to `ready`. |
| `/dsh-key-rotation/import` | `POST` | Import provider pools from an HTTPS URL with SSRF/DNS validation (≤1 MiB). |
| `/dsh-key-rotation/discover` | `GET` | Scan `~/.dsh/.credentials.yaml` and environment for unassigned keys. |
| `/dsh-key-rotation/auto-import` | `POST` | Import discovered keys into provider pools. |
| `/dsh-key-rotation/test` | `POST` | Probe a single key/model through the isolated sandbox runner. |
| `/dsh-key-rotation/sandbox-cache` | `GET` | Read cached sandbox probe results. |
| `/dsh-key-rotation/test-matrix` | `GET` / `POST` | Parallel health check across all configured keys and models. |
| `/dsh-key-rotation/preset-limits` | `GET` / `POST` | Look up preset limits for known models. |
| `/dsh-key-rotation/balance` | `GET` / `POST` | Read cached or refresh provider account balances. |
| `/dsh-key-rotation/drain` | `GET` / `POST` / `DELETE` | Gracefully drain a key out of rotation without resetting active sessions. |
| `/dsh-key-rotation/trace` | `GET` / `DELETE` | Read or clear key-selection traces. |
| `/dsh-key-rotation/simulate` | `POST` | Simulate routing and failover decisions; with `{ traceId, overrides }` replays a sanitized selection trace offline and returns `actual`, `simulated` and `changedSteps` (`404 trace-not-found` for unknown/stale ids). |
| `/dsh-key-rotation/diag` | `GET` / `POST` | Read or append runtime diagnostics buffer. |
| `/dsh-key-rotation/metrics` | `GET` | Export performance and latency metrics. |
| `/dsh-key-rotation/export` | `GET` / `POST` | Export masked or AES-256-GCM encrypted configuration. |
| `/dsh-key-rotation/config-import` | `POST` | Import and decrypt configuration with validation. |
| `/dsh-key-rotation/quick-action` | `POST` | Quick actions from chat: pin, pause, reset, skip. |
| `/dsh-key-rotation/webhook-action` | `POST` | Receives and executes interactive actions from Telegram/Slack callbacks (`Authorization: Bearer` or `X-Telegram-Bot-Api-Secret-Token`, timing-safe). |
| `/api/dsh-key-rotation/update` | `GET` / `HEAD` / `POST` | Read updater status (trusted loopback same-origin read guard) or install the exact latest version via the DSH CLI (`isTrustedUpdateRequest`). |

---

## Visual verification

Real interface of the released build, captured from the isolated DSH test server (Light theme, synthetic data). The Timing & Rotation Schedule section shows the DSH 0.3 pi-ai header-auth models field (`piAiHeaderAuthModels`); Managed Key Drain, Key Selection Traces and Backup & Snapshots are visible below.

![Visual verification](media/visual-verification.png)

## 📄 License

MIT © [GooDAnDReaDY](https://github.com/GooDAnDReaDY)

### v0.7.39
- **Self-Healing & lastUsedAt Accuracy**: Fixed key timestamp lookup in `healIdleCooldowns` to read from the modern `pool.state.lastUsedAt` map (with backwards-compatible fallback). `credentials.resolve` now properly records each key invocation timestamp in `lastUsedAt`, surfacing accurate "last used" indicators in the status dashboard and enabling background idle cooldown restoration.
- **Hotpath & Runtime Memoization**: Eliminated redundant `buildRuntime()` calls across periodic sweeps, provider exhaustion handling, and `/status` query processing.
- **Test Suite & CI Hardening**: Periodic interval sweep timers and debounce timers unref'ed to allow Node.js event loop natural exit without stalling CI runners. Purged obsolete incident test artifacts.

### v0.7.38
- **Hot-Path Stream Optimization**: Eliminated 4 redundant `buildRuntime()` calls inside the `rotate()` finish chunk handler by reusing the request-scoped `runtime0` snapshot.
- **Allocation-Free Rate Limit Header Parsing**: Optimized `extractRateLimit()` with single-pass header inspection and length guards, completely removing dynamic lowercase/uppercase string allocations on every response chunk.
- **Date ISO String Memoization**: Memoized `todayIso` string calculation once per finishing request instead of creating multiple `Date` instances for `costDays` and `usageDays`.
- **Zero-Allocation Metrics Aggregation**: Replaced intermediate array allocation `[...values()].reduce()` with iterative summation for `totalUsage` in the `/dsh-key-rotation/status` endpoint.
- **Stale Notification Cleanup**: Automatically purge stale entries in notification throttling maps (`budgetNotifiedAt`, `lowHealthNotifiedAt`) when provider pools are deleted.

### v0.7.37
- **Request Context Isolation via AsyncLocalStorage**: Scoped active key resolution (`pickedRef`), start timestamps, and retry counts strictly to each async dispatch context using Node's `node:async_hooks`. Eliminates race conditions where concurrent streaming requests could penalize healthy keys.
- **Failover on Pre-Yield Stream Exceptions**: Fixed fatal stream termination where transport errors (e.g. HTTP 429 thrown before headers, socket hang-up) aborted the generator. The catch block now inspects `isSwitchableError` and cascades seamlessly to the next key if no content tokens have been yielded.
- **Pure Local Candidate List in rotate()**: Generator uses an isolated local slice of keys (`attemptList`), eliminating shared mutations on `pool.weightedRefs`.
- **Automatic Quarantine Release on Probe Success**: Successful sandbox model tests via Settings UI (`/dsh-key-rotation/test`) automatically lift `failedUntil` and `brokenUntil` quarantine flags.
- **Long-Term Memory Compaction**: Wired `compactUsage(pool, 30, now)` into the periodic 30-second maintenance sweep to prevent memory growth on high-uptime servers.
- **Request-Scoped Latency Recording**: Replaced module-global start timestamp with context-scoped `startMs` for accurate p50/p95 latency metrics under concurrent load.

### v0.7.36
- **Architecture de-bloat & hardening**: Removed 6 unused/overengineered modules (`shadow`, `incident`, `agent-budget`, `region`, `canary`, `maintenance`) and dead route registrations.
- **High-throughput buildRuntime memoization**: Eliminates per-token deep-cloning and schema validation on every streaming chunk.
- **Atomic round-robin pointer rotation**: Concurrent requests advance pointer immediately on candidate selection, eliminating race conditions on simultaneous tool calls.
- **Enhanced switchable error detection**: Direct parsing of HTTP status codes (`429`, `401`, `403`, `5xx`) and gRPC codes (`RESOURCE_EXHAUSTED`, `UNAVAILABLE`) alongside regex fallback.
- **Informative user exhaustion messaging**: Clear countdown notice with next key recovery ETA when all keys in a pool are cooling down.
- **Smart polling**: Client background polling paused when browser tab is inactive (`document.visibilityState`).

### v0.7.35
- **Lifecycle Cleanups**: Wrapped `credentials.resolve` patch and `ctx.on` event handlers (`llm/stream`, `agent/request-error`) in `ctx.effect` scopes with guaranteed unmount cleanup (#238, #239).
- **Settings & Secret Roles**: Added `.role('secret')` to `incidentGitHubToken` and `webhookActionToken` in `Config` schema for automatic UI masking (#237).
- **Settings Architecture & UI**: Added native `settingsScope` snapshot reading/saving in settings card with graceful bridge fallback (#235).
- **Localization (Changed in v0.8.2)**: Card uses `props.t` with `locale: NS`; plugin registers only `en`; no `settings.section` fallback and no bundled `ru`/`zh` tables (#236, #275, #277).
- **Dead Code Purge**: Removed obsolete `mountDashboard` routine after header-chip migration (#240).

- DeepSeek Harness (`dsh`), `engines.dsh`: `>=0.2.1-rc.2 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0 || >=0.4.0-rc.1 <0.5.0-0`.
