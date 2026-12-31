# 📦 @goodandready/dsh-key-rotation

<div align="center">

<h3>Прозрачная ротация API-ключей, предиктивный контроль лимитов и межпровайдерный каскадный failover для DeepSeek Harness</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/@goodandready/dsh-key-rotation"><img src="https://img.shields.io/npm/v/@goodandready/dsh-key-rotation.svg?style=for-the-badge&color=6366f1&labelColor=1e1b4b" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/GooDAnDReaDY/dsh-key-rotation.svg?style=for-the-badge&color=10b981&labelColor=064e3b" alt="license"></a>
  <a href="https://github.com/topics/dsh-plugin"><img src="https://img.shields.io/badge/DSH-Plugin-8b5cf6.svg?style=for-the-badge&labelColor=2e1065" alt="DSH Plugin"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-18%2B-f59e0b.svg?style=for-the-badge&labelColor=451a03" alt="Node version"></a>
</p>

<!-- Обязательная кнопка перехода на витрину всех проектов -->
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
      ⭐ <strong>Если вам нравится этот плагин, поставьте ему звезду на GitHub</strong> — это покажет мне, что плагин вам полезен, и будет мотивировать меня развивать его дальше.
      <br><br>
      🐛 <strong>Если вы нашли баг или хотите предложить новый функционал</strong>, создайте issue на GitHub на любом языке — я рассмотрю ваше предложение и реализую полезные идеи в одной из следующих версий плагина.
    </td>
  </tr>
</table>

</div>

---

