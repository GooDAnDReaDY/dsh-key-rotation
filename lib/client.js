window.__ModuleLoader__.load({
  id: "@goodandready/dsh-key-rotation",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    const React = require("react");
    const h = React.createElement;
    let ChevronIcon = null;
    try {
      const primitives = require("@deepseek-ai/dsh-client-ui-primitives") || require("@deepseek-ai/dsh-client-primitives") || require("@deepseek-ai/dsh-client-icons");
      ChevronIcon = primitives && (primitives.IconChevronDownOutlineMedium || primitives.IconChevronDownOutlineRegular || primitives.IconChevronDownOutline14 || primitives.IconChevronDownOutline);
    } catch (err) {
      ChevronIcon = null;
    }
    const CONFIG_PATH = "/dsh-key-rotation/config";
    const NS = "dsh-key-rotation";
    const PKG = "@goodandready/dsh-key-rotation";
    const ROW_ID = "dsh-key-rotation";
    const ROW_CONFIG_KEY = PKG + "#" + ROW_ID;
    function formatAgo(t, at) {
      if (!at) return "";
      const sec = Math.max(0, Math.round((Date.now() - at) / 1e3));
      if (sec < 60) return t("justNow");
      if (sec < 3600) return t("minutesAgo").replace("{n}", String(Math.round(sec / 60)));
      return t("hoursAgo").replace("{n}", String(Math.round(sec / 3600)));
    }
    function nextKeyRef(providerId, existingKeys, allRefs) {
      const fromExisting = (existingKeys || []).find((k) => typeof k === "string" && k.length > 0);
      const base = fromExisting ? fromExisting.replace(/_\d+$/, "") : String(providerId || "provider").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "") + "_API_KEY";
      const taken = new Set(allRefs);
      if (!taken.has(base)) return base;
      for (let n = 2; n < 1e3; n++) {
        const candidate = base + "_" + n;
        if (!taken.has(candidate)) return candidate;
      }
      return base + "_" + Date.now();
    }
    const en = {
      title: "Key Rotation",
      "header.title": "Key Rotation & Failover",
      "header.sub": "Automated multi-key round-robin rotation, 429/5xx exponential backoff cooldowns, circuit breaker failover protection, and credential security (~/.dsh/.credentials.yaml).",
      "header.pools_badge": "pools active",
      "header.keys_badge": "keys configured",
      simulatorTitle: "Interactive Routing Simulator",
      simulatorDesc: "Test routing strategies and visualize failover trace across key pools without sending real upstream requests.",
      simulatorRun: "Run Simulation",
      simulatorRunning: "Simulating...",
      simulatorSelectProvider: "Provider",
      simulatorSelectModel: "Model (optional)",
      simulatorMaxAttempts: "Max Attempts",
      simulatorEvent: "Simulated Outcome",
      simulatorEventSuccess: "All keys succeed",
      simulatorEventRateLimit: "Key 1 Rate Limited (429)",
      simulatorEventServer500: "Key 1 Internal Error (500)",
      simulatorResults: "Simulation Trace",
      simulatorNoResults: "Run a simulation to view the candidate execution trace.",
      sectionStats: "Pool Health & Telemetry",
      sectionStatsDesc: "Real-time telemetry of active key pools, healthy credentials, and failover status.",
      sectionFailoverDesc: "Select error conditions that trigger automatic switching to the next available key.",
      maxAttemptsLabel: "Max Attempts (Budget)",
      maxDurationLabel: "Max Duration ms (Budget)",
      traceTitle: "Key Selection Traces",
      traceDesc: "Candidate evaluation history, skips and selection decisions for requests.",
      traceRefresh: "Refresh Traces",
      traceClear: "Clear History",
      traceEmpty: "No selection traces recorded yet.",
      traceSelected: "Selected Key",
      drainTitle: "Managed Key Drain",
      drainDesc: "Safely transition a key out of rotation waiting for active requests to finish.",
      drainKeyPlaceholder: "Key ref (e.g. DEEPSEEK_API_KEY_2)",
      drainStart: "Start Drain",
      drainCancel: "Cancel Drain",
      drainActiveStreams: "Active requests",
      drainCanComplete: "Ready to remove",
      drainDraining: "Draining Keys",
      drainEmpty: "No keys currently draining.",
      sectionTiming: "Timing & Rotation Schedule",
      sectionTimingDesc: "Configure cooldown durations and scheduled periodic rotation windows.",
      sectionBackup: "Backup & Snapshots",
      sectionBackupDesc: "Export or import provider pools and create full plugin configuration snapshots.",
      sectionDisplayTitle: "Interface & Display",
      sectionDisplayDesc: "Manage visibility of plugin visual indicators in the DeepSeek Harness interface.",
      statPools: "Configured Pools",
      statKeys: "Total Keys",
      statHealthy: "Healthy / Ready",
      loadDistribution: "Traffic Distribution",
      statRequests: "requests",
      noTrafficYet: "No traffic recorded yet",
      confirm: "Confirm",
      cancel: "Cancel",
      confirmResetTitle: "Reset cooldowns for {p}?",
      confirmResetDesc: "This will immediately clear all failure counts, cooldown timers, and reset the circuit breaker.",
      confirmRemoveProvTitle: "Remove provider {p}?",
      confirmRemoveProvDesc: "Are you sure you want to remove this provider and all configured keys from rotation?",
      filterAll: "All",
      filterReady: "Ready",
      filterCooldown: "In Cooldown",
      filterErrors: "With Errors",
      subtitle: "Per-provider API key rotation: pools of keys, automatic failover on quota/rate-limit errors, cooldown and recovery.",
      loading: "Loading…",
      notRegistered: "not registered",
      providerCatalogUnavailable: "Provider list unavailable",
      removeKey: "Remove key",
      removeProvider: "Remove provider",
      addKey: "+ Add key",
      addKeyTitle: "Add API key",
      noProviders: "No providers registered with DSH — nothing to pick from yet.",
      bulkImport: "Bulk Import",
      bulkImportDesc: "Paste API keys line-by-line, as .env (KEY=value), or CSV (KEY, weight):",
      bulkImportBtn: "Import Keys",
      bulkImportCancel: "Cancel",
      keyPaused: "Paused",
      keyRevoked: "Revoked (401)",
      keyAuthPaused: "Auth Paused (401/403)",
      presetLimitsBtn: "⚡ Preset Limits",
      presetApplied: "Applied {prov} preset limits ({rpm} RPM / {tpm} TPM)",
      presetNone: "No canonical preset for this provider",
      balanceEmpty: "Balance Empty (Paused)",
      balanceCheckBtn: "💰 Check Balance",
      checkingBalance: "Checking…",
      pauseKey: "Pause key from rotation",
      resumeKey: "Resume key rotation",
      sparklineTraffic: "Traffic Trend",
      addProvider: "+ Add provider",
      desc: "Per-provider API key rotation. For each provider, list its API keys (env names, stored in DSH credentials). The plugin routes a model through that provider’s keys in order and switches to the next on a quota/rate-limit failure.",
      cooldown: "Cooldown after failure (ms)",
      scheduleDays: "Rotation schedule (days, 0=off)",
      providersTitle: "Providers and their keys",
      save: "Save",
      discard: "Discard",
      saving: "Saving…",
      moveUp: "Move up",
      moveDown: "Move down",
      keyActive: "in use",
      keyReady: "ready",
      keyCooling: "cooling down, {s}s",
      keyMissing: "no such credential",
      switchesNone: "no switches yet",
      switchesSome: "switches: {n} · last: {reason}, {ago}",
      justNow: "just now",
      minutesAgo: "{n} min ago",
      hoursAgo: "{n} h ago",
      codesTitle: "Switch on these failures",
      keyValuePlaceholder: "paste the key, then Save",
      keySave: "Save key",
      keyFromEnv: "from the environment, read-only here",
      keyWriteFailed: "could not store the key: {msg}",
      notSecretShape: "saved, but the value does not look like an API key - check for a typo",
      rpmTitle: "requests/min: {u} used, {r} remaining",
      tpmTitle: "tokens/min: {u} used, {r} remaining",
      rpmLimitLabel: "Rate Limit (RPM)",
      tpmLimitLabel: "Rate Limit (TPM)",
      budgetLabel: "budget:",
      exportCsv: "Export CSV",
      weightHint: "round-robin weight: how many times this key joins the cycle (1 = equal share)",
      modelPoolsTitle: "Per-model token quotas",
      modelPoolsHint: "Give one credential its own token budget for one model. A key that spends its budget is skipped for that model only — other models keep using it. Leave the limit empty for unlimited.",
      modelPoolsEmpty: "No model sub-pools configured. Add one to give a model its own keys and token budgets.",
      addModel: "+ Add model",
      modelName: "Model id",
      modelNamePlaceholder: "e.g. claude-sonnet",
      removeModel: "Remove this model pool",
      modelKeys: "Credential references for this model",
      tokenLimitPlaceholder: "unlimited",
      tokenLimitHint: "Tokens this credential may spend on this model per quota window. Empty = unlimited.",
      mtUnlimited: "Unlimited",
      mtExhausted: "Exhausted",
      mtRemaining: "Remaining: {n}",
      mtResetIn: "Reset: {t}",
      mtUsedOf: "{u} / {l}",
      mtResetWindowHint: "Window controlled by quotaResetWindow.",
      mtLocalOnly: "Tracked locally from provider-reported usage on successful responses.",
      retestBroken: "Re-test",
      retestFail: "re-test failed - key still down",
      snapshotExport: "Snapshot ⬇",
      snapshotImport: "Restore",
      keyHint: "The value is stored in DSH credentials and never sent back to the browser — only its last 5 characters are shown. Names are generated for you; hover a key to see the one it uses.",
      keyExpired: "expired",
      keyExpiringSoon: "expires in {n} d",
      exportPools: "Export",
      exportOne: "⬇",
      importPools: "Import",
      resetCooldown: "Reset cooldown",
      testAll: "Test all keys",
      testing: "Testing…",
      testKey: "Test",
      testOk: "OK",
      testFail: "FAIL",
      poolExhausted: "pool exhausted — all keys cooling",
      keyLabel: "Key {n}",
      undoProvider: "Provider removed",
      undoKey: "Key removed",
      undo: "Undo",
      // (issue 289) a11y / issue 290 states / issue 291 bulk / issue 292 locale
      emptyTitle: "No pools yet",
      emptyDesc: "Add a provider and at least one API key name to start rotating.",
      errorTitle: "Could not load settings",
      retry: "Retry",
      chooseProvider: "Choose a provider",
      readOnly: "Settings are read-only.",
      starCta: "⭐ Star on GitHub",
      settingsChanged: "The settings service changed. Discard this draft and reload before saving.",
      saveRefused: "The host did not accept this save. Your draft is kept; discard it to load the latest settings.",
      saveUnconfirmed: "The save result could not be confirmed. Your draft is kept; reload before trying again.",
      unavailableTitle: "Settings bridge unavailable",
      unavailableDesc: "The host did not expose the dsh-key-rotation settings namespace. Reopen Settings or check the plugin is enabled.",
      modalClose: "Close dialog",
      loadChartAria: "Key traffic distribution",
      bulkCooldownPlaceholder: "Bulk cooldown (ms)",
      bulkApply: "Apply to selected",
      bulkRemove: "Remove selected",
      confirmBulkRemoveTitle: "Remove {n} provider(s)?",
      confirmBulkRemoveDesc: "Selected providers and all their keys will be removed from rotation. You can undo once immediately after.",
      selectProvider: "Select provider {p}",
      activeBadge: "active",
      healthScoreTitle: "health score",
      totalRequestsTitle: "total requests",
      exportProvider: "Export this provider",
      noActivePools: "No active pools",
      headerPoolsTitle: "Key rotation pools",
      pausedBudget: "paused",
      sortUsage: "Sort by usage",
      testingAllProgress: "Testing {n}/{total}…",
      liveEventStream: "Live Event Stream",
      quotaResetIn: "Reset in {time}",
      routingStrategyLabel: "Routing Strategy",
      routingStrategyRoundRobin: "Round-Robin (default)",
      routingStrategyLeastLoaded: "Least-Loaded (concurrency)",
      routingStrategyLowestLatency: "Lowest-Latency (p95)",
      routingStrategySticky: "Sticky (preserves prompt cache)",
      proactiveGuardLabel: "Proactive Rate-Limit Guard",
      showChatHeaderChipLabel: "Chat Header Rotation Indicator (rot)",
      showChatHeaderChipDesc: "Show the interactive key pool status chip and quick actions menu in the conversation header toolbar. Turn off to remove this indicator from the chat interface.",
      selfHealingLabel: "Auto-Unbreak Interval (min)",
      updateCheck: "Check for updates",
      updateAvailable: "Update available",
      updateNone: "Plugin is up to date",
      updateRun: "Update now",
      updateRestart: "Update installed. Restart DSH to load the new version.",
      updateRunning: "Updating…",
      updateFailed: "Update failed",
      currentVersion: "Current version",
      latestVersion: "Latest version",
      testAllKeys: "Test All Keys",
      testingMatrix: "Testing Keys…",
      matrixModalTitle: "⚡ Key Test Matrix",
      matrixModalDesc: "Parallel probe of all configured credentials across all provider pools.",
      matrixSummary: "{healthy}/{total} keys operational",
      matrixClose: "Close",
      discoverBannerTitle: "⚡ Unassigned API Keys Discovered",
      discoverBannerDesc: "Found {n} credentials in your environment (~/.dsh/.credentials.yaml / env) not yet assigned to any rotation pool.",
      autoImportBtn: "1-Click Auto-Import",
      autoImportSuccess: "Imported {n} keys into rotation pools",
      autoImporting: "Importing…",
      quickSkip: "Skip",
      quickSkipTitle: "Skip to next key in pool",
      quickReset: "Reset",
      quickResetTitle: "Reset cooldowns and circuit breaker for active provider",
      quickPause: "Pause",
      quickPauseTitle: "Pause or resume active key",
      quickPinTitle: "Pin specific key or select Auto round-robin",
      quickAuto: "Auto (Round-robin)",
      pinnedBadge: "pinned",
      exportConfig: "Export Pools",
      importConfig: "Import Pools",
      exportSafe: "Masked (Safe for sharing)",
      importMode: "Import Mode",
      importMerge: "Merge with existing pools",
      importReplace: "Replace entire pool configuration",
      importPreview: "Preview Diff",
      importApply: "Apply Configuration",
      passphraseLabel: "Passphrase (optional)",
      passphrasePlaceholder: "Enter master passphrase for encryption/decryption",
      jsonConfigPlaceholder: "Paste JSON configuration here or choose a file...",
      previewSummary: "Diff: {created} new providers, {updated} updated providers, {keys} keys ({added} new).",
      promptCacheTitle: "Prompt Cache Savings",
      promptCacheSaved: "saved",
      healthIndex: "Health Index",
      cleanRequests: "clean",
      avgRecovery: "Avg Recovery",
      searchProvidersPlaceholder: "Search providers…",
      keyPinnedTip: "Pinned key",
      keyLabelTip: "Key label",
      keyRequestsTip: "Requests through this key",
      keyLastUsedTip: "Last used",
      keyCostTip: "Estimated cost",
      upstreamBalanceTip: "Upstream balance",
      liveUpstreamLimitsTip: "Live upstream limits",
      discoveredModelsTip: "Discovered models ({n})",
      quotaWindowResetTip: "Quota window reset",
      tracesBadge: "traces",
      chooseFileBtn: "Choose File",
      orPasteJsonBelow: "or paste JSON below",
      headerChipAuto: "auto",
      promptCacheHitsTip: "Prompt cache hits",
      statusCoolingTag: "cooling",
      statusOk: "OK",
      statusFail: "FAIL"
    };
    const zh = {
      title: "密钥轮换",
      "header.title": "密钥轮换与故障转移",
      "header.sub": "自动化多密钥轮换、429/5xx指数退避冷却、断路器保护及凭证安全 (~/.dsh/.credentials.yaml)。",
      "header.pools_badge": "个活跃密钥池",
      "header.keys_badge": "个已配置密钥",
      simulatorTitle: "交互式路由模拟器",
      simulatorDesc: "测试路由策略并在不向上游发送实际请求的情况下可视化密钥池的故障转移链路。",
      simulatorRun: "运行模拟",
      simulatorRunning: "模拟中…",
      simulatorSelectProvider: "提供商",
      simulatorSelectModel: "模型（可选）",
      simulatorMaxAttempts: "最大尝试次数",
      simulatorEvent: "模拟场景",
      simulatorEventSuccess: "所有密钥均成功",
      simulatorEventRateLimit: "密钥 1 触发速率限制 (429)",
      simulatorEventServer500: "密钥 1 内部服务错误 (500)",
      simulatorResults: "模拟追踪结果",
      simulatorNoResults: "运行模拟以查看候选密钥执行链路。",
      sectionStats: "密钥池健康与遥测",
      sectionStatsDesc: "活跃密钥池、健康凭证和故障转移状态的实时遥测。",
      sectionFailoverDesc: "选择触发自动切换至下一个可用密钥的错误条件。",
      maxAttemptsLabel: "最大重试次数 (预算)",
      maxDurationLabel: "最大超时毫秒 (预算)",
      traceTitle: "密钥选择追踪 (Trace)",
      traceDesc: "查看请求的候选密钥评估、跳过原因和最终选择决策。",
      traceRefresh: "刷新追踪",
      traceClear: "清空历史",
      traceEmpty: "暂无选择追踪记录。",
      traceSelected: "所选密钥",
      drainTitle: "安全下线密钥 (Drain)",
      drainDesc: "平滑下线密钥并等待当前在途请求完成，避免中途断流。",
      drainKeyPlaceholder: "密钥标识 (例如 DEEPSEEK_API_KEY_2)",
      drainStart: "开始下线",
      drainCancel: "取消下线",
      drainActiveStreams: "在途请求数",
      drainCanComplete: "可安全移除",
      drainDraining: "下线中的密钥",
      drainEmpty: "当前没有正在下线的密钥。",
      sectionTiming: "时间与轮换计划",
      sectionTimingDesc: "配置冷却持续时间和定期轮换计划窗口。",
      sectionBackup: "备份与快照",
      sectionBackupDesc: "导出或导入提供商密钥池，并创建完整插件配置快照。",
      sectionDisplayTitle: "界面与显示",
      sectionDisplayDesc: "管理插件在 DeepSeek Harness 界面中的视觉组件与状态显示。",
      statPools: "已配置密钥池",
      statKeys: "总密钥数",
      statHealthy: "健康 / 就绪",
      loadDistribution: "流量分布",
      statRequests: "请求",
      noTrafficYet: "暂无流量记录",
      confirm: "确认",
      cancel: "取消",
      confirmResetTitle: "重置 {p} 的冷却状态？",
      confirmResetDesc: "这将立即清除所有故障计数、冷却计时器并重置断路器。",
      confirmRemoveProvTitle: "移除提供商 {p}？",
      confirmRemoveProvDesc: "确定要从轮换中移除该提供商及其所有已配置密钥吗？",
      filterAll: "全部",
      filterReady: "就绪",
      filterCooldown: "冷却中",
      filterErrors: "存在错误",
      subtitle: "按提供商 API 密钥轮换：密钥池、配额/限流错误自动故障转移、冷却与恢复。",
      loading: "加载中…",
      notRegistered: "未注册",
      providerCatalogUnavailable: "提供商列表暂不可用",
      removeKey: "移除密钥",
      removeProvider: "移除提供商",
      addKey: "+ 添加密钥",
      addKeyTitle: "添加 API 密钥",
      noProviders: "DSH 尚未注册任何提供商 — 暂无可选项目。",
      bulkImport: "批量导入",
      bulkImportDesc: "按行粘贴 API 密钥，支持 .env (KEY=value) 或 CSV (KEY, 权重) 格式：",
      bulkImportBtn: "导入密钥",
      bulkImportCancel: "取消",
      keyPaused: "已暂停",
      keyRevoked: "已撤销 (401)",
      keyAuthPaused: "身份验证失败已暂停 (401/403)",
      presetLimitsBtn: "⚡ 预设限制",
      presetApplied: "已应用 {prov} 预设限制 ({rpm} RPM / {tpm} TPM)",
      presetNone: "未找到该提供商预设规则",
      balanceEmpty: "余额不足已暂停",
      balanceCheckBtn: "💰 检查余额",
      checkingBalance: "查询中…",
      pauseKey: "暂停此密钥轮换",
      resumeKey: "恢复此密钥轮换",
      sparklineTraffic: "流量趋势",
      addProvider: "+ 添加提供商",
      desc: "按提供商的 API 密钥轮换。为每个提供商列出其 API 密钥（环境变量名，存储在 DSH 凭据中）。插件按顺序通过提供商的密钥路由模型，并在配额/速率限制失败时切换到下一个。",
      cooldown: "故障后冷却时间 (毫秒)",
      scheduleDays: "轮换计划 (天数，0=关闭)",
      providersTitle: "提供商与其密钥",
      save: "保存",
      discard: "放弃",
      saving: "保存中…",
      moveUp: "上移",
      moveDown: "下移",
      keyActive: "使用中",
      keyReady: "就绪",
      keyCooling: "冷却中，{s}秒",
      keyMissing: "凭证不存在",
      switchesNone: "暂无切换",
      switchesSome: "切换次数: {n} · 上次: {reason}, {ago}",
      justNow: "刚刚",
      minutesAgo: "{n} 分钟前",
      hoursAgo: "{n} 小时前",
      codesTitle: "在这些故障时切换",
      keyValuePlaceholder: "粘贴密钥，然后保存",
      keySave: "保存密钥",
      keyFromEnv: "来自环境变量，此处只读",
      keyWriteFailed: "无法存储密钥: {msg}",
      notSecretShape: "已保存，但该值看起来不像 API 密钥 - 请检查是否有拼写错误",
      rpmTitle: "请求/分钟: 已用 {u}, 剩余 {r}",
      tpmTitle: "Token/分钟: 已用 {u}, 剩余 {r}",
      rpmLimitLabel: "速率限制 (RPM)",
      tpmLimitLabel: "速率限制 (TPM)",
      budgetLabel: "预算:",
      exportCsv: "导出 CSV",
      weightHint: "轮换权重：该密钥参与循环的次数 (1 = 等分)",
      modelPoolsTitle: "按模型设置 Token 额度",
      modelPoolsHint: "为某个凭据在某个模型上单独设置 Token 额度。额度用尽的密钥只会在该模型上被跳过，其他模型仍可继续使用。留空表示不限额。",
      modelPoolsEmpty: "尚未配置模型子池。添加一个即可为该模型单独指定密钥与 Token 额度。",
      addModel: "+ 添加模型",
      modelName: "模型 ID",
      modelNamePlaceholder: "例如 claude-sonnet",
      removeModel: "移除该模型子池",
      modelKeys: "该模型使用的凭据引用",
      tokenLimitPlaceholder: "不限额",
      tokenLimitHint: "该凭据在此模型的每个额度周期内可消耗的 Token 数。留空表示不限额。",
      mtUnlimited: "不限额",
      mtExhausted: "已耗尽",
      mtRemaining: "剩余：{n}",
      mtResetIn: "重置：{t}",
      mtUsedOf: "{u} / {l}",
      mtResetWindowHint: "周期由 quotaResetWindow 控制。",
      mtLocalOnly: "仅在成功响应后根据提供商返回的 usage 本地记账。",
      retestBroken: "重新测试",
      retestFail: "重新测试失败 - 密钥仍然不可用",
      snapshotExport: "快照 ⬇",
      snapshotImport: "恢复",
      keyHint: "该值存储在 DSH 凭据中，绝不会发送回浏览器 — 仅显示其最后 5 个字符。名称已自动生成；悬停在密钥上可查看其使用的名称。",
      keyExpired: "已过期",
      keyExpiringSoon: "{n} 天后过期",
      exportPools: "导出",
      exportOne: "⬇",
      importPools: "导入",
      resetCooldown: "重置冷却",
      testAll: "测试所有密钥",
      testing: "测试中…",
      testKey: "测试",
      testOk: "正常",
      testFail: "失败",
      poolExhausted: "密钥池耗尽 — 所有密钥冷却中",
      keyLabel: "密钥 {n}",
      undoProvider: "提供商已移除",
      undoKey: "密钥已移除",
      undo: "撤销",
      emptyTitle: "暂无密钥池",
      emptyDesc: "添加提供商及至少一个 API 密钥名称以开始轮换。",
      errorTitle: "无法加载设置",
      retry: "重试",
      chooseProvider: "请选择提供商",
      readOnly: "当前设置为只读。",
      settingsChanged: "设置服务已变更。请放弃当前草稿并重新加载后再保存。",
      saveRefused: "宿主未接受此次保存。草稿已保留；放弃草稿可加载最新设置。",
      saveUnconfirmed: "无法确认保存结果。草稿已保留，请重新加载后再试。",
      unavailableTitle: "设置桥接不可用",
      unavailableDesc: "宿主未暴露 dsh-key-rotation 设置命名空间。请重新打开设置或检查插件是否已启用。",
      modalClose: "关闭对话框",
      loadChartAria: "密钥流量分布",
      bulkCooldownPlaceholder: "批量冷却时间 (毫秒)",
      bulkApply: "应用到所选项",
      bulkRemove: "删除所选项",
      confirmBulkRemoveTitle: "删除 {n} 个提供商？",
      confirmBulkRemoveDesc: "所选提供商及其所有密钥将从轮换中移除。操作后可立即撤销一次。",
      selectProvider: "选择提供商 {p}",
      activeBadge: "活跃",
      healthScoreTitle: "健康评分",
      totalRequestsTitle: "总请求数",
      exportProvider: "导出此提供商",
      noActivePools: "无活跃密钥池",
      headerPoolsTitle: "密钥轮换池",
      pausedBudget: "已暂停",
      sortUsage: "按使用量排序",
      testingAllProgress: "正在测试 {n}/{total}…",
      liveEventStream: "实时事件流",
      quotaResetIn: "{time} 后重置",
      routingStrategyLabel: "路由策略",
      routingStrategyRoundRobin: "轮询 (默认)",
      routingStrategyLeastLoaded: "最低负载 (并发)",
      routingStrategyLowestLatency: "最低延迟 (p95)",
      routingStrategySticky: "粘性模式 (优先保持提示词缓存)",
      proactiveGuardLabel: "前瞻性限流防护",
      showChatHeaderChipLabel: "聊天顶部轮换指示器 (rot)",
      showChatHeaderChipDesc: "在会话窗口顶部工具栏显示交互式密钥池状态按钮及快捷操作菜单。关闭即可从界面中隐藏该元素。",
      selfHealingLabel: "自愈检查间隔 (分钟)",
      updateCheck: "检查更新",
      updateAvailable: "有可用更新",
      updateNone: "插件已是最新版本",
      updateRun: "立即更新",
      updateRestart: "更新已安装。请重启 DSH 以加载新版本。",
      updateRunning: "更新中…",
      updateFailed: "更新失败",
      currentVersion: "当前版本",
      latestVersion: "最新版本",
      testAllKeys: "批量测试所有密钥",
      testingMatrix: "正在测试密钥…",
      matrixModalTitle: "⚡ 密钥测试矩阵",
      matrixModalDesc: "并行探测所有提供商密钥池中配置的凭据。",
      matrixSummary: "{healthy}/{total} 个密钥正常可用",
      matrixClose: "关闭",
      discoverBannerTitle: "⚡ 发现未分配的 API 密钥",
      discoverBannerDesc: "在当前环境 (~/.dsh/.credentials.yaml / env) 中发现 {n} 个未分配给轮换池的密钥。",
      autoImportBtn: "一键自动导入",
      autoImportSuccess: "成功导入 {n} 个密钥到轮换池",
      autoImporting: "正在导入…",
      quickSkip: "跳过",
      quickSkipTitle: "跳过并轮换到池中下一个密钥",
      quickReset: "重置",
      quickResetTitle: "重置当前提供商的冷却时间与断路器",
      quickPause: "暂停",
      quickPauseTitle: "暂停或恢复当前正在使用的密钥",
      quickPinTitle: "固定指定密钥或设为自动轮换",
      quickAuto: "自动轮换",
      pinnedBadge: "已固定",
      exportConfig: "导出密钥池",
      importConfig: "导入密钥池",
      exportSafe: "脱敏导出 (安全分享)",
      importMode: "导入模式",
      importMerge: "与现有密钥池合并",
      importReplace: "覆盖现有全部密钥池配置",
      importPreview: "预览差异",
      importApply: "应用配置",
      passphraseLabel: "加密密码 (可选)",
      passphrasePlaceholder: "输入用于加密/解密的主密码",
      jsonConfigPlaceholder: "在此粘贴 JSON 配置或选择文件...",
      previewSummary: "差异: 新增 {created} 个提供商, 更新 {updated} 个提供商, 包含 {keys} 个密钥 (新增 {added} 个)。",
      promptCacheTitle: "Prompt 缓存节省",
      promptCacheSaved: "已节省",
      healthIndex: "健康指数",
      cleanRequests: "无重试",
      avgRecovery: "平均恢复",
      searchProvidersPlaceholder: "搜索提供商…",
      keyPinnedTip: "已固定密钥",
      keyLabelTip: "密钥标签",
      keyRequestsTip: "通过此密钥的请求数",
      keyLastUsedTip: "最近使用",
      keyCostTip: "预估费用",
      upstreamBalanceTip: "上游账户余额",
      liveUpstreamLimitsTip: "实时上游速率限制",
      discoveredModelsTip: "已发现模型 ({n})",
      quotaWindowResetTip: "配额窗口重置",
      tracesBadge: "条追踪",
      chooseFileBtn: "选择文件",
      orPasteJsonBelow: "或在下方粘贴 JSON",
      headerChipAuto: "自动",
      promptCacheHitsTip: "提示词缓存命中",
      statusCoolingTag: "冷却中",
      statusOk: "正常",
      statusFail: "失败",
      starCta: "⭐ GitHub 加星"
    };
    const KNOWN_CODES = ["QUOTA", "RATE_LIMIT", "SERVER", "TIMEOUT", "TRANSPORT", "EMPTY_RESPONSE", "UNKNOWN_MODEL", "AUTH"];
    const bestEffort = (label, fn) => {
      try {
        return fn();
      } catch (err) {
        try {
          console.debug("[dsh-key-rotation] best-effort " + label, err);
        } catch (err2) {
          if (err2) {
          }
        }
        return void 0;
      }
    };
    class KeyRotationErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }
      static getDerivedStateFromError(error) {
        return { error };
      }
      componentDidCatch(error, info) {
        bestEffort("error-boundary.log", () => {
          console.error("[dsh-key-rotation] settings card crashed", error, info);
        });
      }
      render() {
        if (this.state.error) {
          return React.createElement(
            "div",
            { className: "krot krot-err", style: { padding: 12 } },
            React.createElement("p", null, "Key Rotation settings failed to render."),
            React.createElement("p", { style: { fontSize: 11, opacity: 0.8 } }, String(this.state.error?.message || this.state.error)),
            React.createElement("button", {
              type: "button",
              className: "krot-btn",
              onClick: () => this.setState({ error: null })
            }, "Retry")
          );
        }
        return this.props.children;
      }
    }
    function useRotationStatus() {
      const [byProvider, setByProvider] = React.useState({});
      React.useEffect(() => {
        let alive = true;
        const pull = () => {
          if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
          fetch("/dsh-key-rotation/status", { headers: { accept: "application/json" }, signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0 }).then((r) => r.ok ? r.json() : null).then((data) => {
            if (!alive || !data || !Array.isArray(data.providers)) return;
            const map = {};
            for (const entry of data.providers) map[entry.provider] = entry;
            setByProvider(map);
          }).catch((err) => {
            if (err) {
            }
          });
        };
        pull();
        const id = setInterval(pull, 4e3);
        const onVis = () => {
          if (typeof document !== "undefined" && document.visibilityState === "visible") pull();
        };
        if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVis);
        return () => {
          alive = false;
          clearInterval(id);
          if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVis);
        };
      }, []);
      return byProvider;
    }
    function useProbeCache() {
      const [cache, setCache] = React.useState({});
      React.useEffect(() => {
        let alive = true;
        const pull = () => {
          if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
          fetch("/dsh-key-rotation/sandbox-cache", { headers: { accept: "application/json" }, signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0 }).then((r) => r.ok ? r.json() : null).then((data) => {
            if (alive && data) setCache(data);
          }).catch((err) => {
            if (err) {
            }
          });
        };
        pull();
        const id = setInterval(pull, 4e3);
        const onVis = () => {
          if (typeof document !== "undefined" && document.visibilityState === "visible") pull();
        };
        if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVis);
        return () => {
          alive = false;
          clearInterval(id);
          if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVis);
        };
      }, []);
      return cache;
    }
    const CARD_CSS = [
      ".krot{display:flex;flex-direction:column;gap:20px;max-width:960px;padding:6px 0 24px;box-sizing:border-box}",
      ".krot-header{display:flex;flex-direction:column;gap:8px;padding-bottom:16px;border-bottom:1px solid var(--dsw-alias-border-l2)}",
      ".krot-page-title{font-size:20px;font-weight:700;color:var(--dsw-alias-label-primary);display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".krot-page-sub{font-size:13px;color:var(--dsw-alias-label-secondary);line-height:1.5}",
      ".krot p{margin:0}",
      ".krot-hint{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.4}",
      ".krot-err{font-size:13px;color:var(--dsw-alias-state-error-primary);padding:10px 14px;border-radius:8px;background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);display:flex;align-items:center;gap:8px}",
      ".krot-label{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}",
      ".krot-field{display:flex;flex-direction:column;gap:6px}",
      ".krot-in{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font-size:13px;height:36px;font-family:inherit;min-width:0;width:100%;box-sizing:border-box;transition:border-color .15s ease}",
      ".krot-in:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}",
      ".krot-codes{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px 14px}",
      ".krot-code{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--dsw-alias-label-primary);cursor:pointer;user-select:none}",
      ".krot-section-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:12px;padding:18px 20px;display:flex;flex-direction:column;gap:14px}",
      ".krot-section-title{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary);display:flex;align-items:center;justify-content:space-between;gap:8px}",
      ".krot-section-desc{font-size:13px;color:var(--dsw-alias-label-secondary);margin-top:-6px;line-height:1.4}",
      ".krot-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}",
      ".krot-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}",
      ".krot-grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}",
      ".krot-stat-box{padding:12px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);display:flex;flex-direction:column;gap:4px}",
      ".krot-stat-val{font-size:20px;font-weight:700;color:var(--dsw-alias-label-primary)}",
      ".krot-stat-lbl{font-size:12px;color:var(--dsw-alias-label-secondary)}",
      ".krot-load-chart{margin:10px 0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}",
      ".krot-load-header{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:6px}",
      ".krot-load-bar{display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1)}",
      ".krot-load-segment{height:100%;transition:width 0.2s ease}",
      ".krot-load-legend{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;font-size:11px}",
      ".krot-load-item{display:inline-flex;align-items:center;gap:4px}",
      ".krot-load-dot{width:7px;height:7px;border-radius:50%}",
      ".krot-modal-backdrop{position:fixed;top:0;left:0;right:0;bottom:0;background:var(--dsw-alias-bg-overlay, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent));z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(2px)}",
      ".krot-modal-card{width:90%;max-width:420px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;box-shadow:0 12px 36px color-mix(in srgb, var(--dsw-alias-bg-layer-1) 28%, transparent);padding:20px;display:flex;flex-direction:column;gap:12px}",
      ".krot-modal-title{font-size:16px;font-weight:600;color:var(--dsw-alias-label-primary)}",
      ".krot-modal-desc{font-size:13px;color:var(--dsw-alias-label-secondary);line-height:1.45}",
      ".krot-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:8px}",
      ".krot-badge{font-size:12px;padding:3px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);display:inline-flex;align-items:center;gap:5px;font-weight:500;white-space:nowrap}",
      ".krot-badge-ok{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent)}",
      ".krot-badge-warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent)}",
      ".krot-badge-bad{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent)}",
      ".krot-prov{display:flex;flex-direction:column;gap:12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-2);padding:14px 16px}",
      ".krot-prov-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}",
      ".krot-prov-head select{flex:1;min-width:180px}",
      ".krot-keys{display:flex;flex-direction:column;gap:8px}",
      ".krot-key{display:grid;grid-template-columns:22px minmax(0,1fr);gap:6px 10px;align-items:center;padding:8px 12px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:8px}",
      ".krot-num{font-size:12px;font-weight:600;color:var(--dsw-alias-label-tertiary);text-align:right}",
      ".krot-name{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);cursor:default}",
      ".krot-meta{grid-column:2;display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".krot-dot{width:8px;height:8px;border-radius:50%;flex:none}",
      ".krot-state{font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:500}",
      ".krot-tail{font-size:11px;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,Menlo,Consolas,monospace;background:var(--dsw-alias-bg-layer-1);padding:2px 6px;border-radius:4px;border:1px solid var(--dsw-alias-border-l2)}",
      ".krot-secret{flex:1;min-width:120px;max-width:220px}",
      ".krot-acts{display:flex;gap:4px;margin-left:auto;flex:none}",
      ".krot-btn{appearance:none;font:inherit;cursor:pointer;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:6px 14px;font-size:13px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .15s ease}",
      ".krot-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-4,var(--dsw-alias-bg-layer-2));border-color:var(--dsw-alias-label-dimmed,var(--dsw-alias-border-l2))}",
      ".krot-btn-primary,.krot-save{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-3);border-color:transparent;font-weight:600}",
      ".krot-btn-primary:hover:not(:disabled),.krot-save:hover:not(:disabled){background:var(--dsw-alias-label-primary)!important;color:var(--dsw-alias-bg-layer-3)!important;opacity:0.88}",
      ".krot-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent)}",
      ".krot-btn-danger:hover:not(:disabled){background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent)!important;border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 50%, transparent)}",
      ".krot-btn:disabled{opacity:0.45;cursor:not-allowed}",
      ".krot-foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap}",
      ".krot-filter-bar{display:flex;gap:8px;margin:4px 0 10px;flex-wrap:wrap}",
      ".krot-pill{appearance:none;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:4px 12px;font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:all .15s ease}",
      ".krot-pill:hover{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}",
      ".krot-pill-active{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-3)!important;font-weight:600}",
      ".krot-pill-warn{border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 30%, transparent);color:var(--dsw-alias-state-warn-primary)}",
      ".krot-pill-err{border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent);color:var(--dsw-alias-state-error-primary)}",
      ".krot-alert-ok{padding:10px 14px;border-radius:8px;background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);color:var(--dsw-alias-state-success-primary);font-size:13px;display:flex;align-items:center;gap:10px}",
      ".krot-alert-bad{padding:10px 14px;border-radius:8px;background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);color:var(--dsw-alias-state-error-primary);font-size:13px;display:flex;align-items:center;gap:10px}",
      ".krot-event-stream{display:flex;flex-direction:column;gap:6px;margin-top:8px;padding:10px 12px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:8px}",
      // Per-model token quota editor + runtime meter
      ".krot-models{margin-top:14px;border-top:1px solid var(--dsw-alias-border-l2);padding-top:12px}",
      ".krot-models-title{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:4px}",
      ".krot-models-hint{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.4;margin:0 0 10px}",
      ".krot-model{border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:10px 12px;margin-bottom:10px;background:var(--dsw-alias-bg-layer-2)}",
      ".krot-model-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}",
      ".krot-model-tag{font-size:11px;padding:2px 8px;border-radius:10px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}",
      ".krot-limit{width:110px;font-variant-numeric:tabular-nums;text-align:right}",
      ".krot-qbar{display:inline-block;width:64px;height:6px;background:var(--dsw-alias-bg-layer-3);border-radius:3px;overflow:hidden;vertical-align:middle}",
      ".krot-qbar-fill{display:block;height:100%;transition:width .2s ease}",
      ".krot-qmeta{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}",
      ".krot-q-exhausted{font-size:11px;font-weight:600;color:var(--dsw-alias-state-error-primary)}",
      ".krot-q-unlimited{font-size:11px;color:var(--dsw-alias-label-tertiary);font-style:italic}",
      ".krot-event-row{display:flex;align-items:center;gap:8px;font-size:12px;padding:4px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}",
      ".krot-event-time{font-family:ui-monospace,Menlo,Consolas,monospace;color:var(--dsw-alias-label-tertiary);font-size:11px}",
      ":root{--krot-chart-4:var(--dsw-alias-brand-primary);--krot-chart-5:var(--dsw-alias-state-error-primary);--krot-chart-6:var(--dsw-alias-state-success-primary)}",
      ".krot-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:12px;list-style:none}",
      ".krot-card-header{appearance:none;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-radius:12px;display:flex;align-items:center;gap:12px;padding:14px 16px}",
      ".krot-card-head-text{display:flex;flex-direction:column;flex:1;gap:4px;min-width:0}",
      ".krot-card-name{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600;line-height:1.4}",
      ".krot-card-description{color:var(--dsw-alias-label-secondary);font-size:13px}",
      ".krot-card-chevron{margin-left:auto;flex:none;color:var(--dsw-alias-label-tertiary);transition:transform .16s ease;display:flex;align-items:center}.krot-card-chevron-open{transform:rotate(180deg)}",
      ".krot-card-body{border-top:1px solid var(--dsw-alias-border-l2);margin:0 16px;padding:16px 0 8px}",
      ".krot-header-chip{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600;cursor:pointer;position:relative;user-select:none;transition:all .15s ease}",
      ".krot-header-chip:hover{background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-3));border-color:var(--dsw-alias-border-l1);transform:translateY(-0.5px)}",
      ".krot-popover{position:absolute;top:calc(100% + 6px);right:0;z-index:10000;min-width:220px;background:var(--dsw-alias-bg-layer-3);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:12px 14px;box-shadow:0 16px 40px color-mix(in srgb, var(--dsw-alias-bg-layer-1) 45%, transparent),0 2px 8px color-mix(in srgb, var(--dsw-alias-bg-layer-1) 15%, transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:flex;flex-direction:column;gap:8px;text-align:left}",
      ".krot-pop-title{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}",
      ".krot-pop-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0}",
      ".krot-pop-name{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);display:flex;align-items:center;gap:8px}",
      ".krot-pop-count{font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;opacity:.9}",
      ".krot-btn-sm,.krot-btn-sub{padding:3px 8px;font-size:12px}",
      ".krot-tag{font-size:11px;padding:2px 6px;border-radius:4px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}",
      ".krot-qrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}",
      ".krot-warn{font-size:12px;color:var(--dsw-alias-state-warn-primary)}",
      ".krot-box,.krot-bulk-import-box,.krot-prompt-cache-card,.krot-empty,.krot-state-block{box-sizing:border-box}",
      ".krot-page,.krot-card-open,.krot-graph,.krot-weight,.krot-skeleton,.krot-sr-only,.krot-update{box-sizing:border-box}",
      "@keyframes krot-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}"
    ].join("");
    const CARD_CSS_ID = "dsh-key-rotation/section.module.css";
    if (typeof document !== "undefined" && !document.getElementById("dsh-key-rotation-full-css")) {
      const tag = document.createElement("style");
      tag.id = "dsh-key-rotation-full-css";
      tag.dataset.dshPlugin = NS;
      tag.dataset.pluginCss = CARD_CSS_ID;
      tag.setAttribute("data-plugin", NS);
      tag.textContent = CARD_CSS;
      document.head.appendChild(tag);
    }
    function useActiveLocale(ctx) {
      return React.useSyncExternalStore(
        React.useMemo(() => (cb) => ctx && ctx.locale ? ctx.locale.subscribe(cb) : () => {
        }, [ctx]),
        React.useCallback(() => {
          if (ctx && ctx.locale) {
            const active = ctx.locale.getSnapshot().active;
            if (typeof active === "string" && active) return active;
          }
          if (typeof navigator !== "undefined") {
            const langs = navigator.languages && navigator.languages.length ? Array.from(navigator.languages) : navigator.language ? [navigator.language] : [];
            for (const lang of langs) {
              const code = String(lang || "").slice(0, 2).toLowerCase();
              if (code) return code;
            }
          }
          return "en";
        }, [ctx])
      );
    }
    function makeT(DICT, fallbackKeys) {
      return (key) => DICT && DICT[key] || fallbackKeys && fallbackKeys[key] || key;
    }
    function resolveT(props) {
      const coreT = props && typeof props.t === "function" ? props.t : null;
      if (!coreT) return makeT(en, en);
      return (key) => {
        const v = coreT(key);
        return v && v !== key ? v : en[key] || key;
      };
    }
    function Sparkline({ points = [], width = 120, height = 22, stroke = "var(--dsw-alias-brand-primary, currentColor)" }) {
      if (!Array.isArray(points) || points.length < 2) {
        return /* @__PURE__ */ React.createElement("svg", { width, height, viewBox: `0 0 ${width} ${height}`, style: { opacity: 0.3 } }, /* @__PURE__ */ React.createElement("line", { x1: 0, y1: height / 2, x2: width, y2: height / 2, stroke, strokeWidth: 1, strokeDasharray: "3 3" }));
      }
      const min = Math.min(...points);
      const max = Math.max(...points);
      const range = max - min || 1;
      const step = width / (points.length - 1);
      const coords = points.map((p, i) => {
        const x = Math.round(i * step * 10) / 10;
        const y = Math.round((height - (p - min) / range * (height - 4) - 2) * 10) / 10;
        return `${x},${y}`;
      }).join(" ");
      return /* @__PURE__ */ React.createElement(
        "svg",
        {
          width,
          height,
          viewBox: `0 0 ${width} ${height}`,
          style: { display: "inline-block", verticalAlign: "middle", overflow: "visible" }
        },
        /* @__PURE__ */ React.createElement(
          "polyline",
          {
            points: coords,
            fill: "none",
            stroke,
            strokeWidth: 2,
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }
        )
      );
    }
    function parseBulkKeys(text) {
      if (!text || typeof text !== "string") return [];
      const lines = text.split(/\r?\n/);
      const result = [];
      const seen = /* @__PURE__ */ new Set();
      for (let raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith("#") || line.startsWith("//")) continue;
        const envMatch = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
        if (envMatch) {
          const ref2 = envMatch[1];
          if (!seen.has(ref2)) {
            seen.add(ref2);
            let weight = 1;
            const rest = envMatch[2].trim().replace(/^['"]|['"]$/g, "");
            const wMatch = rest.match(/,\s*(?:weight\s*=\s*)?([0-9]+)$/i);
            if (wMatch) weight = Math.max(1, parseInt(wMatch[1], 10) || 1);
            result.push({ ref: ref2, weight });
          }
          continue;
        }
        const parts = line.split(",");
        const ref = parts[0].trim();
        if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(ref) && !seen.has(ref)) {
          seen.add(ref);
          let weight = 1;
          if (parts[1]) {
            const wm = parts[1].trim().match(/(?:weight\s*=\s*)?([0-9]+)/i);
            if (wm) weight = Math.max(1, parseInt(wm[1], 10) || 1);
          }
          result.push({ ref, weight });
        }
      }
      return result;
    }
    function UpdaterSection({ t }) {
      const tRef = React.useRef(t);
      tRef.current = t;
      const [state, setState] = React.useState({ phase: "idle", current: "", latest: "", message: "" });
      const load = React.useCallback(async () => {
        setState((s) => ({ ...s, phase: "loading", message: "" }));
        try {
          const res = await fetch("/api/dsh-key-rotation/update", {
            headers: { "x-dsh-plugin-update": "1" },
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error?.message || (tRef.current ? tRef.current("updateFailed") : "Update check failed"));
          setState({
            phase: data.updateAvailable ? "available" : "current",
            current: data.currentVersion || "",
            latest: data.latestVersion || "",
            message: data.updateAvailable ? tRef.current ? tRef.current("updateAvailable") : "" : tRef.current ? tRef.current("updateNone") : ""
          });
        } catch (e) {
          setState({ phase: "error", current: "", latest: "", message: e?.message || (tRef.current ? tRef.current("updateFailed") : "Update check failed") });
        }
      }, []);
      React.useEffect(() => {
        load();
      }, [load]);
      const run = async () => {
        setState((s) => ({ ...s, phase: "running", message: t("updateRunning") }));
        try {
          const res = await fetch("/api/dsh-key-rotation/update", {
            method: "POST",
            headers: { "x-dsh-plugin-update": "1", "content-type": "application/json" },
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(6e4) : void 0
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error?.message || t("updateFailed"));
          setState({
            phase: "done",
            current: data.currentVersion || "",
            latest: data.installedVersion || data.latestVersion || "",
            message: t("updateRestart")
          });
        } catch (e) {
          setState({ phase: "error", current: "", latest: "", message: e?.message || t("updateFailed") });
        }
      };
      return h(
        "div",
        { className: "krot-update", style: { marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--dsw-alias-border-l2)" } },
        h(
          "div",
          { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } },
          h(
            "span",
            { style: { fontSize: 12, color: "var(--dsw-alias-label-secondary)" } },
            t("currentVersion") + ": " + (state.current || "—")
          ),
          state.latest ? h(
            "span",
            { style: { fontSize: 12, color: "var(--dsw-alias-label-secondary)" } },
            t("latestVersion") + ": " + state.latest
          ) : null,
          h("button", {
            className: "krot-btn",
            type: "button",
            disabled: state.phase === "running" || state.phase === "loading",
            onClick: load
          }, t("updateCheck")),
          state.phase === "available" ? h("button", {
            className: "krot-btn krot-btn-primary",
            type: "button",
            disabled: state.phase === "running",
            onClick: run
          }, t("updateRun")) : null
        ),
        state.message ? h("div", {
          className: state.phase === "error" ? "krot-alert-bad" : state.phase === "done" ? "krot-alert-ok" : "",
          style: { marginTop: 8, fontSize: 12 }
        }, state.message) : null
      );
    }
    function useProviderCatalog(enabled = true) {
      const [catalog, setCatalog] = React.useState({ status: "loading", providers: [] });
      const requestRef = React.useRef(null);
      const reload = React.useCallback(() => {
        requestRef.current?.abort();
        if (!enabled) {
          setCatalog({ status: "unavailable", providers: [] });
          return Promise.resolve();
        }
        const controller = new AbortController();
        requestRef.current = controller;
        setCatalog((s) => ({ ...s, status: "loading" }));
        return fetch(CONFIG_PATH, { headers: { accept: "application/json" }, signal: controller.signal }).then(async (response) => {
          if (!response.ok) throw new Error("provider catalog unavailable");
          const data = await response.json();
          if (!Array.isArray(data?.providers) || !data.providers.every((p) => p && typeof p.id === "string" && p.id.length > 0)) {
            throw new Error("invalid provider catalog");
          }
          if (controller.signal.aborted || requestRef.current !== controller) return;
          setCatalog({ status: "ready", providers: data.providers.map((p) => ({
            id: p.id,
            name: typeof p.name === "string" ? p.name : p.id
          })) });
        }).catch(() => {
          if (!controller.signal.aborted && requestRef.current === controller) {
            setCatalog((s) => ({ ...s, status: "error" }));
          }
        });
      }, [enabled]);
      React.useEffect(() => {
        reload();
        window.addEventListener?.("focus", reload);
        return () => {
          requestRef.current?.abort();
          window.removeEventListener?.("focus", reload);
        };
      }, [reload]);
      return { ...catalog, reload };
    }
    function createSettingsSource(ctx) {
      const listeners = /* @__PURE__ */ new Set();
      const candidates = /* @__PURE__ */ new Map();
      let value = { kind: null, service: null };
      const publish = () => {
        const kind = candidates.has("configForm") ? "configForm" : candidates.has("settingsScope") ? "settingsScope" : null;
        const service = candidates.get(kind) ?? null;
        if (value.kind === kind && value.service === service) return;
        value = { kind, service };
        for (const listener of [...listeners]) listener();
      };
      if (typeof ctx?.inject === "function") {
        const watch = (name, kind, resolve) => {
          ctx.inject([name], (owner) => {
            let service;
            try {
              service = resolve(owner.get(name));
            } catch (_) {
              return;
            }
            if (!service || typeof service.getSnapshot !== "function" || typeof service.subscribe !== "function") return;
            candidates.set(kind, service);
            publish();
            owner.effect(() => () => {
              if (candidates.get(kind) === service) candidates.delete(kind);
              publish();
            });
          });
        };
        watch("configForms", "configForm", (forms) => forms?.get?.(NS));
        watch("settingsScope", "settingsScope", (binder) => binder?.bind?.({ namespace: NS }));
        if (typeof ctx.effect === "function") {
          ctx.effect(() => () => {
            candidates.clear();
            publish();
            listeners.clear();
          });
        }
      }
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        }
      };
    }
    function sameJson(a, b) {
      if (Object.is(a, b)) return true;
      if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
      const keys = Object.keys(a);
      return keys.length === Object.keys(b).length && keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && sameJson(a[key], b[key]));
    }
    function changedSettingsOps(base, next) {
      const keys = /* @__PURE__ */ new Set([...Object.keys(base), ...Object.keys(next)]);
      return [...keys].filter((key) => !sameJson(base[key], next[key])).map((key) => next[key] === void 0 ? { op: "unset", path: [key] } : { op: "set", path: [key], value: next[key] });
    }
    function requireJson(value, depth = 0) {
      if (depth > 40) throw new Error("Configuration is nested too deeply");
      if (value === null || typeof value === "string" || typeof value === "boolean") return;
      if (typeof value === "number" && Number.isFinite(value)) return;
      if (Array.isArray(value)) {
        value.forEach((child) => requireJson(child, depth + 1));
        return;
      }
      if (value && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
          if (["__proto__", "constructor", "prototype"].includes(key)) throw new Error("Unsafe configuration field");
          if (child !== void 0) requireJson(child, depth + 1);
        }
        return;
      }
      throw new Error("Configuration must contain finite, JSON-compatible values");
    }
    function reorderKeys(entry, order) {
      const next = { ...entry, keys: order.map((index) => entry.keys[index]) };
      for (const [field, fallback] of [["weights", 1], ["expiresAt", 0], ["paused", false], ["revoked", false]]) {
        if (Array.isArray(entry[field]) && entry[field].length) next[field] = order.map((index) => entry[field][index] ?? fallback);
      }
      return next;
    }
    function formatCountdown(ms) {
      if (!Number.isFinite(ms) || ms <= 0) return "00:00:00";
      const total = Math.floor(ms / 1e3);
      const h2 = Math.floor(total / 3600);
      const m = Math.floor(total % 3600 / 60);
      const s = total % 60;
      const pad = (n) => String(n).padStart(2, "0");
      return pad(h2) + ":" + pad(m) + ":" + pad(s);
    }
    function quotaMapOf(modelEntry) {
      const out = {};
      const raw = modelEntry && typeof modelEntry === "object" && modelEntry.quotas || {};
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
      for (const [ref, value] of Object.entries(raw)) {
        if (["__proto__", "constructor", "prototype"].includes(ref)) continue;
        const n = typeof value === "object" && value !== null ? value.tokenLimit : value;
        const num = typeof n === "string" ? Number(n.trim() === "" ? NaN : n) : Number(n);
        if (Number.isFinite(num) && num > 0) out[ref] = { tokenLimit: Math.floor(num) };
      }
      return out;
    }
    function withQuotas(modelEntry, limits) {
      const quotas = {};
      for (const [ref, value] of Object.entries(limits ?? {})) {
        const n = typeof value === "object" && value !== null ? value.tokenLimit : value;
        const num = typeof n === "string" ? Number(n.trim() === "" ? NaN : n) : Number(n);
        if (!Number.isFinite(num) || num <= 0) continue;
        quotas[ref] = { tokenLimit: Math.floor(num) };
      }
      const next = { ...modelEntry };
      if (Object.keys(quotas).length === 0) delete next.quotas;
      else next.quotas = quotas;
      return next;
    }
    function modelEntriesOf(entry) {
      const models = entry && entry.models;
      if (!models || typeof models !== "object" || Array.isArray(models)) return [];
      return Object.entries(models).filter(([, value]) => value && typeof value === "object" && !Array.isArray(value));
    }
    function isValidModelId(id) {
      return typeof id === "string" && id.trim().length > 0 && !["__proto__", "constructor", "prototype"].includes(id) && id.length <= 200;
    }
    function validatePoolDraft(providers) {
      if (!Array.isArray(providers)) throw new Error("Provider pools must be an array");
      const names = /* @__PURE__ */ new Set();
      for (const entry of providers) {
        if (!entry || typeof entry.provider !== "string" || !entry.provider.trim() || names.has(entry.provider) || !Array.isArray(entry.keys) || entry.keys.some((key) => typeof key !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) || new Set(entry.keys).size !== entry.keys.length) {
          throw new Error("Choose a unique provider and valid, unique credential reference names");
        }
        names.add(entry.provider);
        for (const [model, mp] of modelEntriesOf(entry)) {
          if (!isValidModelId(model)) throw new Error("Model ids must be non-empty and safe as configuration keys");
          if (!Array.isArray(mp.keys) || mp.keys.some((key) => typeof key !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) || new Set(mp.keys).size !== mp.keys.length) {
            throw new Error("Each model pool needs valid, unique credential reference names");
          }
          for (const ref of Object.keys(quotaMapOf(mp))) {
            if (!mp.keys.includes(ref)) throw new Error("A model token limit must reference a credential of that model pool");
          }
        }
      }
    }
    async function settingsResponse(response) {
      let data;
      try {
        data = await response.json();
      } catch (_) {
        throw new Error("Settings response is not valid JSON (HTTP " + response.status + ")");
      }
      if (!response.ok || data?.error) {
        throw new Error(data?.error?.message || "Settings request failed (HTTP " + response.status + ")");
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid settings response");
      return data;
    }
    function KeyRotationSection(props) {
      const t = resolveT(props);
      const settingsBinding = React.useSyncExternalStore(
        props.settingsSource.subscribe,
        props.settingsSource.getSnapshot
      );
      const settingsScope = settingsBinding.service;
      const settingsContract = settingsBinding.kind;
      const bindingRef = React.useRef(settingsBinding);
      bindingRef.current = settingsBinding;
      const scopeCacheRef = React.useRef({ has: false, value: null });
      const getScopeSnapshot = React.useCallback(() => {
        if (!settingsScope || typeof settingsScope.getSnapshot !== "function") return null;
        let next = null;
        try {
          next = settingsScope.getSnapshot();
        } catch (_) {
          return null;
        }
        const prev = scopeCacheRef.current;
        if (prev.service !== settingsScope) prev.has = false;
        if (prev.has && Object.is(prev.value, next)) return prev.value;
        if (prev.has && prev.value && next && Object.keys(prev.value).length === Object.keys(next).length && Object.keys(next).every((key) => Object.is(prev.value[key], next[key]))) {
          return prev.value;
        }
        scopeCacheRef.current = { has: true, value: next, service: settingsScope };
        return next;
      }, [settingsScope]);
      const scopeSnapshot = React.useSyncExternalStore(
        React.useMemo(() => (cb) => settingsScope && typeof settingsScope.subscribe === "function" ? settingsScope.subscribe(cb) : () => {
        }, [settingsScope]),
        getScopeSnapshot
      );
      const [state, setState] = React.useState({ status: "loading", value: null, revision: void 0, writable: false, error: "", providers: [] });
      const stateRef = React.useRef(state);
      const updateState = React.useCallback((update) => {
        const next = typeof update === "function" ? update(stateRef.current) : update;
        stateRef.current = next;
        setState(next);
      }, []);
      const catalog = useProviderCatalog(Boolean(settingsScope) && scopeSnapshot?.mode !== "memory");
      const latestScopeSnapshot = React.useRef(scopeSnapshot);
      latestScopeSnapshot.current = scopeSnapshot;
      const [draft, setDraft] = React.useState(null);
      const draftRef = React.useRef(null);
      const draftBaseRef = React.useRef(null);
      const saveInFlightRef = React.useRef(false);
      const [saving, setSaving] = React.useState(false);
      const [importing, setImporting] = React.useState(false);
      const importRef = React.useRef(false);
      const importCancelRef = React.useRef(null);
      const editEpochRef = React.useRef(0);
      const mountedRef = React.useRef(true);
      const readRef = React.useRef({ generation: 0, controller: null });
      const saveControllerRef = React.useRef(null);
      React.useEffect(() => {
        mountedRef.current = true;
        return () => {
          mountedRef.current = false;
          editEpochRef.current++;
          readRef.current.generation++;
          readRef.current.controller?.abort();
          saveControllerRef.current?.abort();
          importCancelRef.current?.();
        };
      }, []);
      const [search, setSearch] = React.useState("");
      const [statusFilter, setStatusFilter] = React.useState("all");
      const [confirmModal, setConfirmModal] = React.useState(null);
      const [simProvider, setSimProvider] = React.useState("");
      const [simModel, setSimModel] = React.useState("");
      const [simAttempts, setSimAttempts] = React.useState(3);
      const [simScenario, setSimScenario] = React.useState("success");
      const [simRunning, setSimRunning] = React.useState(false);
      const [simResult, setSimResult] = React.useState(null);
      const [simError, setSimError] = React.useState("");
      const [discoveredKeys, setDiscoveredKeys] = React.useState([]);
      const [autoImporting, setAutoImporting] = React.useState(false);
      const [selectionTraces, setSelectionTraces] = React.useState([]);
      const [loadingTraces, setLoadingTraces] = React.useState(false);
      const [tracesError, setTracesError] = React.useState("");
      const [drainingKeys, setDrainingKeys] = React.useState([]);
      const [drainRefInput, setDrainRefInput] = React.useState("");
      const [loadingDrain, setLoadingDrain] = React.useState(false);
      const [drainActionError, setDrainActionError] = React.useState("");
      const [autoImportMsg, setAutoImportMsg] = React.useState("");
      const [testMatrixRunning, setTestMatrixRunning] = React.useState(false);
      const [exportModal, setExportModal] = React.useState(false);
      const [exportMasked, setExportMasked] = React.useState(true);
      const [exportPassphrase, setExportPassphrase] = React.useState("");
      const [exportError, setExportError] = React.useState("");
      const [importModal, setImportModal] = React.useState(false);
      const [importText, setImportText] = React.useState("");
      const [importPassphrase, setImportPassphrase] = React.useState("");
      const [importMode, setImportMode] = React.useState("merge");
      const [importPreview, setImportPreview] = React.useState(null);
      const [importRevision, setImportRevision] = React.useState(null);
      const [importError, setImportError] = React.useState("");
      const [importRunning, setImportRunning] = React.useState(false);
      const runExport = async () => {
        setExportError("");
        try {
          const passphrase = exportPassphrase.trim();
          let res;
          if (passphrase) {
            res = await fetch("/dsh-key-rotation/export", {
              method: "POST",
              headers: { "content-type": "application/json", accept: "application/json" },
              body: JSON.stringify({ masked: exportMasked, passphrase }),
              signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(1e4) : void 0
            });
          } else {
            const q = new URLSearchParams();
            q.set("masked", exportMasked ? "true" : "false");
            res = await fetch(`/dsh-key-rotation/export?${q.toString()}`, {
              headers: { accept: "application/json" },
              signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(1e4) : void 0
            });
          }
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data?.error?.message || "Export failed");
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `dsh-key-rotation-${exportMasked ? "masked" : "full"}-${Date.now()}.json`;
          a.click();
          URL.revokeObjectURL(url);
          setExportModal(false);
        } catch (err) {
          setExportError(String(err?.message ?? err));
        }
      };
      const runImportPreview = async () => {
        setImportError("");
        setImportPreview(null);
        setImportRevision(null);
        setImportRunning(true);
        try {
          let parsed;
          try {
            parsed = JSON.parse(importText);
          } catch (_) {
            throw new Error("Invalid JSON format");
          }
          const res = await fetch("/dsh-key-rotation/config-import", {
            method: "POST",
            headers: { "Content-Type": "application/json", accept: "application/json" },
            body: JSON.stringify({
              config: parsed.config || (parsed.providers ? parsed : void 0),
              ciphertext: parsed.ciphertext,
              salt: parsed.salt,
              iv: parsed.iv,
              tag: parsed.tag,
              encrypted: parsed.encrypted,
              passphrase: importPassphrase.trim() || void 0,
              mode: importMode,
              dryRun: true
            }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(1e4) : void 0
          });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data?.error?.message || "Import preview failed");
          setImportPreview(data.preview);
          setImportRevision(data.revision ?? null);
        } catch (err) {
          setImportError(String(err?.message ?? err));
        } finally {
          setImportRunning(false);
        }
      };
      const runImportApply = async () => {
        setImportError("");
        setImportRunning(true);
        try {
          let parsed;
          try {
            parsed = JSON.parse(importText);
          } catch (_) {
            throw new Error("Invalid JSON format");
          }
          const res = await fetch("/dsh-key-rotation/config-import", {
            method: "POST",
            headers: { "Content-Type": "application/json", accept: "application/json" },
            body: JSON.stringify({
              config: parsed.config || (parsed.providers ? parsed : void 0),
              ciphertext: parsed.ciphertext,
              salt: parsed.salt,
              iv: parsed.iv,
              tag: parsed.tag,
              encrypted: parsed.encrypted,
              passphrase: importPassphrase.trim() || void 0,
              mode: importMode,
              expectedRevision: importRevision !== null ? importRevision : void 0,
              dryRun: false
            }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(1e4) : void 0
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            if (res.status === 409 || data?.error?.code === "conflict") {
              setImportPreview(null);
              setImportRevision(null);
              throw new Error(data?.error?.message || "Configuration was modified concurrently. Please preview again before applying.");
            }
            throw new Error(data?.error?.message || "Import apply failed");
          }
          setImportModal(false);
          setImportPreview(null);
          setImportRevision(null);
          setImportText("");
          void load();
        } catch (err) {
          setImportError(String(err?.message ?? err));
        } finally {
          setImportRunning(false);
        }
      };
      const [testMatrixResults, setTestMatrixResults] = React.useState(null);
      const [testMatrixModal, setTestMatrixModal] = React.useState(false);
      const matrixModalCardRef = React.useRef(null);
      React.useEffect(() => {
        if (!testMatrixModal) return void 0;
        const onKey = (e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            setTestMatrixModal(false);
            return;
          }
          if (e.key !== "Tab" || !matrixModalCardRef.current) return;
          const focusables = matrixModalCardRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if (!focusables.length) return;
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        };
        document.addEventListener("keydown", onKey, true);
        const id = requestAnimationFrame(() => {
          matrixModalCardRef.current?.querySelector("button")?.focus();
        });
        return () => {
          document.removeEventListener("keydown", onKey, true);
          cancelAnimationFrame(id);
        };
      }, [testMatrixModal]);
      React.useEffect(() => {
        let mounted = true;
        fetch("/dsh-key-rotation/discover", {
          signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(5e3) : void 0
        }).then((r) => r.json()).then((data) => {
          if (mounted && data?.ok && Array.isArray(data.discovered)) {
            setDiscoveredKeys(data.discovered);
          }
        }).catch((e) => {
          console.debug("[dsh-key-rotation] suppressed", e);
        });
        return () => {
          mounted = false;
        };
      }, []);
      const runTestMatrix = async () => {
        setTestMatrixRunning(true);
        setTestMatrixModal(true);
        try {
          const res = await fetch("/dsh-key-rotation/test-matrix", {
            method: "POST",
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
          });
          const data = await res.json();
          if (data?.ok) {
            setTestMatrixResults(data);
          }
        } catch (err) {
          setTestMatrixResults({ ok: false, failed: 1, total: 1, results: [{ provider: "all", ref: "matrix", ok: false, code: "error", error: String(err?.message ?? err) }] });
        } finally {
          setTestMatrixRunning(false);
        }
      };
      const runAutoImport = async () => {
        setAutoImporting(true);
        setAutoImportMsg("");
        try {
          const res = await fetch("/dsh-key-rotation/auto-import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ all: true }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0
          });
          const data = await res.json();
          if (data?.ok) {
            setAutoImportMsg(t("autoImportSuccess").replace("{n}", String(data.importedCount || 0)));
            setDiscoveredKeys([]);
            void load();
          }
        } catch (err) {
          setAutoImportMsg(String(err?.message ?? err));
        } finally {
          setAutoImporting(false);
        }
      };
      const runSimulator = async () => {
        const configured = draft?.providers ?? state.value?.providers ?? [];
        const activeProv = simProvider || (configured[0]?.provider || "");
        if (!activeProv) return;
        setSimRunning(true);
        setSimError("");
        try {
          const events = [];
          if (simScenario === "rate_limit") {
            events.push({ code: "429", message: "Rate limit reached" });
          } else if (simScenario === "error_500") {
            events.push({ code: "500", message: "Internal Server Error" });
          }
          const res = await fetch("/dsh-key-rotation/simulate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              provider: activeProv,
              model: simModel,
              maxAttempts: Number(simAttempts) || 3,
              events
            }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(3e4) : void 0
          });
          const data = await res.json();
          if (data && data.ok) {
            setSimResult(data.simulation);
          } else {
            setSimError(data?.error?.message || "Simulation error");
          }
        } catch (err) {
          setSimError(String(err?.message || err));
        } finally {
          setSimRunning(false);
        }
      };
      const loadTraces = async () => {
        setLoadingTraces(true);
        try {
          const res = await fetch("/dsh-key-rotation/trace?limit=20", {
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0
          });
          const data = await res.json();
          if (data && data.ok) {
            setSelectionTraces(data.traces || []);
            setTracesError("");
          } else {
            setTracesError(data?.error?.message || "Failed to load traces");
          }
        } catch (e) {
          setTracesError(String(e?.message || e));
        } finally {
          setLoadingTraces(false);
        }
      };
      const clearTraces = async () => {
        setTracesError("");
        try {
          await fetch("/dsh-key-rotation/trace", {
            method: "DELETE",
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
          });
          setSelectionTraces([]);
        } catch (e) {
          setTracesError(String(e?.message || e));
        }
      };
      const loadDrainStatus = async () => {
        setLoadingDrain(true);
        try {
          const res = await fetch("/dsh-key-rotation/drain", {
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0
          });
          const data = await res.json();
          if (data && data.ok) {
            setDrainingKeys(data.draining || []);
            setDrainActionError("");
          }
        } catch (e) {
          setDrainActionError(String(e?.message || e));
        } finally {
          setLoadingDrain(false);
        }
      };
      const startKeyDrain = async (ref) => {
        if (!ref || !ref.trim()) return;
        setDrainActionError("");
        try {
          const res = await fetch("/dsh-key-rotation/drain", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ref: ref.trim() }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
          });
          const data = await res.json();
          if (data && data.ok) {
            setDrainRefInput("");
            await loadDrainStatus();
          } else {
            setDrainActionError(data?.error?.message || "Drain request failed");
          }
        } catch (e) {
          setDrainActionError(String(e?.message || e));
        }
      };
      const cancelKeyDrain = async (ref) => {
        if (!ref) return;
        setDrainActionError("");
        try {
          await fetch(`/dsh-key-rotation/drain?ref=${encodeURIComponent(ref)}`, {
            method: "DELETE",
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
          });
          await loadDrainStatus();
        } catch (e) {
          setDrainActionError(String(e?.message || e));
        }
      };
      const [optimisticReset, setOptimisticReset] = React.useState({});
      const [selected, setSelected] = React.useState(/* @__PURE__ */ new Set());
      const [bulkCooldown, setBulkCooldown] = React.useState("");
      const [undo, setUndo] = React.useState(null);
      const [bulkOpen, setBulkOpen] = React.useState({});
      const [bulkText, setBulkText] = React.useState({});
      const togglePauseKey = (pIndex, kIndex) => setField((cur) => {
        const providers2 = [...cur.providers ?? []];
        const ent = { ...providers2[pIndex] };
        const paused = [...ent.paused ?? []];
        paused[kIndex] = !paused[kIndex];
        ent.paused = paused;
        providers2[pIndex] = ent;
        return { ...cur, providers: providers2 };
      });
      const applyBulkImport = (pIndex) => {
        const text = bulkText[pIndex] || "";
        const parsed = parseBulkKeys(text);
        if (!parsed.length) return;
        setField((cur) => {
          const providers2 = [...cur.providers ?? []];
          const ent = { ...providers2[pIndex] };
          const existingKeys = new Set(ent.keys ?? []);
          const nextKeys = [...ent.keys ?? []];
          const nextWeights = [...ent.weights ?? []];
          const nextPaused = [...ent.paused ?? []];
          for (const item of parsed) {
            if (!existingKeys.has(item.ref)) {
              existingKeys.add(item.ref);
              nextKeys.push(item.ref);
              nextWeights.push(item.weight);
              nextPaused.push(false);
            }
          }
          ent.keys = nextKeys;
          ent.weights = nextWeights;
          ent.paused = nextPaused;
          providers2[pIndex] = ent;
          return { ...cur, providers: providers2 };
        });
        setBulkText((cur) => ({ ...cur, [pIndex]: "" }));
        setBulkOpen((cur) => ({ ...cur, [pIndex]: false }));
      };
      const undoTimer = React.useRef(null);
      React.useEffect(() => () => {
        if (undoTimer.current) clearTimeout(undoTimer.current);
      }, []);
      const modalReturnFocusRef = React.useRef(null);
      const modalCardRef = React.useRef(null);
      React.useEffect(() => {
        if (!confirmModal) return void 0;
        modalReturnFocusRef.current = typeof document !== "undefined" ? document.activeElement : null;
        const onKey = (e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            setConfirmModal(null);
            return;
          }
          if (e.key !== "Tab" || !modalCardRef.current) return;
          const focusables = modalCardRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if (!focusables.length) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        };
        document.addEventListener("keydown", onKey, true);
        const id = requestAnimationFrame(() => {
          if (!modalCardRef.current) return;
          const cancelBtn = modalCardRef.current.querySelector("[data-krot-modal-cancel]");
          (cancelBtn || modalCardRef.current.querySelector("button"))?.focus();
        });
        return () => {
          document.removeEventListener("keydown", onKey, true);
          cancelAnimationFrame(id);
          const prev = modalReturnFocusRef.current;
          if (prev && typeof prev.focus === "function") {
            bestEffort("modal.returnFocus", () => {
              prev.focus();
            });
          }
        };
      }, [confirmModal]);
      const testRunRef = React.useRef(false);
      const [testing, setTesting] = React.useState("");
      const [testResult, setTestResult] = React.useState({});
      const [testAllProvider, setTestAllProvider] = React.useState("");
      const [testingProgress, setTestingProgress] = React.useState({});
      const [secretDraft, setSecretDraft] = React.useState({});
      const [secretError, setSecretError] = React.useState("");
      const secretWritesRef = React.useRef(/* @__PURE__ */ new Set());
      const stashUndo = (u) => {
        setUndo(u);
        if (undoTimer.current) clearTimeout(undoTimer.current);
        undoTimer.current = setTimeout(() => setUndo(null), 5e3);
      };
      const doUndo = () => {
        if (!undo || saveInFlightRef.current || importRef.current || !stateRef.current.writable) return;
        const u = undo;
        setField((cur) => {
          const providers2 = [...cur.providers ?? []];
          if (u.type === "provider") {
            if (providers2.some((p) => p.provider === u.entry.provider)) return cur;
            providers2.splice(Math.min(u.index, providers2.length), 0, u.entry);
          } else {
            const index = providers2.findIndex((p) => p.provider === u.provider);
            if (index < 0 || providers2[index].keys.includes(u.key)) return cur;
            const entry = { ...providers2[index] };
            const at = Math.min(u.kIndex, entry.keys.length);
            entry.keys = [...entry.keys];
            entry.keys.splice(at, 0, u.key);
            for (const [field2, fallback] of [["weights", 1], ["expiresAt", 0], ["paused", false], ["revoked", false]]) {
              if (u[field2] !== void 0 || entry[field2]?.length) {
                const values = Array.from({ length: entry.keys.length - 1 }, (_, i) => entry[field2]?.[i] ?? fallback);
                values.splice(at, 0, u[field2] ?? fallback);
                entry[field2] = values;
              }
            }
            providers2[index] = entry;
          }
          return { ...cur, providers: providers2 };
        });
        setUndo(null);
      };
      const runKeyTests = async (refs, providerId = "") => {
        if (testRunRef.current || refs.length === 0) return;
        testRunRef.current = true;
        setTestAllProvider(providerId);
        setTestResult((m) => {
          const next = { ...m };
          for (const ref of refs) next[ref] = null;
          return next;
        });
        if (providerId) setTestingProgress((m) => ({ ...m, [providerId]: "0/" + refs.length }));
        try {
          let completed = 0;
          for (const ref of refs) {
            setTesting(ref);
            let result;
            try {
              const response = await fetch("/dsh-key-rotation/test", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ ref, probe: "models" }),
                signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
              });
              const data = await response.json();
              if (!response.ok) {
                result = {
                  ok: false,
                  code: data?.error?.code || "http-" + response.status,
                  message: data?.error?.message || data?.message
                };
              } else if (typeof data?.ok !== "boolean") {
                result = { ok: false, code: "invalid-response" };
              } else {
                result = data;
              }
            } catch (e) {
              result = { ok: false, code: "error", message: String(e?.message ?? e) };
            }
            setTestResult((m) => ({ ...m, [ref]: result }));
            completed++;
            if (providerId) setTestingProgress((m) => ({ ...m, [providerId]: completed + "/" + refs.length }));
          }
        } finally {
          setTesting("");
          setTestAllProvider("");
          testRunRef.current = false;
        }
      };
      const doTest = (ref) => runKeyTests([ref]);
      const doTestAll = (providerId) => {
        if (!val || !Array.isArray(val.providers)) return;
        const entry = val.providers.find((p) => p.provider === providerId);
        if (!entry || !Array.isArray(entry.keys)) return;
        const refs = [...new Set(entry.keys.filter((k) => typeof k === "string" && k.trim().length > 0))];
        return runKeyTests(refs, providerId);
      };
      const acceptSnapshot = React.useCallback((snapshot, source) => {
        if (!mountedRef.current || bindingRef.current.service !== source) return;
        if (!snapshot || snapshot.status === "unavailable" || snapshot.mode === "memory" || snapshot.available === false) {
          updateState((s) => ({ ...s, status: "unavailable", writable: false, source }));
          return;
        }
        if (!snapshot.value || typeof snapshot.value !== "object" || Array.isArray(snapshot.value) || !Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0) {
          throw new Error("Invalid settings snapshot or revision");
        }
        updateState((s) => {
          if (s.source === source && Number.isSafeInteger(s.revision) && s.revision > snapshot.revision) return s;
          return {
            ...s,
            status: "ready",
            value: snapshot.value,
            revision: snapshot.revision,
            writable: snapshot.writable === true,
            source
          };
        });
      }, [updateState]);
      const load = React.useCallback(async (force = false) => {
        const source = bindingRef.current.service;
        const snapshot = latestScopeSnapshot.current;
        const generation = ++readRef.current.generation;
        readRef.current.controller?.abort();
        if (!source || snapshot?.status === "unavailable" || snapshot?.mode === "memory") {
          acceptSnapshot(null, source);
          return;
        }
        updateState((s) => ({ ...s, error: "" }));
        if (!force && snapshot?.status === "ready") {
          try {
            acceptSnapshot(snapshot, source);
          } catch (error) {
            updateState((s) => ({ ...s, status: s.value ? "ready" : "error", error: error.message }));
          }
          return;
        }
        const controller = new AbortController();
        readRef.current.controller = controller;
        const timeout = setTimeout(() => controller.abort(), 15e3);
        updateState((s) => ({ ...s, status: s.value ? s.status : "loading" }));
        try {
          const data = await settingsResponse(await fetch(CONFIG_PATH, {
            headers: { accept: "application/json" },
            signal: controller.signal
          }));
          if (controller.signal.aborted || generation !== readRef.current.generation || !mountedRef.current) return;
          acceptSnapshot(data, source);
        } catch (error) {
          if (generation !== readRef.current.generation || !mountedRef.current) return;
          updateState((s) => ({ ...s, status: s.value ? "ready" : "error", error: String(error?.message ?? error) }));
        } finally {
          clearTimeout(timeout);
          if (readRef.current.controller === controller) readRef.current.controller = null;
        }
      }, [acceptSnapshot, updateState]);
      React.useEffect(() => {
        readRef.current.generation++;
        readRef.current.controller?.abort();
        if (!settingsScope || scopeSnapshot?.status === "unavailable" || scopeSnapshot?.mode === "memory") {
          acceptSnapshot(null, settingsScope);
        } else if (scopeSnapshot?.status === "ready") {
          try {
            acceptSnapshot(scopeSnapshot, settingsScope);
          } catch (error) {
            updateState((s) => ({ ...s, status: s.value ? "ready" : "error", error: error.message }));
          }
        } else {
          void load();
        }
      }, [settingsScope, scopeSnapshot, load, acceptSnapshot, updateState]);
      const val = draft ?? state.value;
      const status = useRotationStatus();
      const probeCache = useProbeCache();
      const [resetting, setResetting] = React.useState("");
      const doReset = (providerId) => {
        setResetting(providerId);
        setSecretError("");
        const provEntry = val?.providers?.find((p) => p.provider === providerId);
        if (provEntry && Array.isArray(provEntry.keys)) {
          setOptimisticReset((cur) => {
            const next = { ...cur };
            provEntry.keys.forEach((k) => {
              next[k] = true;
            });
            return next;
          });
        }
        fetch("/dsh-key-rotation/reset", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ provider: providerId }), signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0 }).then((r) => r.json().then((data) => ({ ok: r.ok, data }))).then(({ ok, data }) => {
          if (!ok) throw new Error(data?.error?.message ?? "unknown error");
        }).catch((e) => {
          setSecretError(t("keyWriteFailed").replace("{msg}", String(e?.message ?? e)));
          if (provEntry && Array.isArray(provEntry.keys)) {
            setOptimisticReset((cur) => {
              const next = { ...cur };
              provEntry.keys.forEach((k) => {
                delete next[k];
              });
              return next;
            });
          }
        }).finally(() => setResetting(""));
      };
      const retestBroken = (ref) => {
        setSecretError("");
        fetch("/dsh-key-rotation/test", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref, probe: "models" }), signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(3e4) : void 0 }).then((r) => r.json()).then((data) => {
          if (data && data.ok) {
            return fetch("/dsh-key-rotation/reset", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref }), signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0 });
          }
          setSecretError(t("retestFail"));
          return null;
        }).catch((e) => setSecretError(t("keyWriteFailed").replace("{msg}", String(e?.message ?? e))));
      };
      const keyInfo = (providerId, ref) => {
        const entryStatus = status[providerId];
        if (!entryStatus || !ref) return null;
        return (entryStatus.keys ?? []).find((k) => k.ref === ref) ?? null;
      };
      const [validating, setValidating] = React.useState("");
      const [presetNotice, setPresetNotice] = React.useState("");
      const [checkingBalance, setCheckingBalance] = React.useState("");
      const checkBalances = async (pIndex, provName) => {
        setCheckingBalance(provName);
        try {
          const r = await fetch("/dsh-key-rotation/balance", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ provider: provName }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
          });
          const data = await r.json();
          if (data && data.ok) {
            load();
          }
        } catch (err) {
          setSecretError(String(err?.message || err));
        } finally {
          setCheckingBalance("");
        }
      };
      const applyPreset = async (pIndex, provName) => {
        try {
          const r = await fetch("/dsh-key-rotation/preset-limits?provider=" + encodeURIComponent(provName), {
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0
          });
          const data = await r.json();
          if (data && data.preset) {
            setField((cur) => {
              const providers2 = [...cur.providers ?? []];
              const ent = { ...providers2[pIndex] };
              if (data.preset.rpmLimit) ent.rpmLimit = data.preset.rpmLimit;
              if (data.preset.tpmLimit) ent.tpmLimit = data.preset.tpmLimit;
              providers2[pIndex] = ent;
              return { ...cur, providers: providers2 };
            });
            setPresetNotice(t("presetApplied").replace("{prov}", provName).replace("{rpm}", String(data.preset.rpmLimit)).replace("{tpm}", String(data.preset.tpmLimit)));
            setTimeout(() => setPresetNotice(""), 4e3);
          } else {
            setPresetNotice(t("presetNone"));
            setTimeout(() => setPresetNotice(""), 3e3);
          }
        } catch (err) {
          setPresetNotice(String(err?.message || err));
          setTimeout(() => setPresetNotice(""), 3e3);
        }
      };
      const [validationResult, setValidationResult] = React.useState({});
      const validateBeforeSave = (ref, value) => {
        setValidating(ref);
        return fetch("/dsh-key-rotation/test", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ref, value }),
          signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(3e4) : void 0
        }).then(async (r) => {
          const data = await r.json().catch(() => null) ?? {};
          const resData = !r.ok && data.error ? { ok: false, code: data.error.code, message: data.error.message } : { ok: r.ok, ...data };
          setValidationResult((m) => ({ ...m, [ref]: resData }));
          return resData;
        }).catch((e) => ({ ok: false, message: String(e?.message ?? e) })).finally(() => setValidating(""));
      };
      const saveSecret = async (ref, rowKey) => {
        const value = secretDraft[rowKey];
        if (!value || secretWritesRef.current.has(ref)) return;
        secretWritesRef.current.add(ref);
        try {
          setSecretError("");
          setValidating(ref);
          const vres = await validateBeforeSave(ref, value);
          setValidating("");
          if (vres && vres.ok === false && vres.code === "no-credential") {
          } else if (vres && !vres.ok) {
            const msg = vres.message ?? vres.error?.message ?? "validation failed";
            setSecretError(t("keyWriteFailed").replace("{msg}", msg));
            return;
          }
          await fetch("/dsh-key-rotation/key", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ref, value }),
            signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(15e3) : void 0
          }).then((r) => r.json().then((data) => ({ ok: r.ok, data }))).then(({ ok, data }) => {
            if (!ok) throw new Error(data?.error?.message ?? "unknown error");
            if (data?.looksLikeSecret === false) {
              setSecretError(t("notSecretShape"));
            }
            setSecretDraft((cur) => {
              const next = { ...cur };
              if (next[rowKey] === value) delete next[rowKey];
              return next;
            });
          }).catch((e) => setSecretError(t("keyWriteFailed").replace("{msg}", String(e?.message ?? e))));
        } finally {
          secretWritesRef.current.delete(ref);
        }
      };
      if (state.status === "loading" || !val && state.status !== "error" && state.status !== "unavailable") {
        return React.createElement(
          "div",
          { className: "krot-state-block", role: "status", "aria-live": "polite", style: { padding: "18px 4px", display: "flex", flexDirection: "column", gap: "8px" } },
          React.createElement("p", { style: { color: "var(--dsw-alias-label-tertiary)", fontSize: 13, margin: 0 } }, t("loading")),
          React.createElement("div", {
            className: "krot-skeleton",
            "aria-hidden": "true",
            style: {
              height: 10,
              borderRadius: 999,
              background: "linear-gradient(90deg, var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-layer-3), var(--dsw-alias-bg-layer-2))",
              backgroundSize: "200% 100%",
              animation: "krot-shimmer 1.2s ease-in-out infinite",
              maxWidth: 280
            }
          })
        );
      }
      if (state.status === "error" && !val) {
        return React.createElement(
          "div",
          { className: "krot-state-block", role: "alert", style: { padding: "12px 0", display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" } },
          React.createElement("p", { className: "krot-err", style: { margin: 0 } }, t("errorTitle") + (state.error ? ": " + state.error : "")),
          React.createElement("button", { type: "button", className: "krot-btn", onClick: () => load() }, t("retry"))
        );
      }
      if (state.status === "unavailable" || !settingsScope) {
        return React.createElement(
          "div",
          { className: "krot-state-block", role: "status", style: { padding: "12px 0", display: "flex", flexDirection: "column", gap: "6px" } },
          React.createElement("p", { style: { fontSize: 14, fontWeight: 600, color: "var(--dsw-alias-label-primary)", margin: 0 } }, t("unavailableTitle")),
          React.createElement("p", { className: "krot-hint", style: { margin: 0 } }, t("unavailableDesc"))
        );
      }
      const providers = catalog.providers;
      const providerById = new Map(providers.map((p) => [p.id, p.name]));
      const setField = (fn, fromImport = false) => {
        if (!mountedRef.current || saveInFlightRef.current || importRef.current && !fromImport || !stateRef.current.writable) return;
        const current = draftRef.current ?? stateRef.current.value;
        if (!current) return;
        const next = fn(current);
        if (sameJson(current, next)) return;
        if (!draftBaseRef.current) {
          draftBaseRef.current = {
            value: structuredClone(current),
            revision: stateRef.current.revision,
            source: bindingRef.current.service
          };
        }
        const unchanged = sameJson(draftBaseRef.current.value, next);
        if (unchanged) draftBaseRef.current = null;
        draftRef.current = unchanged ? null : next;
        setDraft(draftRef.current);
        updateState((s) => ({ ...s, error: "" }));
      };
      const clearDraft = () => {
        editEpochRef.current++;
        draftBaseRef.current = null;
        draftRef.current = null;
        setDraft(null);
        setUndo(null);
        setSelected(/* @__PURE__ */ new Set());
        if (undoTimer.current) clearTimeout(undoTimer.current);
      };
      const readImport = (file, stage) => {
        if (!file || saveInFlightRef.current || importRef.current || !stateRef.current.writable) return;
        if (file.size > 1024 * 1024) {
          setSecretError("Import file exceeds 1 MiB");
          return;
        }
        const epoch = editEpochRef.current;
        const source = bindingRef.current.service;
        importRef.current = true;
        setImporting(true);
        const reader = new FileReader();
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(timeout);
          importCancelRef.current = null;
          importRef.current = false;
          if (mountedRef.current) setImporting(false);
        };
        const timeout = setTimeout(() => {
          if (mountedRef.current) setSecretError("Import file read timed out");
          finish();
          reader.abort?.();
        }, 15e3);
        importCancelRef.current = () => {
          finish();
          reader.abort?.();
        };
        reader.onload = () => {
          if (finished) return;
          try {
            if (!mountedRef.current || epoch !== editEpochRef.current || source !== bindingRef.current.service) return;
            const value = JSON.parse(String(reader.result));
            requireJson(value);
            stage(value);
          } catch (error) {
            if (mountedRef.current) setSecretError(String(error?.message ?? error));
          } finally {
            finish();
          }
        };
        reader.onerror = reader.onabort = () => {
          if (mountedRef.current) setSecretError("Could not read the import file");
          finish();
        };
        try {
          reader.readAsText(file);
        } catch (error) {
          if (mountedRef.current) setSecretError(String(error?.message ?? error));
          finish();
        }
      };
      const providerList = (Array.isArray(val.providers) ? val.providers : []).map((entry, pIndex) => ({ entry, pIndex })).filter(({ entry }) => entry && typeof entry.provider === "string").filter(({ entry }) => !search || entry.provider.toLowerCase().includes(search.toLowerCase()));
      const setProvider = (index, id) => setField((cur) => {
        const next = [...Array.isArray(cur.providers) ? cur.providers : []];
        next[index] = { ...next[index], provider: id };
        return { ...cur, providers: next };
      });
      const addKey = (pIndex) => setField((cur) => {
        const providers2 = [...cur.providers ?? []];
        const entry = { ...providers2[pIndex] ?? {} };
        const allRefs = providers2.flatMap((prov) => prov?.keys ?? []);
        entry.keys = [...entry.keys ?? [], nextKeyRef(entry.provider, entry.keys, allRefs)];
        for (const [field2, fallback] of [["weights", 1], ["expiresAt", 0], ["paused", false], ["revoked", false]]) {
          if (Array.isArray(entry[field2]) && entry[field2].length) entry[field2] = Array.from({ length: entry.keys.length }, (_, i) => entry[field2][i] ?? fallback);
        }
        providers2[pIndex] = entry;
        return { ...cur, providers: providers2 };
      });
      const removeKey = (pIndex, kIndex) => setField((cur) => {
        const next = [...cur.providers ?? []];
        const entry = next[pIndex];
        if (!entry || !entry.keys[kIndex]) return cur;
        stashUndo({
          type: "key",
          provider: entry.provider,
          kIndex,
          key: entry.keys[kIndex],
          weights: entry.weights?.[kIndex],
          expiresAt: entry.expiresAt?.[kIndex],
          paused: entry.paused?.[kIndex],
          revoked: entry.revoked?.[kIndex]
        });
        next[pIndex] = reorderKeys(entry, entry.keys.map((_, index) => index).filter((index) => index !== kIndex));
        return { ...cur, providers: next };
      });
      const removeProvider = (pIndex) => setField((cur) => {
        const arr = Array.isArray(cur.providers) ? cur.providers : [];
        stashUndo({ type: "provider", index: pIndex, entry: arr[pIndex] });
        return { ...cur, providers: arr.filter((_, i) => i !== pIndex) };
      });
      const moveKey = (pIndex, kIndex, delta) => setField((cur) => {
        const providers2 = [...cur.providers ?? []];
        const entry = providers2[pIndex];
        if (!entry) return cur;
        const order = entry.keys.map((_, index) => index);
        const target = kIndex + delta;
        if (target < 0 || target >= order.length) return cur;
        [order[kIndex], order[target]] = [order[target], order[kIndex]];
        providers2[pIndex] = reorderKeys(entry, order);
        return { ...cur, providers: providers2 };
      });
      const setKeyWeight = (pIndex, kIndex, weight) => setField((cur) => {
        const n = Math.max(1, Math.min(1e3, Math.floor(Number(weight) || 1)));
        const providers2 = [...cur.providers ?? []];
        const entry = { ...providers2[pIndex] ?? {} };
        const weights = [...entry.weights ?? []];
        while (weights.length < (entry.keys ?? []).length) weights.push(1);
        weights[kIndex] = n;
        entry.weights = weights;
        providers2[pIndex] = entry;
        return { ...cur, providers: providers2 };
      });
      const selectedCodes = new Set(Array.isArray(val.switchCodes) ? val.switchCodes : []);
      const codeList = [...KNOWN_CODES, ...[...selectedCodes].filter((c) => !KNOWN_CODES.includes(c))];
      const toggleCode = (code, on) => setField((cur) => {
        const current = new Set(Array.isArray(cur.switchCodes) ? cur.switchCodes : []);
        if (on) current.add(code);
        else current.delete(code);
        return { ...cur, switchCodes: codeList.filter((c) => current.has(c)) };
      });
      const addProvider = () => setField((cur) => ({
        ...cur,
        providers: [...Array.isArray(cur.providers) ? cur.providers : [], { provider: "", keys: [] }]
      }));
      const setModels = (pIndex, mutate) => setField((cur) => {
        const providers2 = [...cur.providers ?? []];
        const entry = { ...providers2[pIndex] ?? {} };
        const models = { ...entry.models && !Array.isArray(entry.models) ? entry.models : {} };
        mutate(models);
        if (Object.keys(models).length === 0) delete entry.models;
        else entry.models = models;
        providers2[pIndex] = entry;
        return { ...cur, providers: providers2 };
      });
      const addModel = (pIndex) => setModels(pIndex, (models) => {
        let name = "model";
        let n = 2;
        while (Object.prototype.hasOwnProperty.call(models, name)) name = "model-" + n++;
        const seedKeys = ((draftRef.current ?? stateRef.current.value)?.providers ?? [])[pIndex]?.keys ?? [];
        models[name] = { keys: [...seedKeys] };
      });
      const renameModel = (pIndex, from, to) => setModels(pIndex, (models) => {
        const id = String(to ?? "");
        if (id === from || !isValidModelId(id)) return;
        if (Object.prototype.hasOwnProperty.call(models, id)) return;
        const rebuilt = {};
        for (const [key, value] of Object.entries(models)) rebuilt[key === from ? id : key] = value;
        for (const key of Object.keys(models)) delete models[key];
        Object.assign(models, rebuilt);
      });
      const removeModel = (pIndex, model) => setModels(pIndex, (models) => {
        delete models[model];
      });
      const toggleModelKey = (pIndex, model, ref, on) => setModels(pIndex, (models) => {
        const mp = { ...models[model] ?? {} };
        const keys = Array.isArray(mp.keys) ? [...mp.keys] : [];
        const index = keys.indexOf(ref);
        if (on && index < 0) keys.push(ref);
        if (!on && index >= 0) keys.splice(index, 1);
        mp.keys = keys;
        if (!on) {
          const limits = quotaMapOf(mp);
          delete limits[ref];
          models[model] = withQuotas(mp, limits);
        } else {
          models[model] = mp;
        }
      });
      const setModelTokenLimit = (pIndex, model, ref, raw) => setModels(pIndex, (models) => {
        const mp = { ...models[model] ?? {} };
        const limits = quotaMapOf(mp);
        const text = String(raw ?? "").trim();
        if (text === "") delete limits[ref];
        else {
          const num = Number(text);
          if (!Number.isFinite(num) || num <= 0) delete limits[ref];
          else limits[ref] = Math.floor(num);
        }
        models[model] = withQuotas(mp, limits);
      });
      const reorderModelKeys = (pIndex, model, delta, kIndex) => setModels(pIndex, (models) => {
        const mp = { ...models[model] ?? {} };
        const keys = Array.isArray(mp.keys) ? [...mp.keys] : [];
        const target = kIndex + delta;
        if (target < 0 || target >= keys.length) return;
        const order = keys.map((_, i) => i);
        [order[kIndex], order[target]] = [order[target], order[kIndex]];
        models[model] = reorderKeys(mp, order);
      });
      const save = async () => {
        const savingDraft = draftRef.current;
        const base = draftBaseRef.current;
        if (!savingDraft || !base || saveInFlightRef.current || importRef.current) return;
        if (!stateRef.current.writable || bindingRef.current.service !== base.source) {
          updateState((s) => ({ ...s, error: t("settingsChanged") }));
          return;
        }
        const expectedRevision = base.revision;
        if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
          updateState((s) => ({ ...s, error: t("settingsChanged") }));
          return;
        }
        let ops;
        try {
          ops = changedSettingsOps(base.value, savingDraft);
          requireJson(ops);
          if (ops.some((op) => op.path[0] === "providers")) validatePoolDraft(savingDraft.providers);
        } catch (error) {
          updateState((s) => ({ ...s, error: error.message }));
          return;
        }
        if (!ops.length) {
          clearDraft();
          return;
        }
        saveInFlightRef.current = true;
        setSaving(true);
        editEpochRef.current++;
        readRef.current.generation++;
        readRef.current.controller?.abort();
        updateState((s) => ({ ...s, error: "" }));
        const controller = new AbortController();
        saveControllerRef.current = controller;
        let timeout;
        try {
          const expired = new Promise((_, reject) => {
            timeout = setTimeout(() => {
              controller.abort();
              reject(new Error(t("saveUnconfirmed")));
            }, 15e3);
          });
          const operation = async () => {
            if (settingsContract === "configForm" && typeof base.source.mutate === "function") {
              const accepted = await base.source.mutate(ops, expectedRevision);
              if (accepted !== true) throw new Error(t("saveRefused"));
              const committed2 = base.source.getSnapshot();
              if (committed2?.status === "ready" && committed2.revision > expectedRevision) return committed2;
              return settingsResponse(await fetch(CONFIG_PATH, { headers: { accept: "application/json" }, signal: controller.signal }));
            }
            return settingsResponse(await fetch(CONFIG_PATH, {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ ops, expectedRevision }),
              signal: controller.signal
            }));
          };
          const committed = await Promise.race([operation(), expired]);
          if (!mountedRef.current) return;
          if (bindingRef.current.service !== base.source) throw new Error(t("saveUnconfirmed"));
          if (committed?.available === false || committed?.status === "unavailable" || !committed?.value || !Number.isSafeInteger(committed.revision) || committed.revision < expectedRevision) throw new Error(t("saveUnconfirmed"));
          acceptSnapshot(committed, base.source);
          clearDraft();
        } catch (error) {
          if (mountedRef.current) updateState((s) => ({ ...s, status: s.value ? "ready" : "error", error: String(error?.message ?? error) }));
        } finally {
          clearTimeout(timeout);
          saveInFlightRef.current = false;
          if (saveControllerRef.current === controller) saveControllerRef.current = null;
          if (mountedRef.current) setSaving(false);
        }
      };
      const field = (labelText, node) => h(
        "label",
        { className: "krot-field" },
        h("span", { className: "krot-label" }, labelText),
        node
      );
      const textInput = (value, onChange, placeholder) => h("input", {
        className: "krot-in",
        value: value ?? "",
        onChange: (e) => onChange(e.target.value),
        placeholder
      });
      const btn = (labelText, onClick, opts = {}) => {
        const { primary, className = "", ...rest } = opts;
        return h("button", {
          type: "button",
          ...rest,
          className: "krot-btn" + (primary ? " krot-save" : "") + (className ? " " + className : ""),
          onClick,
          disabled: Boolean(rest.disabled)
        }, labelText);
      };
      const keyStatus = (providerId, ref, isPaused = false) => {
        if (isPaused) return { color: "var(--dsw-alias-state-warn-primary)", text: t("keyPaused"), ready: false, paused: true };
        const hit = keyInfo(providerId, ref);
        if (!hit) return null;
        if (hit.authPaused || hit.pauseReason === "AUTH_FAILURE_PAUSED") return { color: "var(--dsw-alias-state-error-primary)", text: t("keyAuthPaused"), ready: false, authPaused: true };
        if (hit.paused) return { color: "var(--dsw-alias-state-warn-primary)", text: t("keyPaused"), ready: false, paused: true };
        if (hit.expired) return { color: "var(--dsw-alias-state-error-primary)", text: t("keyExpired"), ready: false, expired: true };
        if (hit.broken || hit.revoked || hit.status === "revoked") return { color: "var(--dsw-alias-state-error-primary)", text: t("keyRevoked"), ready: false, revoked: true };
        if (!hit.present) return { color: "var(--dsw-alias-state-error-primary)", text: t("keyMissing"), ready: false, missing: true };
        if (hit.cooldownMsLeft > 0) {
          if (optimisticReset && ref in optimisticReset) {
            delete optimisticReset[ref];
          }
          return {
            color: "var(--dsw-alias-state-warn-primary)",
            text: t("keyCooling").replace("{s}", String(Math.ceil(hit.cooldownMsLeft / 1e3))),
            ready: false,
            cooling: true
          };
        }
        if (hit.expiresAt && !hit.expired) {
          const days = Math.ceil((hit.expiresAt - Date.now()) / 864e5);
          const warnDays = Number(val?.expiryWarnDays) || 7;
          if (days <= warnDays) return { color: "var(--dsw-alias-state-warn-primary)", text: t("keyExpiringSoon").replace("{n}", String(days)), ready: true, expiringSoon: true };
        }
        if (hit.active) return { color: "var(--dsw-alias-state-success-primary)", text: t("keyActive"), ready: true, active: true };
        return { color: "var(--dsw-alias-label-tertiary)", text: t("keyReady"), ready: true };
      };
      const searchInput = h("input", { className: "krot-in", placeholder: t("searchProvidersPlaceholder"), value: search, onChange: (e) => setSearch(e.target.value), style: { marginBottom: "8px" } });
      const providerRows = providerList.map(({ entry, pIndex }) => {
        const options = [h("option", { key: "", value: "" }, t("chooseProvider"))];
        if (entry.provider && !providerById.has(entry.provider)) {
          options.push(h("option", { key: entry.provider, value: entry.provider }, entry.provider + " (" + (catalog.status === "ready" ? t("notRegistered") : catalog.status === "loading" ? t("loading") : t("providerCatalogUnavailable")) + ")"));
        }
        options.push(...providers.map((prov) => h("option", { key: prov.id, value: prov.id }, prov.name + (prov.id !== prov.name ? " — " + prov.id : ""))));
        const keys = entry.keys ?? [];
        const entryWeights = entry.weights ?? [];
        const entryPaused = entry.paused ?? [];
        let readyCount = 0, cooldownCount = 0, errorCount = 0;
        for (let idx = 0; idx < keys.length; idx++) {
          const k = keys[idx];
          const st = keyStatus(entry.provider, k, Boolean(entryPaused[idx]));
          const isCool = st && st.cooling && !optimisticReset[k];
          const tr = testResult[k];
          if (tr && !tr.ok) errorCount++;
          if (isCool) cooldownCount++;
          if (st && st.ready) readyCount++;
        }
        const filteredIndices = keys.map((k, idx) => ({ key: k, kIndex: idx })).filter(({ key: k, kIndex: idx }) => {
          if (statusFilter === "all") return true;
          const st = keyStatus(entry.provider, k, Boolean(entryPaused[idx]));
          const isCool = st && st.cooling && !optimisticReset[k];
          const tr = testResult[k];
          if (statusFilter === "ready") return Boolean(st && st.ready);
          if (statusFilter === "cooldown") return isCool;
          if (statusFilter === "error") return tr && !tr.ok;
          return true;
        });
        const filterBar = keys.length > 1 ? h(
          "div",
          { className: "krot-filter-bar" },
          h("button", { type: "button", className: "krot-pill" + (statusFilter === "all" ? " krot-pill-active" : ""), onClick: () => setStatusFilter("all") }, t("filterAll") + " (" + keys.length + ")"),
          h("button", { type: "button", className: "krot-pill" + (statusFilter === "ready" ? " krot-pill-active" : ""), onClick: () => setStatusFilter("ready") }, t("filterReady") + " (" + readyCount + ")"),
          cooldownCount > 0 ? h("button", { type: "button", className: "krot-pill krot-pill-warn" + (statusFilter === "cooldown" ? " krot-pill-active" : ""), onClick: () => setStatusFilter("cooldown") }, t("filterCooldown") + " (" + cooldownCount + ")") : null,
          errorCount > 0 ? h("button", { type: "button", className: "krot-pill krot-pill-err" + (statusFilter === "error" ? " krot-pill-active" : ""), onClick: () => setStatusFilter("error") }, t("filterErrors") + " (" + errorCount + ")") : null
        ) : null;
        const keyRows = filteredIndices.map(({ key, kIndex }) => {
          const isP = Boolean(entryPaused[kIndex]);
          const st = keyStatus(entry.provider, key, isP);
          const info = keyInfo(entry.provider, key);
          const rowKey = entry.provider + "/" + key;
          const typed = secretDraft[rowKey];
          const fromEnv = Boolean(info && info.source === "env");
          const nameRow = [
            h("span", { className: "krot-num", key: "n" }, String(kIndex + 1)),
            h(
              "span",
              { key: "i", className: "krot-name", title: key + " (click to copy)", style: { cursor: "copy" }, onClick: () => {
                if (navigator.clipboard) navigator.clipboard.writeText(key).then(() => setSecretDraft((cur) => ({ ...cur, ["copied:" + key]: true }))).catch(() => {
                  setSecretDraft((cur) => ({ ...cur, ["copied:" + key]: false }));
                });
                setTimeout(() => setSecretDraft((cur) => ({ ...cur, ["copied:" + key]: false })), 1500);
              } },
              t("keyLabel").replace("{n}", String(kIndex + 1)),
              h("span", null, secretDraft["copied:" + key] ? " ✓" : "")
            )
          ];
          const meta = [
            h("span", { key: "d", className: "krot-dot", style: { background: st ? st.color : "var(--dsw-alias-border-l2)" } }),
            h("span", { key: "s", className: "krot-state" }, st ? st.text : "")
          ];
          if (info && info.pinned) {
            meta.push(h("span", { key: "pin", className: "krot-state", title: t("keyPinnedTip") }, "📌"));
          }
          if (info && info.label) {
            meta.push(h("span", { key: "lbl", className: "krot-tag", title: t("keyLabelTip") }, info.label));
          }
          if (fromEnv) {
            meta.push(h(
              "span",
              { key: "v", className: "krot-tail", title: t("keyFromEnv") },
              info.tail ? "••••" + info.tail : t("keyFromEnv")
            ));
          } else {
            meta.push(h("input", {
              key: "v",
              type: "password",
              className: "krot-in krot-secret",
              value: typed ?? "",
              placeholder: info && info.tail ? "••••" + info.tail : t("keyValuePlaceholder"),
              onChange: (e) => setSecretDraft((cur) => ({ ...cur, [rowKey]: e.target.value }))
            }));
            if (typed) meta.push(btn("✓", () => saveSecret(key, rowKey), { title: t("keySave"), key: "save-secret" }));
          }
          if (info && typeof info.usage === "number" && info.usage > 0) {
            let tip = t("keyRequestsTip");
            if (info.byModel && Object.keys(info.byModel).length > 0) {
              tip = Object.entries(info.byModel).map(([m, c]) => m + ": " + c).join("\n");
            }
            meta.push(h("span", { key: "u", className: "krot-tail", title: tip }, String(info.usage)));
            if (info.usageDays && Object.keys(info.usageDays).length > 0) {
              const days = Object.entries(info.usageDays);
              const max = Math.max(1, ...days.map(([, c]) => c));
              meta.push(h(
                "span",
                { key: "g", className: "krot-graph", title: days.map(([d, c]) => d + ": " + c).join("\n"), style: { display: "inline-flex", gap: "1px", alignItems: "flex-end", height: "12px" } },
                days.slice(-14).map(([d, c]) => h("span", { key: d, style: { width: "3px", height: Math.max(2, c / max * 12) + "px", background: "var(--dsw-alias-state-success-primary)", borderRadius: "1px" } }))
              ));
            }
          }
          if (info && info.lastUsedAt) meta.push(h("span", { key: "lu", className: "krot-tail", title: t("keyLastUsedTip") }, formatAgo((k) => t(k), info.lastUsedAt)));
          meta.push(h("input", {
            key: "w",
            type: "number",
            min: 1,
            max: 1e3,
            className: "krot-in krot-weight",
            value: entryWeights[kIndex] ?? info?.weight ?? 1,
            title: t("weightHint"),
            onChange: (e) => setKeyWeight(pIndex, kIndex, e.target.value),
            style: { width: "52px", padding: "2px 6px", fontSize: "12px" }
          }));
          meta.push(h("button", {
            key: "pause-btn",
            type: "button",
            className: "krot-btn" + (isP ? " krot-pill-warn" : ""),
            title: isP ? t("resumeKey") : t("pauseKey"),
            style: { padding: "2px 6px", fontSize: "11px" },
            onClick: () => togglePauseKey(pIndex, kIndex)
          }, isP ? "⏸ " + t("keyPaused") : "▶"));
          if (info && info.rpm) meta.push(h(
            "span",
            {
              key: "rpm",
              className: "krot-tail",
              title: t("rpmTitle").replace("{u}", String(info.rpm.used)).replace("{r}", String(info.rpm.remaining)),
              style: info.rpm.remaining === 0 ? { color: "var(--dsw-alias-state-error-primary)", fontWeight: 700 } : void 0
            },
            "⏱" + info.rpm.remaining
          ));
          if (info && info.tpm) meta.push(h(
            "span",
            {
              key: "tpm",
              className: "krot-tail",
              title: t("tpmTitle").replace("{u}", String(info.tpm.used)).replace("{r}", String(info.tpm.remaining)),
              style: info.tpm.remaining === 0 ? { color: "var(--dsw-alias-state-error-primary)", fontWeight: 700 } : void 0
            },
            "⚡" + info.tpm.remaining
          ));
          if (info && typeof info.cost === "number" && info.cost > 0) meta.push(h("span", { key: "c", className: "krot-tail", title: t("keyCostTip") }, "$" + info.cost.toFixed(2)));
          const tr = testResult[key];
          if (tr) meta.push(h(
            "span",
            {
              key: "tr",
              className: "krot-tail",
              title: (tr.message || (tr.ok ? t("testOk") : t("testFail"))) + (!tr.ok && tr.code ? " · " + tr.code : "") + (tr.ok && tr.modelsCount ? " · " + tr.modelsCount + " models" : "") + (tr.ok && tr.latencyMs ? " · " + tr.latencyMs + "ms" : ""),
              style: { color: tr.ok ? "var(--dsw-alias-state-success-primary)" : "var(--dsw-alias-state-error-primary)", fontWeight: 700 }
            },
            tr.ok ? tr.modelsCount ? tr.modelsCount + "m" : "✓" : "✕" + (tr.code ? " " + tr.code : "")
          ));
          else if (!Object.prototype.hasOwnProperty.call(testResult, key) && probeCache && probeCache[key]) {
            const pc = probeCache[key];
            const stale = Date.now() - (pc.at ?? 0) > 864e5;
            meta.push(h(
              "span",
              {
                key: "pc",
                className: "krot-tail",
                title: "last probe " + (pc.at ? new Date(pc.at).toLocaleTimeString() : "") + (pc.ok ? " ok" : " " + (pc.code ?? "fail")),
                style: { opacity: stale ? 0.4 : 0.7, color: pc.ok ? "var(--dsw-alias-state-success-primary)" : "var(--dsw-alias-state-error-primary)" }
              },
              (pc.ok ? "✓" : "✕") + (pc.latencyMs ? " " + pc.latencyMs + "ms" : "")
            ));
          }
          meta.push(h("button", { key: "t", className: "krot-btn", onClick: () => doTest(key), disabled: Boolean(testing || testAllProvider), title: t("testKey") }, testing === key ? "…" : t("testKey")));
          if (info && info.broken) {
            meta.push(h("button", { key: "rt", className: "krot-btn", onClick: () => retestBroken(key), title: t("retestBroken") }, t("retestBroken")));
          }
          if (info && info.balance) {
            const b = info.balance;
            const isZero = b.isAvailable === false || typeof b.total === "number" && b.total <= 0;
            const cur = b.currency || "";
            const amtStr = typeof b.total === "number" ? b.total.toFixed(2) : String(b.total || 0);
            meta.push(h("span", {
              key: "bal",
              className: "krot-tail" + (isZero ? " krot-badge-bad" : ""),
              title: isZero ? t("balanceEmpty") : t("upstreamBalanceTip") + ": " + amtStr + " " + cur,
              style: isZero ? { color: "var(--dsw-alias-state-error-primary)", fontWeight: 700 } : void 0
            }, "💰 " + amtStr + (cur ? " " + cur : "")));
          }
          if (info && info.detectedLimits) {
            const dl = info.detectedLimits;
            const parts = [];
            if (dl.rpmLimit) parts.push(dl.rpmLimit + " RPM");
            if (dl.tpmLimit) parts.push(dl.tpmLimit + " TPM");
            if (parts.length > 0) {
              meta.push(h("span", {
                key: "dl",
                className: "krot-tail",
                title: t("liveUpstreamLimitsTip") + ":\n" + JSON.stringify(dl, null, 2),
                style: { fontSize: "11px", opacity: 0.8, color: "var(--dsw-alias-brand-primary)" }
              }, "⚡ " + parts.join(" · ")));
            }
          }
          if (info && info.modelCapabilities && info.modelCapabilities.length > 0) {
            meta.push(h("span", {
              key: "caps",
              className: "krot-tail",
              title: t("discoveredModelsTip").replace("{n}", String(info.modelCapabilities.length)) + ":\n" + info.modelCapabilities.join("\n"),
              style: { fontSize: "11px", opacity: 0.85 }
            }, "🤖 " + info.modelCapabilities.length + "m"));
          }
          meta.push(h(
            "span",
            { key: "a", className: "krot-acts" },
            btn("↑", () => moveKey(pIndex, kIndex, -1), { disabled: kIndex === 0, title: t("moveUp") }),
            btn("↓", () => moveKey(pIndex, kIndex, 1), { disabled: kIndex === keys.length - 1, title: t("moveDown") }),
            btn("✕", () => removeKey(pIndex, kIndex), { title: t("removeKey") })
          ));
          return h(
            "div",
            { key, className: "krot-key" },
            nameRow,
            h("div", { className: "krot-meta" }, meta)
          );
        });
        const providerStatus = status[entry.provider];
        const switchesLine = h(
          "p",
          { className: "krot-hint" },
          providerStatus && providerStatus.switches > 0 ? t("switchesSome").replace("{n}", String(providerStatus.switches)).replace("{reason}", String(providerStatus.lastReason || "—")).replace("{ago}", formatAgo(t, providerStatus.lastSwitchAt)) : t("switchesNone")
        );
        const exhaustionWarning = providerStatus && providerStatus.lastExhaustionAt && Date.now() - providerStatus.lastExhaustionAt < 36e5 ? h("p", { className: "krot-err" }, t("poolExhausted") + " (" + formatAgo(t, providerStatus.lastExhaustionAt) + ")") : null;
        const budgetLine = providerStatus && (providerStatus.budgetDaily > 0 || providerStatus.budgetWeekly > 0) ? (() => {
          const dayRatio = providerStatus.budgetDaily > 0 ? providerStatus.todayCost / providerStatus.budgetDaily : 0;
          const weekRatio = providerStatus.budgetWeekly > 0 ? providerStatus.weeklyCost / providerStatus.budgetWeekly : 0;
          const worst = Math.max(dayRatio, weekRatio);
          const color = worst >= 1 ? "var(--dsw-alias-state-error-primary)" : worst >= 0.8 ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-label-tertiary)";
          const parts = [];
          if (providerStatus.budgetDaily > 0) parts.push("$" + (providerStatus.todayCost ?? 0).toFixed(2) + "/$" + providerStatus.budgetDaily);
          if (providerStatus.budgetWeekly > 0) parts.push("week $" + (providerStatus.weeklyCost ?? 0).toFixed(2) + "/$" + providerStatus.budgetWeekly);
          if (worst >= 1 && providerStatus.pauseOnBudget) parts.push("· " + t("pausedBudget"));
          return h("p", { className: "krot-hint", style: { color } }, t("budgetLabel") + " " + parts.join(" · "));
        })() : null;
        const sloLine = providerStatus && providerStatus.p95 != null ? (() => {
          const over = providerStatus.latencySloMs && providerStatus.p95 > providerStatus.latencySloMs;
          return h(
            "p",
            { className: "krot-hint", style: over ? { color: "var(--dsw-alias-state-warn-primary)" } : void 0 },
            "p95 " + providerStatus.p95 + "ms" + (providerStatus.latencySloMs ? " / " + providerStatus.latencySloMs + "ms SLO" : "")
          );
        })() : null;
        const exportCsv = h("button", {
          className: "krot-btn",
          title: t("exportCsv"),
          onClick: () => {
            const url = "/dsh-key-rotation/usage?format=csv&days=7&provider=" + encodeURIComponent(entry.provider);
            const a = document.createElement("a");
            a.href = url;
            a.download = "usage-" + entry.provider + ".csv";
            document.body.appendChild(a);
            a.click();
            a.remove();
          }
        }, t("exportCsv"));
        const loadChart = (() => {
          if (keys.length === 0) return null;
          const ps = status[entry.provider];
          const keyUsages = keys.map((k, idx) => {
            const hit = ps && Array.isArray(ps.keys) ? ps.keys.find((x) => x.ref === k) : null;
            const u = hit && typeof hit.usage === "number" ? hit.usage : 0;
            return { ref: k, index: idx, usage: u };
          });
          const total = keyUsages.reduce((acc, x) => acc + x.usage, 0);
          const palette = [
            "var(--dsw-alias-brand-primary)",
            "var(--dsw-alias-state-success-primary)",
            "var(--dsw-alias-state-warn-primary)",
            "var(--dsw-alias-brand-primary)",
            "var(--krot-chart-4)",
            "var(--krot-chart-5)",
            "var(--krot-chart-6)"
          ];
          return h(
            "div",
            { className: "krot-load-chart" },
            h(
              "div",
              { className: "krot-load-header" },
              h("span", { style: { fontWeight: 600 } }, "📊 " + t("loadDistribution")),
              h(
                "span",
                { className: "krot-sr-only", style: { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0,0,0,0)", border: 0 } },
                t("loadChartAria") + ": " + (total > 0 ? keyUsages.map((x) => t("keyLabel").replace("{n}", String(x.index + 1)) + " " + x.usage).join(", ") : t("noTrafficYet"))
              ),
              h("span", null, total > 0 ? total + " " + t("statRequests") : t("noTrafficYet"))
            ),
            h(
              "div",
              { className: "krot-load-bar" },
              total > 0 ? keyUsages.map((x, i) => {
                if (x.usage === 0) return null;
                const pct = Math.max(1, Math.round(x.usage / total * 100));
                const color = palette[i % palette.length];
                return h("div", {
                  key: x.ref,
                  className: "krot-load-segment",
                  style: { width: pct + "%", background: color },
                  title: x.ref + ": " + x.usage + " (" + pct + "%)"
                });
              }) : h("div", { className: "krot-load-segment", style: { width: "100%", background: "var(--dsw-alias-bg-layer-2)", opacity: 0.6 } })
            ),
            total > 0 ? h(
              "div",
              { className: "krot-load-legend" },
              keyUsages.map((x, i) => {
                const pct = total > 0 ? Math.round(x.usage / total * 100) : 0;
                const color = palette[i % palette.length];
                return h(
                  "span",
                  { key: x.ref, className: "krot-load-item" },
                  h("span", { className: "krot-load-dot", style: { background: color } }),
                  h("span", { style: { color: "var(--dsw-alias-label-secondary)" } }, t("keyLabel").replace("{n}", String(x.index + 1)) + ": " + x.usage + " (" + pct + "%)")
                );
              })
            ) : null,
            total > 0 && keyUsages.length > 1 ? h(
              "div",
              { style: { marginTop: "8px", display: "flex", alignItems: "center", gap: "8px" } },
              h("span", { style: { fontSize: "11px", color: "var(--dsw-alias-label-secondary)" } }, "📈 " + t("sparklineTraffic") + ":"),
              h(Sparkline, { points: keyUsages.map((x) => x.usage), width: 140, height: 20 })
            ) : null,
            (() => {
              const an = ps && ps.analytics24h ? ps.analytics24h : null;
              if (!an || an.totalRequests === 0) return null;
              const hColor = an.healthIndexPct >= 80 ? "var(--dsw-alias-state-success-primary)" : an.healthIndexPct >= 50 ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-state-error-primary)";
              return h(
                "div",
                { style: { marginTop: "8px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" } },
                h("span", { className: "krot-badge", style: { color: hColor, fontWeight: 700 } }, "🛡️ " + t("healthIndex") + ": " + an.healthIndexPct + "% (" + an.firstAttemptSuccesses + "/" + an.totalRequests + " " + t("cleanRequests") + ")"),
                an.errorBreakdown.rateLimit > 0 ? h("span", { className: "krot-badge krot-badge-warn" }, "429: " + an.errorBreakdown.rateLimit) : null,
                an.errorBreakdown.server > 0 ? h("span", { className: "krot-badge krot-badge-warn" }, "5xx: " + an.errorBreakdown.server) : null,
                an.errorBreakdown.timeout > 0 ? h("span", { className: "krot-badge krot-badge-warn" }, "Timeout: " + an.errorBreakdown.timeout) : null,
                an.errorBreakdown.quota > 0 ? h("span", { className: "krot-badge krot-badge-warn" }, "Quota: " + an.errorBreakdown.quota) : null,
                an.cascades > 0 ? h("span", { className: "krot-badge" }, "🔀 Cascades: " + an.cascades) : null,
                an.avgCooldownRecoveryMs > 0 ? h("span", { className: "krot-badge" }, "⏱️ " + t("avgRecovery") + ": " + Math.round(an.avgCooldownRecoveryMs / 1e3) + "s") : null
              );
            })()
          );
        })();
        const promptCacheWidget = (() => {
          const ps = status[entry.provider];
          const pc = ps && ps.promptCache ? ps.promptCache : null;
          if (!pc || !pc.d30?.cachedTokens && !pc.allTime?.cachedTokens) return null;
          const d1 = pc.d1 || { cachedTokens: 0, savingsUsd: 0, hitRatioPct: 0 };
          const d7 = pc.d7 || { cachedTokens: 0, savingsUsd: 0, hitRatioPct: 0 };
          const d30 = pc.d30 || { cachedTokens: 0, savingsUsd: 0, hitRatioPct: 0 };
          const savedStr = d30.savingsUsd > 0 ? "$" + d30.savingsUsd.toFixed(2) : "$0.00";
          return h(
            "div",
            {
              className: "krot-prompt-cache-card",
              style: {
                marginTop: "6px",
                marginBottom: "6px",
                padding: "8px 10px",
                background: "var(--dsw-alias-bg-layer-2)",
                borderRadius: "6px",
                border: "1px solid var(--dsw-alias-border-l2)",
                display: "flex",
                flexDirection: "column",
                gap: "4px"
              }
            },
            h(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
              h("span", { style: { fontWeight: 600, fontSize: "12px" } }, "⚡ " + t("promptCacheTitle")),
              h("span", { className: "krot-badge krot-badge-ok", style: { fontSize: "11px", fontWeight: 600 } }, savedStr + " " + t("promptCacheSaved"))
            ),
            h(
              "div",
              { style: { display: "flex", flexWrap: "wrap", gap: "10px", fontSize: "11px", color: "var(--dsw-alias-label-secondary)" } },
              h("span", null, h("strong", { style: { color: "var(--dsw-alias-label-primary)" } }, "24h: "), (d1.cachedTokens || 0).toLocaleString() + " tok (" + d1.hitRatioPct + "%)"),
              h("span", null, h("strong", { style: { color: "var(--dsw-alias-label-primary)" } }, "7d: "), (d7.cachedTokens || 0).toLocaleString() + " tok (" + d7.hitRatioPct + "%)"),
              h("span", null, h("strong", { style: { color: "var(--dsw-alias-label-primary)" } }, "30d: "), (d30.cachedTokens || 0).toLocaleString() + " tok (" + d30.hitRatioPct + "%)")
            )
          );
        })();
        /*! ── per-model sub-pools: keys + token quotas, plus live usage meters ── */
        const modelPools = (() => {
          const models = modelEntriesOf(entry);
          const statusFor = (model) => status[entry.provider + "::" + model] ?? null;
          const runtimeKeysOf = (model) => {
            const ps = statusFor(model);
            return ps && Array.isArray(ps.keys) ? ps.keys : null;
          };
          const rendered = models.map(([model, mp]) => {
            const keys2 = Array.isArray(mp.keys) ? mp.keys : [];
            const limits = quotaMapOf(mp);
            const rtKeys = runtimeKeysOf(model);
            const rows = keys2.map((ref, kIndex) => {
              const info = rtKeys ? rtKeys.find((x) => x.ref === ref) : null;
              const quota = info && info.modelQuota ? info.modelQuota : null;
              const limits2 = { ...limits };
              const limitValue = limits2[ref]?.tokenLimit;
              const cells = [
                h("span", { key: "r", className: "krot-tail", title: ref }, ref),
                h("input", {
                  key: "l",
                  type: "number",
                  min: 1,
                  step: 1,
                  className: "krot-in krot-limit",
                  value: limitValue === void 0 ? "" : String(limitValue),
                  placeholder: t("tokenLimitPlaceholder"),
                  title: t("tokenLimitHint"),
                  disabled: !stateRef.current.writable,
                  onChange: (e) => setModelTokenLimit(pIndex, model, ref, e.target.value)
                })
              ];
              if (!quota) {
                cells.push(h("span", { key: "m", className: "krot-q-unlimited", title: t("mtLocalOnly") }, t("mtUnlimited")));
              } else {
                const pct = quota.limit > 0 ? Math.min(100, Math.round(quota.used / quota.limit * 100)) : 0;
                const color = quota.exhausted ? "var(--dsw-alias-state-error-primary)" : pct >= 80 ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-state-success-primary)";
                const resetIn = quota.resetAt ? formatCountdown(quota.resetAt - Date.now()) : null;
                cells.push(h(
                  "span",
                  { key: "m", style: { display: "inline-flex", alignItems: "center", gap: "6px" } },
                  h(
                    "span",
                    { className: "krot-qbar", title: t("mtUsedOf").replace("{u}", String(quota.used)).replace("{l}", String(quota.limit)) },
                    h("span", { className: "krot-qbar-fill", style: { width: pct + "%", background: color } })
                  ),
                  h("span", {
                    className: quota.exhausted ? "krot-q-exhausted" : "krot-qmeta",
                    title: [
                      t("mtUsedOf").replace("{u}", String(quota.used)).replace("{l}", String(quota.limit)),
                      t("mtRemaining").replace("{n}", String(quota.remaining)),
                      resetIn ? t("mtResetIn").replace("{t}", resetIn) : "",
                      t("mtResetWindowHint")
                    ].filter(Boolean).join(" · ")
                  }, quota.exhausted ? t("mtExhausted") : pct >= 1 || quota.used > 0 ? pct + "%" : t("mtRemaining").replace("{n}", String(quota.remaining)))
                ));
              }
              cells.push(h(
                "span",
                { key: "a", className: "krot-acts" },
                btn("↑", () => reorderModelKeys(pIndex, model, -1, kIndex), { disabled: kIndex === 0, title: t("moveUp") }),
                btn("↓", () => reorderModelKeys(pIndex, model, 1, kIndex), { disabled: kIndex === keys2.length - 1, title: t("moveDown") }),
                btn("✕", () => toggleModelKey(pIndex, model, ref, false), { title: t("removeKey") })
              ));
              return h("div", { key: ref, className: "krot-qrow" }, cells);
            });
            const available = (entry.keys ?? []).filter((ref) => !keys2.includes(ref));
            return h(
              "div",
              { key: model, className: "krot-model" },
              h(
                "div",
                { className: "krot-model-head" },
                h("input", {
                  className: "krot-in",
                  defaultValue: model,
                  title: t("modelName"),
                  placeholder: t("modelNamePlaceholder"),
                  disabled: !stateRef.current.writable,
                  onBlur: (e) => renameModel(pIndex, model, e.target.value.trim()),
                  style: { maxWidth: "220px" }
                }),
                h("span", { className: "krot-tail" }, t("modelKeys") + ": " + keys2.length),
                btn(t("removeModel"), () => removeModel(pIndex, model), { title: t("removeModel") })
              ),
              rows.length > 0 ? h("div", { className: "krot-keys" }, rows) : h("p", { className: "krot-hint" }, t("modelPoolsEmpty")),
              available.length > 0 ? h(
                "div",
                { className: "krot-foot", style: { marginTop: "6px" } },
                h("span", { className: "krot-hint" }, t("addKey") + ":"),
                available.map((ref) => btn(ref, () => toggleModelKey(pIndex, model, ref, true), { key: "add-" + ref, title: ref }))
              ) : null
            );
          });
          return h(
            "div",
            { className: "krot-models" },
            h("div", { className: "krot-models-title" }, "🎯 " + t("modelPoolsTitle")),
            h("p", { className: "krot-models-hint" }, t("modelPoolsHint")),
            rendered.length > 0 ? h("div", null, rendered) : h("p", { className: "krot-hint" }, t("modelPoolsEmpty")),
            btn(t("addModel"), () => addModel(pIndex), { title: t("addModel"), disabled: !stateRef.current.writable })
          );
        })();
        return h(
          "div",
          { key: pIndex, className: "krot-prov" },
          h(
            "div",
            { className: "krot-prov-head" },
            h("input", {
              type: "checkbox",
              "aria-label": t("selectProvider").replace("{p}", entry.provider),
              checked: selected.has(entry.provider),
              onChange: (e) => {
                const ns = new Set(selected);
                if (e.target.checked) ns.add(entry.provider);
                else ns.delete(entry.provider);
                setSelected(ns);
              }
            }),
            btn(t("exportOne"), () => {
              const data = JSON.stringify([entry], null, 2);
              const blob = new Blob([data], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = entry.provider + ".json";
              a.click();
              URL.revokeObjectURL(url);
            }, { title: t("exportProvider") }),
            btn("⇅", () => {
              const ps = status[entry.provider];
              if (!ps || !Array.isArray(ps.keys)) return;
              const usageOf = (ref) => {
                const hit = ps.keys.find((k) => k.ref === ref);
                return hit && typeof hit.usage === "number" ? hit.usage : 0;
              };
              setField((cur) => {
                const next = [...cur.providers ?? []];
                if (!next[pIndex]) return cur;
                const entry2 = next[pIndex];
                const order = entry2.keys.map((_, index) => index).sort((a, b) => usageOf(entry2.keys[b]) - usageOf(entry2.keys[a]));
                next[pIndex] = reorderKeys(entry2, order);
                return { ...cur, providers: next };
              });
            }, { title: t("sortUsage") }),
            h("select", { className: "krot-in", value: entry.provider, onChange: (e) => setProvider(pIndex, e.target.value) }, options),
            btn(t("presetLimitsBtn") || "⚡ Preset Limits", () => applyPreset(pIndex, entry.provider), { title: t("presetLimitsBtn") || "⚡ Preset Limits", disabled: !entry.provider.trim() || !stateRef.current.writable }),
            presetNotice ? h("span", { className: "krot-badge krot-badge-ok", style: { marginLeft: "4px" } }, presetNotice) : null,
            (() => {
              const ps = status[entry.provider];
              const score = ps && typeof ps.healthScore === "number" ? ps.healthScore : null;
              if (score === null) return null;
              const color = score > 80 ? "var(--dsw-alias-state-success-primary)" : score >= 50 ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-state-error-primary)";
              return h("span", { className: "krot-tail", title: t("healthScoreTitle"), style: { flex: "none", color, fontWeight: 700 } }, String(score));
            })(),
            (() => {
              const ps = status[entry.provider];
              const tot = ps && typeof ps.totalUsage === "number" ? ps.totalUsage : null;
              return tot !== null ? h("span", { className: "krot-tail", title: t("totalRequestsTitle"), style: { flex: "none" } }, String(tot)) : null;
            })(),
            (() => {
              const q = status.quota || providerStatus && providerStatus.quota;
              let nearestReset = null;
              if (q && typeof q === "object") {
                for (const k of entry.keys || []) {
                  const entryQ = q[k];
                  if (entryQ && typeof entryQ.reset === "number" && entryQ.reset > Date.now()) {
                    if (!nearestReset || entryQ.reset < nearestReset) nearestReset = entryQ.reset;
                  }
                }
              }
              if (!nearestReset) return null;
              const diffMs = nearestReset - Date.now();
              if (diffMs <= 0) return null;
              const mins = Math.ceil(diffMs / 6e4);
              const timeStr = mins > 60 ? Math.floor(mins / 60) + "h " + mins % 60 + "m" : mins + "m";
              return h("span", { className: "krot-badge krot-badge-warn", title: t("quotaWindowResetTip") }, t("quotaResetIn").replace("{time}", timeStr));
            })(),
            btn("✕", () => setConfirmModal({
              title: t("confirmRemoveProvTitle").replace("{p}", entry.provider),
              desc: t("confirmRemoveProvDesc"),
              actionLabel: t("removeProvider"),
              danger: true,
              onConfirm: () => removeProvider(pIndex)
            }), { title: t("removeProvider") })
          ),
          filterBar,
          loadChart,
          promptCacheWidget,
          h("div", { className: "krot-keys" }, keyRows),
          modelPools,
          h(
            "div",
            { className: "krot-foot" },
            btn(t("addKey"), () => addKey(pIndex), { title: t("addKeyTitle"), disabled: !entry.provider.trim() }),
            btn("📋 " + t("bulkImport"), () => setBulkOpen((cur) => ({ ...cur, [pIndex]: !cur[pIndex] })), { disabled: !entry.provider.trim(), title: t("bulkImport") }),
            bulkOpen[pIndex] ? h(
              "div",
              { className: "krot-bulk-import-box", style: { width: "100%", marginTop: "8px", padding: "8px", background: "var(--dsw-alias-bg-layer-2)", borderRadius: "6px" } },
              h("p", { style: { margin: "0 0 6px 0", fontSize: "12px", color: "var(--dsw-alias-label-secondary)" } }, t("bulkImportDesc")),
              h("textarea", {
                className: "krot-in",
                rows: 4,
                style: { width: "100%", fontFamily: "monospace", fontSize: "11px", resize: "vertical" },
                placeholder: "KEY_1\nKEY_2, weight=5\nOPENAI_KEY=sk-...",
                value: bulkText[pIndex] || "",
                onChange: (e) => setBulkText((cur) => ({ ...cur, [pIndex]: e.target.value }))
              }),
              h(
                "div",
                { style: { display: "flex", gap: "8px", marginTop: "6px" } },
                btn(t("bulkImportBtn"), () => applyBulkImport(pIndex), { primary: true }),
                btn(t("bulkImportCancel"), () => setBulkOpen((cur) => ({ ...cur, [pIndex]: false })))
              )
            ) : null,
            switchesLine,
            budgetLine,
            sloLine,
            exhaustionWarning,
            providerStatus && Array.isArray(providerStatus.events) && providerStatus.events.length > 0 ? h("div", { style: { display: "flex", gap: "2px", alignItems: "end", height: "24px", marginTop: "4px" } }, (() => {
              const now = Date.now();
              const buckets = Array(24).fill(0);
              for (const ev of providerStatus.events) {
                const h2 = Math.floor((now - ev.at) / 36e5);
                if (h2 >= 0 && h2 < 24) buckets[23 - h2]++;
              }
              const max = Math.max(1, ...buckets);
              return buckets.map((c, i) => h("div", { key: i, title: c + " switches", style: { flex: 1, background: c ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-border-l2)", height: c / max * 24 + "px", minHeight: "2px", borderRadius: "2px" } }));
            })()) : null,
            // (issue 224): 7-day switches per day (client-side, from the same events)
            providerStatus && Array.isArray(providerStatus.events) && providerStatus.events.length > 0 ? h("div", { style: { display: "flex", gap: "2px", alignItems: "end", height: "16px", marginTop: "2px" } }, (() => {
              const now = Date.now();
              const days = Array(7).fill(0);
              for (const ev of providerStatus.events) {
                const d = Math.floor((now - ev.at) / 864e5);
                if (d >= 0 && d < 7) days[6 - d]++;
              }
              const max = Math.max(1, ...days);
              return days.map((c, i) => h("div", { key: i, title: c + " switches · day -" + (6 - i), style: { flex: 1, background: c ? "var(--dsw-alias-brand-primary, var(--dsw-alias-state-warn-primary))" : "var(--dsw-alias-border-l2)", height: c / max * 16 + "px", minHeight: "2px", borderRadius: "2px" } }));
            })()) : null,
            providerStatus && Array.isArray(providerStatus.events) && providerStatus.events.length > 0 ? h(
              "details",
              { className: "krot-event-stream" },
              h(
                "summary",
                { style: { display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontWeight: 600, fontSize: "12px" } },
                h("span", null, "📜 " + t("liveEventStream")),
                h("span", { className: "krot-badge" }, String(providerStatus.events.length))
              ),
              h(
                "div",
                { style: { display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" } },
                providerStatus.events.slice().reverse().map((ev, i) => {
                  const isHeal = ev.type === "heal" || ev.reason === "auto-unbreak" || ev.reason === "self-heal";
                  const isBad = ev.code === "AUTH" || ev.reason === "AUTH" || ev.type === "broken";
                  const badgeClass = isHeal ? "krot-badge-ok" : isBad ? "krot-badge-bad" : "krot-badge-warn";
                  const timeStr = ev.at ? new Date(ev.at).toLocaleTimeString() : "";
                  return h(
                    "div",
                    { key: i, className: "krot-event-row" },
                    h("span", { className: "krot-event-time" }, timeStr),
                    h("span", { className: "krot-tail" }, ev.ref || "pool"),
                    h("span", { className: "krot-badge " + badgeClass }, String(ev.reason || ev.code || ev.type)),
                    ev.cooldownMs > 0 ? h("span", { style: { fontSize: "11px", color: "var(--dsw-alias-label-tertiary)" } }, "cd: " + Math.round(ev.cooldownMs / 1e3) + "s") : null
                  );
                })
              )
            ) : null,
            btn(t("resetCooldown"), () => setConfirmModal({
              title: t("confirmResetTitle").replace("{p}", entry.provider),
              desc: t("confirmResetDesc"),
              actionLabel: t("resetCooldown"),
              danger: false,
              onConfirm: () => doReset(entry.provider)
            }), { disabled: !(providerStatus && providerStatus.switches > 0) || resetting === entry.provider, title: t("resetCooldown") }),
            btn(checkingBalance === entry.provider ? t("checkingBalance") : "💰 " + t("balanceCheckBtn"), () => checkBalances(pIndex, entry.provider), {
              disabled: Boolean(checkingBalance) || !entry.provider.trim(),
              title: t("balanceCheckBtn")
            }),
            btn(testAllProvider === entry.provider ? testingProgress[entry.provider] ? t("testingAllProgress").replace("{n}", testingProgress[entry.provider].split("/")[0]).replace("{total}", testingProgress[entry.provider].split("/")[1]) : t("testing") : t("testAll"), () => doTestAll(entry.provider), { disabled: Boolean(testing || testAllProvider), title: t("testAll") }),
            exportCsv
          )
        );
      });
      const noProviders = catalog.status === "error" ? h(
        "div",
        { className: "krot-hint", role: "status" },
        t("providerCatalogUnavailable"),
        btn(t("retry"), catalog.reload)
      ) : catalog.status === "ready" && providers.length === 0 ? h(
        "div",
        { className: "krot-empty", role: "status", style: { display: "flex", flexDirection: "column", gap: "6px", padding: "16px 14px", border: "1px dashed var(--dsw-alias-border-l2)", borderRadius: 10, background: "var(--dsw-alias-bg-layer-2)" } },
        h("p", { style: { margin: 0, fontWeight: 600, fontSize: 14, color: "var(--dsw-alias-label-primary)" } }, t("emptyTitle")),
        h("p", { className: "krot-hint", style: { margin: 0 } }, t("emptyDesc")),
        h("p", { className: "krot-hint", style: { margin: 0 } }, t("noProviders"))
      ) : null;
      const allConfiguredProviders = Array.isArray(val?.providers) ? val.providers : [];
      const totalPoolsCount = allConfiguredProviders.length;
      let totalKeysCount = 0;
      let healthyKeysCount = 0;
      for (const prov of allConfiguredProviders) {
        const pKeys = Array.isArray(prov.keys) ? prov.keys : [];
        totalKeysCount += pKeys.length;
        for (const k of pKeys) {
          const st = keyStatus(prov.provider, k);
          if (st && st.ready) healthyKeysCount++;
        }
      }
      const statsSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "📊 " + t("sectionStats")),
          h(
            "span",
            { className: "krot-badge " + (totalPoolsCount > 0 && healthyKeysCount === totalKeysCount ? "krot-badge-ok" : totalPoolsCount > 0 ? "krot-badge-warn" : "krot-badge-bad") },
            totalPoolsCount > 0 ? healthyKeysCount + "/" + totalKeysCount + " " + t("keyReady") : t("notRegistered")
          )
        ),
        h("div", { className: "krot-section-desc" }, t("sectionStatsDesc")),
        h(
          "div",
          { className: "krot-grid-3" },
          h(
            "div",
            { className: "krot-stat-box" },
            h("span", { className: "krot-stat-val" }, String(totalPoolsCount)),
            h("span", { className: "krot-stat-lbl" }, t("statPools"))
          ),
          h(
            "div",
            { className: "krot-stat-box" },
            h("span", { className: "krot-stat-val" }, String(totalKeysCount)),
            h("span", { className: "krot-stat-lbl" }, t("statKeys"))
          ),
          h(
            "div",
            { className: "krot-stat-box" },
            h("span", { className: "krot-stat-val", style: { color: healthyKeysCount > 0 ? "var(--dsw-alias-state-success-primary)" : "var(--dsw-alias-label-primary)" } }, String(healthyKeysCount)),
            h("span", { className: "krot-stat-lbl" }, t("statHealthy"))
          )
        )
      );
      const poolsSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "🔑 " + t("providersTitle")),
          h("span", { className: "krot-badge krot-badge-ok" }, totalPoolsCount + " " + t("statPools"))
        ),
        h("div", { className: "krot-section-desc" }, t("desc")),
        searchInput,
        h(
          "div",
          { className: "krot-foot", style: { marginBottom: "8px" } },
          h("input", {
            className: "krot-in",
            placeholder: t("bulkCooldownPlaceholder"),
            value: bulkCooldown,
            onChange: (e) => setBulkCooldown(e.target.value),
            style: { maxWidth: "160px" }
          }),
          btn(t("bulkApply"), () => {
            const v = Number(bulkCooldown);
            if (!v) return;
            setField((cur) => {
              const next = [...cur.providers ?? []];
              for (let i = 0; i < next.length; i++) if (selected.has(next[i].provider)) next[i] = { ...next[i], cooldownMs: v };
              return { ...cur, providers: next };
            });
          }, { disabled: selected.size === 0 || !bulkCooldown }),
          btn(t("bulkRemove"), () => {
            const ids = new Set(selected);
            if (!ids.size) return;
            setConfirmModal({
              title: t("confirmBulkRemoveTitle").replace("{n}", String(ids.size)),
              desc: t("confirmBulkRemoveDesc"),
              actionLabel: t("bulkRemove"),
              danger: true,
              onConfirm: () => {
                setField((cur) => {
                  const next = (cur.providers ?? []).filter((p) => !ids.has(p.provider));
                  return { ...cur, providers: next };
                });
                setSelected(/* @__PURE__ */ new Set());
              }
            });
          }, { disabled: selected.size === 0, className: "krot-btn-danger" })
        ),
        h("div", { className: "krot-keys" }, providerRows),
        h(
          "div",
          { className: "krot-foot", style: { marginTop: "10px" } },
          btn(t("addProvider"), addProvider, { primary: false }),
          btn("⚡ " + (testMatrixRunning ? t("testingMatrix") : t("testAllKeys")), runTestMatrix, { disabled: testMatrixRunning || totalKeysCount === 0 }),
          noProviders
        ),
        h(UpdaterSection, { t })
      );
      const failoverSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "⚡ " + t("codesTitle")),
          h("span", { className: "krot-badge krot-badge-warn" }, selectedCodes.size + " " + t("activeBadge"))
        ),
        h("div", { className: "krot-section-desc" }, t("sectionFailoverDesc")),
        h("div", { className: "krot-codes" }, codeList.map((code) => h(
          "label",
          { key: code, className: "krot-code" },
          h("input", {
            type: "checkbox",
            checked: selectedCodes.has(code),
            onChange: (e) => toggleCode(code, e.target.checked)
          }),
          code
        )))
      );
      const timingSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "⏱ " + t("sectionTiming"))
        ),
        h("div", { className: "krot-section-desc" }, t("sectionTimingDesc")),
        h(
          "div",
          { className: "krot-grid-2" },
          field(t("cooldown"), textInput(String(val.cooldownMs ?? 6e4), (v) => setField((cur) => ({ ...cur, cooldownMs: Number(v) || 0 })))),
          field(t("scheduleDays"), textInput(String(val.rotationScheduleDays ?? 0), (v) => setField((cur) => ({ ...cur, rotationScheduleDays: Number(v) || 0 }))))
        ),
        h(
          "div",
          { className: "krot-grid-2", style: { marginTop: "10px" } },
          field(t("rpmLimitLabel"), textInput(String(val.rpmLimit ?? 0), (v) => setField((cur) => ({ ...cur, rpmLimit: Number(v) || 0 })))),
          field(t("tpmLimitLabel"), textInput(String(val.tpmLimit ?? 0), (v) => setField((cur) => ({ ...cur, tpmLimit: Number(v) || 0 }))))
        ),
        h(
          "div",
          { className: "krot-grid-2", style: { marginTop: "10px" } },
          field(t("maxAttemptsLabel"), textInput(String(val.maxAttempts ?? 0), (v) => setField((cur) => ({ ...cur, maxAttempts: Number(v) || 0 })))),
          field(t("maxDurationLabel"), textInput(String(val.maxDurationMs ?? 0), (v) => setField((cur) => ({ ...cur, maxDurationMs: Number(v) || 0 }))))
        ),
        h(
          "div",
          { className: "krot-grid-3", style: { marginTop: "10px" } },
          field(t("routingStrategyLabel"), h("select", {
            className: "krot-in",
            value: val.routingStrategy ?? "round-robin",
            onChange: (e) => setField((cur) => ({ ...cur, routingStrategy: e.target.value }))
          }, [
            h("option", { key: "round-robin", value: "round-robin" }, t("routingStrategyRoundRobin")),
            h("option", { key: "least-loaded", value: "least-loaded" }, t("routingStrategyLeastLoaded")),
            h("option", { key: "lowest-latency", value: "lowest-latency" }, t("routingStrategyLowestLatency")),
            h("option", { key: "sticky", value: "sticky" }, t("routingStrategySticky"))
          ])),
          field(t("selfHealingLabel"), textInput(String(val.selfHealingIntervalMinutes ?? 30), (v) => setField((cur) => ({ ...cur, selfHealingIntervalMinutes: Number(v) || 0 })))),
          field(t("proactiveGuardLabel"), h("label", { style: { display: "flex", alignItems: "center", gap: "8px", height: "36px", cursor: "pointer" } }, [
            h("input", {
              key: "input",
              type: "checkbox",
              checked: val.proactiveRateLimitGuard ?? true,
              onChange: (e) => setField((cur) => ({ ...cur, proactiveRateLimitGuard: e.target.checked }))
            }),
            h("span", { key: "label", style: { fontSize: "13px", color: "var(--dsw-alias-label-secondary)" } }, t("proactiveGuardLabel"))
          ]))
        )
      );
      const configuredProviders = draft?.providers ?? state.value?.providers ?? [];
      const displaySection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "🖥️ " + t("sectionDisplayTitle"))
        ),
        h("div", { className: "krot-section-desc" }, t("sectionDisplayDesc")),
        h(
          "div",
          { style: { marginTop: "10px" } },
          h("label", { style: { display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer" } }, [
            h("input", {
              key: "input",
              type: "checkbox",
              style: { marginTop: "3px" },
              checked: val.showChatHeaderChip ?? true,
              onChange: (e) => setField((cur) => ({ ...cur, showChatHeaderChip: e.target.checked }))
            }),
            h("div", { key: "text", style: { display: "flex", flexDirection: "column", gap: "2px" } }, [
              h("span", { style: { fontSize: "13px", fontWeight: 600, color: "var(--dsw-alias-label-primary)" } }, t("showChatHeaderChipLabel")),
              h("span", { style: { fontSize: "12px", color: "var(--dsw-alias-label-secondary)", lineHeight: 1.4 } }, t("showChatHeaderChipDesc"))
            ])
          ])
        )
      );
      const simulatorSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" } },
          h(
            "div",
            null,
            h("span", { style: { fontWeight: 600, fontSize: "13px" } }, "🧪 " + t("simulatorTitle")),
            h("div", { className: "krot-hint", style: { fontSize: "11px", marginTop: "2px" } }, t("simulatorDesc"))
          )
        ),
        h(
          "div",
          { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "10px" } },
          h("select", {
            className: "krot-in",
            style: { width: "140px" },
            value: simProvider || (configuredProviders[0]?.provider || ""),
            onChange: (e) => setSimProvider(e.target.value)
          }, configuredProviders.map((p) => h("option", { key: p.provider, value: p.provider }, p.provider))),
          h("input", {
            type: "text",
            className: "krot-in",
            style: { width: "120px" },
            placeholder: t("simulatorSelectModel"),
            value: simModel,
            onChange: (e) => setSimModel(e.target.value)
          }),
          h(
            "select",
            {
              className: "krot-in",
              style: { width: "180px" },
              value: simScenario,
              onChange: (e) => setSimScenario(e.target.value)
            },
            h("option", { value: "success" }, t("simulatorEventSuccess")),
            h("option", { value: "rate_limit" }, t("simulatorEventRateLimit")),
            h("option", { value: "error_500" }, t("simulatorEventServer500"))
          ),
          btn(simRunning ? t("simulatorRunning") : t("simulatorRun"), runSimulator, {
            primary: true,
            disabled: simRunning
          })
        ),
        simError ? h("div", { className: "krot-warn", style: { marginTop: "8px", color: "var(--dsw-alias-state-error-primary)" } }, simError) : null,
        simResult ? h(
          "div",
          { style: { marginTop: "12px", background: "var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2))", padding: "10px", borderRadius: "6px" } },
          h("div", { style: { fontWeight: 600, fontSize: "12px", marginBottom: "6px" } }, t("simulatorResults") + ": " + (simResult.status || t("statusOk"))),
          h(
            "div",
            { style: { fontSize: "11px", display: "flex", flexDirection: "column", gap: "4px" } },
            Array.isArray(simResult.steps) ? simResult.steps.map(
              (st, idx) => h(
                "div",
                { key: idx, style: { display: "flex", gap: "8px", fontFamily: "monospace" } },
                h("span", { style: { color: "var(--dsw-alias-label-secondary)" } }, "[" + (idx + 1) + "]"),
                h("span", { style: { fontWeight: 500 } }, st.ref || "-"),
                h("span", { style: { color: st.status === "OK" ? "var(--dsw-alias-label-primary)" : "var(--dsw-alias-label-secondary)" } }, st.status),
                h("span", { style: { opacity: 0.8 } }, st.reason || st.error || "")
              )
            ) : null
          )
        ) : null
      );
      const drainSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "⏳ " + t("drainTitle")),
          h(
            "span",
            { className: "krot-badge " + (drainingKeys.length > 0 ? "krot-badge-warn" : "krot-badge-ok") },
            drainingKeys.length > 0 ? drainingKeys.length + " " + t("drainDraining") : t("drainEmpty")
          )
        ),
        h("div", { className: "krot-section-desc" }, t("drainDesc")),
        h(
          "div",
          { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "10px" } },
          h("input", {
            className: "krot-in",
            placeholder: t("drainKeyPlaceholder"),
            value: drainRefInput,
            onChange: (e) => setDrainRefInput(e.target.value),
            style: { maxWidth: "240px" }
          }),
          btn(t("drainStart"), () => startKeyDrain(drainRefInput), { primary: true, disabled: !drainRefInput.trim() }),
          btn(t("traceRefresh"), loadDrainStatus, { disabled: loadingDrain })
        ),
        drainActionError ? h("div", { className: "krot-warn", style: { marginTop: "8px" } }, "⚠ " + drainActionError) : null,
        drainingKeys.length > 0 ? h(
          "div",
          { style: { marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" } },
          drainingKeys.map((dk) => h(
            "div",
            { key: dk.ref, className: "krot-stat-box", style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 12px" } },
            h("span", { style: { fontWeight: 600 } }, dk.ref),
            h(
              "span",
              { className: "krot-badge " + (dk.canComplete ? "krot-badge-ok" : "krot-badge-warn") },
              dk.canComplete ? t("drainCanComplete") : t("drainActiveStreams") + ": " + dk.inFlight
            ),
            btn(t("drainCancel"), () => cancelKeyDrain(dk.ref), { danger: true })
          ))
        ) : null
      );
      const traceSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "🧭 " + t("traceTitle")),
          h("span", { className: "krot-badge krot-badge-ok" }, selectionTraces.length + " " + t("tracesBadge"))
        ),
        h("div", { className: "krot-section-desc" }, t("traceDesc")),
        h(
          "div",
          { style: { display: "flex", gap: "8px", alignItems: "center", marginTop: "10px" } },
          btn(loadingTraces ? "..." : t("traceRefresh"), loadTraces, { disabled: loadingTraces }),
          btn(t("traceClear"), clearTraces, { disabled: selectionTraces.length === 0 })
        ),
        tracesError ? h("div", { className: "krot-warn", style: { marginTop: "8px" } }, "⚠ " + tracesError) : null,
        selectionTraces.length > 0 ? h(
          "div",
          { style: { marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px", maxHeight: "280px", overflowY: "auto" } },
          selectionTraces.slice().reverse().map((tr) => h(
            "div",
            { key: tr.requestId, style: { border: "1px solid var(--dsw-alias-border-l2)", borderRadius: "6px", padding: "8px", fontSize: "11px" } },
            h(
              "div",
              { style: { display: "flex", justifyContent: "space-between", marginBottom: "4px" } },
              h("span", { style: { fontWeight: 600 } }, (tr.provider || "default") + (tr.model ? " / " + tr.model : "")),
              h("span", { className: "krot-badge " + (tr.outcome === "SUCCESS" ? "krot-badge-ok" : "krot-badge-bad") }, tr.outcome)
            ),
            h(
              "div",
              { style: { color: "var(--dsw-alias-label-secondary)", marginBottom: "4px" } },
              tr.selectedRef ? t("traceSelected") + ": " + tr.selectedRef : ""
            ),
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: "2px", paddingLeft: "8px", borderLeft: "2px solid var(--dsw-alias-border-l2)" } },
              (tr.steps || []).map((st, i) => h(
                "div",
                { key: i, style: { display: "flex", gap: "6px" } },
                h("span", { style: { color: st.decision === "SELECTED" ? "var(--dsw-alias-state-success-primary)" : st.decision === "SKIPPED" ? "var(--dsw-alias-label-tertiary)" : "var(--dsw-alias-state-error-primary)", fontWeight: 600 } }, st.decision),
                h("span", { style: { fontWeight: 600 } }, st.ref || "-"),
                h("span", { style: { color: "var(--dsw-alias-label-secondary)" } }, st.reasonCode ? "[" + st.reasonCode + "]" : ""),
                h("span", null, st.details || "")
              ))
            )
          ))
        ) : h("div", { className: "krot-hint", style: { marginTop: "8px" } }, t("traceEmpty"))
      );
      const backupSection = h(
        "div",
        { className: "krot-section-card" },
        h(
          "div",
          { className: "krot-section-title" },
          h("span", null, "💾 " + t("sectionBackup"))
        ),
        h("div", { className: "krot-section-desc" }, t("sectionBackupDesc")),
        exportModal ? h(
          "div",
          { className: "krot-box", style: { marginBottom: "12px", padding: "12px", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: "6px", background: "var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2))" } },
          h("div", { style: { fontWeight: 600, marginBottom: "8px" } }, "📥 " + t("exportConfig")),
          h(
            "label",
            { style: { display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer", marginBottom: "8px" } },
            h("input", { type: "checkbox", checked: exportMasked, onChange: (e) => setExportMasked(e.target.checked) }),
            t("exportSafe")
          ),
          h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" } },
            h("span", { style: { fontSize: "12px", color: "var(--dsw-alias-label-secondary)" } }, t("passphraseLabel")),
            h("input", {
              type: "password",
              className: "krot-in",
              value: exportPassphrase,
              onChange: (e) => setExportPassphrase(e.target.value),
              placeholder: t("passphrasePlaceholder"),
              style: { maxWidth: "360px" }
            })
          ),
          exportError ? h("div", { className: "krot-alert-bad", style: { marginBottom: "8px" } }, exportError) : null,
          h(
            "div",
            { style: { display: "flex", gap: "8px" } },
            btn("⬇️ " + t("exportConfig"), runExport, { primary: true }),
            btn(t("cancel"), () => setExportModal(false))
          )
        ) : null,
        importModal ? h(
          "div",
          { className: "krot-box", style: { marginBottom: "12px", padding: "12px", border: "1px solid var(--dsw-alias-border-l2)", borderRadius: "6px", background: "var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2))" } },
          h("div", { style: { fontWeight: 600, marginBottom: "8px" } }, "📤 " + t("importConfig")),
          h(
            "div",
            { style: { display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" } },
            h(
              "label",
              { className: "krot-btn", style: { cursor: "pointer", fontSize: "12px" } },
              "📁 " + t("chooseFileBtn"),
              h("input", {
                type: "file",
                accept: ".json",
                style: { display: "none" },
                onChange: (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    setImportText(String(ev.target?.result || ""));
                  };
                  reader.readAsText(file);
                }
              })
            ),
            h("span", { style: { fontSize: "12px", opacity: 0.7 } }, t("orPasteJsonBelow"))
          ),
          h("textarea", {
            className: "krot-in",
            rows: 6,
            value: importText,
            onChange: (e) => {
              setImportText(e.target.value);
              setImportPreview(null);
            },
            placeholder: t("jsonConfigPlaceholder"),
            style: { width: "100%", height: "auto", padding: "8px 12px", fontFamily: "monospace", fontSize: "11px", marginBottom: "8px" }
          }),
          h(
            "div",
            { style: { display: "flex", gap: "16px", alignItems: "center", marginBottom: "8px" } },
            h(
              "label",
              { style: { display: "flex", alignItems: "center", gap: "4px", fontSize: "12px" } },
              h("input", { type: "radio", name: "importMode", checked: importMode === "merge", onChange: () => setImportMode("merge") }),
              t("importMerge")
            ),
            h(
              "label",
              { style: { display: "flex", alignItems: "center", gap: "4px", fontSize: "12px" } },
              h("input", { type: "radio", name: "importMode", checked: importMode === "replace", onChange: () => setImportMode("replace") }),
              t("importReplace")
            )
          ),
          h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" } },
            h("span", { style: { fontSize: "12px", color: "var(--dsw-alias-label-secondary)" } }, t("passphraseLabel")),
            h("input", {
              type: "password",
              className: "krot-in",
              value: importPassphrase,
              onChange: (e) => setImportPassphrase(e.target.value),
              placeholder: t("passphrasePlaceholder"),
              style: { maxWidth: "360px" }
            })
          ),
          importError ? h("div", { className: "krot-alert-bad", style: { marginBottom: "8px" } }, importError) : null,
          importPreview ? h(
            "div",
            { className: "krot-alert-ok", style: { marginBottom: "8px", fontSize: "12px" } },
            t("previewSummary").replace("{created}", String(importPreview.createdProviders?.length || 0)).replace("{updated}", String(importPreview.updatedProviders?.length || 0)).replace("{keys}", String(importPreview.totalKeys || 0)).replace("{added}", String(importPreview.keysAdded || 0))
          ) : null,
          h(
            "div",
            { style: { display: "flex", gap: "8px" } },
            btn("🔍 " + t("importPreview"), runImportPreview, { disabled: !importText.trim() || importRunning }),
            btn("✅ " + t("importApply"), runImportApply, { primary: true, disabled: !importText.trim() || importRunning }),
            btn(t("cancel"), () => {
              setImportModal(false);
              setImportPreview(null);
            })
          )
        ) : null,
        h(
          "div",
          { className: "krot-row", style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
          btn("📥 " + t("exportConfig"), () => {
            setExportModal((v) => !v);
            setImportModal(false);
          }, { primary: exportModal }),
          btn("📤 " + t("importConfig"), () => {
            setImportModal((v) => !v);
            setExportModal(false);
          }, { primary: importModal }),
          btn(t("exportPools"), () => {
            const data = JSON.stringify(val.providers ?? [], null, 2);
            const blob = new Blob([data], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "pools.json";
            a.click();
            URL.revokeObjectURL(url);
          }, {}),
          h("label", { className: "krot-btn", style: { cursor: "pointer" } }, t("importPools"), h("input", { type: "file", accept: ".json", style: { display: "none" }, onChange: (e) => {
            const file = e.target.files[0];
            e.target.value = "";
            readImport(file, (imported) => {
              validatePoolDraft(imported);
              setField((cur) => {
                const map = new Map((cur.providers ?? []).map((p) => [p.provider, p]));
                for (const p of imported) map.set(p.provider, p);
                return { ...cur, providers: [...map.values()] };
              }, true);
            });
          } })),
          btn(t("snapshotExport"), () => {
            fetch("/dsh-key-rotation/snapshot", { headers: { accept: "application/json" }, signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0 }).then((r) => r.json()).then((data) => {
              const blob = new Blob([JSON.stringify(data.snapshot ?? {}, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "dsh-key-rotation-snapshot.json";
              a.click();
              URL.revokeObjectURL(url);
            }).catch((e) => setSecretError(String(e?.message ?? e)));
          }, {}),
          h("label", { className: "krot-btn", style: { cursor: "pointer" } }, t("snapshotImport"), h("input", { type: "file", accept: ".json", style: { display: "none" }, onChange: (e) => {
            const file = e.target.files[0];
            e.target.value = "";
            readImport(file, (imported) => {
              const snap = imported?.snapshot ?? imported;
              if (!snap || typeof snap !== "object" || Array.isArray(snap)) throw new Error("Expected a settings snapshot");
              if (Object.prototype.hasOwnProperty.call(snap, "providers")) validatePoolDraft(snap.providers);
              const patch = { ...snap };
              if (!patch.webhookActionToken) delete patch.webhookActionToken;
              setField((cur) => ({ ...cur, ...patch }), true);
            });
          } }))
        ),
        h("p", { className: "krot-hint", style: { marginTop: "4px" } }, t("keyHint"))
      );
      const alerts = [
        secretError ? h("div", { key: "se", className: "krot-alert-bad" }, secretError) : null,
        state.error ? h("div", { key: "st", role: "alert", className: "krot-alert-bad" }, state.error) : null,
        undo ? h(
          "div",
          { key: "un", className: "krot-alert-ok" },
          h("span", null, undo.type === "provider" ? t("undoProvider") : t("undoKey")),
          btn(t("undo"), doUndo, { className: "krot-btn-sm" })
        ) : null
      ].filter(Boolean);
      const confirmModalEl = confirmModal ? h(
        "div",
        {
          className: "krot-modal-backdrop",
          onClick: () => setConfirmModal(null)
        },
        h(
          "div",
          {
            className: "krot-modal-card",
            ref: modalCardRef,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "krot-modal-title",
            "aria-describedby": "krot-modal-desc",
            onClick: (e) => e.stopPropagation()
          },
          h("div", { className: "krot-modal-title", id: "krot-modal-title" }, confirmModal.title),
          h("div", { className: "krot-modal-desc", id: "krot-modal-desc" }, confirmModal.desc),
          h(
            "div",
            { className: "krot-modal-actions" },
            btn(t("cancel"), () => setConfirmModal(null), { "data-krot-modal-cancel": "1" }),
            btn(confirmModal.actionLabel || t("confirm"), () => {
              const fn = confirmModal.onConfirm;
              setConfirmModal(null);
              if (fn) fn();
            }, { primary: !confirmModal.danger, className: confirmModal.danger ? "krot-btn-danger" : void 0 })
          )
        )
      ) : null;
      const headerSection = h(
        "div",
        { className: "krot-header" },
        h(
          "div",
          { className: "krot-page-title" },
          "🔄 " + t("header.title"),
          h(
            "span",
            { className: "krot-badge " + (totalPoolsCount > 0 ? "krot-badge-ok" : "krot-badge-warn") },
            totalPoolsCount > 0 ? totalPoolsCount + " " + t("header.pools_badge") : t("noActivePools")
          ),
          h(
            "span",
            { className: "krot-badge " + (totalKeysCount > 0 ? "krot-badge-ok" : "krot-badge-warn") },
            totalKeysCount + " " + t("header.keys_badge")
          ),
          h(
            "span",
            { className: "krot-badge " + (healthyKeysCount === totalKeysCount && totalKeysCount > 0 ? "krot-badge-ok" : "krot-badge-warn") },
            healthyKeysCount + "/" + totalKeysCount + " " + t("keyReady")
          )
        ),
        h("div", { className: "krot-page-sub" }, t("header.sub"))
      );
      const discoveryBanner = discoveredKeys.length > 0 || autoImportMsg ? h(
        "div",
        {
          className: "krot-section-card",
          style: {
            background: "var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2))",
            border: "1px solid var(--dsw-alias-border-l2)",
            marginBottom: "12px",
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "8px"
          }
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
          h(
            "div",
            null,
            h("span", { style: { fontWeight: 600, fontSize: "13px" } }, t("discoverBannerTitle")),
            h(
              "div",
              { className: "krot-hint", style: { fontSize: "11px", marginTop: "2px" } },
              autoImportMsg || t("discoverBannerDesc").replace("{n}", String(discoveredKeys.length))
            )
          ),
          discoveredKeys.length > 0 ? btn(autoImporting ? t("autoImporting") : t("autoImportBtn"), runAutoImport, {
            primary: true,
            disabled: autoImporting
          }) : null
        ),
        discoveredKeys.length > 0 ? h(
          "div",
          { style: { display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" } },
          discoveredKeys.slice(0, 10).map((d) => h("span", {
            key: d.ref,
            className: "krot-badge",
            style: { fontSize: "10px", background: "var(--dsw-alias-bg-layer-3)" }
          }, `${d.provider}: ${d.ref} ${d.keyTail ? "(" + d.keyTail + ")" : ""}`))
        ) : null
      ) : null;
      const testMatrixDialog = testMatrixModal ? h(
        "div",
        {
          className: "krot-modal-backdrop",
          onClick: () => setTestMatrixModal(false)
        },
        h(
          "div",
          {
            className: "krot-modal-card",
            ref: matrixModalCardRef,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "krot-matrix-title",
            onClick: (e) => e.stopPropagation(),
            style: {
              maxWidth: "560px",
              width: "90vw",
              maxHeight: "80vh",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }
          },
          h(
            "div",
            { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
            h("span", { id: "krot-matrix-title", style: { fontWeight: 600, fontSize: "15px" } }, t("matrixModalTitle")),
            btn("✕", () => setTestMatrixModal(false), { className: "krot-btn-sub", "aria-label": t("modalClose") })
          ),
          h("div", { className: "krot-hint", style: { fontSize: "12px" } }, t("matrixModalDesc")),
          testMatrixRunning ? h("div", { style: { textAlign: "center", padding: "20px" } }, t("testingMatrix")) : null,
          testMatrixResults ? h(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: "10px", overflowY: "auto", maxHeight: "50vh" } },
            h(
              "div",
              { style: { fontWeight: 600, fontSize: "13px" } },
              t("matrixSummary").replace("{healthy}", String(testMatrixResults.healthy)).replace("{total}", String(testMatrixResults.total))
            ),
            h(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: "6px" } },
              (testMatrixResults.results || []).map((r, i) => h(
                "div",
                {
                  key: i,
                  style: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 10px",
                    borderRadius: "6px",
                    background: "var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2))",
                    fontSize: "12px"
                  }
                },
                h(
                  "div",
                  { style: { display: "flex", gap: "8px", alignItems: "center" } },
                  h("span", { style: { fontWeight: 500 } }, r.provider),
                  h("span", { style: { fontFamily: "monospace" } }, r.ref),
                  r.keyTail ? h("span", { style: { color: "var(--dsw-alias-label-secondary)", fontSize: "11px" } }, `(${r.keyTail})`) : null
                ),
                h(
                  "div",
                  { style: { display: "flex", gap: "8px", alignItems: "center" } },
                  h("span", { style: { color: "var(--dsw-alias-label-secondary)" } }, `${r.latencyMs || 0}ms`),
                  h("span", {
                    className: "krot-badge " + (r.ok ? "krot-badge-ok" : "krot-badge-bad")
                  }, r.ok ? t("statusOk") : r.code || t("statusFail"))
                )
              ))
            )
          ) : null,
          h(
            "div",
            { style: { display: "flex", justifyContent: "flex-end", marginTop: "8px" } },
            btn(t("matrixClose"), () => setTestMatrixModal(false), { primary: true })
          )
        )
      ) : null;
      return h(
        "div",
        { className: "krot", "aria-busy": saving || importing },
        confirmModalEl,
        testMatrixDialog,
        headerSection,
        statsSection,
        discoveryBanner,
        h(
          "fieldset",
          {
            disabled: saving || importing || !state.writable,
            style: { border: 0, padding: 0, margin: 0, minWidth: 0, display: "flex", flexDirection: "column", gap: "14px" }
          },
          displaySection,
          poolsSection,
          failoverSection,
          timingSection,
          drainSection,
          traceSection,
          backupSection,
          simulatorSection
        ),
        alerts.length > 0 ? h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } }, alerts) : null,
        h(
          "div",
          { className: "krot-foot", style: { marginTop: "6px", paddingTop: "14px", borderTop: "1px solid var(--dsw-alias-border-l2)" } },
          btn(t("save"), save, { primary: true, disabled: saving || importing || !state.writable || !draft }),
          btn(t("discard"), () => {
            if (saveInFlightRef.current || importRef.current) return;
            clearDraft();
            setSecretError("");
            void load();
          }, { disabled: saving || importing }),
          saving || importing ? h("span", { className: "krot-hint" }, t(saving ? "saving" : "loading")) : null,
          !state.writable ? h("span", { className: "krot-hint" }, t("readOnly")) : null,
          h("a", { href: "https://github.com/GooDAnDReaDY/dsh-key-rotation", target: "_blank", rel: "noopener noreferrer", className: "krot-btn krot-btn-sm", style: { marginLeft: "auto", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "4px" } }, t("starCta"))
        )
      );
    }
    function KeyRotationHeaderChip(props) {
      const t = resolveT(props);
      const [snap, setSnap] = React.useState(null);
      const [open, setOpen] = React.useState(false);
      const [, setTick] = React.useState(0);
      const [busy, setBusy] = React.useState(false);
      const ref = React.useRef(null);
      const getCachedVisibility = () => {
        return bestEffort("header-chip.storage.get", () => {
          if (typeof localStorage !== "undefined") {
            const cached = localStorage.getItem("dsh_krot_show_header_chip");
            if (cached === "false") return false;
            if (cached === "true") return true;
          }
          return true;
        }) ?? true;
      };
      const syncCache = (v) => {
        bestEffort("header-chip.storage.set", () => {
          if (typeof localStorage !== "undefined" && typeof v === "boolean") {
            localStorage.setItem("dsh_krot_show_header_chip", String(v));
          }
        });
      };
      const load = () => {
        if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
        fetch("/dsh-key-rotation/health", {
          headers: { accept: "application/json" },
          credentials: "same-origin",
          signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8e3) : void 0
        }).then((r) => r.ok ? r.json() : null).then((d) => {
          if (d) {
            setSnap(d);
            if (typeof d.showChatHeaderChip === "boolean") syncCache(d.showChatHeaderChip);
          }
        }).catch((e) => {
          console.debug("[dsh-key-rotation] suppressed", e);
        });
      };
      React.useEffect(() => {
        load();
        const id = setInterval(load, 5e3);
        const onVis = () => {
          if (typeof document !== "undefined" && document.visibilityState === "visible") load();
        };
        if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVis);
        return () => {
          clearInterval(id);
          if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVis);
        };
      }, []);
      React.useEffect(() => {
        const source = props?.settingsSource;
        if (!source) return;
        let unsubService = null;
        const syncServiceSub = () => {
          if (unsubService) {
            unsubService();
            unsubService = null;
          }
          const service = source.getSnapshot?.()?.service;
          if (service && typeof service.subscribe === "function") {
            unsubService = service.subscribe(() => {
              const curVal = source.getSnapshot?.()?.service?.getSnapshot?.()?.value;
              if (curVal && typeof curVal.showChatHeaderChip === "boolean") {
                syncCache(curVal.showChatHeaderChip);
              }
              setTick((c) => c + 1);
            });
          }
          setTick((c) => c + 1);
        };
        syncServiceSub();
        const unsubSource = typeof source.subscribe === "function" ? source.subscribe(syncServiceSub) : null;
        return () => {
          if (unsubService) unsubService();
          if (unsubSource) unsubSource();
        };
      }, [props?.settingsSource]);
      React.useEffect(() => {
        if (!open) return;
        const onDocClick = (e) => {
          if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            setOpen(false);
          }
        };
        document.addEventListener("click", onDocClick);
        document.addEventListener("keydown", onKey, true);
        return () => {
          document.removeEventListener("click", onDocClick);
          document.removeEventListener("keydown", onKey, true);
        };
      }, [open]);
      const runAction = (action, provider, keyRef) => {
        setBusy(true);
        fetch("/dsh-key-rotation/quick-action", {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ action, provider, ref: keyRef }),
          credentials: "same-origin",
          signal: typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(5e3) : void 0
        }).then((r) => r.json()).then(() => {
          load();
        }).catch((err) => {
          console.debug("[dsh-key-rotation] suppressed", err);
        }).finally(() => {
          setBusy(false);
        });
      };
      let settingsVal = null;
      try {
        const sSnap = props?.settingsSource?.getSnapshot?.()?.service?.getSnapshot?.();
        settingsVal = sSnap?.value;
        if (settingsVal && typeof settingsVal.showChatHeaderChip === "boolean") {
          syncCache(settingsVal.showChatHeaderChip);
        }
      } catch (e) {
        console.debug("[dsh-key-rotation] suppressed", e);
      }
      if (settingsVal && settingsVal.showChatHeaderChip === false) return null;
      if (snap && snap.showChatHeaderChip === false) return null;
      if (!settingsVal && !snap && getCachedVisibility() === false) return null;
      const poolsObj = snap && snap.pools || {};
      const poolEntries = Object.entries(poolsObj);
      const total = poolEntries.reduce((a, [, p]) => a + (p.total || 0), 0);
      const healthy = poolEntries.reduce((a, [, p]) => a + (p.healthy || 0), 0);
      const anyExhausted = poolEntries.some(([, p]) => p.exhausted);
      const color = !poolEntries.length ? "var(--dsw-alias-label-tertiary)" : anyExhausted ? "var(--dsw-alias-state-error-primary)" : healthy < total ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-state-success-primary)";
      const label = poolEntries.length ? `${healthy}/${total} rot` : "rot";
      return /* @__PURE__ */ React.createElement("div", { ref, style: { position: "relative", display: "inline-flex" } }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "krot-header-chip",
          title: t("title"),
          "aria-haspopup": "true",
          "aria-expanded": open,
          onClick: () => setOpen((v) => !v)
        },
        /* @__PURE__ */ React.createElement("span", { style: { width: "8px", height: "8px", borderRadius: "50%", background: color, flex: "none", boxShadow: `0 0 6px ${color}` } }),
        label,
        /* @__PURE__ */ React.createElement("span", { className: "krot-card-chevron" + (open ? " krot-card-chevron-open" : ""), "aria-hidden": "true" }, ChevronIcon ? /* @__PURE__ */ React.createElement(ChevronIcon, { size: 12, style: { display: "block", width: 12, height: 12 } }) : /* @__PURE__ */ React.createElement("svg", { width: "12", height: "12", viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: "1.5", style: { display: "block" } }, /* @__PURE__ */ React.createElement("path", { d: "M3.5 5.25L7 8.75L10.5 5.25" })))
      ), open ? /* @__PURE__ */ React.createElement("div", { className: "krot-popover", role: "dialog", "aria-label": t("headerPoolsTitle"), style: { minWidth: "260px" } }, /* @__PURE__ */ React.createElement("div", { className: "krot-pop-title", style: { display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", null, t("headerPoolsTitle")), busy ? /* @__PURE__ */ React.createElement("span", { style: { fontSize: "11px", opacity: 0.7 } }, "...") : null), !poolEntries.length ? /* @__PURE__ */ React.createElement("div", { style: { fontSize: "12px", color: "var(--dsw-alias-label-tertiary)" } }, t("noActivePools")) : null, poolEntries.map(([name, p]) => {
        const c = p.exhausted ? "var(--dsw-alias-state-error-primary)" : p.healthy < p.total ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-state-success-primary)";
        const provName = p.providerName || name;
        const activeTail = p.lastUsedTail;
        const pinnedTail = p.pinnedTail;
        const isPinned = Boolean(p.pinnedRef);
        const keysList = Array.isArray(p.keys) ? p.keys : [];
        const cacheHits = p.promptCacheHits || 0;
        return /* @__PURE__ */ React.createElement("div", { key: name, className: "krot-pop-row", style: { display: "flex", flexDirection: "column", gap: "5px", padding: "8px 0", borderBottom: "1px solid var(--dsw-alias-border-l2)" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("div", { className: "krot-pop-name", style: { display: "flex", alignItems: "center", gap: "6px" } }, /* @__PURE__ */ React.createElement("span", { style: { width: "7px", height: "7px", borderRadius: "50%", background: c, flex: "none" } }), /* @__PURE__ */ React.createElement("strong", { style: { fontSize: "12px" } }, name)), /* @__PURE__ */ React.createElement("div", { className: "krot-pop-count", style: { color: c, fontWeight: 600, fontSize: "11px" } }, `${p.healthy}/${p.total}`)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "11px", color: "var(--dsw-alias-label-tertiary)" } }, /* @__PURE__ */ React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: "4px" } }, /* @__PURE__ */ React.createElement("span", null, isPinned ? "📌" : "⚡"), /* @__PURE__ */ React.createElement("span", { style: { fontFamily: "monospace" } }, isPinned ? pinnedTail ? `...${pinnedTail} (${t("pinnedBadge")})` : p.pinnedRef : activeTail ? `...${activeTail}` : t("headerChipAuto"))), cacheHits > 0 ? /* @__PURE__ */ React.createElement("span", { style: { fontSize: "10px", padding: "1px 4px", borderRadius: "3px", background: "var(--dsw-alias-bg-layer-2)", color: "var(--dsw-alias-state-success-primary)" }, title: t("promptCacheHitsTip") }, `⚡ ${cacheHits}`) : null), keysList.length > 1 ? /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" } }, /* @__PURE__ */ React.createElement(
          "select",
          {
            disabled: busy,
            value: p.pinnedRef || "",
            onChange: (e) => runAction("pin", provName, e.target.value),
            title: t("quickPinTitle"),
            style: {
              width: "100%",
              fontSize: "11px",
              padding: "3px 6px",
              borderRadius: "4px",
              border: "1px solid var(--dsw-alias-border-l2)",
              background: "var(--dsw-alias-bg-layer-2)",
              color: "inherit",
              fontFamily: "inherit",
              cursor: "pointer"
            }
          },
          /* @__PURE__ */ React.createElement("option", { value: "" }, `🔀 ${t("quickAuto")}`),
          keysList.map((k) => {
            const marker = k.pinned ? "📌 " : k.active ? "▶ " : "";
            const status = k.paused ? ` [${t("keyPaused")}]` : k.cooling ? ` [${t("statusCoolingTag")}]` : "";
            return /* @__PURE__ */ React.createElement("option", { key: k.ref, value: k.ref }, `${marker}...${k.tail || k.ref.slice(-4)}${status}`);
          })
        )) : null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: "4px", marginTop: "3px" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            disabled: busy,
            onClick: (e) => {
              e.stopPropagation();
              runAction("skip", provName, p.lastUsed);
            },
            title: t("quickSkipTitle"),
            style: { flex: 1, padding: "2px 6px", fontSize: "11px", borderRadius: "4px", border: "1px solid var(--dsw-alias-border-l2)", background: "transparent", cursor: "pointer", color: "inherit" }
          },
          `⏭️ ${t("quickSkip")}`
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            disabled: busy,
            onClick: (e) => {
              e.stopPropagation();
              runAction("reset", provName, p.lastUsed);
            },
            title: t("quickResetTitle"),
            style: { flex: 1, padding: "2px 6px", fontSize: "11px", borderRadius: "4px", border: "1px solid var(--dsw-alias-border-l2)", background: "transparent", cursor: "pointer", color: "inherit" }
          },
          `🔄 ${t("quickReset")}`
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            disabled: busy || !p.lastUsed,
            onClick: (e) => {
              e.stopPropagation();
              runAction("pause", provName, p.lastUsed);
            },
            title: t("quickPauseTitle"),
            style: { flex: 1, padding: "2px 6px", fontSize: "11px", borderRadius: "4px", border: "1px solid var(--dsw-alias-border-l2)", background: "transparent", cursor: "pointer", color: "inherit" }
          },
          `⏸️ ${t("quickPause")}`
        )));
      })) : null);
    }
    function apply(ctx) {
      const settingsSource = createSettingsSource(ctx);
      ctx.effect(() => ctx.locale.register(NS, { en, zh }), "dsh-key-rotation: dictionaries");
      ctx.effect(() => {
        if (!ctx.slots) return;
        try {
          ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register(
            { name: "conversation.session.header.utilities", id: "dsh-key-rotation-header-chip", order: 6, locale: NS, inject: () => ({ ctx, settingsSource }) },
            KeyRotationHeaderChip
          ));
        } catch (err) {
          if (err) {
          }
        }
      }, "dsh-key-rotation: header chip");
      function useLocale() {
        return useActiveLocale(ctx);
      }
      function KeyRotationCard(props) {
        const locale = useLocale();
        const t = resolveT(props);
        const page = !!(props && props.view === "page");
        const [open, setOpen] = React.useState(!!page);
        if (props && props.view === "summary") {
          return h("span", { className: "krot-card-description" }, t("subtitle"));
        }
        return h(
          page ? "div" : "div",
          { className: page ? "krot-page" : "krot-card" + (open ? " krot-card-open" : "") },
          h(
            "button",
            { type: "button", className: "krot-card-header", style: page ? { display: "none" } : void 0, "aria-expanded": page ? true : open, onClick: () => setOpen((v) => !v) },
            h(
              "span",
              { className: "krot-card-head-text" },
              h("span", { className: "krot-card-name" }, t("title")),
              h("span", { className: "krot-card-description" }, t("subtitle"))
            ),
            h(
              "span",
              { className: "krot-card-chevron" + (open ? " krot-card-chevron-open" : ""), "aria-hidden": "true" },
              ChevronIcon ? h(ChevronIcon, { size: 14, style: { display: "block", width: 14, height: 14 } }) : h(
                "svg",
                { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: 1.5, style: { display: "block" } },
                h("path", { d: "M3.5 5.25L7 8.75L10.5 5.25" })
              )
            )
          ),
          page || open ? h("div", { className: "krot-card-body" }, h(KeyRotationErrorBoundary, null, h(KeyRotationSection, { ...props, locale }))) : null
        );
      }
      for (const [name, key] of [
        ["plugins.bundle.config", PKG],
        ["plugins.row.config", ROW_CONFIG_KEY],
        ["settings.plugin.item", NS]
      ]) {
        try {
          ctx.slots.inject(name, () => ctx.slots.register(
            { name, key, locale: NS, inject: () => ({ ctx, settingsSource }) },
            KeyRotationCard
          ));
        } catch (error) {
          bestEffort("slots.register.log", () => {
            console.error("[dsh-key-rotation] settings seat unavailable", name, error);
          });
        }
      }
    }
    module.exports = { apply, inject: ["slots", "locale"] };
    if (typeof globalThis !== "undefined") {
      globalThis.__dshKeyRotationClientInternals = {
        quotaMapOf,
        withQuotas,
        modelEntriesOf,
        isValidModelId,
        formatCountdown,
        validatePoolDraft
      };
    }
    return module.exports;
  }
});
