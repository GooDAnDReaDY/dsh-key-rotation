## 0.8.110 (2026-12-31)

### Fixed
- DSH 0.3 `dsh-llm-pi-ai` resolves the profile credential itself and ignores `llm.stream` `apiKey`/`headers`; the plugin now supplies the selected attempt's Bearer credential through the `llm-pi-ai/request-headers` waterfall for models listed in the new `piAiHeaderAuthModels` (`provider/model` globs, default `["opencode-go/deepseek-v4.1-flash"]`, editable in the settings card), while other OpenCode Go models stay on the native credential path instead of being rotated with wrong accounting (#703).
- Direct-dispatch candidate list filters keys still in cooldown; an open circuit still reports `CIRCUIT_OPEN` (with cascade fallback) when every candidate is cooling. Round-robin on the pi-ai path continues after the last successful key. `credentials.resolve(ref, { bypassRotation: true })` returns the decrypted native credential without pool selection; README en/ru/zh updated (#703).

### Changed
- `piAiHeaderAuthModels` uses optional `*`/`?` `provider/model` wildcards; an empty list disables the pi-ai header override. New en/zh settings-card strings are tracked in `dsh-russian-lang#819`. Client bundle 179,988 B (target ≤190,000 B, hard limit 262,144 B).

## 0.8.109 (2026-12-29)

### Added
- QoS traffic lanes (#673): `qosLanesEnabled` with `interactive` / `subagent` / `background` classification, reserved interactive keys (`interactiveReservedKeysCount`), protected RPM/TPM quota share (`interactiveReservedRatio`), shared-burst idle borrowing, background cascade target/controlled `QOS_BACKGROUND_THROTTLED`, `/status` `qosLanes`, `/metrics` per-lane counters and card controls.
- Balance auto-drain (#674): opt-in `balanceAutoDrainEnabled`, `balanceDrainMinUsd`, cached `balanceCheckIntervalMs` (≥300000 ms), hysteresis auto-undrain, last-key protection, `safeFetchJson`-based balance requests, `BALANCE_LOW_DRAIN` notifications and drain reason in key cards/header chip.
- What-If Replay (#675): sanitized trace snapshots, offline `POST /simulate {traceId, overrides}` returning `actual`/`simulated`/`changedSteps`, `404 trace-not-found`, Replay button and Escape-dismissible comparison modal (en/zh).
- Key TTL and cold canary probes (#676): `expiresAt` + `rotateAfterDays` / `expiryWarnDays` effective expiry, `daysLeft`/`expirySoon` in `/status`, 7/3/1-day alerts, opt-in `canaryProbeEnabled` with free `/models` probes that revoke only on 401/403.
- Source attribution (#678): safe caller tags, 32 sources/day cap with `other`, per-source/model buckets with persistence and 30-day compaction, `/usage?groupBy=provider|source|model` JSON/CSV with CSV injection protection, UI usage group selector.

### Fixed (audit #694–#701)
- QoS classifier maps `subagent:`/`subtask:` callerSource prefixes to the subagent lane; resolver selections now record QoS window/request counters (#694, #699).
- What-If replay captures all pool candidates with their paused/revoked/broken/draining/expired/quota/capability state, replays captured FAILED steps, honors `cooldownPeriodMs` and synthetic `cascade` providers, and no longer pollutes the default trace store (#696, #700, #701).
- Manual `/balance` refreshes apply the auto-drain/undrain policy immediately from the fresh balance result (#697).
- Canary lifecycle enforces a global budget of two sleeping keys per tick across pools and uses `safeFetchJson` for its free `/models` probe (#698).
- Attribution tags use an allowlist format (unknown/PII strings map to `other`), model buckets cap at 64/day, and CSV formula guarding also catches leading whitespace (#695).

### Changed
- Client bundle grows to 178,966 B (still ≤190,000 B target / 262,144 B hard limit) with new en/zh settings, badges, replay modal and usage group selector.
- `checkProviderBalance` now routes through `safeFetchJson` and forwards headers to injected fetch implementations; `safeFetchJson` forwards headers on the mock transport path.

## 0.8.108 (2026-12-29)

### Added
- Adaptive TTFT/stall key routing (#672): opt-in `adaptiveLatencyRouting` with per-key EWMA TTFT and stall-rate ordering over a decay window, `/status` metrics, selection-trace reasons, card settings and independently gated TTFT/stall indicators.
- Shadow (dry-run) policies (#677): `shadowPolicies.{preemptiveYield,cascade,budgetBlock}` record `SHADOW_*` hits and `shadowHits` counters without changing routing, pausing keys or cascading, with `/status` exposure and independently gated counter display.

### Changed
- WebUI bundle unloading (#671): client build compacts whitespace while keeping identifiers stable; shared `abortTimeout`/`modalShell` helpers, dead CSS/locale cleanup; `lib/client.js` is ~166 KB (166,234 B after audit localization; target ≤ 190,000 B) enforced by `pack-check` alongside the 262,144 B hard limit.

### Fixed
- Updater profile resolution (#668): honors `DSH_HOME`, named profiles, explicit `DSH_PROFILE_DIR`, empty `DSH_HOME`, and disables auto-update on profile name/directory conflict.
- Suppressed-error hygiene (#667): remaining silent catch handlers use `noteSuppressed`, `bestEffort` guards logger recursion and redacts secrets, with failure-input tests and an empty-catch AST scan.
- Maximum audit hardening (#682–#691):
  - Persistence restore ignores ephemeral `keyOutcomes` in `hasPoolActivity` (#682) and persists `shadowHits`; adaptive resolver resets the positional round-robin cursor after adaptive reordering and avoids double shadow counts inside request-scoped rotation (#683).
  - Adaptive/shadow dry-run evaluations no longer write into the fail-event ring or skew 24h cooldown analytics (#684); budget shadow sweep is daily-deduped per provider (#685).
  - Updater GET/HEAD now require `isTrustedUpdateReadRequest` (loopback Host, update header, same-origin/no-cross-site, rejects non-loopback forwarding) (#686).
  - Reset clears adaptive outcome samples; single-key shadow preemptive yield records hits; card numeric fields fall back to defaults instead of saving 0; paused-by-budget badge respects shadow mode (#687).
  - README triad ([EN](README.md)/[RU](README.ru.md)/[ZH](README.zh.md)), DESIGN, index.md and AGENTS.md synchronized: `notifyWebhook`, engines, defaults, full config/route tables, bundle size, route policy, Russian GUI row (#688).
  - `src/types/config.ts` + `lib/index.d.ts` updated to the live schema (62 global / 38 provider fields, adaptive/shadow settings, corrected `QuotaWindowType`/`notifyWebhook`) (#689).
  - Tests strengthened: AST scanner catches `void 0` and self-referencing `if` catch bodies, new client control/gating checks, en/zh dictionary parity + literal `t()` key coverage, updater handler guard, persistence/reset/cursor/event-ring regressions (#690).
  - Hygiene: auto-import writes `routingStrategy`; config bridge and updater register inside `ctx.effect`; shared `CONFIG_PATH`/`UPDATE_PATH`; unused exports/import removed; user-facing client errors localized via en/zh keys (#691).

## 0.8.107 (2026-12-27)

### Compatibility
- DSH `0.4.0-rc.1`: `engines.dsh` and DSH `@deepseek-ai/dsh-*` peer ranges extended with `>=0.4.0-rc.1 <0.5.0-0` while preserving 0.2/0.3 support (#679).
- Verified DSH 0.4 runtime/UI contracts and added semver regression coverage.

## [0.8.106] - 2026-12-24

### Added
- Vendored internal dsh-plugin-kit 0.2.0 into lib/kit/ (no runtime package dependency).
- Standard files and scripts/dsh-plugin-check.mjs; npm run check:self.

# Changelog
## 0.8.105 (2026-12-19)

- DSH 0.3 Desktop (#664): write routes accept the admitted owner Peer from DSH 0.3 WebServer; one-click updater accepts the owner peer; legacy Desktop/requestRejection paths remain.
- Hygiene (#665): replaced 21 silent error-suppression sites with debug/noteSuppressed logging in source and rebuilt client.


## 0.8.104 (2026-12-17)

### Fixed
- **Docs Drift, CHANGELOG Encoding & Release Traceability (#658, #659, #660, #661)**:
  - `index.md` synced with the released tree: Release line, test count (1113) and tarball allowlist (97 files); the `npm run check` drift guard is green on `main` (#658).
  - `CHANGELOG.md` structure restored (`# Changelog` first line), 0.8.99–0.8.103 entries rewritten in English, the 0.8.103 entry restored from the Gitea Release body and the lost `engines.dsh` token in 0.8.101 restored (#659).
  - Release traceability completed (#660): Gitea tag `v0.8.101` at `b5cc43e`, Gitea Releases for `v0.8.101`/`v0.8.102`, GitHub mirror tag and Release `v0.8.103` on sanitized commit `0d24e22`; `DESIGN.md` updated with verified facts; `tools/verify-release.mjs --all` verifies every CHANGELOG version tag and `package.json` match (with regression test).
  - Removed accidentally committed `package-lock.json` (−2004 lines) and gitignored it; pnpm-only lockfile rule documented in `AGENTS.md` and `index.md` (#661).

## 0.8.103 (2026-12-14)

- Fix (#656): runtime state no longer falls back to `process.cwd()`. With an empty `DSH_HOME`, the DSH home (`~/.dsh`) is used instead; a relative `persistencePath` resolves against the DSH home and is refused when no data dir is available.
- Test: regression covers the fallback, relative/absolute paths, and forbids `cwd` state in the lifecycle.

## 0.8.102 (2026-12-13)

- Fix (#653): key-switch recognition no longer triggers on arbitrary numbers and units. Bare `\b5\d\d\b` and `\b(?:rpm|tpm)\b` were removed from `SWITCHABLE_MESSAGE_PATTERN`: 5xx matches only with context (`http|status|code|error`), and without context only when not followed by a unit (`ms|s|tokens|chars|bytes|kb|mb|px`); `rpm`/`tpm` require words like `limit|quota|exceeded|reached|throttled`. Tests cover "512 tokens", "500 ms", "rpm settings" and negative cases (Fixes: #653).
- Fix (#652): `peerDependencies` for `@deepseek-ai/dsh-llm` extended with `>=0.3.0-alpha.1 <0.4.0-0` (Fixes: #652).
- Chore (#654): removed the stale `fix/q19` worktree (proved via `merge-base --is-ancestor`), synced the root checkout to `main`; root-owned file drift recorded in #654 (Fixes: #654).

## 0.8.101 (2026-12-12)

- Fix: `engines.dsh` now explicitly covers 0.3 pre-releases (`>=0.2.1-rc.2 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0`). The previous range did not include `0.3.0-rc.1` under semver prerelease rules, so the dsh 0.3.0-rc.1 loader rejected the bundle.

## 0.8.100 (2026-12-04)

- UI: added a native `⭐ Star on GitHub` link to the settings card footer (`.krot-foot`) with the `starCta` locale key (`en`/`zh`) (Refs: #647).

## 0.8.99

- Test: `persistence-287` and `wiring-607` now remove their temporary `krot-persist-*` and `krot-wiring-*` directories via `after()` — runs no longer leave garbage in `/tmp` (Fixes: #643).

## 0.8.98 (2026-11-29)

### Fixed
- **Credentials Patch Integrity, Client Fetch Hygiene & Error Surfacing (#635, #636, #637, #638)**:
  - Made the `credentials.resolve` patch idempotent (#638): re-`apply()` no longer wraps the wrapper (guard on `__dshKeyRotationOriginalResolve`), and `dispose` restores the strict original service function; the field remains the documented rotation-bypass integration point for sibling modules (balance inspector, lifecycle probes, resolver, `routes/{keys,testing,status}.js`).
  - Removed the dead synchronous `encryptConfig` export (`pbkdf2Sync`) from `lib/routes/config.js` and migrated tests to the production `encryptConfigAsync` path (#637), completing the #600/#621 async-crypto migration.
  - Replaced `catch (_) { void 0; }` swallows in the WebUI card with explicit error states (#636): new `tracesError` banner (`.krot-warn`) makes trace load/clear failures distinguishable from an empty result, and drain status refresh/cancel failures surface through the existing `drainActionError` channel.
  - Added `AbortSignal.timeout` to all client `fetch` calls (#635): GET 8s (update/trace/drain/preset-limits), mutating POST/DELETE 15s (drain/test/trace), simulator 30s, plugin update install 60s; timeout errors surface in the UI instead of hanging buttons.
  - Regression coverage: runtime test for patch idempotency (single wrapper, strict original restore, re-apply after dispose) and static invariants (no fetch without `signal` in sources and built bundle; no `void 0` swallows; dead export removed). Suite grew 1101 → 1105 tests.

## 0.8.97 (2026-11-27)

### Fixed
- **HTTP Routes Validation, Async Export & SSRF Hardening (#616, #619, #620, #621, #622, #623, #631)**:
  - Fixed `diagBuffer` `ReferenceError` and `deps.diagBuffer` buffer wiring in `POST /dsh-key-rotation/diag` (`lib/routes/telemetry.js`).
  - Added schema/provider/live-secret validation (`validateProviders`, `assertJson`, `scanForLiveSecrets`) to `POST /dsh-key-rotation/config-import`.
  - Fixed `PLUGIN_VERSION` resolution (`../../package.json`), preserved non-secret credential ref names in `maskConfig` (raising partial masking length threshold to `> 12` chars), and rejected invalid JSON in `/export`.
  - Switched `/export` encryption to non-blocking `encryptConfigAsync`.
  - Wrapped `readJson` in `try/catch` for `/balance` and `/preset-limits`, and enforced `isValidRef` validation on `/drain`.
  - Enforced strict Telegram `botToken` format validation in `POST /webhook-action`.
  - Routed default `ModelCatalog` fetches through `safeFetchJson` (with custom `headers` support) and removed dead `resetMs` parsing in `lib/pool.js`.
- **WebUI Simulator, DSH 0.2.2 Design Tokens, A11y & Localization (#617, #624, #625, #626)**:
  - Fixed `providersList` `ReferenceError` in WebUI `runSimulator` (`lib/client-src/50-card-main.js`).
  - Replaced nonexistent CSS custom properties with DSH 0.2.2 theme tokens (`--dsw-alias-border-l2`, `--dsw-alias-state-error-primary`, etc.) and added missing `.krot-*` styling classes and `@keyframes krot-shimmer`.
  - Migrated header chevron icon import to `@deepseek-ai/dsh-client-ui-primitives` (`IconChevronDownOutlineMedium`), added `Escape` dismissal, and improved dialog ARIA attributes.
  - Localized remaining UI strings (`searchProvidersPlaceholder`) and pruned 37 unused locale keys.
- **Rotation Clock Parity, Cascade Circuit Breaker & Tooling Hygiene (#618, #628, #629, #630)**:
  - Unified `recordLatency` in `lib/index.js` on `nowMono()` and passed `breaker` to all `executeCascade` paths in `lib/rotate.js`.
  - Added `--tag` support and sanitized mirror checks to `scripts/publish-github.sh`.
  - Aligned `@deepseek-ai/dsh-llm` `devDependencies` with `peerDependencies` (`semver.subset`), switched `test/build-client.test.mjs` to non-mutating `--check` mode, and synced `/usage` endpoint docs and `docs/design/DESIGN.md`.

## 0.8.96 (2026-11-16)

### Fixed
- **Sticky Session Affinity Key Distribution (Issue #28, #605)**:
  - Fixed candidate selection in `rotate()` stream lifecycle (`lib/rotate.js`), eliminating fallback to stale `pool.state.lastUsed` that previously caused all parallel chat sessions to collapse onto a single key.
  - Threaded `pool` reference into `sortAttemptList` across `lib/resolver.js` and `lib/rotate.js`, ensuring `SessionRouter` resolves and retains session sticky assignments directly on pool state.
  - Guarded sticky routing fallback in `lib/resolver.js` so unassigned sessions never prematurely fall back to global `lastUsed` when `sessionId` is present.
  - Added round-robin tie-breaking cursor across keys with identical minimum active session counts in `SessionRouter.prototype.selectLeastUsedKey` (`lib/session-router.js`), ensuring uniform multi-session distribution across pool keys.
  - Recorded `pool.state.lastUsed` and `pool.state.usageCounts` accurately on streaming completion in `lib/stream-metrics.js` and `lib/rotate.js`.

## 0.8.95 (2026-11-11)

### Publication Hygiene, Bundle Size Guard & Dead-Export Resolution
- **Gitea vs. Public Mirror Boundary Alignment (Issue #598)**: Restored `AGENTS.md` and `index.md` under Gitea git tracking (removing them from `.gitignore`) while excluding internal workflow/design files (`AGENTS.md`, `index.md`, `docs/`, `scripts/`, `tools/`) from public source archives via `.gitattributes` (`export-ignore`) and `scripts/publish-github.sh`. Documented the complete verification matrix and `pnpm audit --prod` security check in `AGENTS.md` and `index.md`.
- **Checkout Cleanliness & Package Size Guard (Issue #599)**: Added `scripts/pack-check.mjs` (integrated into `npm test` and `npm run pack:check`) to block stray `*.tgz` archives in checkout root, enforce the DSH Store 262,144-byte file limit (`WARN` at ≥ 256,000 bytes), and validate the `npm pack` allowlist. Added 256,000-byte warning threshold to `scripts/build-client.mjs` and documented out-of-checkout packaging (`npm pack --pack-destination /tmp`).
- **Production Helper Exports Resolution (Issue #600)**: Removed unused synchronous blocking `decryptConfig` export from `lib/routes/config.js` (migrating all crypto tests to the production non-blocking `decryptConfigAsync` path) and wired `createSafeDispatcher` directly into `safeFetchJson` in `lib/safe-fetch.js`. Recorded both decisions in `docs/design/DESIGN.md`.
- **Sanitized Changelog, Tests & Automated Leak Check (Issue #601)**: Removed local paths, unit names, and LAN IP literals from `CHANGELOG.md` and test suites (migrating test addresses to RFC 5737 TEST-NET ranges and `/tmp/stand`), and added automated leak checks into `tools/check.mjs` (`npm run check`).
- **Explicit Rejection Handling (Issue #603)**: Replaced four empty `.catch(() => {})` handlers across lifecycle persistence (`lib/lifecycle.js`), clipboard copy UI feedback (`lib/client-src/53-card-pool-rows.js`), and stream watchdog race cleanup (`lib/stream-watchdog.js`) with warning logs or explicit handling (`FAIL=0` in `preflight.sh`).

## 0.8.94 (2026-11-10)

### Reproducible Installation, Package Size Optimization & Single Source of Truth
- **Reproducible Dependency Resolution (Issue #594)**: Synchronized `pnpm-lock.yaml` with all declared `devDependencies` under `pnpm@10.33.2`, enabling deterministic `pnpm install --frozen-lockfile` and clean, green preflight validation from fresh clones.
- **Single Source of Truth & Clean Types Boundary (Issue #595)**: Removed redundant byte-for-byte duplicate `.js` files and duplicate `src/index.ts` from `src/`. Established `lib/` as the single canonical source of truth for runtime code, while retaining `src/types/` for `tsdown` type declaration bundling and aligning `tsconfig.json` exclusively to active types.
- **NPM Package Boundary Optimization (Issue #596)**: Added `!lib/client-src/**` exclusion pattern to `package.json` `files` field. Unused client source fragments are no longer packaged into npm releases, reducing the package file count from 118 to 105 and shaving 216 KB off unpacked installation size.

## 0.8.93 (2026-11-09)

### TypeScript Portable Declarations & Typecheck Integrity
- **Portable Config Declaration in TypeScript (Issue #591)**: Added explicit `Schema<any>` type annotation to `export const Config` in `src/index.ts`, eliminating the TS2742 error (`The inferred type of 'Config' cannot be named without a reference to '.pnpm/@deepseek-ai+cosmokit...'`) and fully restoring `npm run check` and `npm run typecheck` to clean exit code 0.
- **Package Types Inclusion & Compilation Alignment (Issue #592)**: Added `lib/**/*.d.ts` to `package.json` `files` field to ensure pre-compiled unified type declarations (`lib/index.d.ts`) generated by `tsdown` are reliably distributed in npm tarballs alongside runtime modules.

## 0.8.92 (2026-11-06)

### Audit Hardening, Safe Storage Access & Contract Sync
- **Safe Storage Access in Header Chip (Issue #587)**: Replaced blind `catch` blocks around `localStorage` with `bestEffort('header-chip.storage.get')` and `bestEffort('header-chip.storage.set')` in `KeyRotationHeaderChip` (`lib/client-src/60-header-chip.js`), safely handling sandboxed iframe restrictions while achieving `FAIL=0` in `dsh-plugin-preflight`.
- **Auxiliary Cryptographic & Network Dispatcher Review (Issue #588)**: Documented `decryptConfig` (synchronous offline/test derivation helper) and `createSafeDispatcher` (custom Undici connect-time lookup factory) in `docs/design/DESIGN.md`, defining their architectural role and relationship to async production runtime handlers.
- **Route Policy Contract Alignment (Issue #589)**: Fully synchronized the Route Policy table in `docs/design/DESIGN.md` with all 24 production endpoints from `lib/routes/paths.js`, documenting methods, loopback authorization requirements, and fail-closed security constraints for Blocks 11–16 features.

## 0.8.91 (2026-11-05)

### Configurable Chat Header Indicator Visibility & Immediate UI Reactivity
- **Configurable Header Chip Visibility (Issue #585)**: Added `showChatHeaderChip` setting in `lib/index.js` (default `true`) allowing users to show or hide the conversation header rotation status chip (`rot`) on demand.
- **Dedicated Interface & Display Section**: Moved header chip visibility control into a prominent, dedicated card section (`Interface & Display` / `界面与显示` / `Отображение в интерфейсе`) placed at the top of the plugin settings card.
- **Immediate Reactive Sync & Flicker-Free Local Cache**: Integrated deep reactive subscription to plugin settings service so toggling `showChatHeaderChip` immediately updates in the open chat header without requiring application restart. Added `localStorage` caching (`dsh_krot_show_header_chip`) to prevent layout shift (FOUC) on cold mount.
- **Source Code Modularity**: Separated error boundary and switch codes to `lib/client-src/13-error-boundary.js`, maintaining all client source fragments strictly under the 600-line limit while retaining zero runtime dependencies and a compact client bundle under 214 KiB.

## 0.8.90 (2026-11-05)

### Security Hardening, Error Diagnostics & Client Architecture Polish
- **Fail-Closed Credential Decryption (Issue #579)**: Switched resolver credential lookup to `decryptSecretFailClosed`. Corrupted encrypted keys (`enc:v1:...`) or invalid `DSH_KEY_SECRET` will now quarantine the key into `brokenUntil` and immediately rotate to healthy credentials, completely preventing unencrypted ciphertext leakage to upstream AI providers.
- **Diagnostics & Clean Error Handling (Issue #580)**: Replaced blind empty `catch {}` blocks across persistence, watchdog, atomic I/O, and routes with explicit error handlers and safe debug diagnostics, achieving `FAIL=0` on `dsh-plugin-preflight`.
- **Client Source Modularization (Issue #581)**: Decomposed `lib/client-src/50-card-main.js` into modular fragments (`50-card-main.js` and `51-card-tests-and-sync.js`), strictly enforcing the `< 600` line threshold across all UI source files while keeping the client bundle well under the 256 KiB limit (210,679 bytes).
- **Dead Code Cleanup (Issue #582)**: Removed unused `defaultKeyStateMachine` export from `src/core/state-machine.js`.

## 0.8.89 (2026-11-03)

### Interactive Header Chip UI & In-Chat Key Controls (Block 16 Release)
- **Interactive Header Chip Component (Issue #577)**: Enhanced `KeyRotationHeaderChip` (`lib/client-src/60-header-chip.js`) into a rich, interactive control center directly in the DeepSeek Harness chat header.
- **In-Chat Key Pinning & Selection**: Added instant dropdown selection to pin (`pinnedRef`) any key in the pool or restore `Auto (Round-robin)` rotation without opening the full settings page.
- **Prompt Cache & Health Badges**: Displays live prompt cache hit counters (`⚡ {promptCacheHits}`) and active/pinned key tails (`...tail`) with real-time health indicator status.
- **Quick-Action API Pinning Support**: Extended `/dsh-key-rotation/quick-action` route with `action: 'pin'` and audit event emission (`KEY_PINNED` / `KEY_UNPINNED`).
- **Detailed Health Endpoint**: Enriched `/dsh-key-rotation/health` to expose pool key manifests, individual key statuses (`active`, `pinned`, `paused`, `cooling`), and prompt cache hit statistics.

## 0.8.88 (2026-11-03)

### Subagent Concurrency Partitions & Task Isolation (Block 15 Release)
- **Subagent Partitions Module (Issue #575)**: Introduced `src/subagent-partitions.js` to detect child tasks and background subagents (`extractSubagentContext`) and partition pool capacity (`partitionPoolKeys`).
- **Primary Chat Immunity**: Protects main user conversations from rate limit spikes and concurrency starvation caused by parallel background tasks by reserving dedicated subagent keys (`subagentReservedKeysCount`) or applying isolated partitioning (`subagentPartitionStrategy: 'isolated' | 'shared-burst'`).
- **Per-Key Subagent Concurrency Caps**: Implemented `subagentMaxConcurrencyPerKey` (default: 2) to cap parallel subagent calls per key, preventing sudden RPM/TPM exhaustion.
- **Config & Schemastery Support**: Added `subagentPartitionsEnabled`, `subagentReservedKeysCount`, `subagentPartitionStrategy`, and `subagentMaxConcurrencyPerKey` across Schemastery configuration, pool builders, and TypeScript types.

## 0.8.87 (2026-11-03)

### Cache-Affinity Router for Hot Prompt Cache (Block 14 Release)
- **Cache-Affinity Module (Issue #573)**: Introduced `src/cache-affinity.js` with deterministic FNV-1a prompt prefix hashing (`extractPromptPrefixKey`) and LRU-managed `CacheAffinityRouter`.
- **Hot Prompt Cache Affinity**: Binds stable system prompts and context prefixes to the provider key that has already warmed the upstream prompt cache, maintaining high hit-rates (>80%) across conversation sessions and multi-step tool calls.
- **Synergistic Proactive Routing**: Cooperates with `applyPreemptiveYield` to ensure that hot-cache keys are prioritized only when they have safe token/request headroom, preventing cache optimization from triggering 429 rate limit failures.
- **Config & Schemastery Support**: Added `cacheAffinityEnabled`, `cacheAffinityTtlMs` (default: 5 minutes), and `cacheAffinityPrefixChars` (default: 2048 chars) across Schemastery configuration, pool builders, and TypeScript types.

## 0.8.86 (2026-11-03)

### Pre-emptive Token & Request Yield before 429 (Block 13 Release)
- **Pre-emptive Yield Module (Issue #571)**: Introduced `src/preemptive-yield.js` to evaluate active token and request headroom across provider keys using upstream `x-ratelimit-remaining-tokens`, `x-ratelimit-remaining-requests`, and reset window headers (`x-ratelimit-reset-tokens`).
- **Zero-Round-Trip Proactive Rotation**: Keys with low token balance (`< preemptiveSafetyMarginTokens`, default: 4000) or low request count (`<= preemptiveSafetyMarginRequests`, default: 2) yield execution priority to candidate keys with ample quota before any HTTP `429 Too Many Requests` or `insufficient_quota` failure occurs.
- **Graceful Degradation & Reset Recovery**: When upstream reset windows expire, capacity automatically restores to full priority. If all candidate keys in a pool are running on low quota, requests proceed using the key with highest remaining tokens or soonest reset time, avoiding false exhaustion.
- **Config & Schemastery Support**: Added `preemptiveRotationEnabled`, `preemptiveSafetyMarginTokens`, and `preemptiveSafetyMarginRequests` across Schemastery configuration, pool builders, and TypeScript types.

## 0.8.85 (2026-11-03)

### Inter-Token Stall & Zombie Stream Detector (Block 12 Release)
- **Watchdog Stream Protection (Issue #569)**: Added `withStreamWatchdog` and `StreamStallError` (`src/stream-watchdog.js`) to continuously monitor active token streams and protect against zombie HTTP connections and provider gateway hangs.
- **Differentiated Reasoning & Inter-Token Timeouts**: Configurable `stallInitialTimeoutMs` (default: 30s) prevents false positives during initial reasoning generation for DeepSeek R1 and OpenAI o1/o3, while `stallTimeoutMs` (default: 15s) immediately aborts stalled streams when tokens stop arriving mid-response.
- **Failover & Cooldown Integration (`src/rotate.js`)**: If a stall occurs before any token has yielded, the key is penalized and failover immediately rotates to the next available provider candidate. If a mid-stream stall occurs after partial output, the key is penalized and a structured `STREAM_STALLED` terminal chunk is delivered, keeping the conversation from hanging.
- **Config & Taxonomy Support**: Added `stallDetectionEnabled`, `stallTimeoutMs`, and `stallInitialTimeoutMs` to Schemastery `SettingsSchema` and `PoolConfig` types, and integrated `STREAM_STALLED` into error taxonomy and 24-hour operations analytics as a recoverable `TIMEOUT`.

## 0.8.84 (2026-10-31)

### DSH 0.2.2 Cordis Service Isolation Compatibility (Hotfix Release)
- **DSH 0.2.2 Strict Isolation (Issue #567, #568, GitHub #27)**: Resolved Cordis service access without explicit inject by introducing scoped inject guards for `webServer`, `settings`, and optional services across all HTTP routes, lifecycle hooks, and plugin updater.
- **Zero-Breakage Backward Compatibility**: Retained full compatibility with DSH 0.2.1 and headless environments while ensuring strict adherence to Cordis 0.2.2+ isolation rules.

## 0.8.83 (2026-10-31)

### TypeScript Migration & Type-Safe Core Architecture (Block 11 Release)
- **TypeScript Server-Side Architecture (Issue #524)**: Migrated server-side codebase to TypeScript with `src/` directory structure, strict `tsconfig.json`, and `tsdown` build pipeline generating `lib/index.d.ts`.
- **Domain Type Definitions (`src/types/`)**: Defined comprehensive TypeScript types for configuration schemas (`PoolConfig`, `ModelQuotaConfig`, `FailoverConfig`, `PluginConfig`), pool & key state machines (`KeyState`, `KeyStatus`, `PoolItem`, `ResolvedKey`, `RoutingDecision`, `QuotaWindow`), and Cordis service interaction contracts (`Context`, `LlmService`, `WebServerService`, `SettingsService`, `CredentialsService`).
- **Static Type Safety & Tooling**: Integrated `npm run typecheck` (`tsc --noEmit`) into `npm run check`, guaranteeing compile-time type safety across all configuration fields, service bindings, and event handlers with 0 errors.
- **Zero Runtime Dependencies**: All TypeScript build tools (`typescript`, `tsdown`, `@types/node`) maintained strictly in `devDependencies`, with `dependencies: {}` preserved.

## 0.8.82 (2026-10-30)

### Modernized UI Builder & JSX Pipeline (Block 10 Release)
- **Modern JSX/TSX Build Pipeline via esbuild (Issue #523)**: Replaced mechanical text concatenation with modern compiler-based build pipeline (`scripts/build-client.mjs`) using `esbuild`. Supports native JSX syntax with `React.createElement` transpilation.
- **Component JSX Modernization**: Migrated key client components (such as `Sparkline` and `KeyRotationHeaderChip`) to idiomatic JSX, improving clarity and maintainability while preserving strict modular scoping and zero runtime overhead.
- **Deterministic & Compliant Bundle Assembly**: Automated atomic output writing with size verification (< 256 KiB DSH Store limit, actual: ~207 KiB), UTF-8 charset preservation for multi-language localization (en, zh, ru), inline legal comments, and syntax verification (`node --check`).
- **CI/CD Drift Prevention**: Built-in `--check` mode in `build-client.mjs` ensuring `lib/client.js` is always strictly in sync with `lib/client-src/`.

## 0.8.81 (2026-10-30)

### Direct Extension Pipeline & Pure Key Resolution (Block 9 Release)
- **Direct Extension Pipeline without Monkey-Patching (Issue #526)**: Introduced clean credential injection and direct resolution pipeline via `resolveKeyDirectly` (`lib/resolver.js`). Bypasses monkey-patching of global `credentials.resolve` and direct mutations on foreign services.
- **Explicit Stream Options Delivery (`lib/rotate.js`)**: Passes resolved secrets directly through `directOpts` (`apiKey`, `headers.Authorization`, `_rotationKeyRef`) into `llm.stream`, allowing provider adapters to consume credentials without touching global process state. Preserved `dispatchStorage` as backward-compatible fallback for legacy runtimes.
- **Dedicated Key Penalty Manager (`lib/rotate-penalty.js`)**: Extracted `penalizeKey` into dedicated module (<200 lines) with dynamic header rate-limit tracking, backoff computation, quota window synchronization, early warning notifications, and cross-pool permanent pause fan-out, maintaining `lib/rotate.js` well below the 600-line modularity limit.

## 0.8.80 (2026-10-30)

### Layered Core Decoupling, Append-Only Journal & Dynamic Cordis Injection (Block 8 Release)
- **Layered Core Architecture (Issue #530)**: Reorganized algorithmic core into `lib/core/` (`state-machine.js`, `concurrency.js`, `quota.js`, `pool.js`, `rotate.js`, `index.js`) with backwards-compatible top-level facades in `lib/*.js`.
- **Dynamic Cordis Injection (Issue #528)**: Decoupled optional dependencies via dynamic `ctx.inject(['webServer'], ...)`, minimizing static requirements to `['llm']` and ensuring smooth headless/CLI execution.
- **Append-Only Journal Persistence (Issue #525)**: Implemented incremental append-only journaling (`*-journal.jsonl`) in `StatePersistence`, eliminating O(N) full-disk state serialization on routine key cooldowns and rotation events with automated rotation upon `flush()`.

## 0.8.79 (2026-10-30)

### Modular Route Layer, Schemastery Volatile & Key State Machine (Block 7 Release)
- **Modular Route Structure (Issue #522)**: Extracted route handlers into dedicated `lib/routes/` directory (`status.js`, `keys.js`, `metrics.js`, `balance.js`, `telemetry.js`, `testing.js`, `webhook.js`, `config.js`, `quick-action.js`, `guard.js`, `paths.js`) with legacy compatibility facades in `lib/ops-*.js`.
- **Schemastery Volatile Config Migration (Issue #551)**: Implemented `unwrapVolatileConfig` and deprecation headers (`X-DSH-Deprecated`, `Deprecation`) on deprecated config endpoints.
- **Key State Machine (Issue #529)**: Introduced finite state machine `KeyStateMachine` (`lib/key-state-machine.js`) with strict transition matrix (`VALID_TRANSITIONS`), audit trail, and state statistics.

## 0.8.78 (2026-10-30)

### Network Transports, Model Catalog & Predictive Quota Runway (Block 6 Release)
- **Network Transports & Canonical Token Normalization (Issue #546)**: Introduced dedicated `lib/transports/` layer separating wire protocol streaming and usage normalization. Created `lib/transports/tokens.js` with `normalizeUsageTokens` mapping heterogeneous usage payloads across OpenAI, Anthropic, Google Gemini, Ollama, and DeepSeek into canonical `{ inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, totalTokens }`. Created `lib/transports/sse.js` providing zero-dependency streaming Server-Sent Events parser (`createSseDecoder`, `parseSseStream`) with cross-chunk buffering, comment filtering, `[DONE]` stripping, and clean `AbortSignal` handling. Added wire parsers for OpenAI chat streams (`openai.js`) and Anthropic Claude Messages (`anthropic.js`) with split-event usage accumulation. Integrated canonical usage into `lib/stream-metrics.js`.
- **Central ModelCatalog with Cache Stampede Protection (Issue #550)**: Implemented domain service `ModelCatalog` (`lib/model-catalog.js`) with TTL-based caching and in-flight promise deduplication (`inflight = new Map<string, Promise<ModelMeta[]>>()`). Eliminates Cache Stampede by guaranteeing only one upstream `/models` request executes when multiple concurrent sessions query model capabilities simultaneously. Provides model capability normalization (context window, max tokens, reasoning, tools, vision) and resilient offline fallback (`KNOWN_MODELS_FALLBACK`).
- **Predictive Quota Runway & Burn Rate Preemption (Issue #549)**: Introduced `QuotaRunway` (`lib/quota-runway.js`) replacing reactive 429 rate-limiting with conservative predictive preemption. Calculates window burn rates (`percentUsed / elapsed`) and projected time to exhaustion (`etaMs = (100 - percentUsed) / rate`). Identifies keys projected to exhaust before provider reset windows (`exhaustsBeforeReset: etaMs < timeToReset`). Integrated directly into `sortAttemptList` in `lib/pool-selection.js`: keys risking quota exhaustion are preemptively deprioritized in favor of healthy credentials before encountering HTTP 429 failures.

## 0.8.77 (2026-10-30)

### Session Routing, Typed Error Taxonomy & Pre-First-Token Failover (Block 5 Release)
- **Pre-First-Token Failover & Request Attempt Loop (Issue #527)**: Introduced transaction-safe pre-first-token retry loop in `lib/rotate.js` with canonical `isContentChunk` detector (distinguishes model-visible tokens from stream envelopes and metadata). Stream metadata (such as `block-start`, `response-metadata`) emitted prior to the first content chunk is securely buffered; upon upstream failures (HTTP 429, 502, 503, connection drops) before any content token yields, the buffered metadata is cleanly discarded and the request seamlessly transitions to the next available healthy key without chat UI disruption or duplicate blocks.
- **Typed Error Taxonomy & Canonical classifyResponseError (Issue #547)**: Implemented `lib/errors.js` with structured envelope parsing for OpenAI, Anthropic, Google Gemini, Groq, and Ollama. Added robust RFC 1123 HTTP-Date and numeric seconds parser for `Retry-After` headers converting to exact millisecond cooldowns; mapped provider failures into typed `@deepseek-ai/dsh-llm` `LlmError` instances (`QUOTA`, `ACCOUNT_QUOTA`, `RATE_LIMIT`, `CONTEXT_WINDOW_EXCEEDED`, `INVALID_CREDENTIAL`, `SERVER`, `TIMEOUT`); updated `isSwitchableError` and `classifyFailure` to replace brittle text regex matching with structured JSON payload classification.
- **Bounded SessionRouter with LRU & Proactive Unsticking (Issue #548)**: Created standalone domain service `SessionRouter` (`lib/session-router.js`) with capacity limit (`MAX_SESSIONS = 1000`) and automatic 24-hour TTL expiration (`SESSION_TTL_MS`). Integrated Least-Used Initial Assignment to distribute new incoming sessions across least-loaded keys; implemented `unstickKey(failedKey)` in `lib/pool-selection.js` and key penalization to proactively unbind all sessions pinned to failed or cooling keys, guaranteeing seamless transparent failover on consecutive prompts.

## 0.8.76 (2026-10-30)

### Security Hardening, DNS Pinning & Mutation Integrity (Block 4 Release)
- **SSRF DNS Rebinding Prevention (Issue #557)**: Replaced single-shot DNS precheck with connect-time socket IP validation (`createSafeLookup`) via native HTTPS request handling (`fetchNativeJson`). Enforces loopback and private IP rejection at the exact moment the socket establishes connection across all attempts and redirects, completely neutralizing TOCTOU DNS rebinding with zero runtime dependencies.
- **Write-Origin Guard & Desktop Spoofing Elimination (Issue #516)**: Added `hasNonLoopbackForwarding` to detect requests proxied through LAN reverse proxies (`x-forwarded-for`, `x-real-ip`). Refused mutating requests (POST/PUT/DELETE/PATCH) lacking Origin or attempting to spoof Desktop headers (`@deepseek-ai/dsh-desktop/` User-Agent, `dsh-auth-` cookies, or `dsh-app://app` Origin) over LAN; ensured `/auto-import` strictly validates bodies and fails closed.
- **Config Import Optimistic Concurrency & Revision Integrity (Issue #553)**: End-to-end optimistic revision tracking in config import; dry-run preview returns settings revision, WebUI client (`50-card-main.js`) stores preview revision and transmits `expectedRevision` upon apply; backend validates revision match and converts `SETTINGS_CONFLICT` during `settings.replace` into HTTP 409 Conflict with clear preview invalidation guidance instead of generic 500 errors.

## 0.8.75 (2026-10-30)

### Dependencies, Cleanup & Audit Finalization (Block 3 Release)
- **Zero Runtime Dependencies & Security Hardening (Issues #520, #535)**: Completely removed `undici` dependency and eliminated 5 high/moderate vulnerabilities (`pnpm audit --prod` reports 0 vulnerabilities); `safe-fetch.js` rewritten using standard `globalThis.fetch` and pure Node.js DNS/IP validation.
- **Atomic I/O Cleanup (Issue #521)**: Crash-safe file writes now safely clean up `.tmp` files on write/sync/rename errors, and `cleanupStaleTmpFiles` purges abandoned temporary files on startup.
- **Request Budget Inheritance & Signal Management (Issue #464)**: `maxAttempts` and `maxDurationMs` properly propagated from settings to `buildRuntime()` and `pool-builder`; `createRequestBudget` removes caller `AbortSignal` listeners upon `dispose()`; guaranteed cleanup in `rotate.js` `finally` block; traffic smoother now receives `budget.signal`.
- **Selection Trace Diagnosability (Issue #461)**: Candidate evaluation now logs detailed `SKIPPED` steps (`PAUSED`, `REVOKED`, `BROKEN`, `DRAINING`, `COOLDOWN`, `CAPABILITY_MISMATCH`, `QUOTA_EXHAUSTED`); added interactive Selection Trace UI inspector in settings card.
- **Managed Key Drain UI & Concurrency Robustness (Issue #463)**: Added interactive Managed Key Drain section in settings card; enhanced `ConcurrencyTracker` with `touch()` and prolonged 30m stale threshold for long-running streaming generation.
- **Offline Simulator Parity (Issue #462)**: Audit verification finalized following Block 2 quarantine cloning, Map lookup, and per-Context isolation fixes.

## 0.8.74 (2026-10-30)

### Rotation & Routing Reliability (Block 2 Release)
- **Error Status Normalization (Issue #545)**: `isSwitchableError` now normalizes string and numeric `code: "429"` / `429` to HTTP 429 when `status` is absent, ensuring default `switchCodes` trigger key rotation.
- **Quick Action Skip (Issue #540)**: Quick action skip now atomically synchronizes both `targetPool.state.pointer` and `cursor`, ensuring resolver round-robin picks the newly advanced key immediately.
- **Tiers & Tier-Priority Routing (Issue #541)**: Propagate `p.tiers` to `pool-builder` options, fix `typeof tiers === 'object'` syntax error, and add `tier-priority` strategy to Schemastery and resolver.
- **Traffic Smoothing Leaky Bucket (Issue #538)**: Implemented Generic Cell Rate Algorithm (GCRA) in `TrafficSmoother` to atomically reserve micro-queue slots ahead of sleep, preventing two concurrent requests from claiming the same time slot.
- **Simulator Quota & Broken Key Parity (Issue #534)**: `simulateRouting` now clones `brokenUntil`, `tokenUsage`, and `quotaWindows` into simulator pool state, properly filtering out unavailable keys.
- **Simulator Provider Map Lookup (Issue #536)**: Corrected `runtime.providerToPool` Map resolution in `ops-telemetry` simulator route, returning 404 for unrecognized providers.
- **Config Import Concurrency (Issue #553)**: Added optimistic revision check via `expectedRevision` in `handleConfigImport`, returning 409 Conflict upon concurrent modification.
- **Config Import Fail-Closed (Issue #533)**: `handleConfigImport` fails closed with 503 Service Unavailable when `settings.replace` is unavailable, preventing false-positive `{ applied: true }`.
- **Instance & Context Isolation (Issue #544)**: Introduced `KeyDrainManager`, `SelectionTraceStore`, and `DiagBuffer` classes with per-context lifecycle binding; disposal of one plugin instance cleanly purges only its own draining keys and telemetry without corrupting peer instances.

## 0.8.73 (2026-10-30)

### Security & Hardening (Block 1 Security Release)
- **Origin & Bridge Guard**: Reject unauthenticated mutating requests without Origin/Referer (#516).
- **Key Endpoint Protection**: Forbid plaintext credential reveal via `GET /dsh-key-rotation/key` (403 Forbidden) (#543).
- **Safe Export Webhook Masking**: Mask real `notifyWebhook` URLs and embedded credentials during masked config exports (#532).
- **Secure Export Passphrase Transport**: Passphrase for encrypted exports is now transmitted via `POST` JSON body instead of URL query string (#552).
- **Selection Trace Sanitization**: Redact upstream API tokens and error details before recording steps to selection trace (#537).
- **Fail-Closed Balance & Probe Inspection**: Prevent sending ciphertext credentials (`enc:v1:...`) upstream if decryption fails (#539).
- **PBKDF2 Iteration Bounds & Async KDF**: Enforce strict iteration limits (`10000..200000`) and async derivation to eliminate event-loop blocking DoS (#542).

## [0.8.80] - 2026-10-30

### Changed
- **#530 (M) Domain Core Layer (`lib/core/`)**: Structured domain core modules under `lib/core/` (`state-machine.js`, `concurrency.js`, `quota.js`, `pool.js`, `rotate.js`, `index.js`) while maintaining transparent backwards-compatible root facades.
- **#528 (M) Cordis Dynamic Dependency Injection**: Reduced required static `inject` array to minimal `['llm']`. Wrapped HTTP routes and WebServer lifecycle in `ctx.inject(['webServer'], ...)`, enabling fully headless/CLI operation without crashing when WebServer or settings are unmounted.
- **#525 (M) Append-Only Event Journal Persistence**: Introduced incremental append-only event journaling (`*-journal.jsonl`) alongside debounced periodic atomic snapshots. Eliminates heavy O(N) full state tree disk rewrites on routine key switches and cooldowns, automatically compacting and rotating upon snapshot flush.

## [0.8.79] - 2026-10-30

### Changed
- **#522 (M) Routes Modularization (`lib/routes/`)**: Unified HTTP operational routes structure. Extracted individual route registrars (`status.js`, `keys.js`, `metrics.js`, `balance.js`, `telemetry.js`, `testing.js`, `webhook.js`, `config.js`, `quick-action.js`, `guard.js`) with backwards-compatible re-export facades in `lib/ops-*.js` and `lib/routes-ops.js`.
- **#551 (M) Schemastery Volatile Config Migration**: Eliminated custom HTTP config bridge dependency in favor of native Schemastery `.volatile()` schema and `unwrapVolatileConfig()`. Added deprecation warnings and `X-DSH-Deprecated` headers on legacy `/dsh-key-rotation/config` endpoints.
- **#529 (M) Key State Machine (`lib/key-state-machine.js`)**: Encapsulated key rotation state transitions into a formal, deterministic State Machine (`ACTIVE`, `COOLDOWN`, `PROBING`, `EXHAUSTED`, `PAUSED`, `REVOKED`) with transition history tracking, strict transition rule enforcement, and state distribution statistics.

## [0.8.72] — 2026-10-23

### Security
- **Fail-closed write-origin guard (#516):** Mutating HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`) without `Origin` header are now rejected with `403 Forbidden` unless positively identified as the Desktop shell (UA contains `@deepseek-ai/dsh-desktop/` AND Cookie contains `dsh-auth-`). Previously, any LAN/Tailscale client whose requests were forwarded via `dsh-lanmode` (loopback socket) could bypass source validation on all write routes.
- **`/auto-import` fail-closed body validation (#516):** Invalid JSON body now returns `400 Bad Request` instead of silently importing all discovered keys. Auto-import requires explicit `refs` array or `all: true`.

### Added
- `isDesktopShellRequest(req)` predicate in `lib/pool.js` for positive Desktop shell identification.
- `test/issue-516-write-origin-guard.test.mjs` — dedicated regression test suite (3 tests).

### Changed
- `isTrustedBridgeRequest` in `lib/pool.js`: absent Origin on write requests now checks Desktop shell credentials or same-origin Referer before passing.
- Client card `runAutoImport` sends `{ all: true }` instead of `{}`.
- Updated 7 existing test files to match new fail-closed semantics.
- Updated `README.md`, `README.zh.md`, `docs/design/DESIGN.md`.

## 0.8.71 - 2026-10-22

### Bug Fixes
- **Complete Chinese (zh) Localization for Interactive Routing Simulator (#514, PR #515)**:
  - Added 13 missing Chinese translations to `zh` dictionary in `lib/client-src/10-locales.js` for the Interactive Routing Simulator dialog (`simulatorTitle`, `simulatorDesc`, `simulatorRun`, `simulatorRunning`, `simulatorSelectProvider`, `simulatorSelectModel`, `simulatorMaxAttempts`, `simulatorEvent`, `simulatorEventSuccess`, `simulatorEventRateLimit`, `simulatorEventServer500`, `simulatorResults`, `simulatorNoResults`).
  - Recompiled `lib/client.js` bundle (194,681 bytes) meeting strict size and line constraints.
  - Added automated test `test/issue-514-i18n-zh-simulator.test.mjs` verifying 100% key parity between English and Chinese dictionaries (248 keys each).

## 0.8.70 - 2026-10-20

### Bug Fixes
- **Fix Fatal Crash in sweepExpired & Isolate Clone Metadata (#513, GitHub #26)**:
  - Guarded `sweepExpired` in `lib/pool.js` and the periodic sweep timer in `lib/index.js` with `if (!st || !(st.failedUntil instanceof Map)) continue;` to safely skip non-pool-state values.
  - Isolated clone route metadata tracking inside `CloneLifecycleManager` (`this.knownClones`) rather than polluting `poolState` with `Set` objects (`${provider}:clones`).
  - Added regression test `test/github-issue-26-sweep-expired.test.mjs` verifying `sweepExpired` robustness with heterogeneous data and clean `poolState` boundaries.

## 0.8.69 - 2026-10-19

### Features
- **Automated Clone Route Lifecycle & Settings Synchronization (#502)**:
  - Added `lib/clone-lifecycle.js` orchestrating automatic configuration, key pools, and parameter synchronization for auxiliary clone routes.
  - Cloned worker routes dynamically inherit primary model, temperature, top-p, context window limits, and token buckets while isolating per-key rotation states.
  - Supported graceful route drain via `key-drain.js` (`getInFlight` & `getActive`), ensuring active in-flight requests finish cleanly before clone route teardown.

### Bug Fixes
- **Prompt Cache Periodic Maintenance Sweep (#511)**:
  - Wired `compactPromptCache(pool, 30, now)` into the plugin's periodic maintenance sweep alongside `compactUsage`.
  - Automatically purges prompt cache telemetry entries older than 30 days to prevent unbound memory growth during continuous production uptime.

### Refactoring & Code Quality
- **Core File Modularization (< 600 Lines Standard) (#512)**:
  - Decomposed oversized monolithic modules to comply with `dsh-plugin-authoring` and `dsh-plugin-preflight` standards.
  - Extracted key selection algorithms and sticky session routing from `lib/pool.js` into `lib/pool-selection.js` (bringing `pool.js` down from 654 to 521 lines).
  - Extracted streaming success telemetry and proactive limit detection from `lib/rotate.js` into `lib/stream-metrics.js` and deduplicated cascade fallbacks (bringing `rotate.js` down from 716 to 595 lines).
  - Decomposed monolithic UI card component `lib/client-src/50-card-main.js` (2,141 lines) into modular fragments: `50-card-main.js` (550 lines), `51-card-pool-mutators.js` (501 lines), `52-card-pool-rows.js` (590 lines), and `53-card-dialogs-and-render.js` (500 lines), ensuring 100% deterministic compilation and <600 lines for every source fragment.

## 0.8.68 - 2026-10-19

### Features
- **24h Error Breakdown & Load Distribution Analytics (#505)**:
  - Rolling 24-hour analytics engine (`lib/ops-analytics.js`): tracks sliding 24-hour request outcomes, key load distribution percentages, failovers, and cascade occurrences without memory leaks via bounded ring buffers.
  - Multi-category failure classification: categorizes upstream errors into `429 Rate Limit`, `5xx Server`, `Timeout`, `Quota`, `Auth`, and `Other`.
  - Health Index indicator: calculates the percentage of requests served clean on first attempt without failovers or retries (`cleanRequests / totalRequests * 100%`).
  - Cooldown recovery telemetry: computes the average recovery time (`avgCooldownRecoveryMs`) from recent failure and recovery events.
  - Settings Card UI: renders interactive Health Index badges (`🛡️ Health Index: 98% (clean)`), 24h error breakdown pills (`429: 2`, `5xx: 1`, `Timeout: 0`), cascade counters (`🔀 Cascades: X`), and average recovery time pills.
- **Prompt Cache Savings Dashboard & Calculator (#497)**:
  - Multi-provider prompt cache parser (`lib/prompt-cache.js`): extracts prefix cache hit and miss tokens across streaming and non-streaming responses from DeepSeek (`prompt_cache_hit_tokens`), Anthropic (`cache_read_input_tokens`), and OpenAI (`prompt_tokens_details.cached_tokens`).
  - Financial savings engine: computes real-time USD cost savings based on provider-specific token discount tariffs (~90% discount on cache hits).
  - Multi-window rolling aggregation: aggregates cached tokens, total input tokens, hit ratio (%), and dollar savings across 24h (`d1`), 7d (`d7`), and 30d (`d30`) sliding windows, plus per-model and per-key breakdowns.
  - Settings Card Widget: compact «⚡ Prompt Cache Savings» card displaying 24h, 7d, and 30d cache hit tokens, effective cache hit ratio (%), and cumulative dollar savings.
  - Telemetry & reporting: exposes prompt cache summaries and 24h analytics in `/dsh-key-rotation/status` and `/dsh-key-rotation/usage`.

## 0.8.67 - 2026-10-19

### Features
- **Full Pool Configuration Export & Import (#504)**:
  - Masked export: exports topology and pools with masked credentials (`sk-...cdef`) and hidden webhook secrets, safe for bug reports and sharing.
  - Full backup export with AES-256-GCM encryption: optional passphrase encrypts configuration with PBKDF2 (100,000 iterations) using standard `node:crypto`.
  - Config import route `POST /dsh-key-rotation/config-import`: supports file upload, raw JSON, or encrypted payload with passphrase decryption.
  - Diff preview mode: `dryRun: true` returns summary of created/updated/removed providers and keys count before applying.
  - Interactive UI in Settings card: modal drawers for Export (masked vs full, optional passphrase) and Import (file upload, merge vs replace modes, diff preview, apply).
- **Quick Key Actions in Chat Header Popover (#499)**:
  - Extended `KeyRotationHeaderChip` popover: displays active provider and key tail (`...abcd`) for each configured pool.
  - Interactive inline action buttons:
    - ⏭️ **Skip**: advances active key cursor to the next healthy candidate in the pool without leaving chat.
    - 🔄 **Reset**: immediately resets failure counts, cooldowns, and circuit breaker for the active provider.
    - ⏸️ **Pause**: toggles pause state on the currently active key for immediate fault isolation.
  - Endpoint `POST /dsh-key-rotation/quick-action`: secure loopback-validated operational route executing skip, reset, and pause commands with audit telemetry events.

## 0.8.66 - 2026-10-19

### Features
- **Dynamic Reset Scheduler Based on Rate-Limit Headers (#498)**:
  - Exact cooldown alignment: parses upstream `retry-after`, `x-ratelimit-reset-*`, and `anthropic-ratelimit-*-reset` headers or message duration patterns upon rate-limit failures, setting precise cooldown `failedUntil = now + dynamicCooldownMs` (+250ms safety jitter, bounded by `maxCooldownMs`) with `resetReason = 'header'`.
  - Immediate unref recovery timer: schedules an exact unref `setTimeout` wake-up for the penalised key right when the upstream window rolls over, rather than waiting up to 30s for the periodic sweep.
  - Exposes `resetReason` and `headerResetMs` in `/dsh-key-rotation/status` and WebUI countdown badge (`⏳ reset in Xs (header)`).
- **Upstream Balance Inspector & Credit Tracking (#495)**:
  - Multi-provider balance checker (`lib/balance-inspector.js`): queries live account balances and remaining credits for DeepSeek (`/user/balance`), SiliconFlow (`/v1/user/info`), OpenRouter (`/api/v1/auth/key`), and OpenAI (`/v1/dashboard/billing/credit_grants`).
  - Balance ops route `GET/POST /dsh-key-rotation/balance` (`lib/ops-balance.js`): queries cached balances or triggers immediate live balance inspection across provider keys.
  - Pre-emptive empty balance protection: keys with confirmed zero balance (`isZero: true`) enter a soft pause (`EMPTY_BALANCE_PAUSED`), avoiding upstream dispatch failures, and auto-resume immediately when refreshed with positive balance.
  - Persistent balance state: balances are cached in `pool.state.balances` and persisted across harness restarts via `lib/persistence.js`.
  - WebUI integration: interactive `Check Balances` action button in provider footer and real-time balance badge pills (`💰 15.50 CNY`, `💰 $4.20`) on key cards.

## 0.8.65 - 2026-10-18

### Features
- **Traffic Smoothing Micro-Queue (#496)**:
  - Leaky bucket traffic smoother (`lib/traffic-smoother.js`) absorbs short micro-bursts ($\le 1$s) across multi-agent workflows without tripping upstream per-second or per-minute rate limits or triggering cooldown churning.
  - Configurable `trafficSmoothingBurst` (default 5 or `ceil(rpmLimit/12)`) and `maxQueueWaitMs` (default 800ms).
  - If scheduled micro-queue delay exceeds `maxQueueWaitMs`, the smoother flags burst overflow, immediately rotating to the next candidate key in the pool.
  - Live metric `smoothedRequests` exposed on provider status, with `TRAFFIC_SMOOTHED` audit events.
- **Accurate Dynamic Provider Limits & Canonical Presets (#503)**:
  - Header limits detector (`lib/provider-limits-detector.js`): extracts dynamic rate limit headers (`x-ratelimit-limit-*`, `x-ratelimit-remaining-*`, `x-ratelimit-reset-*`, `anthropic-ratelimit-*`, `retry-after`) from upstream provider HTTP responses into `pool.state.detectedLimits`.
  - Canonical provider presets catalog for DeepSeek, Groq, OpenCode, Anthropic, OpenAI, SiliconFlow, Mistral, Gemini, and OpenRouter with standard RPM, TPM, burst capacity, and calendar reset window specifications.
  - Endpoint `GET/POST /dsh-key-rotation/preset-limits` to query and auto-apply canonical limits to configured providers.
  - WebUI button `⚡ Preset Limits` for 1-click rate limit configuration and live upstream limits indicator badge (`⚡ 60 RPM · 100k TPM`).

## 0.8.64 - 2026-10-18

### Features
- **Permanent Auth Pause & Granular Error Policies (#501)**:
  - Differentiated error actions: upstream authentication failures (HTTP 401, 403, `invalid_api_key`, `unauthorized`) immediately place the failing key into a permanent auth pause state (`pausedRefs.add`, `pauseReasons.set('AUTH_FAILURE_PAUSED')`, `failedUntil: Infinity`, `KEY_AUTH_PAUSED`).
  - Dead or unauthorized keys are stopped from waking up repeatedly every 60s cooldown, preventing repetitive broken dispatches.
  - Granular soft error handling: transient infrastructure drops (HTTP 502, 503, 504, `TIMEOUT`, socket drops) receive a short flat cooldown (<=10s) without doubling exponential penalty counters or incrementing toward recoverable quarantine.
  - Successful Test Matrix / manual re-test probe automatically unpauses the key.
- **Automatic Model Capabilities Discovery & Routing (#500)**:
  - In `lib/sandbox.js` (`probeModels`), parse and return array of supported model IDs from upstream `/models` (`body.data.map(m => m.id)`).
  - Discovered model capabilities are cached per key (`pool.state.modelCapabilities: Map<ref, Set<modelId>>`).
  - In `lib/resolver.js` and `lib/rotate.js`, filter candidate keys for a requested model so prompts are never dispatched to a key that doesn't support that model (e.g., DeepSeek-R1 vs DeepSeek-Chat V3). Keys not yet probed are optimistically allowed.
  - Atomic persistence across restarts: `pausedRefs`, `pauseReasons`, and `modelCapabilities` serialize and restore atomically via `lib/persistence.js`.
  - Settings Card UI: Display `Auth Paused (401/403)` status badge and discovered model count badges (`🤖 Nm`) on configured keys.

## 0.8.63 - 2026-10-16

### Added
- **Configurable Switch to Disable Chat Header Status Chip (#493 / GitHub #25)**:
  - Added `showChatHeaderChip` boolean setting (defaults to `true` for 100% backward compatibility) in `SettingsSchema` and runtime configuration.
  - Added user-facing toggle in the Settings card ("Chat Header Status Chip" / "聊天头部状态按钮") under rotation settings.
  - `KeyRotationHeaderChip` (`conversation.session.header.utilities`) dynamically subscribes to settings and checks server health state, cleanly returning `null` when disabled without taking up conversational header toolbar space.
  - Additive field `showChatHeaderChip` exposed in `/dsh-key-rotation/status` and `/dsh-key-rotation/health`.

## 0.8.62 - 2026-10-16

### Added
- **Session-Aware Sticky Routing Affinity for Prompt Caching (#489)**:
  - Enhanced `sticky` routing strategy with LRU session affinity (`pool.state.sessionSticky`, capped at 500 active sessions).
  - Parallel DSH chat sessions or multi-agent subtasks retain dedicated sticky keys based on `sessionId` (`options.sessionId` / `options.session` / `options.metadata.sessionId`), preventing cross-session cache evictions and maximizing prompt prefix cache hit rates for Anthropic, DeepSeek, and OpenAI.
  - Graceful failover to the next healthy candidate if a session's pinned key is in cooldown or quota-exhausted; automatic eviction from session map on error.
- **1-Click Test Matrix Dashboard (#490)**:
  - Added `/dsh-key-rotation/test-matrix` endpoint in `lib/ops-test.js` supporting batch validation of all configured keys across all pools with bounded concurrency (5 workers) and latency tracking.
  - Added "⚡ Test All Keys" action button in the WebUI Settings Card with an interactive results modal displaying operational key status, latency in milliseconds, and error details.
- **Zero-Config Pool Auto-Discovery & 1-Click Import (#491)**:
  - Added `/dsh-key-rotation/discover` and `/dsh-key-rotation/auto-import` endpoints in `lib/ops-keys.js`.
  - Automatically scans `~/.dsh/.credentials.yaml` and environment variables for unconfigured provider keys matching standard patterns (`DEEPSEEK_API_KEY`, `OPENCODE_GO_API_KEY_*`, `OPENAI_API_KEY`, `GROQ_API_KEY`, etc.), excluding keys already assigned to rotation pools.
  - Added smart auto-discovery banner to the Settings Card with 1-click import into provider pools.

## 0.8.61 - 2026-10-15

### Fixed
- **Prevent Transient Rate Limit Deadlocks from Calendar Quota Locks (#486 / GitHub #24)**:
  - Upstream errors returning transient 429, RPM/TPM exhaustion, or concurrency limits (such as SenseNova `{"message":"rpm exhausted","type":"quota_exceeded_error"}` or `{"message":"inference exceeds tpm/rpm limit","code":"insufficient_quota"}`) are now classified as `isRateThrottling` and excluded from `isQuota`.
  - Transient rate limits receive standard short backoff (`cooldownMs` with jitter) rather than being locked out until next UTC midnight.
  - Cleared `pool.state.quotaWindows` in `recordSuccess` upon first successful request.
  - Extended background `autoUnbreakBrokenKeys` and proactive health probing to probe keys with calendar quota locks, restoring healthy keys immediately upon receiving 200 OK from upstream.
  - Added `INSUFFICIENT_QUOTA` and present-tense regex matches to switchable error classification.

### Added
- **Sticky Key Routing Strategy to Preserve Prompt Caching (#487 / GitHub #23)**:
  - Added `'sticky'` routing strategy option in settings and provider configurations.
  - In `'sticky'` mode, the resolver retains the same active key across consecutive requests as long as it remains healthy, maximizing prefix prompt cache hit rate on providers that cache per API key (Anthropic, DeepSeek, OpenAI).
  - Automatically fails over to the next healthy key in the pool if the sticky key experiences an error or cooldown, then sticks to the new key.
  - Added UI dropdown selection in the Key Rotation Settings Card with English and Chinese localizations.

## 0.8.60 - 2026-10-14

### Changed
- **PeerDependencies Expanded for DSH Core 0.2.1-alpha.2 (#484)**:
  - Updated `@deepseek-ai/dsh-llm` peerDependency range to `^0.1.7-rc.2 || >=0.2.0-rc.1 <0.2.1-0 || >=0.2.1-alpha.1 <0.2.2-0`.
  - Fixes plugin skipping under DSH core `0.2.1-alpha.2` caused by `<0.2.1-0` SemVer prerelease boundary in `evaluatePluginCompatibility`.
  - Verified full runtime compatibility with `dsh-llm@0.2.1-alpha.2` API, key failover rotation on 429 errors, and `/dsh-key-rotation/status` reporting.
  - Added acceptance test suite `test/dsh-llm-021-alpha2.test.mjs`.

## 0.8.59 - 2026-10-14

### Refactored & Cleaned
- **Legacy Settings Registration Removed (#482)**:
  - Deleted dead legacy `settings.register` branch in `lib/index.js`, fixing static configuration liveness to use standard `createConfigReader`.
- **Dead Subscriptions & Settings Fallbacks Removed (#482)**:
  - Removed dead `ctx.on('config')` subscription in `lib/config-compat.js`.
  - Removed unreachable legacy `settings.get` fallback in `createProviderProfilesReader` in favor of standard `settings.describe`.
- **Test Harness Synchronization (#482)**:
  - Updated test fixtures for modern descriptor caching and multi-listener lifecycle events.

## 0.8.58 - 2026-10-13

### Fixed
- **Early-Warning Notification Dispatch (#477)**:
  - Connected `notifyEarlyWarning` during key penalization in `lib/rotate.js` when healthy pool capacity drops to or below `earlyWarningKeyThreshold`.
  - Added export `notifyEarlyWarning` in `lib/index.js` and wired dependency through `createRotate`.
- **Proactive Health Probing Logging (#478)**:
  - Replaced empty catch block in `lib/lifecycle.js` `setupProactiveHealthProbeEffect` with structured debug logging (`logger?.debug`), eliminating silent swallowed exceptions.
- **Key Drain Lifecycle Teardown (#479)**:
  - Registered `setupKeyDrainEffect` in `lib/lifecycle.js` to ensure module-level `drainingKeys` map is wiped cleanly on plugin teardown/dispose via `clearAllDraining()`.
- **Quota Reset Window Schema Validation (#480)**:
  - Connected `QUOTA_WINDOW_TYPES` into `SettingsSchema` via `Schema.union(QUOTA_WINDOW_TYPES).default('midnight_utc')`.
  - Connected `isBlockedUntilReset` in `lib/ops-status.js` to accurately expose calendar-based reset lock status.

## 0.8.57 - 2026-10-12

### Added
- **Tier-based / Cost-aware Routing (`tier-priority`) (#475)**:
  - Added `tier-priority` routing strategy and optional per-key `tiers` configuration.
  - Automatically sorts and routes requests through tier 1 keys first, gracefully falling back to tier 2 only when primary tier keys are cooling down or exhausted.
- **Proactive Health Probing (#475)**:
  - Added opt-in `proactiveHealthProbing` and `proactiveProbeIntervalMs` background lifecycle effect.
  - Automatically sends lightweight probe pings for keys in cooldown or quarantine to restore healthy status proactively without waiting for user failover.
- **RPM / TPM Micro-Throttling (#475)**:
  - Added opt-in `microThrottling` and `microThrottleMaxMs` options.
  - If a key hits rate limits but the sliding window resets within `microThrottleMaxMs` (default 1000ms), resolves inline micro-sleep rather than failing over prematurely.
- **Early-Warning Alerts (#475)**:
  - Added `earlyWarningNotify` and `earlyWarningKeyThreshold` options.
  - Automatically dispatches webhook alerts when available healthy keys drop below threshold (e.g. 25%) before pool-wide exhaustion.
- **Interactive Routing Simulator UI (#475)**:
  - Integrated an interactive simulator section into Web Settings UI backed by `/dsh-key-rotation/simulate`.
  - Enables playground testing of rotation, synthetic rate limits, and failure fallback traces without sending live upstream requests.

## 0.8.56 - 2026-10-12

### Fixed
- **Prevent Soft Transient Errors from Triggering Key Quarantine (#473)**:
  - In `lib/rotate.js`, soft failures (`TIMEOUT`, 5xx, socket disconnects) no longer increment `failCounts` nor trigger the 30-minute `brokenUntil` quarantine.
  - Synchronized `rotate.js` quarantine checks with `recordFailure` in `lib/pool.js` which deliberately excludes soft failures from exponential penalties.
  - Added unit test coverage verifying soft failures do not trip quarantine while 3 hard failures correctly trigger recoverable quarantine.

## 0.8.55 - 2026-10-11

### Fixed
- **Cleaned Dead Exports and Test-Only Smells (#471)**:
  - Removed unwired exports `getModelTokenUsage` and `getModelTokenRemaining` from `lib/model-quota.js`. Internal logic and status routes use `getModelQuotaStatus(pool, ref, now)`.
  - Removed test-only export `isSoftFailureCode` from `lib/pool.js`.
  - Wired `activeModelPools` into `/dsh-key-rotation/status` response keys object as `modelPools`.
  - Cleaned dead-export and test references across the repository.

## 0.8.54 - 2026-10-11

### Added
- **Shared Request Deadline and Attempt Budget Across Rotation & Cascade (#464)**:
  - Added `createRequestBudget` in `lib/request-budget.js` with monotonic timer (`nowMono`) and `AbortSignal` merging.
  - Added `maxDurationMs` and `maxAttempts` configuration options.
  - Budget threads through rotation and cross-provider cascade recursively without resetting counters, terminating early with `BUDGET_DEADLINE_EXCEEDED` or `BUDGET_ATTEMPTS_EXCEEDED`.
- **Key Selection Explanation & Request Attempt Trace (#461)**:
  - Added `createSelectionTrace` in `lib/selection-trace.js` tracking candidate evaluation decisions, cooldown reasons, and dispatches.
  - Added loopback-guarded endpoints `GET /dsh-key-rotation/trace` and `DELETE /dsh-key-rotation/trace` in `lib/ops-telemetry.js` with automatic secret redaction.
- **Offline Rotation & Cascade Simulator (#462)**:
  - Added `simulateRouting` engine in `lib/simulator.js` running over isolated in-memory state without HTTP requests, token charges, or credential resolution.
  - Added `POST /dsh-key-rotation/simulate` endpoint in `lib/ops-telemetry.js` to preview failover decisions.
- **Managed Key Draining and Graceful Replacement (#463)**:
  - Added `lib/key-drain.js` tracking draining keys and in-flight stream concurrency.
  - `rotate.js` excludes draining keys from new candidate dispatches while active in-flight streams finish cleanly.
  - Added `GET / POST / DELETE /dsh-key-rotation/drain` endpoints in `lib/ops-keys.js`.

## 0.8.53 - 2026-10-09

### Fixed
- **Official DSH Desktop Build Compatibility (#465, GitHub #22)**:
  - Fixed issue where all mutating routes (POST, PUT, DELETE) answered `403 "forbidden"` inside the official DSH Desktop application (reported by @onech1cken in GitHub #22).
  - The Desktop shell (`dsh-app://app/`) uses `forwardWebRequest` proxying which strips the `Origin` header before forwarding requests to the in-process server.
  - `isTrustedBridgeRequest` now permits absent `Origin` headers (`origin === undefined`) for mutating requests when the remote peer address is verified loopback (`127.0.0.1`, `::1`, `::ffff:127.0.0.1`) and the `Host` header is verified loopback/localhost with no cross-site fetch metadata (`sec-fetch-site !== cross-site`). Real web browsers unconditionally attach `Origin` to cross-origin writes, preventing CSRF.
  - Explicitly allowed `dsh-app://app` origin when forwarded by Desktop shell.
  - Preserved strict fail-closed security for non-loopback clients, DNS rebinding, malformed origins, and cross-site requests.

## 0.8.52 - 2026-10-07

### Added
- **Key Pinning (`pinnedRef`) with Resilient Failover Bypass (#455)**:
  - Added `pinnedRef` (alias `useKeyRef`) to provider settings schema and pool builder.
  - In key selection (`lib/resolver.js` and `lib/rotate.js`), healthy pinned keys are prioritized first.
  - When a pinned key enters cooldown, is paused/revoked, or runs out of token quota, requests automatically and seamlessly bypass the pin to rotate among remaining healthy keys, preventing agent stalls.
- **User-Defined Key Labels (#456)**:
  - Added `labels` string array aligned with provider `keys` in settings schema and pool models.
  - Exposed per-key in `GET /dsh-key-rotation/status` (`label` field) and provider overview.
  - Displayed as visual tag badges in WebUI settings card.
- **Secure Plaintext Key Reveal Endpoint (#457)**:
  - Added `GET /dsh-key-rotation/key?ref=...` in `lib/ops-keys.js` with loopback and same-origin validation (`isTrustedBridgeRequest`).
  - Decrypts and returns `{ ref, plaintext, tail }` for operator auditing and copying without raw disk inspection.
- **In-Memory Client Diagnostics Ring Buffer (#458)**:
  - Added bounded 200-entry diagnostics ring buffer and `/dsh-key-rotation/diag` route in `lib/ops-telemetry.js`.
  - Ingests frontend runtime errors and fetch failures via `POST /diag` and retrieves log entries via `GET /diag`.

### Changed
- **PeerDependencies Triplet SemVer Range (#459)**:
  - Updated `@deepseek-ai/dsh-llm` peer dependency range to `^0.1.7-rc.2 || >=0.2.0-rc.1 <0.2.1-0` in `package.json` to prevent peer dependency warnings across DSH `0.2.0-rc.*` releases.

## 0.8.51 - 2026-10-06

### Fixed
- **Strict switchCodes Filtering & Unbounded Retry Prevention (#453, GitHub PR #21)**:
  - Add `SOCKET_TRANSPORT_CODES` and `RECOGNIZED_SWITCH_CODES` in `lib/pool.js` to ensure explicit error codes are not overridden by regex text heuristics when users customize `switchCodes`.
  - In `agent/request-error` hook (`lib/index.js`), enforce strict matching against `effectiveSwitchCodes` and only return `{ kind: 'retry' }` when `pickNext(pool, now)` yields an alternative healthy key; falls through to `next()` when no healthy candidate is available, eliminating infinite retry hangs on single-key and cooling pools.
  - Credit: Jan Eickholt (@JanEickholt).
- **Canonical CSS Theme Tokens & Clean Client Comments (#450)**:
  - Replaced deprecated/unrecognized theme tokens with standard DSH variables (`--dsw-alias-brand-primary`, `--dsw-alias-state-warn-primary`) across `lib/client-src/`.
  - Replaced issue comment references (`// #<id>` -> `// (issue <id>)`) to avoid false positives in automated hex color audits.
- **Client Fetch Timeout Signals (#451)**:
  - Added defensive `signal: AbortSignal.timeout(ms)` to all 9 previously unguarded client fetch calls (`/reset`, `/test`, `/key`, `/snapshot`, `/status`, `/sandbox-cache`, `/health`), preventing unhandled client-side request hangs on unresponsive networks.
  - Rebuilt production bundle `lib/client.js`.
- **Wired Production Exports (#452)**:
  - Connected unused exported utilities across production paths: `getModelTokenUsage` and `getModelTokenRemaining` in `lib/model-quota.js`, `modelPoolsForRef` in `lib/ops-status.js`, `isSoftFailureCode` and `SOFT_FAILURE_CODES` in `lib/error-taxonomy.js`, `QUOTA_WINDOW_TYPES` in `lib/index.js`, and `poolResetAt` in `lib/rotate.js`.

## 0.8.50 - 2026-10-05

### Fixed
- **Multi-Instance Isolation in Single Process (#446)**: Scoped all module-level state (`moduleBreaker`, `latencyHistogram`, `quotaStore`, `concurrencyTracker`, `webhookSender`, `alertDebouncer`, `moduleNotifyQueue`, and alert suppression maps `*NotifiedAt`) into `apply(ctx, config)` factory scope, eliminating shared state across profiles/instances.
- **Config Bridge GET Error Handling (#444)**: Wrapped `handleConfigBridge` GET branch in `try ... catch` to prevent unhandled promise rejections on catalog/settings provider read failures, safely returning HTTP 500 JSON with error code `settings-read-failed`.
- **Safe Settings Service Property Access (#447)**: Guarded `settings.writable` and `settings.documentPath` reads with defensive fallbacks and verified `typeof settings?.describe === function` in `descriptorOf`, `viewOf`, `writeSection`, and `handleConfigBridge`.
- **Clean Stream Consumer Finally Block (#445)**: Removed redundant empty `try { ... } finally { }` block in `lib/rotate.js`, keeping the outer resource cleanup block for concurrency permit and picked reference disposal.
- **Wired Diagnostics Pool Helpers (#440)**: Connected exported `providerOfBase` and `basePoolForBase` in `lib/resolver.js` (provider budget checks and exhaustion error formatting) and `lib/ops-status.js` (`/status` and `/health` routes, circuit breaker evaluation), and added `test/pool-index.test.js`.

## 0.8.49 - 2026-10-03

### Added
- **Per-Model Per-Key Token Quotas Documentation & Specification Tests (#442)**:
  - Documented per-model token quota configuration, accounting lifecycle, lazy reset window semantics, and fail-closed isolation rules across `README.md`, `README.ru.md`, and `README.zh.md`.
  - Added Web GUI documentation for model sub-pools & token quota editing, and clarified loopback method-aware Origin validation (`isTrustedBridgeRequest`).
  - Adopted and adapted 5 comprehensive specification test suites from Hipple (`53c479b`):
    - `test/backward-compat.test.mjs`: Legacy configurations parse and operate without quota limits or unintended defaults.
    - `test/integration-acceptance.test.mjs`: End-to-end model quota verification with per-model token exhaustion failover and pool isolation.
    - `test/schema.test.mjs`: Settings schema normalization and optional `@deepseek-ai/schemastery` peer dependency resolution.
    - `test/routes-live-guard.test.mjs`: Method-aware bridge authentication across browser same-origin reads and mutations.
    - `test/persistence-model-quota.test.mjs`: In-memory serialization and durable restore of `tokenUsage` across restarts.

## 0.8.48 - 2026-10-02

### Fixed
- **Debouncer Throttle Interval Preservation & Delivery Guarantee (#428)**: Ensure `AlertDebouncer.prototype.flush` respects `WebhookSender` inter-batch throttling window (`_minIntervalMs`, default 1000ms) between consecutive batch deliveries across high-burst traffic (e.g. 20 rapid exhaustion events splitting into two 10-incident batches), preventing secondary batches from receiving `throttled: true` drops and guaranteeing all accepted digest alerts are delivered without loss.

## 0.8.47 - 2026-10-02

### Fixed
- **Pool Exhaustion Alerts Coalescing into Digest (#428)**: Pass hooks (`webhookSender`, `notifyQueue`, `now`) to `notifyExhaustion` in `createRotate` options in `lib/index.js`, ensuring rapid multi-pool exhaustions route through `NotifyQueue` and `AlertDebouncer` into a single consolidated digest rather than falling back to default direct sender where secondary alerts get dropped by the 1-req/s throttle.
- **Queue Admission Bound & Debouncer Send Serialization (#435)**: Track unsettled events (`_unsettled`) in `NotifyQueue` across debounced send lifecycles to strictly enforce admission limit (`maxDepth`) during burst traffic without bypassing queue capacity, and serialize batched HTTP deliveries in `AlertDebouncer.prototype.flush` via `_sendLock` to ensure single-flight send concurrency (`peak <= 1`).

## 0.8.46 - 2026-10-02

### Fixed
- **Telegram Inline Callback Wire Limit & Receiver Resolution (#419)**: Ensure serialized `callback_data` on the wire strictly conforms to Telegram API's 64-byte limit (`Buffer.byteLength <= 64`) via a bounded action token registry (`ACTION_REGISTRY`), while preserving action identity and supporting seamless receiver resolution in `ops-webhook.js`.
- **Alert Debouncer Batching with Serial Queue (#428)**: Enable `NotifyQueue` to admit successive burst notifications into `AlertDebouncer` pending batches without waiting for debounce timer flush, restoring alert digest batching (`incidentCount: 3`, `digest: true`) while preserving queue backpressure and delivery outcome accounting.
- **Documentation System Service Command (#425)**: Update release verification notes to reflect that the isolated test stand runs under the user systemd manager (`systemctl --user`).

## 0.8.45 - 2026-10-01

### Fixed
- **Background Auto-Unbreak Decryption Check (#415)**: Skip auto-unbreak model probes and keep quarantine active when stored credentials cannot be decrypted due to missing or invalid `DSH_KEY_SECRET`.
- **Telegram Inline Callback Byte-Limit & UTF-8 Roundtrip (#419)**: Ensure all inline button callbacks strictly fit within Telegram API's 64-byte limit while preserving action ID and JSON roundtrip on long or multibyte identifiers.
- **DSH Core Integration Fixture & Matrix (#424)**: Eliminate temporary project copying (`cpSync`) from `test/support/real-core.mjs` by importing `lib/index.js` directly from the worktree; expand CI test matrix in `.github/workflows/tests.yml` to include DSH `0.1.7-rc.2` and `0.2.0-rc.1`.
- **Release Documentation Process & Environment Alignment (#425)**: Align release acceptance notes with the isolated test stand (profile `web`, user systemd service) and ensure public GitHub mirror push occurs strictly after explicit user approval.
- **NotifyQueue Bounded Capacity & Serial Backoff Concurrency (#435)**: Restore serial queue pumping with `setImmediate` deferral, correctly bounding in-flight and pending webhook deliveries to `maxDepth` under high-burst traffic.

## 0.8.44 - 2026-10-01

### Fixed
- **Core & Persistence Integrity (#407, #408, #409, #410, #422, #427)**:
  - Eliminated concurrency permit leaks in lazy streams by avoiding premature permit reservation in rotate dispatch (#407).
  - Implemented physical credential revocation fan-out across all pools in runtime on 401 AUTH failures (#408).
  - Supported nested `Map<ref, Map<day, number>>` in state persistence for `costDays` and `usageDays`, preserving daily financial spend and preventing provider budget bypasses across restarts (#409, #422).
  - Preserved exponential backoff failure counts across cooldown expiration in `sweepExpired` (#410).
  - Blocked quarantined credentials in candidate selection (`resolver.js`) and ensured auto-unbreak probes skip configured paused keys (#427).
- **Transport, Circuit Breakers & Route Reliability (#411, #413, #415, #418, #428)**:
  - Ensured safe dispatcher single-address lookup returns scalar `(err, address, family)` rather than array, conforming to standard Node.js `dns.lookup` contract (#411).
  - Added non-mutating `isAvailable` inspection to `CircuitBreaker`, preventing cascade candidate checks from consuming trial half-open probes prior to dispatch (#413).
  - Enforced fail-closed decryption validation in `/dsh-key-rotation/test`, preventing encrypted ciphertext from reaching upstream LLM endpoints when secrets cannot be decrypted (#415).
  - Model sub-pools now accurately reflect their base provider circuit breaker state in `/status`, and `/health` correctly transitions to `degraded` when any circuit is open (#418).
  - Streamlined `NotifyQueue` dispatch into debouncer pipeline with accurate delivery outcome tracking and backoff handling (#428).
- **UI & Client Reliability (#419, #420, #421)**:
  - Stripped master action token from Telegram interactive callbacks, bounded UTF-8 byte length to <= 64 bytes for unicode, and preserved ASCII action routing (#419).
  - Fixed `keyStatus` to recognize paused status from server DTOs and reset optimistic reset flags upon active cooldown updates (#420).
  - Memoized `UpdaterSection` load callback with ref to prevent duplicate background network checks on unrelated parent settings updates (#421).
- **Packaging, CI & Documentation (#424, #425)**:
  - Synchronized `package-lock.json` with `semver@7.8.5` and `undici@6.29.0` for clean `npm ci --ignore-scripts` reproducibility (#424).
  - Updated release notes with mandatory pre-release isolated test-server acceptance and explicit user confirmation requirements (#425).

## 0.8.43 - 2026-10-01

### Fixed
- **Sanitized GitHub mirror and provenance workflow documentation (#425)**:
  - Updated `docs/deployment/github-npm-provenance.md` to accurately document the Gitea-first development workflow and sanitized GitHub mirror export (`./scripts/publish-github.sh --push <tag>`), eliminating contradictions regarding direct GitHub PRs and external CI triggers.
- **LatencyHistogram configuration from latencyWindow setting (#426)**:
  - Implemented dynamic `reconfigure({ window })` on `LatencyHistogram` (`lib/histogram.js`) and wired `cfg.latencyWindow` from configuration into `buildRuntime()` (`lib/index.js`), ensuring the configured latency sampling window is respected at runtime.
- **Auto-unbreak quarantine separation and safety checks (#427)**:
  - Updated `lib/rotate.js` to place keys into a recoverable 30-minute quarantine (`brokenUntil`) after 3 consecutive non-auth failures while protecting rate-limited/quota-exhausted keys from quarantine pollution.
  - Updated `lib/heal.js` to strictly skip permanently revoked (`revokedRefs`) and paused (`pausedRefs`) credentials during auto-unbreak background probing, preventing probing or accidental reactivation of revoked credentials.
- **Webhook Alert Digest pipeline integration (#428)**:
  - Wired `AlertDebouncer` into the production notification pipeline in `lib/index.js`, batching rapid alert bursts into consolidated digest payloads before webhook dispatch as documented.

## 0.8.42 - 2026-10-01

### Fixed
- **Telemetry and budget monitor model pool coverage (#417)**:
  - Fixed `/dsh-key-rotation/usage` export and background alert monitoring (`budget-monitor.js`) to iterate over `runtime.pools` instead of `poolByRef.values()`.
  - Ensures model pools sharing physical credential refs (`provider::model`) are included in usage reports, CSV exports, and low-health/SLO alerts without double-counting aggregate credential totals.
- **Exposed circuit breaker state and notifyQueue status (#418)**:
  - Passed `notifyQueue` to operational routes and attached `breaker` and `notifyQueue` to `buildRuntime()`.
  - `/dsh-key-rotation/status` now reports `circuit` state (`open`, `half-open`, `closed`) per provider and includes `notifyQueue` pending/sent metrics in `meta`.
- **Bounded Telegram callback_data payload size (#419)**:
  - Updated `formatInteractive` in `lib/webhook.js` so Telegram inline button `callback_data` payloads are strictly <= 64 bytes and omit raw master `actionToken`.
  - Prevents Telegram API rejection (`BUTTON_DATA_INVALID`) while retaining Telegram `secret_token` header authentication and callback acknowledgement.
- **Structured key eligibility in Settings UI (#420)**:
  - Updated `keyStatus` in `lib/client-src/50-card-main.js` to return structured eligibility flags (`ready`, `paused`, `revoked`, `expired`, `missing`, `cooling`).
  - Settings card ready counters, header summaries, and ready filter pills no longer miscount paused, revoked, expired, or missing keys as ready. `optimisticReset` state is cleared upon receiving server status updates.
- **Single root UpdaterSection component (#421)**:
  - Relocated `UpdaterSection` out of per-provider card row loops to the main card root container in `lib/client-src/50-card-main.js`.
  - Ensures exactly one updater section is rendered regardless of provider count (0, 1, or N), enabling update checks even with 0 pools configured while eliminating duplicate GET requests.
- **Quota-aware Prometheus active_keys metric (#423)**:
  - Updated Prometheus metrics exporter in `lib/ops-metrics.js` to verify model token quota availability when calculating `dsh_key_rotation_active_keys`.
  - Added new `dsh_key_rotation_quota_exhausted_keys` gauge metric, aligning exporter readiness metrics with `/dsh-key-rotation/health`.

## 0.8.41 - 2026-10-01

### Fixed
- **Reproducible CI and core compatibility matrix (#424)**:
  - Added explicit test `devDependencies` (`@deepseek-ai/schemastery`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-llm`, `semver`) to `package.json` to ensure clean checkouts (`npm ci`) reproduce all unit tests without depending on global or ambient node_modules.
  - Updated modern core detection in `test/support/real-core.mjs` to properly identify DSH `0.2.0-rc.1`, `0.2.0-rc.2`, and future releases as modern loaders rather than misclassifying them as legacy.
- **Preserved exponential backoff across credential selection (#410)**:
  - Removed premature deletion of `failCounts`, `authFailCounts`, and `brokenUntil` during resolver selection in `lib/resolver.js` (`settle()`).
  - Quarantine backoff state is now strictly retained until upstream requests finish successfully via `recordSuccess()`, preventing flapping keys from resetting to first-level retry backoff on every dispatch.
- **Cascade failover on open circuit breaker (#413)**:
  - When a primary provider's circuit breaker is open (`breaker.acquire()` returns null), `lib/rotate.js` now evaluates `pickCascadeFallback` before terminating, seamlessly routing traffic to healthy fallback providers.
  - `pickCascadeFallback` in `lib/cascade.js` now validates circuit breaker state, skipping fallback providers whose circuits are open and failing closed with `CIRCUIT_OPEN` only when all cascade options are exhausted.
- **Plaintext secret decryption for diagnostic probes and self-healing (#415)**:
  - Added `decryptSecret` decryption to `lib/ops-test.js` (`/dsh-key-rotation/test` route) and `lib/lifecycle.js` (`autoUnbreakBrokenKeys`), preventing encrypted ciphertext credentials (`enc:v1:...`) from being sent to upstream LLM probe endpoints.
  - Probe success now cleanses `revokedRefs` alongside `failedUntil` and `failCounts`.
- **Fan-out reset across all model pools and shared credentials (#416)**:
  - Key reset (`POST /dsh-key-rotation/reset` with `ref`) now fans out across ALL pools in `poolState` containing the ref rather than halting after the first match, clearing `failedUntil`, `failCounts`, `authFailCounts`, `brokenUntil`, `tokenUsage`, and `revokedRefs`.
  - Provider reset (`provider`) and webhook actions (`pause-*`, `reset-*`) now fan out across base pools and all model sub-pools (`provider::*`), resetting circuit breakers and all associated quotas.

## 0.8.40 - 2026-09-30

### Fixed
- **Dynamic concurrency limits & least-loaded connection tracking (#407)**:
  - Added `configure({ limit, staleMs })` to `ConcurrencyTracker` so runtime limit updates from configuration or settings take immediate effect.
  - Track in-flight request counts across all keys regardless of whether global limit is 0, ensuring accurate `least-loaded` routing metrics and status telemetry.
  - Atomically acquire in-flight permit at credential selection time in `lib/resolver.js` and roll back immediately if the credential resolver rejects.
  - Safely release concurrency permits in the outer `finally` block of `lib/rotate.js` on stream completion, client abort, error, or unhandled rejection.
  - Skip saturated keys in `pickLeastLoaded` and fail closed when all candidate keys exceed their configured concurrency limits.
- **Model-aware cross-provider cascade failover (#414)**:
  - `pickCascadeFallback` now maps fallback models to target model sub-pools (`modelPoolByProvider`) rather than falling back only to base provider pools.
  - Supported model-only providers (providers where credentials are defined exclusively under `models`) as valid cascade fallback targets.
  - Validated local model token budgets (`isModelQuotaAvailable`) during cascade selection to bypass exhausted model pools.
- **Aggregated provider monetary budget & model pool enforcement (#422)**:
  - Added `getProviderCost(provider, runtime, now)` to aggregate daily and weekly spend across provider base pools and all model sub-pools without double-counting shared state.
  - `checkBudgetAndHealthAlerts` now consolidates provider spend across all pools, sends unified webhook alerts with correct provider names, and pauses all pools (base and model sub-pools) for 24h when `pauseOnBudget: true`.
  - Enforced monetary budget refusal (`LOCAL_POOL_EXHAUSTED`) at credential resolution time in `lib/resolver.js` when provider budget is exceeded and `pauseOnBudget` is active.

## 0.8.39 - 2026-09-30

### Fixed
- **SSRF guard: IPv4-mapped IPv6 loopbacks & connect-time rebinding (#411)**:
  - Blocked hex (`::ffff:7f00:1`, `::ffff:7f00:0001`), dotted (`::ffff:127.0.0.1`), IPv4-compatible (`::/96`), and NAT64 (`64:ff9b::/96`) loopback addresses via full 8-word IPv6 unpacking in `lib/safe-fetch.js`.
  - Added connect-time DNS resolution enforcement using `undici.Agent` lookup hook to prevent TOCTOU DNS rebinding before establishing socket connections.
- **Fail-closed credential resolver on pool exhaustion (#406)**:
  - Return fail-closed error `LOCAL_POOL_EXHAUSTED` instead of leaking unmanaged `original(ref)` when all credentials in a managed pool are exhausted or blocked by cooldown, expiry, RPM, or TPM.
- **Credential status inheritance & permanent auth revocation (#408)**:
  - Model sub-pools inherit `paused`, `revoked`, and `expiresAt` credentials from their parent base provider pool.
  - Runtime 401 permanent auth failure marks credential as revoked (`revokedRefs.add` and `failedUntil = Infinity`) across all associated pools sharing the ref.
- **Persistence of revocation state and spend counters (#409)**:
  - `StatePersistence` serializes and restores `revokedRefs` (as a Set), `Infinity` failedUntil timestamps, and daily usage/cost aggregation maps (`costDays`, `costPerKey`, `usageDays`, `usageCounts`).
- **UI credential alignment and model weights on reordering (#412)**:
  - Preserved `paused` and `revoked` flag alignment with credential references during reordering, deletion, and undo actions in the settings card.
  - Model pool key reordering preserves model-specific weights and expiry mappings.

## 0.8.38 - 2026-09-30

### Added
- **Sliding-Window TPM (Tokens Per Minute) Rate Limiting (#402, GH #20)**:
  - Added 60-second sliding-window TPM rate-limiting alongside existing RPM (`tpmAllow`, `tpmRecord`, `tpmRetryMs`, `tpmSweep`, `tpmInfo` in `lib/bucket.js`).
  - Added `tpmLimit` configuration at global, provider, and per-model scopes in `lib/index.js` and `lib/pool-builder.js`.
  - Automatically records consumed tokens on streaming and non-streaming responses in `lib/rotate.js`.
  - Enforced fail-over and cooldown in `lib/resolver.js` when candidate key exceeds its configured TPM budget.
  - Exposed live TPM telemetry (`used`, `remaining`, `limit`, `resetMs`) in `GET /dsh-key-rotation/status` with sanitization in `lib/sanitize-snapshot.js`.
  - Added visual UI badge and editable TPM limit input in `lib/client-src/50-card-main.js` with localization (`en`, `zh`).
  - Added automated test suite `test/tpm-rate-limit.test.mjs` verifying bucket math, sweep cleanup, resolver fail-over, and snapshot sanitization.

## 0.8.37

### Fixed
- **Peer gate on DSH 0.2.0-rc.1** (#58): the bundle was skipped at profile startup because its `peerDependencies` excluded the running version.
- **Settings card served no form**: `NS` was the package name rather than the profile entry id, `Config` declared no `.volatile()` field, and `getConfig` handed out `Volatile` boxes. Both 0.1.7-rc.2 and 0.2.0 now serve and read the form.
- **A saved setting never took effect**: the host applied changes through `settings.register` and `scope.watch`, neither of which exists in either release. Changes are applied on `loader/volatile-update` now.
- **`settings.plugin.item` registration removed**: retired before DSH 0.1.7-rc.2, it only registered the card a second time on a seat that no longer exists.

## 0.8.36

### Fixed
- **Peer gate on DSH 0.2.0-rc.1** (#58): DSH skips a profile bundle whose `peerDependencies` exclude the running version, so this plugin was absent from the profile with no error in the UI. Every `@deepseek-ai/dsh-*` peer now names both the 0.1.7-rc.2 and 0.2.0-rc.1 lines, because semver does not admit a prerelease of the next minor into a range that does not name it.

All notable changes to `@goodandready/dsh-key-rotation` are documented here.
User-facing feature notes also appear in README (en is source of truth).

## 0.8.35 - 2026-09-28

### Refactored & Architecture
- **Frontend Modularization (`lib/client-src/`) (#399, PR #400)**:
  - Decomposed monolithic `lib/client.js` (~152 KiB, 2,691 lines) into 8 clean, domain-focused fragments under `lib/client-src/`:
    - `00-header.js`: Module loader entry, requires, scoped CSS injection.
    - `10-locales.js`: English (`en`) and Chinese (`zh`) translation dictionaries, error boundary, and helper constants.
    - `20-hooks.js`: `useRotationStatus` and `useProbeCache` smart hooks.
    - `30-utils.js`: Formatting utilities, CSS stylesheet, and dynamic locale resolver.
    - `40-components.js`: Micro-components, JSON diff/patch operators, quota utilities, and pool validation.
    - `50-card-main.js`: `KeyRotationSection` main settings surface and live telemetry controls.
    - `60-header-chip.js`: `KeyRotationHeaderChip` session header status widget.
    - `90-apply.js`: Plugin apply lifecycle, slot registrations, and internals exposure.
  - Added deterministic zero-dependency Node build script `scripts/build-client.mjs` matching sister plugin standards (`dsh-cron`).
  - Integrated `build:client` and `pretest` lifecycle triggers into `package.json`.
  - Excluded `lib/client-src/` from distributed npm package tarballs via `files: ["lib/*.js", ...]`.
  - Fixed misplaced updater translation keys, moving them cleanly inside `en` and `zh` dictionaries.
  - Added automated CI regression test `test/build-client.test.mjs`.

## 0.8.34 - 2026-09-28

### Security & Hardening
- **Credentials Encryption at Rest on PUT (#395)**:
  - Wired `encryptSecret` in `lib/ops-keys.js` (`PUT /dsh-key-rotation/key`).
  - When `DSH_KEY_SECRET` is set in the environment, new keys are automatically encrypted at rest via AES-256-GCM (`enc:v1:...`).
  - Key tail calculation and leak shape analysis continue to operate on raw values for uninterrupted UI diagnostics.
  - Added dedicated integration test suite `test/crypto-storage-keys.test.mjs`.

### Refactored & Tech-Debt
- **Preflight Cleanliness & Safe Diagnostics (#393)**:
  - Eliminated 5 empty `catch {}` blocks across `lib/plugin-updater.js` and `lib/ops-webhook.js`.
  - Replaced unhandled exceptions with `bestEffort(label, fn, logger)` utilizing structured debug logging to `ctx?.logger`.
  - Resolved preflight check blocker (`FAIL=0`).
- **Dead Export Wiring & Core Cohesion (#394)**:
  - Reused `scanForLiveSecrets` in `lib/http-bridge.js` to parse patch ops arrays directly in `handleConfigBridge`.
  - Connected `filterQuotaEligible` to `anyModelQuotaAvailable` in `lib/model-quota.js`.
  - Integrated `nowWall()` in `lib/quota-window.js` for default calendar reset calculations.

## 0.8.33 - 2026-09-28

### Fixed & Hardened
- **Telegram Webhook Interactive Actions (#388)**:
  - Route `/dsh-key-rotation/webhook-action` now accepts `X-Telegram-Bot-Api-Secret-Token` via constant-time comparison (`crypto.timingSafeEqual`) alongside `Authorization: Bearer`.
  - Added native Telegram `answerCallbackQuery` webhook response (`{ method: 'answerCallbackQuery', callback_query_id, text }`) dismissing the spinner immediately on button presses.
  - Enforced mandatory explicit HTTPS URL requirement in `setWebhook` helper and transmission of `secret_token`.
- **Plugin Self-Updater Resiliency & Supply Chain Protection (#390)**:
  - Removed `--config.minimumReleaseAge=0` override from `dsh plugin add` arguments, restoring release age policies and package verification.
  - Implemented live PID detection via `process.kill(pid, 0)` in `package.json.lock`, returning 409 Conflict if installation is already in progress.
  - Added automatic cleanup of orphaned/stale lockfiles left by dead processes.
  - Ensured child process timeout immediately cleans up its own lockfile.
- **Repository & Worktree Hygiene (#389)**:
  - Pruned obsolete worktrees and deleted old merged feature branches.

## 0.8.32 - 2026-09-28

### Added & Enhanced
- **Per-Model Per-Key Token Quotas (#380)**:
  - Granular token budgets per key within model sub-pools (`models.<model>.quotas.<ref>.tokenLimit`).
  - Fail-closed local quota enforcement without penalising keys (healthy keys reaching their budget are safely skipped for that model without poisoning health scores or cooldown timers).
  - Live token usage meters and progress bars in Settings UI card with remaining token counts and reset countdowns.
  - Multi-window persistence of token consumption across daemon restarts.
- **Resilient Provider Catalog (#379)**:
  - Hardened provider catalog discovery for RPC-backed LLM service layers and backwards compatibility across core versions.
  - Safe fallbacks from `listProviders()` to `listConfigurableProviders()` preventing card load failures when remote providers are registered.
- **Method-Aware Bridge Security Guard (#378)**:
  - Reinforced loopback origin checks distinguishing read-only operations (GET, HEAD, OPTIONS) from mutating operations.
  - Hardened host header normalization (IPv6 bracket stripping and port stripping) guarding local management endpoints.

### Refactored & Optimized
- **Isolated Credential Resolver Module (#381)**:
  - Extracted `credentials.resolve` dispatch logic from `lib/index.js` into modular `lib/resolver.js` (`createResolver`).
  - Unit-testable routing decisions, request-scoped pool ownership (AsyncLocalStorage), and fail-closed budget checks.

### Fixed & Hardened (#385)
- **Lifecycle & Quota State Synchronization**:
  - `/health` operational route now accurately respects `isKeyRevoked` and `isKeyPaused` in healthy count and degradation status.
  - Fixed cost budget loop early `continue` in `lib/budget-monitor.js` which previously suppressed low-health and latency SLO alerts on providers lacking cost budgets.
  - Integrated model token quota exhaustion detection (`isModelQuotaAvailable`) into low-health alerting (`warnBelowHealthy`).
  - `DELETE /key` and `POST /reset` now cleanly purge stale `st.tokenUsage` entries.
  - Replaced hardcoded hex color fallback in UI `Sparkline` with CSS theme variables.

## 0.8.29 - 2026-09-27

### Fixed & Hardened (#376)
- **Decrypted secret resolution at rest**:
  - `lib/index.js`: patched `credentials.resolve` now decrypts ciphertext (`enc:v1:...`) via `decryptSecret` for pooled hits, fallback environment variables, and unpooled standalone key queries, preventing raw encrypted strings from being passed to upstream LLM providers.
- **Fail-safe candidate selection in rotation pool**:
  - `lib/index.js`: `credentials.resolve` candidate check loop now explicitly enforces `!isKeyRevoked(pool, candidate)` and `!isKeyPaused(pool, candidate)` before selecting candidates.
- **Predicate logic & dynamic state resolution**:
  - `lib/pool.js`: corrected `isKeyPaused` predicate to ensure `pool.state.pausedRefs` is inspected when `pool.pausedRefs` Set or Array does not contain the ref, allowing runtime key pause mutations to take effect.
  - `lib/cascade.js`: replaced raw `.has()` call with `isKeyRevoked(pool, ref)` and unified `isKeyPaused`, preventing `TypeError` crashes when `revokedRefs` is represented as an Array.
- **Config & schema synchronization**:
  - `lib/index.js`: propagated `p.revoked` into `buildPool` / `buildPoolItem` and added missing `paused` and `revoked` definitions to `SettingsSchema.providers`.
- **Status & key administrative routes**:
  - `lib/ops-status.js`: exposed `paused` and `revoked` booleans on key entries in `/dsh-key-rotation/status`.
  - `lib/pool.js`: updated `keyTail` to transparently decrypt ciphertext before extracting the tail, displaying the actual credential mask instead of random ciphertext characters while preserving test safety contracts.
  - `lib/ops-keys.js`: `/dsh-key-rotation/reset` now clears `st.revokedRefs` for provider resets and single ref resets, enabling operators to unblock fixed keys.
- **Prometheus metrics & monitoring**:
  - `lib/ops-metrics.js`: separated expired keys from active counts and added `dsh_key_rotation_expired_keys` gauge.
  - `lib/budget-monitor.js`: excluded revoked and paused keys from healthy count in `warnBelowHealthy` threshold evaluation.
  - `lib/webhook.js`: hardened Ntfy topic extraction against URLs with trailing slashes and query strings.

## 0.8.28 - 2026-09-27

### Security & Key Lifecycle (Block 3)
- **Permanent Key Revocation (#369)**:
  - Added `revokedRefs` tracking in pool state and configuration. Keys returning permanent auth failures (HTTP 401 / `AUTH_FAILED`) are permanently revoked and excluded from rotation and cascade attempts.
  - Added visual revoked status badges and tokens in WebUI (`lib/client.js`).
- **Key Encryption at Rest (#370)**:
  - Added `lib/crypto-storage.js` implementing authenticated AES-256-GCM encryption with 12-byte IV and 16-byte auth tag.
  - Transparently uses environment variable `DSH_KEY_SECRET` when configured, with safe plaintext fallback when unset.
- **Key Expiration Tracker (#371)**:
  - Added automated expiration date tracking (`expiresAt`), horizon detection (`expiringSoon`), 24-hour notification deduplication (`shouldNotifyDaily`), and automated exclusion of expired keys from active routing.

### Monitoring & Integrations (Block 4)
- **Multi-Platform Webhook Integrations (#372)**:
  - Extended `lib/webhook.js` with native detection and formatting for Gotify (`/message` with JSON priority/extras) and Ntfy (`/alerts` with action buttons).
- **Prometheus Metrics Exporter (#373)**:
  - Added `/dsh-key-rotation/metrics` route (`lib/ops-metrics.js`) exposing OpenMetrics / Prometheus standard text format with gauges for pool totals, active/cooldown/paused/revoked keys, and counters for proactive switches and cascades. Guarded by loopback origin fail-closed security.

## 0.8.27 - 2026-09-27

### Smart Routing (Block 1)
- **Proactive Rate-Limit Cooldown (#363)**:
  - Proactive key cooldown based on upstream rate limit reset headers (`x-ratelimit-reset`, `x-ratelimit-reset-requests`, `x-ratelimit-reset-tokens`) supporting time deltas and ISO timestamps.
- **Cross-Provider Cascading (#364)**:
  - Cascade routing across providers on pool exhaustion with `modelMapping` and max cascade depth guard.
- **Adaptive Concurrency Normalization (#365)**:
  - Weighted least-loaded concurrency balancing (`inflight / weight`).

### WebUI Suite (Block 2)
- **Bulk Key Import (#366)**:
  - WebUI modal for bulk key import supporting line-by-line, `.env`, and CSV formats.
- **Key Maintenance Toggle (#367)**:
  - Live key pause/resume toggle (`isPaused`) in WebUI.
- **Traffic Sparklines (#368)**:
  - Native SVG Sparkline component for request and latency visual trends.

## 0.8.25 - 2026-09-27

### Fixed & Hardened
- **Sandbox cache HTTP method validation (#357)**:
  - `lib/ops-test.js`: enforced strict `GET` method check on `/dsh-key-rotation/sandbox-cache`. Non-GET requests (`POST`, `PUT`, `DELETE`) now consistently return HTTP 405 Method Not Allowed (`{ error: { code: 'method', message: 'GET only' } }`).
- **Webhook action security and timeout hardening (#358)**:
  - `lib/ops-webhook.js`: converted authorization bearer token validation to constant-time comparison via `crypto.timingSafeEqual`, preventing timing side-channel attacks on `webhookActionToken`.
  - Added strict Telegram bot token format validation (`TELEGRAM_BOT_TOKEN_RE = /^[0-9]{5,16}:[a-zA-Z0-9_-]{20,50}$/`).
  - Added 10-second timeout guard (`signal: AbortSignal.timeout(10000)`) on outgoing Telegram API `setWebhook` requests to eliminate socket hang risks.
- **Dead code removal & unexported private symbols (#359)**:
  - Removed unimported orphaned module `lib/bounded-map.js` and removed its standalone test cases.
  - Eliminated dead exports in internal modules: unexported `CONCURRENCY_DEFAULT_LIMIT`, `CONCURRENCY_STALE_LOCK_MS` in `lib/concurrency.js`, `MAX_USAGE_RETENTION_DAYS` in `lib/usage-report.js`, `WEBHOOK_*` constants in `lib/webhook.js`, `assertJson` and `SECRET_FIELDS` in `lib/settings-write.js`, and `isNewerVersion` in `lib/plugin-updater.js`.
- **Documentation contract alignment (#360)**:
  - `docs/design/DESIGN.md`: added mandatory sections «Политика маршрутов» (complete 12-route method, origin, and authorization matrix) and «Что публикуется» (npm files, exclusions, and verification timestamp) per `dsh-documentation-standard`.
  - Corrected webhook endpoint URI in DESIGN.md to `/dsh-key-rotation/webhook-action`.
- **Canonical scoped package name in module export (#361)**:
  - `lib/index.js`: unified `export const name = '@goodandready/dsh-key-rotation';` across all four package identity checkpoints (`package.json`, `cordis.patch.yml`, `lib/client.js`, and `lib/index.js`), resolving preflight check failure.

## 0.8.24 - 2026-09-25

### Security Hardening
- **Bridge trust guard fail-closed enforcement (#353)**:
  - `lib/pool.js`: `isTrustedBridgeRequest` is now strictly fail-closed. Rejects any request missing the `Origin` header (`origin` is required). Validates that `Origin` host strictly matches the `Host` header and that hostname is loopback (`127.0.0.1`, `::1`, `localhost`). Rejects requests with `Sec-Fetch-Site: cross-site`.
  - `lib/ops-status.js`: removed loopback fallback logic in `/health` (lines 170-175) that previously bypassed the centralized predicate when `Sec-Fetch-Site` was not `cross-site`. All guarded routes (`status`, `health`, `key`, `reset`, `import`, `test`, `sandbox-cache`, `usage`, `snapshot`, `config`) now consistently route through `isTrustedBridgeRequest`.
  - Added comprehensive test suite `test/route-guard-fail-closed.test.mjs` verifying missing-header and origin-mismatch rejections across all 12 guarded route surfaces.
- **SSRF protection on provider pool import route (#354)**:
  - `lib/safe-fetch.js` & `lib/ops-keys.js`: added multi-layered SSRF guard for `/dsh-key-rotation/import`.
  - Protocol constraint: strictly `https:`.
  - DNS / IP classification: resolves and rejects private (RFC 1918: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.0/8`, `::1`), link-local (`169.254.0.0/16`, `fe80::/10`), unique-local (`fc00::/7`), multicast (`224.0.0.0/4`, `ff00::/8`), carrier-grade NAT (`100.64.0.0/10`), IPv4-mapped IPv6, and reserved IP literals and DNS resolutions. Guards against DNS rebinding attacks.
  - Redirect protection: uses `redirect: 'manual'` and recursively validates redirect target URLs and resolved IPs up to 5 hops (`MAX_REDIRECTS`).
  - Response size bounding: caps response body stream to 1 MB (`MAX_IMPORT_BYTES = 1048576`) before parsing JSON, preventing memory exhaustion attacks.
  - Added comprehensive test suite `test/ssrf-protection.test.mjs`.
- **Short credential masking in keyTail (#355)**:
  - `lib/pool.js`: `keyTail` now returns a fixed placeholder `***` (`KEY_TAIL_PLACEHOLDER`) for credentials with length <= 5 (`KEY_TAIL_CHARS`), preventing complete credential disclosure through operational telemetry (`status`, `test`). Returns empty string for empty or non-string inputs.
  - Exported `KEY_TAIL_PLACEHOLDER` and `KEY_TAIL_CHARS`.
  - Added boundary tests covering lengths 0 through 8 in `test/key-tail.test.js`.

## 0.8.23 - 2026-09-23

### Fixed
- **Fix settings cache invalidation on Cordis traceable Proxies (#350)**:
  - Removed `settings !== owner` reference equality check in `createProviderProfilesReader` (`lib/config-compat.js`). In Cordis, `ctx.get('settings')` creates and returns a fresh traceable `Proxy` wrapper on every single invocation, which was constantly triggering `dirty = true` and invalidating the cache per-request.
  - Subscribed to `internal/service` event (for service name `'settings'`) alongside `settings/document-updated` to safely invalidate cache upon service replacement without comparing proxy identities.
  - Added regression test suite verifying that when `ctx.get('settings')` returns a new `Proxy` instance on every call, 100 subsequent invocations of `buildRuntime()` or `readProfiles()` execute strictly 1 call to `settings.get()`.

## 0.8.22 - 2026-09-23

### Performance
- **Cache settings and volatile configuration on hot path (#350)**:
  - Cached `settings.get(PIAI_NS)` calls in `createProviderProfilesReader` (`lib/config-compat.js`) with invalidation on `settings/document-updated`. In DSH 0.1.7-alpha.2+, `settings.get(ns)` materializes the tree via `dsh-config-editor` and `structuredClone`, taking hundreds of milliseconds and blocking the Node.js event loop when called on every request.
  - Cached `createConfigReader` (`lib/config-compat.js`) across request hot paths using `settings/document-updated`, `loader/volatile-update`, and `config` invalidation listeners, eliminating expensive recursive traversal of volatile config objects on every request.
  - Added regression test suite verifying N calls to `buildRuntime` without settings modifications yield exactly 1 invocation of `settings.get`.

## 0.8.21 - 2026-09-23

### Fixed
- **Cross-core settings compatibility & DSH 0.1.5-rc.2 renderer boot (GitHub #18, PR #19)**: removed the hard client dependency on `settingsScope` / `configForms`; required services in `inject` are now strictly `['slots', 'locale']`. Added dynamic lifecycle-owned service acquisition (`createSettingsSource`) that prefers modern `configForms` and gracefully falls back to legacy `settingsScope`, preventing renderer crash loops on DSH 0.1.5-rc.2.
- **Atomic secret-safe writes (GitHub #18, PR #19)**: saves and import routes now use atomic `settings.mutate(namespace, ops, expectedRevision)` rather than full replacement of redacted sections. Submits only modified fields, preventing accidental erasure of private tokens (`webhookActionToken`).
- **Recoverable drafts & race condition prevention (GitHub #18, PR #19)**: decoupled saving state from snapshot readiness. Disables duplicate submissions during active saves, captures draft original revisions, keeps failed/conflicting drafts visible with an interactive Discard button, and bounds I/O with timeouts.
- **Key-pool editing & loopback origin hardening (GitHub #18, PR #19)**: preserves provider indices across search filtering, fixes batch key removal, bounds pathological weights to `[1, 1000]`, and accepts bracketed IPv6 loopback origins safely.
- **Dynamic auto-unbreak reconfiguration (GitHub #18, PR #19)**: auto-unbreak intervals update dynamically when modified in settings without requiring plugin restarts.
- **Comprehensive test coverage**: 581 tests passing (including 30 real React 18 component interaction tests and 24 route tests).
- Special thanks to **@Minervaowl7** for the extraordinary cross-core architectural audit, pull request, and test suites!

## 0.8.20 - 2026-09-22

### Fixed
- **Settings card on current DSH** (#345): the client reads its settings namespace through `configForms` instead of the removed `settingsScope` service. The package manifest declares the settings and slots providers the card injects, so the fiber activates and the card mounts again.

## 0.8.19 - 2026-09-22

### Fixed
- **Restored pool state hydration & telemetry preservation (GitHub PR #14)**: extracted `initializePoolState()` and `hasPoolActivity()` into `lib/pool-state.js`. `StatePersistence.restorePools()` now hydrates existing runtime pools in-place, ensuring transient fields like `events` array are never undefined. `pushEvent()` defensively guards `events` array so telemetry errors cannot throw `TypeError` and mask underlying provider errors as `TRANSPORT`.
- **Circuit breaker probe lifecycle & stream accounting (GitHub PR #15)**: added once-settled request permits with generation tokens in `CircuitBreaker`. Correctly counts the first half-open probe, checks admission before each key attempt, prevents late failures while open from extending cooldowns, and distinguishes error/aborted terminals from successes in `rotate()`.
- **Accurate quota failure classification & backoff overflow saturation (GitHub PR #16)**: narrowed `penalizeRef()` quota detection regex in `lib/rotate.js` to explicit quota-exhaustion phrases (`insufficient_quota`, `quota exhausted`, `You exceeded your current quota`), preventing ordinary rate limits (e.g. `rate limit exceeded`, `requests per minute exceeded`, `deadline exceeded`) from being held until midnight UTC. Replaced 32-bit signed integer shifts in `computeBackoff()` with `Math.pow(2, failCount - 1)`, preventing negative delay wrap-around on 32+ failures.
- **Quarantined key auto-unbreak isolation (GitHub PR #17)**: in `setupAutoUnbreakEffect()`, quarantined keys are now probed using the un-wrapped original credentials resolver handle, ensuring the exact broken key is tested rather than a healthy neighbor chosen by the rotation wrapper. Added concurrency lock and state-observation checks to prevent stale probes from clearing newer failures.
- **Client error message visibility & empty ref validation (GitHub Issue #13)**: `validateBeforeSave()` in `lib/client.js` now normalizes and extracts `vres.message ?? vres.error?.message` from pre-save validation failures, displaying the server-provided reason instead of the generic "validation failed" toast. `buildPoolItem()` in `lib/pool-builder.js` filters out empty, whitespace-only, and invalid ref names using `isValidRef()`.

## 0.8.18 - 2026-09-21

### Fixed
- **Stream success failCount reset (#336)**: `rotate()` now invokes `recordSuccess(pool, activeRef, now())` upon successful stream completion and clean EOF, clearing accumulated `failCounts`, removing stale `failedUntil`, and updating `lastSuccessAt`.
- **Calendar-based quota reset connection (#337)**: connected `quota-window.js` (`nextQuotaReset`) to `penalizeRef` in `lib/rotate.js` when `QUOTA` / `RESOURCE_EXHAUSTED` / quota errors occur and `quotaResetWindow` is configured. Ensures exhausted keys remain penalized until calendar reset window instead of rapidly failing over back into penalty. Enhanced `nextQuotaReset` to safely handle both object and string window configurations.
- **Penalty decay during maintenance sweeps (#338)**: `sweepExpired` in `lib/pool.js` now invokes `decayPenalties({ state: st }, now)`, allowing keys with historic transient failures that have run stably to gradually recover their base backoff levels. Also cleans up expired `quotaWindows`. Removed redundant duplicate check in `isSwitchableError`.
- **State persistence during failover (#339)**: `schedulePersist()` is now passed into `createRotate()` and invoked whenever a key failover occurs, ensuring key penalty and switch state is promptly written to disk across restarts.
- **Dead imports cleanup (#340)**: removed 16 unused named imports from `lib/index.js` (`pickCascadeFallback`, `nextQuotaReset`, `usageRows`, `usageCsv`, `findSecrets`, `readJson`, `writeSection`, etc.) ensuring lean bundle evaluation.
- **Remote configuration import timeout (#341)**: added 10-second timeout via `AbortSignal.timeout(10000)` to remote `fetch(url)` in `/dsh-key-rotation/import` route (`lib/ops-keys.js`), returning HTTP 504 Gateway Timeout with structured error code `'timeout'` on network stalls.

## 0.8.17 - 2026-09-21

### Fixed
- **Provider catalog decoupling in settings UI (#333, GitHub #11 / PR #12)**: `useProviderCatalog` in `lib/client.js` now loads the active provider catalog (`/dsh-key-rotation/config`) independently of `settingsScope` readiness, using `AbortController` and `window.focus` refresh. Eliminates false-negative `(not registered)` badge on existing routes when the settings snapshot was already ready on initial render. Fallback configuration loading is protected against overwriting newer settings values.
- **Modern provider probe endpoint discovery (#333, GitHub #11 / PR #12)**: extracted dedicated resolver `resolveProbeBaseUrl(ctx, provider)` in `lib/probe-endpoint.js`. Inspects `llm.listConfigurableProviders()` and resolves connection URLs from `settingsNs` + `settingsPath` in effective settings (`settings.describe()`). Supports `baseURL`, `baseUrl`, `apiBase`, `endpoint`, and `url`, eliminating false `no-baseurl` errors when probing SenseNova and modern dictionary-configured pi-ai / standalone adapters. Implements safe path traversal and fail-closed validation.

## 0.8.16 - 2026-09-20

### Fixed
- **Header chip translation scope (#330, GitHub #7 / PR #8)**: `KeyRotationHeaderChip` in `lib/client.js` now accepts props and resolves translator `resolveT(props)` before opening popover, preventing `ReferenceError: t is not defined` and fixing disappearance on first click. Header slot registration includes `locale: NS`.
- **Live bulk key testing & bounded concurrency (#330, GitHub #9 / PR #10)**: "Test all keys" now executes live API probes (`probe: 'models'`) identically to individual testing via unified `runKeyTests()`, eliminating false-positive green status on invalid keys. Requests are serialized (concurrency 1) to avoid bursting endpoints, mutex `testRunRef` guards duplicate clicks, and returned failure error codes (`tr.code`) are displayed in the UI.

## 0.8.15 - 2026-09-20

### Fixed
- **Settings on the plugin's own page**: the plugin-list seat `plugins.item` is the one
  the current core (0.1.6-alpha.2) renders as the plugin's page with its configuration;
  the row seat alone leaves the page without the form. `KeyRotationCard` is now
  registered there too (`id: 'dsh-key-rotation'`, order 60) with a **static** label —
  the label is resolved while the page renders, and a locale lookup there aborts the
  whole client batch. The row seat and the legacy `settings.plugin.item` card stay as
  fallbacks.
- The authoring test no longer forbids every hardcoded label: it now requires the
  list-seat label to be static while the card body keeps using `t(...)`.

## 0.8.14 - 2026-09-19

### Fixed
- **Critical fix: switchable error rotation crash (#324, GitHub #3 / PR #4)**: `isSwitchableError()` in `lib/pool.js` now normalizes `switchCodes` to a `Set` when passed as an array. Previously, runtime schema arrays (`cfg.switchCodes`, `DEFAULT_SWITCH_CODES`) caused `TypeError: switchCodes.has is not a function`, crashing turns on rate limits, quota exhaustion, and 5xx errors instead of rotating keys.
- **Critical fix: settings UI render crash (#324, GitHub #2 / PR #5)**: declared `UpdaterSection` at factory scope in `lib/client.js` before `KeyRotationSection`, removing the `apply(ctx)`-local declaration that caused `ReferenceError: UpdaterSection is not defined`.
- **Security hardening: packageSpec validation (#324, GitHub #6)**: added strict package spec regex validation in `lib/plugin-updater.js` `installExact()` before child process invocation, preventing command-option injection.
- **Settings reachable again**: the card registered into `settings.plugin.item`, a
  slot the current DSH core (0.1.6-alpha.2) no longer renders, so the plugin's
  settings were unreachable. The surface now registers into the Plugins page row
  seat `plugins.row.config` first, keyed
  `@goodandready/dsh-key-rotation#dsh-key-rotation` (`rowConfigKey(package, rowId)`):
  the plugin's row gains a configure control whose page is the settings form
  (`view: 'page'`, open and without our card chrome — the host page draws the title,
  icon, crumb and padding) plus a one-line state for `view: 'summary'`. The legacy
  seat stays registered as a fallback for older cores.

Version bump and public release are intentionally held back for now: the feature
work on `feat/issue-303-v089-evolution` is still in flight, so this change lands in
`main` without a release.

## 0.8.13 - 2026-09-17

### Changed
- **Server Decomposition (#312)**: `lib/index.js` decomposed from 924 to ~562 lines to meet the 600-line plugin authoring threshold. Extracted modular services into `lib/logger.js`, `lib/sandbox-service.js`, `lib/budget-monitor.js`, `lib/pool-builder.js`, and `lib/lifecycle.js`. Public exports and runtime behavior are 100% preserved.
- **Logging Alignment**: replaced all runtime `console.warn` calls across server modules (`lib/index.js`, `lib/rotate.js`, `lib/ops-status.js`, `lib/ops-webhook.js`) with Cordis scoped logger (`ctx.logger('key-rotation')` / `getLogger(ctx)`).

### Fixed
- **Preflight & Theme Conformance (#312)**:
  - Client UI: eliminated 11 hardcoded fallback hex color literals from `lib/client.js`, strictly adopting `--dsw-alias-state-*` tokens.
  - Client UI: requested `IconChevronDownOutline14` in module header to satisfy preflight icon contract.
  - HTTP Bridge: added strict HTTP method guard (`GET`, `PUT`, `DELETE`, `OPTIONS`) on `/api/dsh-key-rotation/config` write-capable routes.
- Preflight score improved to `FAIL: 0, WARN: 1` (only `lib/client.js` exceeding 600 lines as documented single-file browser bundle).

### Verification
- unit: 375 pass / 0 fail / 1 skipped
- `bash preflight.sh`: FAIL: 0, WARN: 1

## 0.8.12 - 2026-09-16

### Changed
- **Internal decompose (#312)**: operational HTTP routes split from a single `lib/routes-ops.js` facade into focused modules (`lib/ops-status.js`, `ops-telemetry.js`, `ops-keys.js`, `ops-test.js`, `ops-webhook.js`, shared `lib/ops-paths.js`). Public entry `registerOpsRoutes` is unchanged.
- Notify helpers (`notifySwitch`, `pushEvent`, `notifyExhaustion`) extracted to `lib/notify-events.js`; `lib/index.js` re-exports the public pair.
- `lib/client.js` intentionally remains a single ModuleLoader factory (no bundler contract); pure helpers stay in `lib/client-helpers.js`.

### Fixed
- `stability-hardening` inject mock now provides `sctx.get` so the settings registration path runs when the schemastery peer is present.

### Notes
- No user-facing behavior change: same HTTP paths, same rotation/notify semantics, same settings card.
- `lib/index.js` `apply()` remains a single cordis wiring unit by design.

### Packaging
- New runtime modules under `lib/` are included via existing `files: ["lib", ...]`.

### Verification
- unit: 377 pass / 0 fail
- PR #319 merged to main (`4d78853`)

## 0.8.11 - 2026-09-16

### Added
- **One-click plugin updater** (#307): host endpoint `GET/POST /api/dsh-key-rotation/update` and settings UI section to check the latest npm version and install it via the standard `dsh plugin add` path. POST is loopback + same-origin gated; GET exposes version metadata only.
- `lib/best-effort.js` helper for intentional non-critical side effects (sync + async, debug log, never throws) (#315).
- `dsh.client.inject` declares `@deepseek-ai/dsh-client-locale` and `@deepseek-ai/dsh-client-ui-settings` (#313).
- Unit tests: `test/plugin-updater-307.test.mjs`, `test/best-effort.test.mjs`.

### Changed
- Client styles use theme tokens via `color-mix` / `--krot_chart-*` instead of hard-coded rgba/hex (#311).
- Cyrillic comments in `lib/client.js` translated to English; locale note documents en+zh (#309).
- DESIGN.md locks: ModuleLoader single-file client constraint; short cordis `export const name` vs scoped npm identity; bestEffort policy (#312, #315).

### Fixed
- Empty `catch` blocks that swallowed persistence, circuit-reset, webhook-callback and UI errors now go through `bestEffort` with debug logging (#315).
- Production-path tests retargeted after removal of dead exports (`isSoftFailure`, `TokenBucketAccumulator`, etc.) and `test/bucket-o1.test.mjs` (#314).

### Removed
- Internal agent files (`AGENTS.md`, `index.md`, `docs/plans/*`) from the git publication set and npm pack (#308).
- Stale release `.tgz` artifacts from the DEV tree (#310).

### Packaging
- `npm pack`: 34 files, max file ~105KB (`lib/client.js`), no AGENTS/index/docs/plans/openwiki.

### Verification
- unit: 248 pass / 0 fail / 1 skip
- preflight: empty-catch FAIL cleared; remaining name FAIL is accepted short cordis id (image-gen convention)
- Isolated test contour: status 200, updater GET 200, POST foreign/missing origin 403, cleanup OK
- Production candidate (temporary tgz): status 200, providers=2 keys=7 present=7, updater GET 200, POST 403 on non-local origin

## 0.8.8 - 2026-09-12

- feat(ui): add dedicated `.krot-header` with live status badges (pools count, keys configured, circuit state, health score) and subtitle matching `dsh-clinebot` styling (#301, #302)
- fix(ops): resolve `ReferenceError: quotaStore is not defined` in `GET /dsh-key-rotation/health` by passing dependency from `index.js` and adding defensive invocation (#301, #302)
- fix(ops): import `isLoopbackAddress` in `routes-ops.js` for local loopback verification without Origin header (#301, #302)
- fix(ops): guard `lastTestCache.snapshot` in `GET /dsh-key-rotation/sandbox-cache` against Map and mock instances (#301, #302)
- fix(ops): synchronize provider reset in `POST /dsh-key-rotation/webhook-action` with `RESET_PATH` to clear `authFailCounts`, reset `switches`, and reset `circuitBreaker` (#301, #302)
- fix(ops): single-key reset in `POST /dsh-key-rotation/reset` now checks and clears `brokenUntil` and `authFailCounts` even when cooldown has elapsed (#301, #302)
- fix(ops): clean up orphan entries from `poolState` and `lastTestCache` upon key deletion via `DELETE /dsh-key-rotation/key` (#301, #302)
- test: add comprehensive test suites `test/routes-ops-comprehensive.test.mjs` (12 tests) and `test/http-bridge-config.test.mjs` (5 tests), increasing overall test coverage to 89.40% (359 total unit tests) (#301, #302)

## 0.8.7 - 2026-09-12

- fix(client): resolve `t is not defined` ReferenceError during client bundle factory loading (#285)
- test: add automated VM execution test for client module loader factory and exports (`test/client-factory-import.test.mjs`)

## 0.8.6 - 2026-09-11

- feat(ops): add e2e failover harness covering multi-key pool exhaustion and recovery (#285)
- feat(ops): add chaos concurrency tests for parallel rotate/cooldown/reset races (#286)
- feat(ops): persist pool and circuit-breaker state across restarts via `lib/persistence.js` (#287)
- fix(ops): resolve persistence path from `persistencePath` → `DSH_HOME` → `cwd`; do not read `ctx.baseDir` (#287, #299)
- feat(ops): sanitize status snapshots — key values never leave the host (#288)
- feat(ui): accessible modal (dialog role, focus trap, Escape, focus restore) (#289)
- feat(ui): loading/error/unavailable/empty card states (#290)
- feat(ui): keyboard navigation and bulk key removal with confirmation (#291)
- fix(locale): complete en locale coverage for new UI strings (#292)
- docs: refresh `index.md` coverage matrix and pack policy (#293, #296)
- docs: document ModuleLoader single-file client constraint and helper split (#294)
- chore: branch/worktree hygiene audit recorded (#295)

## 0.8.5 - 2026-09-10

- feat(ui): add interactive key load distribution bar chart (`.krot-load-chart`, `.krot-load-bar`, `.krot-load-segment`) displaying proportional request volume per key (#283, #284)
- feat(ui): add modal action confirmation dialog (`.krot-modal`, `.krot-modal-card`) for pool cooldown resets and provider/key deletions (#283, #284)
- fix(ops): activate jitter (`applyJitter`) on 429 and 5xx backoff calculations in `lib/rotate.js` and `lib/index.js` to eliminate the thundering herd retry spike (#283, #284)
- fix(ops): synchronously reset provider `circuitBreaker` on `POST /dsh-key-rotation/reset` ops route (#283, #284)
- test: add dedicated Phase 2 test suite `test/stability-phase2-283.test.mjs` (313 total unit tests passing) (#283, #284)

## 0.8.4 - 2026-09-10

- fix(ui): inject `settingsScope` in client manifest and safely guard context property access to prevent ErrorBoundary crash on card mount (#281)

## 0.8.3 - 2026-09-10

- feat(ui): unify settings card styling with `dsh-clinebot` design baseline (`.krot-section-card`, `.krot-stat-box`, `.krot-badge-ok/warn/bad`, `.krot-btn-primary/danger`, 36px inputs with brand focus, `data-dsh-plugin="dsh-key-rotation"` style isolation) (#281, #282)
- feat(ui): add live pool health telemetry stat boxes (configured pools, total keys, healthy/ready keys) (#281)
- feat(ui): replace hardcoded hex colors with semantic DSH design system tokens (`--dsw-alias-state-*`, `--dsw-alias-bg-*`) for full dark/light theme fidelity (#281)
- test: add comprehensive stability coverage test suite (`test/stability-coverage-281.test.mjs`, 18 new unit tests covering quota windows, clock monotonicity, sandbox cache, pool network guards, and http bridge helpers) (#281)

## 0.8.2 - 2026-09-10

- fix(ui): settings live only as `settings.plugin.item` card — fallback `settings.section` sidebar row removed (#275)
- fix: resolve DSH services via `ctx.get('llm')` / `sctx.get('settings')` instead of bare context properties that proxy to `undefined` (#275)
- fix(locale): source strings are English-only (`ctx.locale.register(NS, { en })`); other languages come from host `props.t` / translation plugins (#277, GitHub #1)
- fix(locale): active locale falls back `ctx.locale` snapshot → first `navigator.languages` entry → `en` (core-aligned) (#277)
- test: card-only, `ctx.get` and full Cyrillic-in-literal locale gates

## 0.8.1 - 2026-09-09

- fix(ui): settings card no longer disappears on open — ErrorBoundary around the section and referentially stable `settingsScope.getSnapshot()` (#273)

## 0.8.0 - 2026-09-09

Stability block (#260–#270). Changed in v0.8.0.

- feat: per-provider **circuit breaker** (`circuitBreakerEnabled`, threshold/openMs/halfOpenProbes) — fail fast while a provider is down (#260)
- fix: **monotonic process clock** (`performance.timeOrigin + performance.now`) for cooldowns/durations so NTP jumps do not corrupt remaining times (#261)
- perf: **BoundedMap** (max + TTL + LRU) foundation for usage/notify maps (#262)
- fix: **non-blocking webhook notify** via bounded NotifyQueue with backoff — rotate() never awaits webhook I/O (#263)
- feat: **atomic file I/O helpers** (`atomicWriteFile`/`safeReadJson`/`safeParseJson`) — corrupt JSON never wipes previous state (#264)
- fix: in-stream failover remains safe across reload; `quotaStore` properly injected into rotate (#265)
- feat: **clone-route GC** — `expectedClones` computed from live providers; orphans dropped from runtime set (#266)
- test: **error taxonomy table** — 408/425/429/5xx, ECONNRESET/ETIMEDOUT, gRPC codes classified switch|surface|cooldown (#267)
- fix: status API returns **single snapshot** with `circuit`, `meta.expectedClones`, `meta.notifyQueue` (#268)
- test: **smoke harness** `test/smoke-rotation-080.test.mjs` — mock 429 → key switch → success (#269)
- docs: full 0.8.0 documentation package (README en/ru/zh config tables, DESIGN taxonomy, index test matrix) (#270)

## 0.7.40 - 2026-09-09

- docs: align README en/ru/zh and DESIGN.md with shipped surface after v0.7.36 de-bloat (#251)
- docs: add project `index.md` and `AGENTS.md` (#252)
- refactor: split `lib/index.js` into `rotate.js`, `http-bridge.js`, `routes-ops.js` (#253)
- feat: `verboseLogging` config (default false) gates per-request rotation logs (#254)
- docs: CHANGELOG history and task_plan hygiene (#255)

## 0.7.39 - 2026-08-28

- fix(heal): wire `lastUsedAt` into `credentials.resolve` and idle self-heal sweep; cache sweep runtime (issue #249, PR #250)
- perf: fewer redundant `buildRuntime()` calls on hot path

## 0.7.38 - 2026-08-28

- perf(hotpath): single-pass `extractRateLimit`, memoized `todayIso`, zero-allocation status totals, purge stale notify maps (issue #246)

## 0.7.37 - 2026-08-28

- fix(concurrency): AsyncLocalStorage request isolation for `pickedRef`; stream-exception failover before first token; copy `attemptList`; wire 30-day usage compaction; clear quarantine after successful sandbox probe (issue #243)

## 0.7.36 - 2026-08-27

- refactor: remove overengineered modules (`shadow`, `incident`, `agent-budget`, `region`, `canary`, `maintenance`)
- perf: memoize `buildRuntime()`, atomic pointer round-robin, HTTP/gRPC error detection, exhaustion ETA, smart visibility polling

## 0.7.34 - 2026-08-27

- fix(authoring): lifecycle dispose for credentials.resolve / stream listeners; secret role masking; settingsScope integration (PR #241)

## 0.7.33 - 2026-08-27

- fix: key probing baseURL via pool owner; cascade recursion guard; midnight PST sign; timer cleanup via cordis effect; stale lock recovery in least-loaded balancer; zh locale

## 0.7.31 - 2026-08-27

- perf: O(1) token bucket; soft vs hard backoff; penalty decay; cooldown jitter; canary probing (later removed in 0.7.36); TTFT percentiles; webhook digest; 30-day usage compaction; optimistic UI + filter pills

## 0.7.20 - 2026-08-27

- fix(client): hoist `h` to factory scope for KeyRotationCard (#155)

## Earlier

See Gitea release history and README changelog sections for pre-0.7.20 work.