### 🚀 Что нового в v0.8.67
- **📥 Экспорт и импорт полной конфигурации пулов (#504)**: Безопасный маскированный экспорт для баг-репортов, полный бэкап с AES-256-GCM шифрованием (PBKDF2), интерактивный diff-предпросмотр и режимы объединения/замены.
- **⚡ Быстрые действия в поповере шапки чата (#499)**: Управление ключами прямо из тулбара диалога — принудительный пропуск (Skip) на следующий ключ, мгновенный сброс кулдаунов (Reset) и изоляция сбойного ключа (Pause).

### 🚀 Что нового в v0.8.66
- **⏳ Динамический планировщик сброса кулдауна (#498)**: Точное вычисление времени восстановления ключей по заголовкам `retry-after` и `x-ratelimit-reset-*` (+250мс джиттер) с запуском точного unref-таймера восстановления сразу по истечении окна, не дожидаясь 30-секундного периодического свипа.
- **💰 Инспектор баланса и отслеживание кредитов (#495)**: Запрос реального баланса провайдеров (DeepSeek, SiliconFlow, OpenRouter, OpenAI) через маршрут `/dsh-key-rotation/balance`, автоматическая мягкая пауза при нулевом балансе (`EMPTY_BALANCE_PAUSED`), персистентное сохранение и плашки баланса в WebUI карточках ключей.

### 🚀 Что нового в v0.8.65
- **⚡ Сглаживание трафика (Traffic Smoothing Micro-Queue) (#496)**: Микро-очередь leaky bucket сглаживает кратковременные пики нагрузки (<=1с) от мультиагентных вызовов без лишних ошибок 429 и лишних кулдаунов. При превышении таймаута ожидания микро-очереди запрос автоматически переключается на следующий ключ в пуле.
- **📊 Динамическое определение лимитов провайдеров и пресеты (#503)**: Автоматический парсинг заголовков `x-ratelimit-*`, `anthropic-ratelimit-*`, `retry-after` с отображением актуальных лимитов прямо на карточке ключа, а также кнопка в 1 клик `⚡ Preset Limits` с каноническими пресетами для DeepSeek, Groq, Anthropic, OpenAI, Gemini и др.

### 🚀 Что нового в v0.8.11 (обновление в один клик и quality gate)

- **Обновление плагина в карточке настроек**: текущая/последняя версия и кнопка установки без выхода из DSH (#307).
- **bestEffort вместо пустых catch**: осознанные побочные эффекты логируются на debug, а не глотаются (#315).
- **Цвета клиента только из токенов темы** и чистка production-path тестов (#311, #314).
- **Публикационный набор без служебных файлов агентов** (#308).

## ⚡ Обзор и решаемая проблема

### 🚀 Что нового в версии 0.8.10 (Надёжность стриминга и очистка памяти)
- **Устранение утечек счётчика соединений**: Гарантированное освобождение слота конкурентности в `try ... finally`, исключающее блокировку ключей при успешном завершении стрима или прерывании клиентом.
- **Повтор при сетевых сбоях проверки**: 1 автоматический повтор при кратковременных сокетных ошибках в `probeModels` перед дисквалификацией ключа.
- **Очистка устаревших ключей**: Периодическая автоматическая очистка удалённых ключей из внутренних карт состояния пула при регулярном цикле `sweep`.

### 🚀 Что нового в версии 0.8.9 (Развитие маршрутизации и UI)
- **Превентивная защита от лимитов (Proactive Rate-Limit Guard)**: Автоматическая пауза ключей по заголовкам `x-ratelimit-remaining-*` и `Retry-After` до наступления ошибки 429.
- **Авто-восстановление (Self-Healing / Auto-Unbreak)**: Периодический фоновый опрос эндпоинта `/models` для автоматического снятия статуса `broken` без расхода чат-токенов.
- **Маршрутизация по задержке (Latency-Aware Routing)**: Выбор стратегии балансировки: `round-robin`, `least-loaded` (по активным запросам) и `lowest-latency` (по p95 задержки).
- **Обновление интерфейса в стиле `dsh-clinebot`**: Пакетное тестирование всех ключей («Test All Keys») с прогрессом, аккордеон живого потока событий ротации (`.krot-event-stream`) и таймер обратного отсчета сброса квот.
- **Встроенная поддержка двух языков**: Готовые словари интерфейса на английском (`en`) и китайском (`zh`).

### 🛠️ Что нового в версии 0.8.0 (Стабильность)
- **🔌 Автомат выключения провайдера**: после N подряд ошибок контур открывается, запросы быстро завершаются (`CIRCUIT_OPEN`); half-open пробы восстанавливают сервис.
- **🕒 Монотонные часы**: cooldown/breaker считаются по процессным часам, NTP не ломает оставшееся время.
- **📮 Неблокирующие webhook**: очередь с backoff — `rotate()` не ждёт HTTP.
- **🧱 Атомарная запись файлов**: повреждённый JSON не затирает прежнее состояние.
- **🧹 GC clone-маршрутов**: осиротевшие авто-роуты убираются из runtime-набора.
- **🧭 Таксономия ошибок**: явная классификация switch/surface/soft (408/425/429/5xx, сокеты, gRPC).
- **📡 Status**: `circuit` у провайдера + `meta.expectedClones` / `meta.notifyQueue`.
- **🧪 Smoke**: сценарий 429 → следующий ключ → успех.

### 🛠️ Что нового в версии 0.7.33 (Хотфикс и повышение стабильности)
- **🔍 Исправление проверки ключей**: Функция `resolveBaseUrl` теперь сопоставляет ref ключа с его пулом, восстанавливая работу живого тестирования моделей.
- **🛡️ Защита от зацикливания каскада**: Устранена возможность переполнения стека при взаимных кольцевых цепочках failover.
- **🕒 Точный сброс квот по PST**: Исправлен знак часового смещения UTC-8 для корректного сброса лимитов в полночь по тихоокеанскому времени.
- **🧹 Очистка таймеров в жизненном цикле**: Таймеры `canaryTimer` и `selfHealTimer` переведены на эффекты Cordis, исключая утечки при горячей перезагрузке.
- **⚡ Сброс зависших блокировок**: Алгоритм `pickLeastLoaded` теперь учитывает протухшие блокировки при выборе наименее нагруженного ключа.
- **🌐 Полная китайская локализация**: Добавлен словарь `zh` в веб-интерфейс настроек для соблюдения стандарта трёх языков (EN/RU/ZH).

### 🚀 Что нового в версии 0.7.31
- **⚡ $O(1)$ Накопитель TokenBucket**: Оптимизация математики лимитов до $O(1)$ по времени и без аллокаций памяти с адаптивной синхронизацией по заголовкам.
- **🛡️ Разделение Soft / Hard сбоев**: Кратковременные сетевые сбои (502/503/таймауты) получают короткий 10-секундный кулдаун без штрафного удвоения.
- **⏳ Затухание штрафов (Penalty Decay)**: Стабильно работающие ключи автоматически снижают штрафной множитель 1 раз в час.
- **🎲 Джиттер кулдауна**: Случайный разброс $\pm 12.5\%$ времени разблокировки предотвращает наплыв запросов на апстрим.
- **🎯 Адресное зондирование модели**: Опция целевого микро-пробинга моделей в Canary Prober.
- **📊 Перцентили задержки TTFT (p50 / p95 / p99)**: Расчет высокоточных перцентилей задержки первого токена в метриках здоровья.
- **🔔 Дайджест вебхук-алертов**: Группировка серии быстрых сбоев за 5-секундное окно в единый сводный отчет для Telegram, Discord и Slack.
- **🧹 30-дневная компактизация**: Автоматическая очистка истории старше 30 дней для защиты от утечек памяти.
- **✨ Оптимистичный UI и фильтры**: Мгновенный отклик кнопок сброса и статус-пилюли (`Все`, `Готовы`, `В кулдауне`, `С ошибками`) над списком ключей.

При активной работе автономных агентов, параллельном запуске субагентов и циклических вызовах инструментов запросы неизбежно упираются в ограничения провайдеров (ошибки HTTP 429 Too Many Requests, исчерпание суточных квот или временные сбои на стороне апстрима). В стандартной конфигурации DeepSeek Harness исчерпание одного API-ключа полностью блокирует цепочку рассуждений агента, ломает сохранённое состояние диалога (Replay State) и требует ручного вмешательства администратора.

**`dsh-key-rotation`** реализует отказоустойчивую корпоративную архитектуру **пулов API-ключей с предиктивным контролем лимитов (Token Bucket) и каскадным переключением на резервных провайдеров**, нативно интегрированную в микроядро Cordis.

В отличие от внешних прокси-маршрутизаторов, подменяющих идентификаторы моделей, `dsh-key-rotation` работает на уровне перехвата `ctx.credentials.resolve` и хука `llm/stream`:
* **Идентичность провайдера остаётся неизменной**: Внутреннее Replay-состояние агента `pi-ai` и контекст инструментов остаются на 100% консистентными.
* **Предиктивный Token Bucket**: Перегруженные ключи пропускаются **до** выполнения сетевого запроса, устраняя задержку на сетевой ретрай.
* **Балансировка Least-Connections**: Запросы равномерно распределяются по свободным ключам с контролем параллелизма (`maxConcurrency`).
* **Автономное самовосстановление и каскад**: Просроченные кулдауны простаивающих ключей снимаются автоматически, а при полном исчерпании пула запрос бесшовно передаётся запасному провайдеру.

---

## 🏗️ Архитектура и жизненный цикл запроса

```mermaid
graph LR
    subgraph ClientLayer ["Уровень клиента и агента"]
        UserMsg["Сообщение агента / пользователя"] --> Adapter["Адаптер модели pi-ai"]
    end

    subgraph RotationEngine ["Ядро dsh-key-rotation"]
        Adapter --> StreamHook["Перехватчик llm/stream"]
        StreamHook --> BucketCheck{"Token Bucket\nПроверка RPM / TPM"}
        BucketCheck -->|В пределах нормы| ConcurrencyCheck{"Трекер параллелизма\nLeast-Connections"}
        BucketCheck -->|Лимит исчерпан| NextKey1["Выбор следующего здорового ключа"]
        ConcurrencyCheck -->|Слот свободен| KeyResolver["ctx.credentials.resolve"]
        ConcurrencyCheck -->|Слот занят| NextKey1
        
        KeyResolver --> ActiveKey["Активный ключ (в работе)"]
        
        ActiveKey -.->|HTTP 429 / Quota / Ошибка| Failover["Мгновенный failover"]
        Failover --> BackoffCalc["Экспоненциальный бэкофф и карантин"]
        Failover --> NextKey2["Повтор со следующим ключом (без потери токенов)"]
        Failover -.->|Все ключи в кулдауне| CascadeEngine["Межпровайдерный каскад"]
        
        BackoffCalc --> QuotaWindow["Календарный сброс / Полночь UTC/PST"]
        BackoffCalc --> SelfHeal["Self-Heal sweep простаивания"]
        SelfHeal -->|Кулдаун истёк| PoolReady["Возврат в пул готовых ключей"]
    end

    subgraph UpstreamLayer ["Эндпоинты провайдеров"]
        ActiveKey --> UpstreamAPI["Основной API провайдера"]
        CascadeEngine --> FallbackAPI["Резервный API провайдера"]
    end

    style ClientLayer fill:#1e1e2e,stroke:#89b4fa,stroke-width:2px,color:#cdd6f4
    style RotationEngine fill:#181825,stroke:#cba6f7,stroke-width:2px,color:#cdd6f4
    style UpstreamLayer fill:#11111b,stroke:#a6e3a1,stroke-width:2px,color:#cdd6f4
```

---

## ✨ Исчерпывающий разбор возможностей

### 🔄 1. Прозрачная ротация и мгновенный Failover
* **Сохранение сессии агента**: Ротация подменяет только физический API-токен, оставляя неизменным ID провайдера. Исключает падения `INVALID_REPLAY_STATE` в мульти-инструментальных сценариях.
* **Бесшовный повтор до отдачи чанков**: Если ключ падает с ошибкой до начала генерации первого токена, запрос прозрачно перенаправляется на следующий доступный ключ.
* **Полный спектр кодов переключения**: Авто-переключение при ошибках `QUOTA`, `RATE_LIMIT`, `SERVER`, `TIMEOUT`, `TRANSPORT`, `EMPTY_RESPONSE`, `UNKNOWN_MODEL`, `AUTH` и `INVALID`.
* **Интеллектуальный парсер текста ошибок**: Регулярные выражения (`SWITCHABLE_MESSAGE_PATTERN`) распознают текстовые сообщения об исчерпании лимитов, которые SDK провайдеров выбрасывают как неструктурированные исключения.
* **Защита нестриминговых вызовов**: Синхронные операции (эмбеддинги, батч-оценки) защищены хуком `agent/request-error`.

### ⏱️ 2. Предиктивный Token Bucket и контроль параллелизма
* **Token Bucket / Leaky Bucket (`lib/bucket.js`)**: Скользящее минутное окно отслеживания запросов (`rpmLimit`) и токенов (`tpmLimit`). Блокирует исчерпанный ключ **до** отправки запроса в сеть, исключая потерю времени на сетевой 429.
* **Балансировщик Least-Connections (`lib/concurrency.js`)**: Отслеживает активные in-flight соединения на каждом ключе (`inFlight`). Равномерно распределяет параллельную нагрузку и соблюдает лимит `maxConcurrency`.
* **Авто-очистка зависших блокировок**: При аварийном разрыве сетевых соединений счетчики соединений автоматически очищаются через 5 минут.

### 🛡️ 3. Автономное самовосстановление и каскадный Failover
* **Межпровайдерный каскад (`lib/cascade.js`)**: При исчерпании всех ключей выбранного провайдера запрос автоматически каскадируется на настроенного резервного провайдера (`cascade: [{ provider, model }]`).
* **Sandbox-пробы ключей (`lib/sandbox.js`)**: По запросу выполняется `/models`-проба ключа перед возвратом в ротацию; простаивающие кулдауны снимаются self-heal sweep.
* **Календарный сброс квот (`lib/quota-window.js`)**: Учитывает окна сброса суточных квот провайдеров (`midnight_utc`, `midnight_pst`, `rolling_24h`), снимая карантин ровно в момент обновления лимитов у апстрима.
* **Экспоненциальный бэкофф (`lib/pool.js`)**: Повторные сбои на ключе прогрессивно увеличивают время кулдауна (базовое → ×2 → ×4 → максимум ×8).

### 🎯 4. Маршрутизация по моделям
* **Модельные подпулы (`lib/pool.js`)**: Назначение выделенных ключей под конкретные модели (например, отдельные ключи для тяжелых reasoning-моделей и дешевые ключи для утилит).
* **Токен-квоты на пару «модель × ключ» (`lib/model-quota.js`)**: Локальный лимит токенов для отдельного ключа в отдельной модели. Ключ, исчерпавший бюджет, пропускается **только для этой модели**: исчерпанная квота `claude-sonnet` не отключает тот же ключ для `claude-opus`.
* **Тегирование ключей**: Метки приоритета (`production`, `background`, `eval`) для разделения квот между интерактивными и фоновыми задачами.

#### Токен-квоты на пару «модель × ключ»

`tokenLimit` действует на **один ключ в одном настроенном модельном пуле**. Каждый пул хранит собственный счетчик, поэтому изоляция «ключ × модель» обеспечивается структурно:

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

Что важно знать:

* `tokenLimit` — сколько токенов ключ может израсходовать в одном модельном пуле за текущее окно. Отсутствующее, `null`, нечисловое или неположительное значение означает **отсутствие локального лимита**; без секции `quotas` поведение полностью совпадает с предыдущими версиями.
* **`quotaResetWindow`** управляет моментом сброса (`midnight_utc`, `midnight_pst`, `rolling_24h`). Сброс ленивый: таймеры на каждый ключ не создаются, счетчик обнуляется при первом обращении после `resetAt`.
* **Расход считается по `usage`, которое вернул успешный ответ.** Ошибки, прерывания, отказы и повторные попытки не тарифицируются; при отсутствии `usage` расход не додумывается.
* **Провайдеры, не возвращающие `usage`, не могут учитываться точно** — такие запросы не списываются, поэтому бюджет исчерпывается только по реально отчитавшимся ответам.
* Последний прошедший запрос может немного превысить лимит, как и параллельные запросы: резервирования токенов в этой версии нет.
* Локальная квота **fail closed**: когда бюджета нет ни у одного ключа, запрос не уходит в апстрим и исходный ключ **не** используется в обход лимита — пул переходит в существующий сценарий исчерпания/каскада.
* Исчерпание бюджета — это не сбой ключа: кулдаун, счетчики ошибок и флаг `broken` не выставляются, а ошибки QUOTA от провайдера остаются внутри того модельного пула, который обслужил запрос.

### 📊 5. Телеметрия, аналитика и интерактивные вебхуки
* **Интерактивные вебхуки (`lib/webhook.js`)**: Отправка форматированных алертов с кнопками действий в **Telegram** (Inline Keyboards), **Discord** (Action Rows) и **Slack** (Block Kit). Администратор может сбросить кулдаун или отключить провайдер прямо из мессенджера.
* **Отчеты об использовании и расходах (`lib/usage-report.js`)**: Учет суточного числа запросов и расчетной стоимости по каждому ключу с экспортом в CSV/JSON (`GET /dsh-key-rotation/usage`).
* **Гистограмма задержек SLO (`lib/histogram.js`)**: Измерение времени до первого токена (TTFT) и расчет индекса здоровья пула (`0..100`).

### 🎚️ 6. Адаптивная маршрутизация по TTFT и зависаниям
* **Потоковая телеметрия по ключу (`lib/adaptive-latency.js`)**: фиксирует время до первого токена по первому контентному чанку (монотонные часы) и события `StreamStallError` для каждого ключа, затем считает EWMA TTFT и долю зависаний в скользящем окне затухания.
* **Опциональный модификатор**: при `adaptiveLatencyRouting: true` (по умолчанию `false`) ключи, у которых EWMA TTFT выше `ttftDegradeThresholdMs` или накопилось `adaptiveLatencyMinSamples` зависаний, уходят в конец порядка попыток. Холодный старт (меньше `adaptiveLatencyMinSamples` замеров) и не-стриминговые запросы ключ не деградируют; штраф затухает по мере устаревания замеров в `adaptiveLatencyWindowMs` или при поступлении быстрых ответов.
* **Наблюдаемость и отображение**: `/dsh-key-rotation/status` отдаёт по ключу `ttftEwmaMs`, `stallRate`, `adaptivePenalized`, трассировка выбора пишет `DEPRIORITIZED / ADAPTIVE_LATENCY`, а в строках провайдера показываются бейджи TTFT/stall под отдельным переключателем `showLatencyIndicators`.

### 🎭 7. Shadow-режим (Dry-Run) политик
* **Оценка без побочных эффектов (`lib/shadow-policies.js`)**: `shadowPolicies.preemptiveYield`, `shadowPolicies.cascade`, `shadowPolicies.budgetBlock` (по умолчанию выключены) вычисляют, как поступила бы политика, и записывают `SHADOW_PREEMPTIVE_YIELD`, `SHADOW_CASCADE` или `SHADOW_BUDGET_HIT` в трассировку выбора и счётчики `shadowHits` провайдера.
* **Без изменения маршрута**: shadow preemptive yield сохраняет исходный порядок кандидатов, shadow cascade вычисляет целевой фоллбэк без вызова другого провайдера и без изменения состояния маршрутизации, а shadow budget block пропускает запрос без отказа (и в резолвере, и в периодическом sweep бюджета). При выключенном shadow поведение полностью совпадает с прежним.
* **Статус и отображение**: `/dsh-key-rotation/status` отдаёт `shadowPolicies` и `shadowHits` (счётчики живут в рамках процесса и сбрасываются при рестарте); строка счётчиков в строке провайдера управляется `showShadowIndicators`.

---

### 🧭 9. QoS-линии, авто-дрейн баланса, What-If Replay, TTL ключей и атрибуция источников
- **QoS-линии трафика**: при `qosLanesEnabled: true` запросы классифицируются как `interactive`, `subagent` или `background` (по `qosLane`, маркерам субагента, `initiator`/`source` и тегам). Интерактивный чат первым получает `interactiveReservedKeysCount` резервных ключей и защищённую долю `interactiveReservedRatio` (по умолчанию 0.4) RPM/TPM-ёмкости. Фон/subagent используют общие ключи; при отсутствии интерактивной нагрузки в `shared-burst` свободная ёмкость может заимствоваться. При превышении фонового лимита запрос уходит в cascade к `backgroundCascadeTarget` (или настроенному `cascade`) либо завершается контролируемой ошибкой `QOS_BACKGROUND_THROTTLED`; одиночный ключ не создаёт deadlock для interactive. `/status` отдаёт `qosLanes`, `/metrics` экспортирует active/request/throttled/cascade по линиям.
- **Авто-дрейн при низком балансе**: opt-in `balanceAutoDrainEnabled` (по умолчанию `false`). При балансе ниже `balanceDrainMinUsd` ключ переводится в обратимый drain (`KeyDrainManager`): активные стримы доигрываются, новые запросы выбирают другие ключи; пополнение выше порога + `balanceUndrainHysteresisUsd` автоматически снимает drain при `balanceAutoUndrainOnTopUp`. `balanceProtectLastKey` не дренит последний рабочий ключ без cascade. Запросы баланса идут через `safeFetchJson` с DNS/SSRF-проверкой, проверки кэшируются с интервалом `balanceCheckIntervalMs` (мин. 300000 мс); ошибки/`null`/неподдерживаемый провайдер не дренируют (fail-safe). Ручное обновление `/balance` сразу применяет ту же политику по свежему результату. Событие `BALANCE_LOW_DRAIN` отправляется через notify queue с суточной дедупликацией; причина видна в карточке ключа и чипе шапки.
- **What-If Replay**: трассировка выбора сохраняет обезличенный снимок (opaque id кандидатов, key tails, веса/тиры, cooldown/draining/expiry/active/p95/остаток квоты — без сырых секретов). `POST /dsh-key-rotation/simulate` принимает `{ traceId, overrides: { strategy, weights, cascade, preemptiveSafetyMarginTokens, cooldownPeriodMs, ... } }` и офлайн возвращает `actual`, `simulated` и `changedSteps` без сетевых запросов (зафиксированные `FAILED`-шаги воспроизводятся как ошибки; `cooldownPeriodMs` меняет существующие cooldown и cooldown симулируемых ошибок); неизвестный/устаревший id → `404 trace-not-found`. В панели трассировки есть кнопка Replay / What-If и закрываемая по Escape сравнительная панель с локалями `en`/`zh`.
- **TTL ключей и холодный Canary-зонд**: per-key `expiresAt` и `rotateAfterDays` (по `keys`) плюс `expiryWarnDays` (по умолчанию 7) дают эффективный срок, `daysLeft`/`expirySoon` в `/status`, бейдж предупреждения в строке ключа и суточные алерты на порогах 7/3/1 дней. Opt-in `canaryProbeEnabled` периодически проверяет до двух спящих ключей за тик (`canaryIdleThresholdMs`, `canaryIntervalMs`) бесплатным `/models`-пробником через `safeFetchJson`; явный `401`/`403` отзывает ключ и шлёт уведомление в notify queue, временные `5xx`/сетевые ошибки никогда не отзывают. Таймеры `unref()` и снимаются при dispose.
- **Безопасная атрибуция источников**: `GET /dsh-key-rotation/usage` поддерживает `groupBy=provider|source|model` (JSON/CSV); теги вызывающих нормализуются в allowlist-формат (`interactive`, `subagent[:role]`, `cron`, `background`, `plugin|role|tool|agent:<id>`; неизвестные/PII → `other`) с лимитом `MAX_ATTRIBUTION_SOURCES_PER_DAY` (остаток → `other`), а бакеты хранят requests, input/output/cached tokens, ошибки 429/5xx и оценку стоимости с 30-дневной компакцией и персистентностью. CSV экранирует формульные префиксы (`=`, `+`, `-`, `@`, включая случай после ведущих пробелов) апострофом; невалидные `groupBy`/`days` → `400`, недоверенные запросы → `403`. В карточке провайдера добавлен компактный выбор группировки для CSV-экспорта.

## 🖥️ Панель управления в Web GUI

Управление доступно в разделе **Настройки → Ротация ключей** или через быстрый виджет в шапке.

| Элемент интерфейса | Описание |
|---|---|
| **Виджет в шапке / статусбаре** | Компактный статус: 🟢 `Все в норме` \| 🟡 `Есть ключи в кулдауне` \| 🔴 `Пул исчерпан` с быстрым всплывающим меню. |
| **Матрица здоровья (1-Click Matrix)** | Интерактивная таблица "Health Matrix" с параллельным зондированием всех ключей, моделей и отображением задержки TTFT. |
| **Быстрое добавление ключей** | Добавление ключа в 1 клик с автогенерацией имени (`<PROVIDER>_API_KEY`, `_2`, `_3`) и маскировкой. |
| **Живые бейджи статуса** | Индикаторы: `Используется`, `Готов`, `Остывает` (с живым таймером обратного отсчета) и `Не найден`. |
| **Приоритет ключей** | Кнопки <kbd>↑</kbd> и <kbd>↓</kbd> для настройки точного порядка перебора в пуле. |
| **Чекбоксы кодов ошибок** | Наглядные переключатели условий срабатывания ротации. |
| **Детектор утечек секретов** | Валидация форматов токенов (`lib/keycheck.js`) и защита от случайной вставки приватных SSH/RSA-ключей. |
| **Импорт из `.env`** | Массовая загрузка пар `KEY=value` из файлов конфигурации. |
| **Отмена действий (5 сек)** | Всплывающая плашка отмены при случайном удалении ключа или пула. |
| **Редактирование модельных пулов и квот токенов** | Управление списками ключей по моделям для каждого провайдера и настройка лимитов токенов с отображением расхода, остатка и таймера сброса. |
| **График активности** | Наглядная статистика запросов и динамики использования ключей. |
| **Адаптивная задержка и shadow-стратегии** | Настройки opt-in TTFT/stall адаптивной маршрутизации и dry-run shadow-политик, бейджи TTFT/stall в строках ключей и строка счётчиков shadow у провайдера (каждый индикатор можно отключить отдельно). |

---

## 🔒 Безопасность и хранение секретов

* **Никаких открытых секретов в конфигурации**: В настройках плагина хранятся только имена переменных окружения (например, `PROVIDER_API_KEY`).
* **Защищённое хранилище хоста**: Реальные значения ключей сохраняются в `$DSH_HOME/.credentials.yaml` сервисом `Credentials`.
* **Маскировка в браузере (5 символов)**: Браузер получает только последние 5 символов ключа для визуального отличия. Для коротких ключей (длиной <= 5 символов) возвращается безопасная маскировочная заглушка `***`, исключающая раскрытие ключа целиком.
* **Fail-Closed изоляция Loopback и Same-Origin**: Все управляющие эндпоинты строго проверяют происхождение через `isTrustedBridgeRequest`: пир сокета и заголовок `Host` обязаны быть loopback (`127.0.0.1`, `::1`, `localhost`), запросы `sec-fetch-site: cross-site` безусловно отклоняются. Заголовок `Origin`, если передан, обязан быть http(s) loopback и в точности совпадать с `Host`. Для `POST`/`PUT`/`PATCH`/`DELETE` заголовок `Origin` обязателен, а для `GET`/`HEAD`/`OPTIONS` допускается его отсутствие, поскольку браузеры не передают `Origin` при чтении с того же источника (иначе страница настроек блокировалась бы сама собой).
* **Fail-Closed резолвер при исчерпании пула**: Если все ключи в пуле исчерпаны, приостановлены, истекли или заблокированы по RPM/TPM, резолвер завершается с ошибкой `LOCAL_POOL_EXHAUSTED`, исключая скрытую утечку исходного неконтролируемого ключа.
* **SSRF-защита и блокировка DNS Rebinding**: Маршрут импорта пулов провайдеров разрешает исключительно HTTPS, валидирует все IP-адреса, включая IPv4-mapped и IPv4-compatible IPv6 представления (`::ffff:127.0.0.1`, `::ffff:7f00:1`, `64:ff9b::/96`), и выполняет проверку адреса в момент соединения (connect-time DNS validation) через диспетчер undici для защиты от TOCTOU DNS rebinding.
* **Сквозной отзыв и наследование статусов**: Пул конкретной модели автоматически наследует флаги паузы, отзыва и срок действия базового провайдера; перманентный сбой аутентификации 401 немедленно отзывает ключ во всех связанных пулах.

---


### 🔁 8. Обновление плагина в один клик

В карточке настроек есть раздел **Updater**:

1. **Проверить обновления** — `GET /api/dsh-key-rotation/update` возвращает `currentVersion`, `latestVersion`, `updateAvailable`, `canAutoUpdate` (только метаданные версии).
2. **Обновить сейчас** — `POST` ставит точную последнюю npm-версию штатным `dsh plugin add`. Запрос принимается только с loopback и совпадающим same-origin `Origin`/`Host`; иначе `403`.
3. После установки UI предлагает **перезапустить DSH**.

Без `--force`, без raw shell и установки из worktree/DEV. Обновление — только по явному нажатию. Апдейтер определяет каталог профиля по тому же правилу, что и ядро DSH (`DSH_HOME`, иначе `~/.dsh`, далее `profiles/<name>`), учитывает явный `DSH_PROFILE_DIR` и отключает автоматическую установку, если выбранное имя профиля расходится с именем каталога.

## Требования

- **DeepSeek Harness (DSH)**: `>=0.2.1-rc.2 <0.4.0-0 || >=0.3.0-alpha.1 <0.4.0-0 || >=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=18`
- **Сервисы ядра**: `@deepseek-ai/dsh-llm`, `@deepseek-ai/dsh-settings`, `@deepseek-ai/dsh-host-webserver`, `@deepseek-ai/dsh-session-projection`, `@deepseek-ai/dsh-credentials`

## 📦 Установка

```bash
# Установка через менеджер плагинов DSH (профиль web):
dsh plugin --profile web add @goodandready/dsh-key-rotation

# Или напрямую из GitHub:
dsh plugin --profile web add github:GooDAnDReaDY/dsh-key-rotation
```

> [!IMPORTANT]
> После установки перезапустите веб-сервис DeepSeek Harness и обновите вкладку браузера:
> ```bash
> systemctl --user restart dsh-web
> ```

---

## ⚙️ Пример конфигурации (`settings.yaml`)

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
  # Адаптивная маршрутизация по TTFT/stall (опционально)
  adaptiveLatencyRouting: false
  ttftDegradeThresholdMs: 3000
  stallPenaltyWeight: 1
  adaptiveLatencyMinSamples: 3
  adaptiveLatencyWindowMs: 900000
  showLatencyIndicators: true
  # Shadow-политики (dry-run)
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

### Таблица параметров

| Параметр | Тип | По умолчанию | Описание |
|---|---|---|---|
| `switchCodes` | `string[]` | `[QUOTA, RATE_LIMIT, ...]` | Список кодов ошибок, инициирующих немедленный переход на следующий ключ. |
| `cooldownMs` | `number` | `60000` (1 мин) | Базовая длительность нахождения ключа в карантине (в мс). |
| `concurrencyLimit` | `number` | `0` (отключено) | Лимит одновременных активных запросов на ключ (0 = без ограничений). |
| `quotaResetWindow` | `object` | `{ type: 'midnight_utc', hour: 0 }` | Календарное расписание сброса квот как для апстрима, так и для локальных квот токенов моделей (`midnight_utc`, `midnight_pst`, `rolling_24h`). |
| `adaptiveLatencyRouting` | `boolean` | `false` | Опциональная адаптивная сортировка: медленные или зависающие ключи уходят в конец порядка попыток. |
| `ttftDegradeThresholdMs` | `number` | `3000` | Порог EWMA TTFT: выше него ключ штрафуется после накопления достаточного числа замеров. |
| `stallPenaltyWeight` | `number` | `1` | Вес доли зависаний в оценке штрафа (`0` отключает штраф за stall). |
| `adaptiveLatencyMinSamples` | `number` | `3` | Минимум замеров до применения штрафа по TTFT или stall (безопасный холодный старт). |
| `adaptiveLatencyWindowMs` | `number` | `900000` | Скользящее окно и интервал затухания замеров TTFT/stall по ключу. |
| `showLatencyIndicators` | `boolean` | `true` | Показывать бейджи TTFT и stall в строках ключей провайдера (только отображение). |
| `shadowPolicies` | `object` | `{preemptiveYield:false,cascade:false,budgetBlock:false}` | Dry-run оценка политик: счётчики shadow без перестановки, блокировки или каскада. |
| `showShadowIndicators` | `boolean` | `true` | Показывать строку счётчиков shadow в строках провайдера (только отображение). |
| `providers[].adaptiveLatencyRouting` | `boolean` | наследуется | Переопределение адаптивной маршрутизации на уровне провайдера. |
| `providers[].ttftDegradeThresholdMs` | `number` | наследуется | Переопределение порога TTFT на уровне провайдера. |
| `providers[].stallPenaltyWeight` | `number` | наследуется | Переопределение веса штрафа за stall на уровне провайдера. |
| `providers[].adaptiveLatencyMinSamples` | `number` | наследуется | Переопределение минимума замеров на уровне провайдера. |
| `providers[].adaptiveLatencyWindowMs` | `number` | наследуется | Переопределение окна затухания на уровне провайдера. |
| `cascade` | `array` | `[]` | Цепочка резервных провайдеров при исчерпании всех ключей основного пула. |
| `notifyWebhook` | `string` | `""` | URL вебхука для интерактивных алертов в Telegram, Discord или Slack. |
| `providers` | `array` | `[]` | Список настроек провайдеров `{ provider, keys, rpmLimit, tpmLimit, models }`. |
| `providers[].models` | `object` | `{}` | Модельные подпулы: `{ <model>: { keys: [...], weights: [...], quotas: { <REF>: { tokenLimit } } } }`. Модельный пул может содержать ключи, отсутствующие в базовом пуле. |
| `providers[].models.<model>.quotas` | `object` | `{}` | Локальные бюджеты токенов по ключам. Если не указано — без ограничений. См. [Токен-квоты на пару «модель × ключ»](#токен-квоты-на-пару-модель--ключ). |

#### Дополнительные глобальные параметры

| Параметр | Тип | По умолчанию | Описание |
|---|---|---|---|
| `maxCooldownMs` | `number` | не задано | Верхний предел кулдауна ключа (мс). |
| `notifyThreshold` | `number` | `3` | Порог исчерпаний пула до отправки вебхука. |
| `selfHealCooldown` / `selfHealIdleMs` | `boolean` / `number` | `true` / `3600000` | Периодическое снятие кулдауна простаивающих ключей и порог простоя (мс). |
| `latencyEnabled` / `latencyWindow` | `boolean` / `number` | `true` / `200` | Запись гистограмм задержек по ключам и размер окна выборки. |
| `rateLimitThreshold` / `proactiveRateLimitGuard` | `number` / `boolean` | `0.1` / `true` | Доля остатка лимита и общий выключатель проактивной паузы. |
| `selfHealingIntervalMinutes` | `number` | `30` | Интервал самоисцеления (минуты). |
| `routingStrategy` | `string` | `round-robin` | Стратегия по умолчанию: `round-robin`, `least-loaded`, `lowest-latency`, `sticky`, `tier-priority`. |
| `rpmLimit` / `tpmLimit` | `number` | `0` / `0` | Глобальные лимиты RPM / TPM на ключ (0 = выкл.). |
| `webhookActionToken` | `string` | `""` | Секретный токен интерактивных вебхук-колбэков (маскируется). |
| `expiryWarnDays` | `number` | `7` | Предупреждать об истечении ключа за N дней. |
| `switchNotify` / `switchNotifyThrottleMs` | `boolean` / `number` | `false` / `60000` | Вебхук при переключении ключа и минимальный интервал (мс). |
| `maxDurationMs` / `maxAttempts` | `number` | `0` / `0` | Бюджет длительности / попыток на запрос (0 = без лимита). |
| `persistenceEnabled` / `persistencePath` | `boolean` / `string` | `true` / `""` | Сохранение состояния между рестартами и путь к файлу состояния. |
| `proactiveHealthProbing` / `proactiveProbeIntervalMs` | `boolean` / `number` | `false` / `60000` | Периодические пробы простаивающих ключей и интервал (мс). |
| `microThrottling` / `microThrottleMaxMs` | `boolean` / `number` | `false` / `1000` | Короткое ожидание вместо пропуска у границы окна; максимум (мс). |
| `earlyWarningNotify` / `earlyWarningKeyThreshold` | `boolean` / `number` | `false` / `0.25` | Вебхук при падении доли здоровых ключей ниже порога. |
| `warnBelowHealthy` | `number` | `0` | Порог предупреждения о низком здоровье пула (0 = выкл.). |
| `latencySloMs` | `number` | `0` | Порог SLO задержки в мс (0 = выкл.). |
| `stallDetectionEnabled` / `stallTimeoutMs` / `stallInitialTimeoutMs` | `boolean` / `number` / `number` | `true` / `15000` / `30000` | Watchdog зависаний потока и таймауты между чанками / до первого чанка (мс). |
| `preemptiveRotationEnabled` / `preemptiveSafetyMarginTokens` / `preemptiveSafetyMarginRequests` | `boolean` / `number` / `number` | `true` / `4000` / `2` | Предиктивная ротация при малом остатке квоты; запасы токенов и запросов. |
| `cacheAffinityEnabled` / `cacheAffinityTtlMs` / `cacheAffinityPrefixChars` | `boolean` / `number` / `number` | `true` / `300000` / `2048` | Cache-affinity по префиксу промпта, TTL и длина префикса. |
| `subagentPartitionsEnabled` / `subagentReservedKeysCount` / `subagentPartitionStrategy` / `subagentMaxConcurrencyPerKey` | `boolean` / `number` / `string` / `number` | `true` / `0` / `shared-burst` / `2` | Партиции субагентов, резерв интерактивных ключей, стратегия и лимит на ключ. |
| `qosLanesEnabled` / `interactiveReservedKeysCount` / `interactiveReservedRatio` | `boolean` / `number` / `number` | `false` / `1` / `0.4` | QoS-линии: резерв ключей и доля квоты под interactive (0–0.95). |
| `backgroundCascadeTarget` / `showQosIndicators` | `string` / `boolean` | `""` / `true` | Цель cascade для background-линии; переключатель QoS-индикаторов. |
| `balanceAutoDrainEnabled` / `balanceDrainMinUsd` / `balanceCheckIntervalMs` | `boolean` / `number` / `number` | `false` / `1` / `300000` | Авто-дрейн при низком балансе (USD); интервал кэшированной проверки (мин. 300000 мс). |
| `balanceAutoUndrainOnTopUp` / `balanceUndrainHysteresisUsd` / `balanceProtectLastKey` | `boolean` / `number` / `boolean` | `true` / `0.25` / `true` | Авто-возврат после пополнения с гистерезисом; защита последнего рабочего ключа без cascade. |
| `canaryProbeEnabled` / `canaryIdleThresholdMs` / `canaryIntervalMs` | `boolean` / `number` / `number` | `false` / `604800000` / `3600000` | Холодный canary-зонд спящих ключей (бесплатный `/models`; 401/403 отзывает). |

#### Поля записи провайдера

| Параметр | Тип | По умолчанию | Описание |
|---|---|---|---|
| `providers[].weights` / `tiers` | `number[]` | `[]` | Веса round-robin / уровни приоритета по `keys`. |
| `providers[].paused` / `revoked` | `boolean[]` | `[]` | Флаги паузы / отзыва по ключам. |
| `providers[].expiresAt` | `(number\|string)[]` | `[]` | Сроки действия ключей (метка времени/ISO). |
| `providers[].tags` / `labels` | `string[]` | `[]` | Теги провайдера и подписи ключей. |
| `providers[].pinnedRef` | `string` | `""` | Закреплённый ключ, выбираемый первым. |
| `providers[].costBudgetDaily` / `costBudgetWeekly` / `pauseOnBudget` | `number` / `number` / `boolean` | не задано / не задано / `false` | Дневной/недельный бюджет USD и пауза при превышении. |
| `providers[].cooldownMs` / `maxCooldownMs` | `number` | наследуется | Кулдаун провайдера и верхний предел (мс). |
| `providers[].routingStrategy` | `string` | наследуется | Переопределение стратегии маршрутизации. |
| `providers[].proactiveRateLimitGuard` | `boolean` | наследуется | Переопределение проактивной защиты лимитов. |
| `providers[].rpmLimit` / `tpmLimit` | `number` | наследуется | Лимиты RPM / TPM на ключ у провайдера. |
| `providers[].stallDetectionEnabled` / `stallTimeoutMs` / `stallInitialTimeoutMs` | `boolean` / `number` / `number` | наследуется | Переопределения watchdog зависаний. |
| `providers[].preemptiveRotationEnabled` / `preemptiveSafetyMarginTokens` / `preemptiveSafetyMarginRequests` | `boolean` / `number` / `number` | наследуется | Переопределения предиктивной ротации. |
| `providers[].cacheAffinityEnabled` / `cacheAffinityTtlMs` / `cacheAffinityPrefixChars` | `boolean` / `number` / `number` | наследуется | Переопределения cache-affinity. |
| `providers[].subagentPartitionsEnabled` / `subagentReservedKeysCount` / `subagentPartitionStrategy` / `subagentMaxConcurrencyPerKey` | `boolean` / `number` / `string` / `number` | наследуется | Переопределения партиций субагентов. |
| `providers[].models.<model>.keys` / `weights` | `string[]` / `number[]` | `[]` | Ключи и веса модельного подпула. |
| `providers[].models.<model>.rpmLimit` / `tpmLimit` | `number` | наследуется | Лимиты RPM / TPM на ключ у модели. |
| `providers[].rotateAfterDays` / `providers[].expiryWarnDays` | `number[]` / `number` | `[]` / наследуется | TTL по возрасту ключа (по `keys`) и окно предупреждения об истечении. |
| `providers[].qosLanesEnabled` / `interactiveReservedKeysCount` / `interactiveReservedRatio` / `backgroundCascadeTarget` | `boolean` / `number` / `number` / `string` | наследуется | Переопределения QoS-линий провайдера. |
| `providers[].balanceAutoDrainEnabled` / `balanceDrainMinUsd` / `balanceCheckIntervalMs` / `balanceAutoUndrainOnTopUp` / `balanceUndrainHysteresisUsd` / `balanceProtectLastKey` | `boolean` / `number` / `number` / `boolean` / `number` / `boolean` | наследуется | Переопределения авто-дрейна баланса. |
| `providers[].canaryProbeEnabled` / `canaryIdleThresholdMs` / `canaryIntervalMs` | `boolean` / `number` / `number` | наследуется | Переопределения холодного canary-зонда. |

---

## 🔌 Справочник HTTP Bridge API

Все служебные маршруты требуют локальной авторизации (`127.0.0.1` / `::1`) и проверки Same-Origin (если не указано, что используется токен):

| Маршрут | Метод | Описание |
|---|---|---|
| `/dsh-key-rotation/status` | `GET` | Текущий снимок состояния здоровья, активных ключей и кулдаунов. Модельные подпулы возвращаются как отдельные записи с полем `model`, а каждый ключ содержит `modelQuota` (`null` = без ограничений). Также отдаёт по ключу `ttftEwmaMs`, `stallRate`, `adaptivePenalized`, `daysLeft`/`expirySoon`, `draining`/`drainReason`, настройки адаптивной маршрутизации провайдера, `shadowPolicies`, `shadowHits`, `qosLanes`, `attribution` и переключатели `showLatencyIndicators` / `showShadowIndicators` / `showQosIndicators`. |
| `/dsh-key-rotation/health` | `GET` | Liveness и агрегированные счётчики здоровья (включая draining-ключи и причины дрейнa). |
| `/dsh-key-rotation/usage` | `GET` | Сводные метрики использования в JSON или CSV (`?format=csv`); параметры `days` (1–90), `format`, `provider` и `groupBy=provider|source|model` (атрибуция с токенами, кэшем, 429/5xx и стоимостью; CSV защищён от инъекций). Невалидные параметры → 400. |
| `/dsh-key-rotation/snapshot` | `GET` / `POST` | Чтение снимка состояния или импорт валидированного снимка. |
| `/dsh-key-rotation/config` | `GET` / `PUT` / `DELETE` | Чтение, изменение или сброс активных параметров ротации и пулов. |
| `/dsh-key-rotation/key` | `PUT` / `DELETE` | Добавление, обновление или удаление ключей в хранилище и пуле (`GET` возвращает 403). |
| `/dsh-key-rotation/reset` | `POST` | Мгновенный сброс кулдаунов, adaptive-замеров и ошибок пула с возвратом ключей в `ready`. |
| `/dsh-key-rotation/import` | `POST` | Импорт пулов провайдеров по HTTPS с SSRF/DNS-валидацией (≤1 МиБ). |
| `/dsh-key-rotation/discover` | `GET` | Сканирование `~/.dsh/.credentials.yaml` и env на нераспределённые ключи. |
| `/dsh-key-rotation/auto-import` | `POST` | Импорт найденных ключей в пулы провайдеров. |
| `/dsh-key-rotation/test` | `POST` | Проверка одного ключа/модели через изолированную песочницу. |
| `/dsh-key-rotation/sandbox-cache` | `GET` | Кэш результатов песочницы. |
| `/dsh-key-rotation/test-matrix` | `GET` / `POST` | Параллельная проверка всех ключей и моделей. |
| `/dsh-key-rotation/preset-limits` | `GET` / `POST` | Поиск преднастроенных лимитов известных моделей. |
| `/dsh-key-rotation/balance` | `GET` / `POST` | Чтение кэша или обновление балансов провайдеров. |
| `/dsh-key-rotation/drain` | `GET` / `POST` / `DELETE` | Плавный вывод ключа из ротации без сброса активных сессий. |
| `/dsh-key-rotation/trace` | `GET` / `DELETE` | Чтение и очистка трейсов выбора ключей. |
| `/dsh-key-rotation/simulate` | `POST` | Симуляция маршрутизации и отказоустойчивости; с `{ traceId, overrides }` офлайн воспроизводит обезличенный снимок трассировки и возвращает `actual`, `simulated`, `changedSteps` (`404 trace-not-found` для неизвестного/устаревшего id). |
| `/dsh-key-rotation/diag` | `GET` / `POST` | Чтение или добавление диагностического буфера. |
| `/dsh-key-rotation/metrics` | `GET` | Экспорт метрик производительности и задержек. |
| `/dsh-key-rotation/export` | `GET` / `POST` | Экспорт маскированной или зашифрованной (AES-256-GCM) конфигурации. |
| `/dsh-key-rotation/config-import` | `POST` | Импорт и расшифровка конфигурации с валидацией. |
| `/dsh-key-rotation/quick-action` | `POST` | Быстрые действия из чата: pin, pause, reset, skip. |
| `/dsh-key-rotation/webhook-action` | `POST` | Интерактивные действия Telegram/Slack (`Authorization: Bearer` или `X-Telegram-Bot-Api-Secret-Token`, timing-safe). |
| `/api/dsh-key-rotation/update` | `GET` / `HEAD` / `POST` | Статус апдейтера (trusted loopback same-origin read guard) или установка точной последней версии через DSH CLI (`isTrustedUpdateRequest`). |

---

## 📄 Лицензия

MIT © [GooDAnDReaDY](https://github.com/GooDAnDReaDY)

### v0.7.39
- **Самоисцеление ключей и фиксация lastUsedAt**: Исправлено чтение меток времени в `healIdleCooldowns`, использующее теперь карту `pool.state.lastUsedAt`. В `credentials.resolve` добавлено сохранение точного времени каждого обращения к ключу, что активирует вывод времени использования в панели мониторинга и корректное самоисцеление ключей после простоя.
- **Оптимизация обращений к buildRuntime**: Устранены повторные вызовы `buildRuntime()` в процедурах периодической очистки, маршруте `/status` и блоке обработки исчерпания пула.
- **Стабилизация CI и устранение утечек таймеров**: Фоновые таймеры дебаунса и очистки теперь отвязываются (`unref`) от цикла событий Node.js, предотвращая зависание раннера. Удалены тесты устаревшего модуля инцидентов.

### v0.7.38
- **Оптимизация горячего пути стриминга**: Устранены 4 избыточных вызова `buildRuntime()` при обработке завершающего чанка в `rotate()` за счёт повторного использования снимка `runtime0`.
- **Парсинг заголовков лимитов без лишних аллокаций**: Оптимизирована функция `extractRateLimit()` — однократный проход по объекту с проверкой длины ключей без постоянных аллокаций строк `.toLowerCase()` и `.toUpperCase()`.
- **Мемоизация строки даты ISO**: Дата текущего дня (`todayIso`) теперь вычисляется ровно один раз на запрос, исключая создание нескольких дублирующих объектов `Date` для `costDays` и `usageDays`.
- **Итеративный подсчет totalUsage**: В эндпоинте статуса `/dsh-key-rotation/status` расчёт суммарного потребления переведён на прямой цикл без аллокации промежуточного массива `[...values()]`.
- **Очистка устаревших записей уведомлений**: При удалении пулов провайдеров из конфигурации автоматически вычищаются связанные ключи из карт троттлинга уведомлений (`budgetNotifiedAt`, `lowHealthNotifiedAt`).

### v0.7.37
- **Изоляция контекста запросов через AsyncLocalStorage**: Полная привязка активного ключа (`pickedRef`), времени старта и попыток к асинхронному контексту вызова через `node:async_hooks`. Устранена гонка, при которой параллельные запросы могли ошибочно штрафовать здоровый ключ соседа.
- **Failover при исключениях в потоке до первого чанка**: Устранено аварийное прерывание потока при транспортных сбоях (например, выброс HTTP 429 до отправки заголовков). Теперь блок перехвата проверяет `isSwitchableError` и прозрачно переключает поток на запасной ключ, если клиенту ещё не было отдано полезных данных.
- **Чистый локальный список кандидатов в rotate()**: Устранена прямая мутация разделяемого массива `pool.weightedRefs` во время выполнения ротации.
- **Автоматический вывод из карантина при успехе проверки**: Успешная проверка ключа через песочницу в настройках (`/dsh-key-rotation/test`) моментально сбрасывает флаги карантина (`failedUntil` и `brokenUntil`).
- **Регулярная компактизация памяти**: Функция `compactUsage(pool, 30, now)` подключена в 30-секундный фоновый таймер пула, предотвращая утечки памяти при непрерывной многомесячной работе.
- **Точные метрики задержки при параллельных вызовах**: Переход с глобальной переменной времени старта на контекстный замер `startMs` гарантирует достоверность p50/p95 latency под нагрузкой.

### v0.7.36
- **Глубокий рефакторинг и деблоатинг**: Удалены 6 неиспользуемых модулей оверинжиниринга (`shadow`, `incident`, `agent-budget`, `region`, `canary`, `maintenance`) и сопутствующие устаревшие эндпоинты.
- **Мемоизация buildRuntime**: Устранено глубокое клонирование и повторный парсинг схемы на каждом токене/чанге стрима.
- **Атомарная ротация указателя**: Устранено состояние гонки при параллельных вызовах инструментов — указатель смещается сразу при выборе кандидата.
- **Точная детекция ошибок**: Прямая проверка кодов HTTP (`429`, `401`, `403`, `5xx`) и gRPC (`RESOURCE_EXHAUSTED`, `UNAVAILABLE`) с фоллбеком на регулярные выражения.
- **Понятные сообщения при исчерпании пула**: Информативное уведомление с таймером восстановления ближайшего ключа.
- **Энергоэффективный опрос (Smart Polling)**: Автоматическая приостановка фонового опроса при неактивной вкладке браузера (`document.visibilityState`).

### v0.7.35
- **Очистка жизненного цикла**: Патч `credentials.resolve` и слушатели событий `ctx.on` (`llm/stream`, `agent/request-error`) переведены в скоупы `ctx.effect` с автоматическим восстановлением функций и отпиской при выгрузке плагина (#238, #239).
- **Роли секретов в схеме**: Полям `incidentGitHubToken` и `webhookActionToken` в схеме `Config` присвоена роль `.role('secret')` для маскирования в UI (#237).
- **Архитектура настроек**: Добавлена нативная интеграция со снимками `settingsScope` в карточке настроек с безопасным фоллбеком на HTTP-мост (#235).
- **Распределение нагрузки и модальные окна (Changed in v0.8.5)**: Диаграмма распределения нагрузки (.krot-load-chart), модальные подтверждения (.krot-modal) и джиттер кулдаунов при 429/5xx (#283, #284).
- **Нативная дизайн-система (Changed in v0.8.3)**: Унификация со стилем `dsh-clinebot`: модульные карточки секций, плитки оперативной телеметрии пулов, капсульные бейджи и системные CSS-токены DSH (#281).
- **Локализация (Changed in v0.8.2)**: Исходные строки только на английском (`en`). Русский и китайский приходят через core `props.t` / translation-плагины. Фолбек активной локали: snapshot → первый `navigator.languages` → `en`. Свой `settings.section` и встроенные `ru`/`zh`-таблицы удалены (#236, #275, #277).
- **Удаление мёртвого кода**: Удалена неиспользуемая функция `mountDashboard` после перехода на header chip (#240).

### Параметры circuit breaker (Changed in v0.8.0)

| Параметр | Тип | По умолчанию | Описание |
|---|---|---|---|
| `circuitBreakerEnabled` | boolean | `true` | Включить/выключить breaker |
| `circuitBreakerThreshold` | number | `5` | Число подряд ошибок до открытия |
| `circuitBreakerOpenMs` | number | `30000` | Длительность open, мс |
| `circuitBreakerHalfOpenProbes` | number | `1` | Проб в half-open |
| `verboseLogging` | boolean | `false` | Подробные логи rotation (шумно) |
| `showChatHeaderChip` | boolean | `true` | Показывать кнопку статуса пула в шапке чата (#25) |

Status API (v0.8.0): у каждого провайдера `circuit`, в корне ответа `meta.expectedClones` и `meta.notifyQueue`.

