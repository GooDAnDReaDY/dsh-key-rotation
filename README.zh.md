# 📦 @goodandready/dsh-key-rotation

<div align="center">

<h3>适用于 DeepSeek Harness 的企业级无感 API 密钥轮换、预判限流与跨提供商故障转移引擎</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/@goodandready/dsh-key-rotation"><img src="https://img.shields.io/npm/v/@goodandready/dsh-key-rotation.svg?style=for-the-badge&color=6366f1&labelColor=1e1b4b" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/GooDAnDReaDY/dsh-key-rotation.svg?style=for-the-badge&color=10b981&labelColor=064e3b" alt="license"></a>
  <a href="https://github.com/topics/dsh-plugin"><img src="https://img.shields.io/badge/DSH-Plugin-8b5cf6.svg?style=for-the-badge&labelColor=2e1065" alt="DSH Plugin"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-18%2B-f59e0b.svg?style=for-the-badge&labelColor=451a03" alt="Node version"></a>
</p>

<!-- 展厅链接 -->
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
      ⭐ <strong>如果您喜欢这个插件，请在 GitHub 上为它点亮 Star</strong> — 这能让我知道插件对您有用，并鼓励我继续开发和维护它。
      <br><br>
      🐛 <strong>如果您发现 Bug 或希望增加功能</strong>，请使用任意语言在 GitHub 上提交 Issue — 我会评估您的建议，并在后续版本中实现有价值的改进。
    </td>
  </tr>
</table>

</div>

---

## ⚡ 概述与核心痛点

### 🚀 v0.8.67 新特性
- **📥 密钥池完整配置导入与导出 (#504)**: 支持脱敏导出安全分享、AES-256-GCM 密码加密完整备份、导入差异预览 (Diff Preview) 以及合并/全量替换模式。
- **⚡ 聊天头部快捷键操作 (#499)**: 直接在对话工具栏气泡中管理密钥 — 快速跳过当前密钥 (Skip)、一键重置冷却与断路器 (Reset)、暂停故障密钥 (Pause)。

### 🚀 v0.8.66 新特性
- **⏳ 基于限流响应头的动态重置调度器 (#498)**: 解析上游 `retry-after` 与 `x-ratelimit-reset-*` 响应头，设定精确冷却时间（+250ms抖动保护），并通过独立 unref 定时器在窗口重置瞬间立刻唤醒可用密钥，无需等待30秒周期性轮询。
- **💰 上游余额与信用额度巡检 (#495)**: 支持 DeepSeek、SiliconFlow、OpenRouter、OpenAI 实时余额查询 (`/dsh-key-rotation/balance`)，零余额前置软暂停 (`EMPTY_BALANCE_PAUSED`)，持久化余额状态以及 WebUI 密钥卡片实时余额标签 (`💰 15.50 CNY`)。

### 🚀 v0.8.65 新特性
- **⚡ 流量平滑微队列 (Traffic Smoothing Micro-Queue) (#496)**: 漏桶微队列平滑多智能体调用中的毫秒级突发并发，避免触发不必要的429限流与冷却流转。队列等待超限时自动轮转至池中下一个候选密钥。
- **📊 动态上游限制检测与预设规则 (#503)**: 自动提取上游响应头中的限流数据 (`x-ratelimit-*`, `anthropic-ratelimit-*`, `retry-after`)，并在前端展示实时配额状态；支持一键应用 DeepSeek、Groq、Anthropic、OpenAI、Gemini 等官方规范预设限制。

### 🚀 v0.8.11 新特性（一键更新与质量门禁）

- **设置卡片中的插件更新器**：查看当前/最新版本并一键安装（#307）。
- **bestEffort 替代空 catch**：非关键副作用在 debug 级别记录，不再被静默吞掉（#315）.
- **客户端颜色仅使用主题变量**，并清理 production-path 测试（#311、#314）。
- **发布集不再包含代理专用文件**（#308）。

### 🚀 v0.8.10 版本新特性（流并发加固与状态自动修剪）
- **杜绝并发计数泄漏**：在 `try ... finally` 中强制释放流并发占用，防止在正常完成或客户端中断时密钥被永久锁定。
- **探测抗网络抖动重试**：在 `probeModels` 中遇到套接字网络临时错误时自动重试一次，避免密钥被误判损坏。
- **内存与过期状态自动清理**：在定期清理周期中自动清除已删除密钥的内部映射记录。

### 🚀 v0.8.9 版本新特性（智能路由与界面升级）
- **前瞻性限流防护 (Proactive Rate-Limit Guard)**：根据 `x-ratelimit-remaining-*` 和 `Retry-After` 响应头在触发 429 错误前自动预冷密钥。
- **自愈恢复 (Self-Healing / Auto-Unbreak)**：通过免费的 `/models` 接口进行定期后台探测，自动恢复处于 `broken` 状态的密钥，无需消耗聊天代币。
- **延迟感知路由 (Latency-Aware Routing)**：可选路由策略：`round-robin`（轮询）、`least-loaded`（并发负载最低）与 `lowest-latency`（p95 延迟最低）。
- **`dsh-clinebot` 风格界面升级**：支持带进度提示的批量“测试所有密钥”（Test All Keys）、实时事件流折叠抽屉（Live Event Stream）及配额重置倒计时徽标。
- **原生中英文双语支持**：内置英文（`en`）与中文（`zh`）用户界面词典。

### 🛠️ v0.8.0 版本新特性（稳定性）
- **🔌 熔断器**：连续失败后快速失败（`CIRCUIT_OPEN`），半开探测自动恢复。
- **🕒 单调时钟**：冷却/熔断使用进程单调时间，NTP 校时不会颠倒剩余时间。
- **📮 非阻塞 Webhook**：有界队列 + backoff，轮换不等待 HTTP。
- **🧱 原子写文件**：损坏 JSON 不会覆盖既有状态。
- **🧹 克隆路由 GC**：清理孤儿自动路由。
- **🧭 错误分类**：408/425/429/5xx、套接字与 gRPC 的 switch/surface/soft。
- **📡 Status**：提供商 `circuit` + `meta`。
- **🧪 Smoke**：429 → 切换密钥 → 成功。

### 🛠️ v0.7.33 版本新特性 (稳定性与问题修复)
- **🔍 修复密钥探测 BaseURL 解析**：`resolveBaseUrl` 现已支持从密钥 ref 反查归属提供商池，恢复在线模型连通性探测。
- **🛡️ 防御级联无限递归**：在跨提供商故障转移中增加递归深度防护，彻底杜绝循环级联导致的堆栈溢出。
- **🕒 纠正 PST 太平洋时间配额重置**：修复 UTC-8 时区偏移符号，确保日配额在太平洋时间午夜准时重置。
- **🧹 定时器生命周期自动回收**：将金丝雀探测与自愈定时器纳入 Cordis 效应生命周期，消除热重载遗留孤儿定时器。
- **⚡ 负载均衡超时锁自动释放**：`pickLeastLoaded` 算法现已检测过期连接锁，确保最小连接调度不发生偏移。
- **🌐 完整中文界面本地化**：为 React 设置面板补充全部 `zh` 语言包，实现标准的三语（英/俄/中）无缝对齐。

### 🚀 v0.7.31 版本新特性
- **⚡ O(1) 令牌桶累加器**：将速率限制计算升级为 O(1) 时间复杂度与零内存分配，并支持响应头自适应同步。
- **🛡️ 软/硬故障分级退避**：区分临时网络抖动（502/503/超时获得 10 秒平缓冷却）与硬性配额超限（指数退避倍增）。
- **⏳ 惩罚衰减（Penalty Decay）**：持续稳定运行的密钥每小时自动平减一次失败惩罚系数。
- **🎲 冷却抖动（Jitter）**：为解锁时间添加 ±12.5% 随机离散度，彻底消除上游惊群效应。
- **🎯 定向金丝雀探测**：支持针对具体目标模型进行轻量级单 Token 连通性探测。
- **📊 TTFT 百分位数（p50 / p95 / p99）**：在高精健康度指标中计算首字延迟百分位数。
- **🔔 Webhook 警报聚合摘要**：在 5 秒窗口内将突发告警合并为单一结构化事件摘要，支持 Telegram/Discord/Slack。
- **🧹 30 天用量压缩**：自动清理超过 30 天的历史统计数据，保障长期运行内存上限。
- **✨ 乐观 UI 与快速筛选标签**：一键重置即时生效，密钥列表新增 `全部`、`就绪`、`冷却中`、`故障` 状态筛选胶囊。

在高吞吐量自主智能体运行、多子智能体并行执行与多轮工具调用场景下，API 极易触发上游服务商的速率限制（HTTP 429 Too Many Requests、RPM/TPM 耗尽、每日配额限制或网络抖动）。在原生的 DeepSeek Harness 中，单个密钥耗尽会导致整个智能体执行链路崩溃，破坏会话的 Replay 状态并要求人工干预。

**`dsh-key-rotation`** 基于 Cordis 微内核架构构建，提供了无缝透明的 **API 密钥池轮换、客户端预判限流（Token Bucket）与跨提供商故障转移（Failover Cascade）** 解决方案。

与修改模型提供商 ID 的传统网关代理不同，`dsh-key-rotation` 通过运行时拦截 `ctx.credentials.resolve` 与 `llm/stream` 钩子工作：
* **保持提供商身份一致**：仅切换底层解析的 API 密钥，维持 `pi-ai` 多轮会话与工具状态 100% 一致。
* **令牌桶预判限流**：在发起网络请求前预先跳过已饱和的密钥，彻底消除重试网络延迟。
* **最小连接数并发控制**：动态均衡各密钥的 In-Flight 并发流，防止并发突发拥塞。
* **金丝雀自愈与级联**：通过轻量 Sandbox 探测探活冷却密钥，密钥全耗尽时自动级联到备用提供商。

---

## 🏗️ 架构与请求生命周期

```mermaid
graph LR
    subgraph ClientLayer ["客户端与智能体层"]
        UserMsg["用户 / 智能体消息"] --> Adapter["pi-ai 模型适配器"]
    end

    subgraph RotationEngine ["dsh-key-rotation 核心引擎"]
        Adapter --> StreamHook["llm/stream 拦截器"]
        StreamHook --> BucketCheck{"Token Bucket\nRPM / TPM 校验"}
        BucketCheck -->|未超限| ConcurrencyCheck{"并发跟踪器\n最小连接数"}
        BucketCheck -->|已超限| NextKey1["选取下一可用密钥"]
        ConcurrencyCheck -->|有空闲槽位| KeyResolver["ctx.credentials.resolve"]
        ConcurrencyCheck -->|槽位已满| NextKey1
        
        KeyResolver --> ActiveKey["活跃密钥 (执行中)"]
        
        ActiveKey -.->|HTTP 429 / Quota / 错误| Failover["即时故障转移"]
        Failover --> BackoffCalc["指数退避与隔离"]
        Failover --> NextKey2["重试下一密钥 (零 Token 丢失)"]
        Failover -.->|所有密钥均在冷却中| CascadeEngine["跨提供商级联"]
        
        BackoffCalc --> QuotaWindow["日历重置 / 午夜对齐窗口"]
        BackoffCalc --> CanaryProbe["金丝雀探针 (Sandbox Ping)"]
        CanaryProbe -->|探活成功| PoolReady["恢复至就绪池"]
    end

    subgraph UpstreamLayer ["上游服务商端点"]
        ActiveKey --> UpstreamAPI["主要提供商 API"]
        CascadeEngine --> FallbackAPI["备用提供商 API"]
    end

    style ClientLayer fill:#1e1e2e,stroke:#89b4fa,stroke-width:2px,color:#cdd6f4
    style RotationEngine fill:#181825,stroke:#cba6f7,stroke-width:2px,color:#cdd6f4
    style UpstreamLayer fill:#11111b,stroke:#a6e3a1,stroke-width:2px,color:#cdd6f4
```

---

## ✨ 核心功能详解

### 🔄 1. 透明轮换与即时故障转移
* **维持提供商标识一致**：轮换仅替换底层解析的凭证引用，不改变 Provider ID，彻底避免 `INVALID_REPLAY_STATE` 异常。
* **零 Token 丢失重试**：在首个内容块发出前发生错误时，无感重试并切换至池中下一个健康密钥。
* **全状态码支持**：支持 `QUOTA`、`RATE_LIMIT`、`SERVER`、`TIMEOUT`、`TRANSPORT`、`EMPTY_RESPONSE`、`UNKNOWN_MODEL`、`AUTH` 等。
* **正则消息模式分类**：内置 `SWITCHABLE_MESSAGE_PATTERN` 正则引擎，自动识别 SDK 抛出的非结构化配额与限流异常。
* **非流式安全防护**：通过 `agent/request-error` 生命周期钩子保护 Embeddings 及 Batch 调用。

### ⏱️ 2. 预判限流与并发控制
* **Token Bucket 令牌桶 (`lib/bucket.js`)**：滑动窗口跟踪每分钟请求数 (`rpmLimit`) 与 Token 数 (`tpmLimit`)，预先拦截超限密钥。
* **最小连接负载均衡 (`lib/concurrency.js`)**：实时追踪每把密钥的活跃流数量 (`inFlight`)，执行 `maxConcurrency` 限制。
* **死锁自动释放**：针对网络异常中断连接，超时 5 分钟自动清理占用计数。

### 🛡️ 3. 自动愈合与跨提供商级联
* **跨提供商故障转移级联 (`lib/cascade.js`)**：主提供商密钥全部冷却时，自动级联路由到备用提供商池。
* **沙箱密钥探测 (`lib/sandbox.js`)**：按需对密钥执行 `/models` 探测后再回到轮换；空闲冷却由 self-heal sweep 解除。
* **配额日历重置对齐 (`lib/quota-window.js`)**：支持 `midnight_utc`、`midnight_pst` 与 `rolling_24h` 配额刷新窗口。
* **自适应指数退避 (`lib/pool.js`)**：连续失败使冷却时间呈指数递增（基准 → ×2 → ×4 → 上限 ×8）。

### 📊 4. 统计分析与多平台交互式 Webhook
* **交互式 Webhook (`lib/webhook.js`)**：向 **Telegram**、**Discord**、**Slack** 推送带交互按钮的富文本警报，可在移动聊天中一键重置冷却或暂停提供商。
* **使用量与成本报表 (`lib/usage-report.js`)**：按日统计各密钥请求数与预估成本，支持一键导出 CSV/JSON (`GET /dsh-key-rotation/usage`)。
* **延迟 SLO 监控 (`lib/histogram.js`)**：记录首字延迟（TTFT）与健康度评分 (`0..100`)。

### 🎯 5. 模型级路由与按模型 Token 额度
* **模型子池（`lib/pool.js`）**：为特定模型层级（如重型推理模型 vs 轻量工具模型）配置专用密钥池。
* **按「模型 × 密钥」的 Token 额度（`lib/model-quota.js`）**：可为某个凭据在某个模型上单独设置本地 Token 额度。额度耗尽的密钥**只在该模型上被跳过**——`claude-sonnet` 额度用尽绝不会导致同一把密钥的 `claude-opus` 被禁用。

#### 按模型、按密钥的 Token 额度

`tokenLimit` 作用于**某个模型池中的某一个凭据**。同一凭据可以在它所属的每个模型池中拥有各自独立的额度：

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

行为如下：

```text
claude-sonnet 请求
  → CLAUDE_KEY_A 的 Sonnet 额度仍有剩余
  → 使用 CLAUDE_KEY_A
  → 按实际 usage 扣除 Token
  → CLAUDE_KEY_A / Sonnet 达到上限
  → 后续 Sonnet 请求跳过 CLAUDE_KEY_A，改用 CLAUDE_KEY_B
  → claude-opus 请求仍可继续使用 CLAUDE_KEY_A
```

需要注意的规则与限制：

* **`tokenLimit`** 表示单个凭据在单个模型池中、于当前额度周期内可消耗的 Token 数。缺失、`null`、非数字或非正数一律表示**不做本地 Token 限制**——完全不写 `quotas` 时行为与此前版本完全一致。
* **`quotaResetWindow`** 控制这些额度的重置时机，复用已有的 `midnight_utc` / `midnight_pst` / `rolling_24h` 配置。重置是惰性的：周期结束后首次读取即归零，不会为每把密钥创建定时器。
* **额度依据成功响应返回的 usage 记账。** 只有正常完成且带有可用 `usage` 的请求才会被扣减；失败、中断、被本地额度拒绝和重试路径都不会计费。
* **不上报 usage 的提供商无法精确统计。** 这类请求**不会被猜测、也不会被扣减**，因此模型额度只可能被真正上报了 Token 用量的响应耗尽。
* 允许最后一个放行的请求略微超出配置上限；并发在途请求同样可能产生有限超出。这是当前版本的预期行为——本版本没有 Token 预留机制。
* 本地模型额度**失败即关闭（fail closed）**：当所有凭据都没有额度时，请求不会发往上游，也**不会**回退到原始凭据绕过限制，而是进入既有的密钥池耗尽 / 级联流程。
* 额度耗尽属于**预算状态**，不是凭据故障：它不会写入冷却、失败计数或损坏标记；上游返回的 QUOTA 错误也仍然只在真正处理该请求的模型池内生效。
* 修改额度立即生效：把上限调到已用量之下会立刻变为已耗尽；调高则自动重新计算剩余量且不清空已用量；删除 `quotas.<REF>` 立即恢复为不限额。
* 状态文件中只保存凭据 **ref** 与计数器，额度上限本身仍来自设置配置；磁盘中不会写入任何真实 API Key，状态接口也不会返回密钥值。

### 🎚️ 6. TTFT 与流式卡顿自适应路由
* **按密钥的流式遥测（`lib/adaptive-latency.js`）**：记录首个内容块的首 token 时间（单调时钟）和每个密钥的 `StreamStallError` 事件，并在滑动衰减窗口内计算 EWMA TTFT 与卡顿比例。
* **可选修正策略**：当 `adaptiveLatencyRouting: true`（默认 `false`）时，EWMA TTFT 超过 `ttftDegradeThresholdMs` 或累计达到 `adaptiveLatencyMinSamples` 次卡顿的密钥会排到健康密钥之后。冷启动（样本少于 `adaptiveLatencyMinSamples`）与非流式请求不会降级密钥；随着样本超出 `adaptiveLatencyWindowMs` 窗口或出现新的快速响应，惩罚会自动衰减。
* **可观测与显示**：`/dsh-key-rotation/status` 暴露每个密钥的 `ttftEwmaMs`、`stallRate`、`adaptivePenalized`；选择追踪记录 `DEPRIORITIZED / ADAPTIVE_LATENCY`；提供商行中的 TTFT/卡顿徽标由独立的 `showLatencyIndicators` 开关控制。

### 🎭 7. Shadow（试运行）策略
* **无副作用的评估（`lib/shadow-policies.js`）**：`shadowPolicies.preemptiveYield`、`shadowPolicies.cascade`、`shadowPolicies.budgetBlock`（默认全部关闭）会评估策略本应如何执行，并在选择追踪和提供商 `shadowHits` 计数器中记录 `SHADOW_PREEMPTIVE_YIELD`、`SHADOW_CASCADE` 或 `SHADOW_BUDGET_HIT`。
* **不改变路由**：shadow preemptive yield 保持原始候选顺序；shadow cascade 只计算备用目标，不调用其他提供商、不修改路由状态；shadow budget block 让请求继续执行（解析器与周期性预算巡检均如此）。关闭 shadow 后行为与原有版本完全一致。
* **状态与显示**：`/dsh-key-rotation/status` 暴露 `shadowPolicies` 与 `shadowHits`（进程生命周期计数，重启后清零）；提供商行的计数行由 `showShadowIndicators` 控制。

---

### 🧭 9. QoS 通道、余额自动引流、What-If 重放、密钥 TTL 与来源归因
- **QoS 流量通道**：启用 `qosLanesEnabled: true` 后，请求按 `qosLane`、子代理标记、`initiator`/`source` 与标签分类为 `interactive`、`subagent` 或 `background`。交互聊天优先使用 `interactiveReservedKeysCount` 个保留密钥并受 `interactiveReservedRatio`（默认 0.4）的 RPM/TPM 配额保护；后台/子代理只使用共享密钥，在无交互负载且为 `shared-burst` 时可借用空闲容量。超出后台限额时任务会级联到 `backgroundCascadeTarget`（或已配置 `cascade`），否则返回受控错误 `QOS_BACKGROUND_THROTTLED`；单密钥池不会让交互请求死锁。`/status` 暴露 `qosLanes`，`/metrics` 导出各通道 active/request/throttled/cascade 指标。
- **低余额自动引流**：需显式开启 `balanceAutoDrainEnabled`（默认 `false`）。余额低于 `balanceDrainMinUsd` 时密钥进入可逆引流（`KeyDrainManager`）：活动流正常完成，新请求转向其它密钥；充值超过阈值并加上 `balanceUndrainHysteresisUsd` 后在 `balanceAutoUndrainOnTopUp` 开启时自动解除。`balanceProtectLastKey` 在无级联时保护最后一个可用密钥。余额查询通过 `safeFetchJson` 做 DNS/SSRF 校验并按 `balanceCheckIntervalMs`（最小 300000 ms）缓存；错误、`null` 或不支持提供商保持 fail-safe 不引流。手动刷新 `/balance` 也会立即按最新结果应用同一策略。`BALANCE_LOW_DRAIN` 经 notify queue 发送并按日去重；密钥卡片与顶栏芯片显示引流原因。
- **What-If 重放**：选择追踪保存脱敏快照（不透明候选 id、key tail、权重/层级、cooldown/draining/expiry/active/p95/余量状态，不含原始密钥）。`POST /dsh-key-rotation/simulate` 接受 `{ traceId, overrides: { strategy, weights, cascade, preemptiveSafetyMarginTokens, cooldownPeriodMs, ... } }`，离线返回 `actual`、`simulated` 与 `changedSteps`，不发出网络请求（捕获的 `FAILED` 步骤会作为失败重放；`cooldownPeriodMs` 调整已有 cooldown 与模拟失败的 cooldown）；未知/过期 id 返回 `404 trace-not-found`。追踪面板提供 Replay / What-If 按钮和可按 Escape 关闭的对比面板，支持 `en`/`zh` 文案。
- **密钥 TTL 与冷密钥金丝雀探测**：按密钥的 `expiresAt` 与 `rotateAfterDays`（与 `keys` 对齐）加上 `expiryWarnDays`（默认 7）生成有效到期时间，在 `/status` 暴露 `daysLeft`/`expirySoon`，密钥行显示预警徽章，并在 7/3/1 天阈值按日去重告警。可选的 `canaryProbeEnabled` 每个周期通过 `safeFetchJson` 用免费 `/models` 探测最多两个空闲密钥（`canaryIdleThresholdMs`、`canaryIntervalMs`）；明确 `401`/`403` 会吊销密钥并经 notify queue 告警，临时 5xx/网络错误绝不吊销。计时器均 `unref()` 并在 dispose 时清理。
- **安全来源归因**：`GET /dsh-key-rotation/usage` 支持 `groupBy=provider|source|model`（JSON/CSV）；调用方标签被归一化为白名单安全标签（`interactive`、`subagent[:role]`、`cron`、`background`、`plugin|role|tool|agent:<id>`；未知/PII 字符串归入 `other`）并限制为 `MAX_ATTRIBUTION_SOURCES_PER_DAY`（溢出归入 `other`），桶记录请求数、输入/输出/缓存 token、429/5xx 与预估费用，保留 30 天压缩与持久化。CSV 对以 `=`、`+`、`-`、`@` 开头的值（包括前导空白之后）添加单引号防护；非法 `groupBy`/`days` 返回 `400`，非受信请求返回 `403`。提供商卡片新增紧凑的用量分组选择器用于 CSV 导出。

## 🖥️ Web GUI 控制台 (**设置 → 密钥轮换**)

| 功能 | 说明 |
|---|---|
| **顶部状态栏微件** | DSH 顶栏实时健康徽章：🟢 正常 \| 🟡 存在冷却 \| 🔴 密钥池耗尽，点击弹出快速操作面板。 |
| **一键健康矩阵** | 运行全量密钥与模型并行沙箱测试，直观展示 HTTP 状态码与 TTFT 首字延迟。 |
| **一键凭证录入** | 点击添加自动生成规范名称（`<PROVIDER>_API_KEY`, `_2`, `_3`），悬停显示尾号。 |
| **实时状态徽章** | 实时显示：`使用中`、`就绪`、`冷却中`（带倒计时）以及 `凭证未找到`。 |
| **拖拽与顺序调整** | 使用 <kbd>↑</kbd> 和 <kbd>↓</kbd> 按钮调整轮换优先级。 |
| **密钥泄漏探测器** | 实时校验输入格式（`sk-...` 等），防止误贴私钥或无关 Token。 |
| **批量 `.env` 导入** | 支持文件导入解析并自动填充至对应提供商池。 |
| **5 秒撤销栏** | 误删密钥或提供商时提供 5 秒快速撤销操作。 |
| **模型子池与 Token 额度编辑** | 在每个提供商下按模型维护凭据列表，并逐个设置 Token 额度；实时显示 `已用 / 上限`、百分比、剩余量与重置倒计时，未配置时显示 `不限额`。 |
| **自适应延迟与影子策略控制** | 卡片中提供可选的 TTFT/卡顿自适应路由与 dry-run 影子策略开关，并在密钥行显示 TTFT/卡顿徽标、在提供商行显示影子计数（两个指示器均可独立关闭）。 |

---

## 🔒 安全性与凭证存储

* **配置零明文**：插件配置仅保存环境变量引用名（如 `MY_PROVIDER_API_KEY`）。
* **宿主安全存储**：真实密钥持久化保存在 `$DSH_HOME/.credentials.yaml`。
* **前台 5 字符脱敏**：前端仅展示密钥后 5 位字符进行视觉区分。对于长度 <= 5 的短密钥，返回统一脱敏占位符 (`***`)，防止凭证完整泄露。
* **Fail-Closed 环回同源安全隔离及写操作 Origin 守卫**：管理接口严格通过 `isTrustedBridgeRequest` 校验：套接字对端与 `Host` 头必须均为环回地址（`127.0.0.1`、`::1`、`localhost`），并始终拒绝 `sec-fetch-site: cross-site`。若请求携带 `Origin`，则必须是 http(s) 环回源且与 `Host` 完全一致。变更方法（`POST`/`PUT`/`PATCH`/`DELETE`）无 `Origin` 时，仅允许通过明确 Desktop 外壳身份识别（`User-Agent` 含 `@deepseek-ai/dsh-desktop/` 且 Cookie 含 `dsh-auth-`）或同源 `Referer` 的请求。`GET`/`HEAD`/`OPTIONS` 保持不限制，因为浏览器同源读取时不发送 `Origin`。
* **凭证池耗尽 Fail-Closed 熔断**：当受管凭证池中所有密钥均被耗尽、暂停、过期或触发 RPM/TPM 限制时，解析器立即返回 `LOCAL_POOL_EXHAUSTED` 错误熔断，杜绝静默回退泄漏未受控原始密钥。
* **SSRF 与 DNS 重绑定防护**：远程配置导入严格仅支持 HTTPS，全面校验解析 IP 并拦截 IPv4-mapped/IPv4-compatible 等各类 IPv6 环回变体（如 `::ffff:127.0.0.1`、`::ffff:7f00:1`、`64:ff9b::/96`），并通过 undici 调度器执行连接时（connect-time）DNS 校验，从根本上防御 TOCTOU DNS 重绑定。
* **跨池吊销与状态继承**：模型子池自动继承基础提供商的暂停、吊销与过期时间；运行时 401 永久认证失败将即时在所有关联共享池中统一标记吊销。

---

### 🔁 8. 一键插件更新

设置卡片包含 **Updater** 区块：

1. **检查更新** — `GET /api/dsh-key-rotation/update` 返回 `currentVersion`、`latestVersion`、`updateAvailable`、`canAutoUpdate`（仅版本元数据）。
2. **立即更新** — `POST` 同一路径通过标准 `dsh plugin add` 安装精确的 npm 版本；仅接受环回且同源 `Origin`/`Host` 匹配的请求，否则返回 `403`。
3. 安装成功后 UI 会提示**重启 DSH**。

不使用 `--force`、原始 shell 或 worktree/DEV 安装，且仅在显式点击后执行。更新器按与 DSH 核心相同的规则解析配置目录（`DSH_HOME`，否则 `~/.dsh`，再 `profiles/<name>`），尊重显式 `DSH_PROFILE_DIR`，并在所选配置名与目录 basename 冲突时禁用自动安装。

---

## 环境要求

- **DeepSeek Harness (DSH)**：`>=0.2.1-rc.2 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0 || >=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`>=18`
- **核心服务**：`@deepseek-ai/dsh-llm`、`@deepseek-ai/dsh-settings`、`@deepseek-ai/dsh-host-webserver`、`@deepseek-ai/dsh-session-projection`、`@deepseek-ai/dsh-credentials`

### DSH 0.3 pi-ai 兼容性

DSH 0.3 的 `dsh-llm-pi-ai` 适配器会自行解析配置文件中的 `apiKeyEnv` 凭证，并忽略 `llm.stream` 选项中的 `apiKey` 和 `headers`。本插件在已验证的 OpenAI 兼容模型 `opencode-go/deepseek-v4.1-flash` 上，通过 `llm-pi-ai/request-headers` waterfall 替换选定尝试的凭证：为请求设置对应的 `Authorization` 头，使实际使用的密钥与插件的计费和故障切换选择保持一致。

该覆盖默认仅限此已验证模型。`piAiHeaderAuthModels` 是可编辑的 `provider/model` glob 列表（支持 `*`/`?` 通配符，可在设置卡片中修改）；留空则禁用覆盖。其他 OpenCode Go 模型使用 Anthropic、Google、OpenAI Responses 等不同协议，其鉴权头无法由该钩子替换；它们保留原生凭证路径，以免把其流量错误归属到已轮换的密钥。仅在验证协议后才添加对应的 `provider/model` 模式。

在已验证的调度路径上，处于冷却中的密钥会被跳过。自动轮询（round-robin）从当前健康候选列表中最后一个成功密钥之后继续，因此某个密钥冷却不会导致跳过其他健康密钥。固定（pinned）密钥和其他路由策略保持不变。当所有候选都处于冷却中时，已打开的 circuit breaker 仍会报告 `CIRCUIT_OPEN`（带 cascade 回退）。

精确读取单个 ref 可调用 `credentials.resolve(ref, { bypassRotation: true })`：它绕过密钥池选择并沿用现有的 fail-closed 解密路径，绝不会把密文当作凭证返回。姊妹插件 `dsh-opencode-go-usage` 使用它分别读取每个密钥的用量。

运行专项兼容性测试：

```bash
node --test test/dsh-pi-ai-auth.test.mjs
```

## 📦 安装指南

```bash
# 通过 DSH 插件管理器安装 (Web Profile):
dsh plugin --profile web add @goodandready/dsh-key-rotation

# 或直接从 GitHub 安装:
dsh plugin --profile web add github:GooDAnDReaDY/dsh-key-rotation
```

> [!IMPORTANT]
> 安装后请重启 DSH Web 服务并刷新浏览器页面：
> ```bash
> systemctl --user restart dsh-web
> ```

---

## ⚙️ 配置示例 (`settings.yaml`)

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

### 参数参考

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `switchCodes` | `string[]` | `[QUOTA, RATE_LIMIT, ...]` | 立即触发故障转移的错误码列表。 |
| `cooldownMs` | `number` | `60000`（1 分钟） | 密钥被隔离的基础冷却时长（毫秒）。 |
| `circuitBreakerEnabled` | `boolean` | `true` | 启用按提供商的熔断器。 |
| `circuitBreakerThreshold` | `number` | `5` | 连续失败达到该次数后熔断。 |
| `circuitBreakerOpenMs` | `number` | `30000` | 熔断保持打开的时间（毫秒）。 |
| `circuitBreakerHalfOpenProbes` | `number` | `1` | 半开状态允许的探测请求数。 |
| `verboseLogging` | `boolean` | `false` | 每次轮换分发的详细日志（嘈杂；默认关闭）。 |
| `showChatHeaderChip` | `boolean` | `true` | 在会话顶部工具栏显示或隐藏密钥池状态按钮。 |
| `concurrencyLimit` | `number` | `0`（关闭） | 每个密钥的最大并发流数量（0 = 不限）。 |
| `quotaResetWindow` | `object` | `{ type: 'midnight_utc', hour: 0 }` | 提供商配额冷却与本地模型 Token 预算的日历重置对齐（`midnight_utc`、`midnight_pst`、`rolling_24h`）。 |
| `adaptiveLatencyRouting` | `boolean` | `false` | 可选的 TTFT/卡顿自适应排序：慢或卡顿的密钥排到健康密钥之后。 |
| `ttftDegradeThresholdMs` | `number` | `3000` | EWMA TTFT 超过该阈值且样本足够时惩罚密钥。 |
| `stallPenaltyWeight` | `number` | `1` | 自适应惩罚分中流式卡顿比例的权重（`0` 关闭卡顿惩罚）。 |
| `adaptiveLatencyMinSamples` | `number` | `3` | 应用 TTFT 或卡顿降级前的最小样本数（冷启动安全）。 |
| `adaptiveLatencyWindowMs` | `number` | `900000` | 每个密钥 TTFT/卡顿样本的滑动窗口与衰减间隔。 |
| `showLatencyIndicators` | `boolean` | `true` | 在提供商密钥行显示 TTFT 与卡顿徽标（仅显示）。 |
| `shadowPolicies` | `object` | `{preemptiveYield:false,cascade:false,budgetBlock:false}` | Dry-run 策略评估：记录影子命中而不重排、不拦截、不级联。 |
| `showShadowIndicators` | `boolean` | `true` | 在提供商行显示影子计数行（仅显示）。 |
| `providers[].adaptiveLatencyRouting` | `boolean` | 继承 | 提供商级自适应延迟路由覆盖。 |
| `providers[].ttftDegradeThresholdMs` | `number` | 继承 | 提供商级 TTFT 阈值覆盖。 |
| `providers[].stallPenaltyWeight` | `number` | 继承 | 提供商级卡顿惩罚权重覆盖。 |
| `providers[].adaptiveLatencyMinSamples` | `number` | 继承 | 提供商级最小样本数覆盖。 |
| `providers[].adaptiveLatencyWindowMs` | `number` | 继承 | 提供商级衰减窗口覆盖。 |
| `cascade` | `array` | `[]` | 主池完全耗尽时的备用提供商链。 |
| `notifyWebhook` | `string` | `""` | 交互式 Telegram、Discord、Slack 或通用告警的目标 URL。 |
| `providers` | `array` | `[]` | `{ provider, keys, rpmLimit, tpmLimit, models }` 提供商配置列表。 |
| `providers[].models` | `object` | `{}` | 按模型子池：`{ <model>: { keys: [...], weights: [...], quotas: { <REF>: { tokenLimit } } } }`。 |
| `providers[].models.<model>.quotas` | `object` | `{}` | 以凭据 ref 为键的本地 Token 预算。省略表示不限额。 |

#### 其他全局设置

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `maxCooldownMs` | `number` | 未设置 | 密钥冷却时间上限（毫秒）。 |
| `notifyThreshold` | `number` | `3` | 触发耗尽 Webhook 告警的次数阈值。 |
| `selfHealCooldown` / `selfHealIdleMs` | `boolean` / `number` | `true` / `3600000` | 定期解除空闲密钥冷却；空闲阈值（毫秒）。 |
| `latencyEnabled` / `latencyWindow` | `boolean` / `number` | `true` / `200` | 记录每密钥延迟直方图；样本窗口大小。 |
| `rateLimitThreshold` / `proactiveRateLimitGuard` | `number` / `boolean` | `0.1` / `true` | 剩余额度比例阈值与主动限流暂停总开关。 |
| `selfHealingIntervalMinutes` | `number` | `30` | 自愈探测间隔（分钟）。 |
| `routingStrategy` | `string` | `round-robin` | 默认策略：`round-robin`、`least-loaded`、`lowest-latency`、`sticky`、`tier-priority`。 |
| `rpmLimit` / `tpmLimit` | `number` | `0` / `0` | 每密钥默认 RPM / TPM 限制（0 = 关闭）。 |
| `webhookActionToken` | `string` | `""` | 交互式 Webhook 回调密钥令牌（脱敏）。 |
| `expiryWarnDays` | `number` | `7` | 密钥到期前 N 天发出告警。 |
| `switchNotify` / `switchNotifyThrottleMs` | `boolean` / `number` | `false` / `60000` | 切换密钥时发送 Webhook；每提供商最小间隔（毫秒）。 |
| `maxDurationMs` / `maxAttempts` | `number` | `0` / `0` | 单请求时长 / 尝试次数预算（0 = 不限）。 |
| `persistenceEnabled` / `persistencePath` | `boolean` / `string` | `true` / `""` | 跨重启持久化状态；可选状态文件路径。 |
| `proactiveHealthProbing` / `proactiveProbeIntervalMs` | `boolean` / `number` | `false` / `60000` | 空闲密钥定期探测及间隔（毫秒）。 |
| `microThrottling` / `microThrottleMaxMs` | `boolean` / `number` | `false` / `1000` | 窗口临近重置时短等待而非跳过；最大等待（毫秒）。 |
| `earlyWarningNotify` / `earlyWarningKeyThreshold` | `boolean` / `number` | `false` / `0.25` | 健康密钥比例低于阈值时发送 Webhook。 |
| `warnBelowHealthy` | `number` | `0` | 低健康度告警阈值（0 = 关闭）。 |
| `latencySloMs` | `number` | `0` | 延迟 SLO 告警阈值（毫秒，0 = 关闭）。 |
| `stallDetectionEnabled` / `stallTimeoutMs` / `stallInitialTimeoutMs` | `boolean` / `number` / `number` | `true` / `15000` / `30000` | 流卡顿看门狗及块间 / 首块超时（毫秒）。 |
| `preemptiveRotationEnabled` / `preemptiveSafetyMarginTokens` / `preemptiveSafetyMarginRequests` | `boolean` / `number` / `number` | `true` / `4000` / `2` | 剩余配额不足时的预测性切换；Token 与请求余量。 |
| `cacheAffinityEnabled` / `cacheAffinityTtlMs` / `cacheAffinityPrefixChars` | `boolean` / `number` / `number` | `true` / `300000` / `2048` | 提示词前缀缓存亲和、TTL 与前缀长度。 |
| `subagentPartitionsEnabled` / `subagentReservedKeysCount` / `subagentPartitionStrategy` / `subagentMaxConcurrencyPerKey` | `boolean` / `number` / `string` / `number` | `true` / `0` / `shared-burst` / `2` | 子代理分区、交互保留密钥、策略及每密钥并发上限。 |
| `qosLanesEnabled` / `interactiveReservedKeysCount` / `interactiveReservedRatio` | `boolean` / `number` / `number` | `false` / `1` / `0.4` | 启用 QoS 通道；交互保留密钥数与交互配额比例（0–0.95）。 |
| `backgroundCascadeTarget` / `showQosIndicators` | `string` / `boolean` | `""` / `true` | 后台通道级联目标；QoS 指示显示开关。 |
| `balanceAutoDrainEnabled` / `balanceDrainMinUsd` / `balanceCheckIntervalMs` | `boolean` / `number` / `number` | `false` / `1` / `300000` | 低余额自动引流（USD 阈值）；缓存检查间隔（最小 300000 ms）。 |
| `balanceAutoUndrainOnTopUp` / `balanceUndrainHysteresisUsd` / `balanceProtectLastKey` | `boolean` / `number` / `boolean` | `true` / `0.25` / `true` | 充值后带滞回自动恢复；无级联时保护最后一个可用密钥。 |
| `canaryProbeEnabled` / `canaryIdleThresholdMs` / `canaryIntervalMs` | `boolean` / `number` / `number` | `false` / `604800000` / `3600000` | 空闲密钥冷金丝雀探测（免费 `/models`；401/403 吊销）。 |
| `piAiHeaderAuthModels` | `array` | `["opencode-go/deepseek-v4.1-flash"]` | DSH 0.3 pi-ai 的 `provider/model` glob 模式，通过 `llm-pi-ai/request-headers` 接收所选尝试的 Bearer 凭证；留空则禁用覆盖。 |

#### 提供商条目字段

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `providers[].weights` / `tiers` | `number[]` | `[]` | 与 `keys` 对齐的轮询权重 / 优先级层级。 |
| `providers[].paused` / `revoked` | `boolean[]` | `[]` | 与 `keys` 对齐的暂停 / 吊销标记。 |
| `providers[].expiresAt` | `(number\|string)[]` | `[]` | 与 `keys` 对齐的过期时间戳/ISO 日期。 |
| `providers[].tags` / `labels` | `string[]` | `[]` | 提供商标签与密钥标签。 |
| `providers[].pinnedRef` | `string` | `""` | 优先选择的固定密钥 ref。 |
| `providers[].costBudgetDaily` / `costBudgetWeekly` / `pauseOnBudget` | `number` / `number` / `boolean` | 未设置 / 未设置 / `false` | 每日/每周 USD 预算与超预算暂停开关。 |
| `providers[].cooldownMs` / `maxCooldownMs` | `number` | 继承 | 提供商级冷却时间与上限（毫秒）。 |
| `providers[].routingStrategy` | `string` | 继承 | 提供商级路由策略覆盖。 |
| `providers[].proactiveRateLimitGuard` | `boolean` | 继承 | 提供商级主动限流保护覆盖。 |
| `providers[].rpmLimit` / `tpmLimit` | `number` | 继承 | 提供商级每密钥 RPM / TPM 限制。 |
| `providers[].stallDetectionEnabled` / `stallTimeoutMs` / `stallInitialTimeoutMs` | `boolean` / `number` / `number` | 继承 | 提供商级卡顿看门狗覆盖。 |
| `providers[].preemptiveRotationEnabled` / `preemptiveSafetyMarginTokens` / `preemptiveSafetyMarginRequests` | `boolean` / `number` / `number` | 继承 | 提供商级预测性切换覆盖。 |
| `providers[].cacheAffinityEnabled` / `cacheAffinityTtlMs` / `cacheAffinityPrefixChars` | `boolean` / `number` / `number` | 继承 | 提供商级缓存亲和覆盖。 |
| `providers[].subagentPartitionsEnabled` / `subagentReservedKeysCount` / `subagentPartitionStrategy` / `subagentMaxConcurrencyPerKey` | `boolean` / `number` / `string` / `number` | 继承 | 提供商级子代理分区覆盖。 |
| `providers[].models.<model>.keys` / `weights` | `string[]` / `number[]` | `[]` | 模型子池密钥与权重。 |
| `providers[].models.<model>.rpmLimit` / `tpmLimit` | `number` | 继承 | 模型级每密钥 RPM / TPM 限制。 |
| `providers[].rotateAfterDays` / `providers[].expiryWarnDays` | `number[]` / `number` | `[]` / 继承 | 按 `keys` 对齐的密钥轮换期限与到期预警窗口。 |
| `providers[].qosLanesEnabled` / `interactiveReservedKeysCount` / `interactiveReservedRatio` / `backgroundCascadeTarget` | `boolean` / `number` / `number` / `string` | 继承 | 提供商级 QoS 通道覆盖。 |
| `providers[].balanceAutoDrainEnabled` / `balanceDrainMinUsd` / `balanceCheckIntervalMs` / `balanceAutoUndrainOnTopUp` / `balanceUndrainHysteresisUsd` / `balanceProtectLastKey` | `boolean` / `number` / `number` / `boolean` / `number` / `boolean` | 继承 | 提供商级余额自动引流覆盖。 |
| `providers[].canaryProbeEnabled` / `canaryIdleThresholdMs` / `canaryIntervalMs` | `boolean` / `number` / `number` | 继承 | 提供商级冷金丝雀探测覆盖。 |

---

## 🔌 HTTP Bridge API 参考

所有管理接口均需要环回认证（`127.0.0.1` / `::1`）与同源校验（标注令牌认证的除外）：

| 路由 | 方法 | 说明 |
|---|---|---|
| `/dsh-key-rotation/status` | `GET` | 实时健康、密钥与冷却快照。模型子池作为独立条目出现并带 `model` 字段，每个密钥含 `modelQuota`（`null` = 不限额）。同时暴露每个密钥的 `ttftEwmaMs`、`stallRate`、`adaptivePenalized`、`daysLeft`/`expirySoon`、`draining`/`drainReason`，提供商级自适应设置、`shadowPolicies`、`shadowHits`、`qosLanes`、`attribution`，以及 `showLatencyIndicators` / `showShadowIndicators` / `showQosIndicators` 开关。 |
| `/dsh-key-rotation/health` | `GET` | 存活状态与聚合健康计数器（含引流密钥与原因）。 |
| `/dsh-key-rotation/usage` | `GET` | JSON 或 CSV 格式的聚合用量指标（`?format=csv`）；支持 `days`（1–90）、`format`、`provider` 与 `groupBy=provider|source|model`（按来源/模型的 token、缓存、429/5xx 与费用归因；CSV 防注入）。非法参数返回 400。 |
| `/dsh-key-rotation/snapshot` | `GET` / `POST` | 读取状态快照或导入经校验的快照。 |
| `/dsh-key-rotation/config` | `GET` / `PUT` / `DELETE` | 读取、更新或重置当前轮换设置与提供商池。 |
| `/dsh-key-rotation/key` | `PUT` / `DELETE` | 在宿主存储与密钥池中新增、更新或删除凭据（`GET` 返回 403）。 |
| `/dsh-key-rotation/reset` | `POST` | 立即重置冷却、自适应样本与池错误，并将密钥恢复为 `ready`。 |
| `/dsh-key-rotation/import` | `POST` | 从 HTTPS URL 导入提供商池，带 SSRF/DNS 校验（≤1 MiB）。 |
| `/dsh-key-rotation/discover` | `GET` | 扫描 `~/.dsh/.credentials.yaml` 与环境变量中的未分配密钥。 |
| `/dsh-key-rotation/auto-import` | `POST` | 将发现的密钥导入提供商池。 |
| `/dsh-key-rotation/test` | `POST` | 通过隔离沙箱测试单个密钥/模型。 |
| `/dsh-key-rotation/sandbox-cache` | `GET` | 读取缓存的沙箱探测结果。 |
| `/dsh-key-rotation/test-matrix` | `GET` / `POST` | 对所有已配置密钥与模型执行并行健康检查。 |
| `/dsh-key-rotation/preset-limits` | `GET` / `POST` | 查询已知模型的预设限制。 |
| `/dsh-key-rotation/balance` | `GET` / `POST` | 读取缓存或刷新提供商账户余额。 |
| `/dsh-key-rotation/drain` | `GET` / `POST` / `DELETE` | 优雅引流密钥，不重置活动会话。 |
| `/dsh-key-rotation/trace` | `GET` / `DELETE` | 读取或清除密钥选择追踪。 |
| `/dsh-key-rotation/simulate` | `POST` | 模拟路由与故障转移决策；传入 `{ traceId, overrides }` 时离线重放脱敏追踪快照并返回 `actual`、`simulated`、`changedSteps`（未知/过期 id 返回 `404 trace-not-found`）。 |
| `/dsh-key-rotation/diag` | `GET` / `POST` | 读取或追加运行时诊断缓冲。 |
| `/dsh-key-rotation/metrics` | `GET` | 导出性能与延迟指标。 |
| `/dsh-key-rotation/export` | `GET` / `POST` | 导出脱敏或 AES-256-GCM 加密的配置。 |
| `/dsh-key-rotation/config-import` | `POST` | 导入并解密配置，带校验。 |
| `/dsh-key-rotation/quick-action` | `POST` | 聊天快捷操作：pin、pause、reset、skip。 |
| `/dsh-key-rotation/webhook-action` | `POST` | 处理 Telegram/Slack 回调交互（`Authorization: Bearer` 或 `X-Telegram-Bot-Api-Secret-Token`，常数时间比较）。 |
| `/api/dsh-key-rotation/update` | `GET` / `HEAD` / `POST` | 读取更新器状态（受信环回同源读取守卫）或通过 DSH CLI 安装精确最新版本（`isTrustedUpdateRequest`）。 |

---

## 📄 开源许可

MIT © [GooDAnDReaDY](https://github.com/GooDAnDReaDY)

### v0.7.39
- **自动恢复与 lastUsedAt 修复**：修复了 `healIdleCooldowns` 中对密钥调用时间戳的读取逻辑，直接从 `lastUsedAt` 映射读取。在 `credentials.resolve` 中补充记录每次密钥调用的时间戳，使状态面板的最近使用时间生效并正确支持空闲密钥恢复。
- **运行期快照缓存优化**：消除了定时维护清理、`/status` 路由及密钥池耗尽处理中重复调用 `buildRuntime()` 的开销。
- **CI 测试稳定性提升**：对维护定时器与通知防抖定时器执行 `unref`，确保 Node.js 事件循环在测试完成后干净退出，彻底解决 CI 运行器假死问题。

### v0.7.38
- **热路径流处理优化**：在 `rotate()` 结束块处理中消除 4 次多余的 `buildRuntime()` 重复调用，直接复用请求作用域内的 `runtime0` 快照。
- **零额外字符串分配的限流头解析**：重构 `extractRateLimit()`，采用单次遍历结合键长度检查，彻底消除对每个响应头执行 `.toLowerCase()` / `.toUpperCase()` 的内存碎片分配。
- **日期 ISO 字符串记忆化**：在统计 `costDays` 与 `usageDays` 时将 `todayIso` 计算收敛为单次，杜绝重复创建 `Date` 实例。
- **状态统计零数组分配**：在 `/dsh-key-rotation/status` 中将 `totalUsage` 的计算由 `[...values()].reduce()` 改为直接迭代累加，避免频繁轮询引发的垃圾回收波动。
- **孤立通知记录自动清理**：在配置移除提供商模型池时，自动清理关联的通知限频缓存。

### v0.7.37
- **通过 AsyncLocalStorage 隔离请求上下文**：使用 Node.js 的 `node:async_hooks` 将解析后的密钥 (`pickedRef`)、启动时间和重试严格限定在单个请求上下文内，彻底消除并发请求间的竞态条件与误罚。
- **流异常自动故障转移**：修复流在首个 token 返回前抛出传输异常（如 HTTP 429）直接终止的问题。若未发送内容块，现在会自动触发 `isSwitchableError` 并顺畅切换到备用密钥。
- **避免在 rotate() 中直接修改共享状态**：遍历候选列表改用纯净的局部切片，不再直接覆盖修改 `pool.weightedRefs`。
- **测试成功后自动解除隔离**：在设置界面通过沙箱成功验证密钥有效性后，自动清除 `failedUntil` 和 `brokenUntil` 惩罚标记。
- **定期内存压缩清理**：将 `compactUsage(pool, 30, now)` 接入 30 秒后台巡检定时器，杜绝超长运行环境下的内存增长。
- **并发环境下的精确延迟统计**：为每个请求独立计时，避免全局变量被并发请求覆盖导致 p50/p95 延迟失真。

### v0.7.36
- **架构精简与稳定性加固**：移除 6 个过度设计的模块（`shadow`、`incident`、`agent-budget`、`region`、`canary`、`maintenance`）与废弃端点。
- **buildRuntime 高性能记忆化**：消除每个流式 token/chunk 上的深拷贝与模式重解析开销。
- **原子轮询指针推进**：并发请求在选定候选密钥时立即推进指针，消除并发工具调用中的竞争条件。
- **增强的可切换错误检测**：直接解析 HTTP 状态码（`429`, `401`, `403`, `5xx`）与 gRPC 状态码（`RESOURCE_EXHAUSTED`, `UNAVAILABLE`）。
- **用户友好的耗尽提示**：密钥池耗尽时返回带恢复倒计时的清晰通知。
- **智能轮询（Smart Polling）**：标签页不活动时暂停客户端后台轮询。

### v0.7.35
- **生命周期清理**: 将 `credentials.resolve` 猴子补丁和 `ctx.on` 事件监听器 (`llm/stream`, `agent/request-error`) 封装在 `ctx.effect` 作用域内，确保卸载时自动注销并恢复原始方法 (#238, #239)。
- **配置密钥角色**: 在 `Config` Schema 中为 `incidentGitHubToken` 和 `webhookActionToken` 增加 `.role('secret')`，避免明文泄露并在 UI 中掩码显示 (#237)。
- **设置架构与状态**: 在设置卡片中增加原生 `settingsScope` 绑定支持，保留 HTTP 桥接安全回退机制 (#235)。
- **原生设计系统 (Changed in v0.8.3)**: 与 `dsh-clinebot` 基准对齐：模块化分区卡片、实时密钥池指标块、胶囊状态徽章与全局主题语义 token (#281)。
- **本地化与文案 (Changed in v0.8.2)**: 插件仅注册英文源字符串 `en`；俄文/中文由 DSH 核心 locale 与 translation 插件通过 `props.t` 提供。活动语言回退：snapshot → 首个 `navigator.languages` → `en`。已移除 `settings.section` 回退与内置 `ru`/`zh` 表 (#236, #275, #277)。
- **死代码清理**: 移除 header-chip 迁移后残留的废弃 `mountDashboard` 函数 (#240)。

### 熔断器参数（v0.8.0）

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `circuitBreakerEnabled` | boolean | `true` | 启用熔断 |
| `circuitBreakerThreshold` | number | `5` | 连续失败阈值 |
| `circuitBreakerOpenMs` | number | `30000` | 打开时长 ms |
| `circuitBreakerHalfOpenProbes` | number | `1` | 半开探测次数 |
| `showChatHeaderChip` | boolean | `true` | 在会话界面顶部工具栏显示密钥池状态按钮 (#25) |
