import type { CatalogCategory, CatalogItem } from '../lib/types';

interface PluginSeed {
  id: string;
  package: string;
  category: CatalogCategory;
  name: string;
  tagline: string;
  description: string;
  whatYouGet: string[];
  author: string;
  version: string;
  tags: string[];
}

/**
 * Плагины OpenCode: npm-пакеты, которые добавляются в массив plugins
 * в opencode.json. Поэтому все они совместимы только с OpenCode.
 */
function definePlugins(seeds: PluginSeed[]): CatalogItem[] {
  return seeds.map((seed) => {
    const npmUrl = `https://www.npmjs.com/package/${seed.package}`;
    return {
      id: seed.id,
      kind: 'plugin',
      category: seed.category,
      name: seed.name,
      tagline: seed.tagline,
      description: seed.description,
      whatYouGet: seed.whatYouGet,
      author: seed.author,
      version: seed.version,
      tags: seed.tags,
      source: { type: 'url', url: npmUrl },
      homepage: npmUrl,
      compatibility: ['opencode'],
      install: { kind: 'plugin', package: seed.package },
    };
  });
}

export const pluginItems: CatalogItem[] = definePlugins([
  {
    id: 'plugin-openai-codex-auth',
    package: 'opencode-openai-codex-auth',
    category: 'integrations',
    name: 'Вход в OpenAI Codex по подписке',
    author: 'Numman Ali',
    version: '4.4.0',
    tagline:
      'Позволяет OpenCode использовать вашу подписку ChatGPT Plus/Pro через OAuth-вход в Codex.',
    description:
      'Плагин openai-codex-auth. Добавляет OAuth-авторизацию в бэкенд OpenAI Codex, чтобы работать с моделями GPT-5 в OpenCode по подписке ChatGPT Plus/Pro вместо API-ключа.',
    whatYouGet: [
      'Вход через браузер по подписке ChatGPT',
      'Модели GPT-5 / Codex в OpenCode',
      'Без оплаты по API-токенам',
    ],
    tags: ['OpenAI', 'Codex', 'ChatGPT', 'авторизация', 'OAuth'],
  },
  {
    id: 'plugin-gemini-auth',
    package: 'opencode-gemini-auth',
    category: 'integrations',
    name: 'Вход в Google Gemini',
    author: 'jenslys',
    version: '2.0.1',
    tagline:
      'Авторизация в Google Gemini через OAuth — используйте квоты Google AI Pro/Ultra в OpenCode.',
    description:
      'Плагин opencode-gemini-auth. Подключает Gemini через аккаунт Google, чтобы использовать квоты Google AI Pro/Ultra или бесплатный тариф без API-ключа.',
    whatYouGet: [
      'OAuth-вход через аккаунт Google',
      'Модели Gemini в OpenCode',
      'Квоты AI Pro / Ultra и бесплатного тарифа',
    ],
    tags: ['Gemini', 'Google', 'OAuth', 'авторизация'],
  },
  {
    id: 'plugin-antigravity-auth',
    package: 'opencode-google-antigravity-auth',
    category: 'integrations',
    name: 'Antigravity OAuth для Gemini',
    author: 'shekohex',
    version: '0.2.15',
    tagline: 'Добавляет OAuth Antigravity от Google для работы с моделями Gemini в OpenCode.',
    description:
      'Плагин opencode-google-antigravity-auth. Провайдер авторизации Antigravity для Gemini-моделей в OpenCode.',
    whatYouGet: [
      'OAuth Antigravity от Google',
      'Модели Gemini',
      'Провайдер авторизации для OpenCode',
    ],
    tags: ['Gemini', 'Antigravity', 'Google', 'OAuth'],
  },
  {
    id: 'plugin-notifier',
    package: '@mohak34/opencode-notifier',
    category: 'productivity',
    name: 'Уведомления и звуки',
    author: 'mohak34',
    version: '1.4.0',
    tagline:
      'Системные уведомления и звуки, когда агенту нужно разрешение, вопрос или задача завершена.',
    description:
      'Плагин OpenCode Notifier. Присылает системные уведомления и проигрывает звук при запросе разрешения, вопросе к пользователю и завершении задачи.',
    whatYouGet: [
      'Системные уведомления о событиях',
      'Звуковые сигналы',
      'Настройка типов событий',
    ],
    tags: ['уведомления', 'звук', 'notifications'],
  },
  {
    id: 'plugin-wakatime',
    package: 'opencode-wakatime',
    category: 'productivity',
    name: 'WakaTime: учёт времени',
    author: 'angristan',
    version: '1.4.0',
    tagline: 'Отслеживает активность OpenCode и время работы в WakaTime.',
    description:
      'Плагин opencode-wakatime. Отправляет heartbeat-события OpenCode в WakaTime, чтобы видеть статистику времени, проведённого с ИИ-агентом.',
    whatYouGet: [
      'Автоматические heartbeat в WakaTime',
      'Статистика времени с OpenCode',
      'Учёт по проектам',
    ],
    tags: ['WakaTime', 'статистика', 'время', 'метрики'],
  },
  {
    id: 'plugin-token-usage',
    package: 'opencode-token-usage',
    category: 'productivity',
    name: 'Расход токенов и стоимость',
    author: 'ahmadmcer',
    version: '1.0.8',
    tagline:
      'Показывает в сайдбаре расход токенов по сессии: input, output, reasoning, кэш и стоимость.',
    description:
      'Плагин opencode-token-usage. Считает токены каждой сессии (вход, выход, reasoning, кэш) и оценку стоимости, показывая сводку прямо в интерфейсе OpenCode.',
    whatYouGet: ['Счётчик токенов по сессии', 'Оценка стоимости запросов', 'Сводка в сайдбаре'],
    tags: ['токены', 'стоимость', 'расходы', 'статистика'],
  },
  {
    id: 'plugin-supermemory',
    package: 'opencode-supermemory',
    category: 'meta',
    name: 'Долговременная память Supermemory',
    author: 'Supermemory',
    version: '2.3.0',
    tagline:
      'Постоянная память для агента: сохраняет контекст проектов и предпочтения между сессиями.',
    description:
      'Плагин opencode-supermemory. Подключает Supermemory, чтобы OpenCode запоминал факты о проекте и пользователе между сессиями и использовал их в новых задачах.',
    whatYouGet: [
      'Память между сессиями',
      'Учёт предпочтений и конвенций проекта',
      'Работа через сервис Supermemory',
    ],
    tags: ['память', 'Supermemory', 'контекст'],
  },
  {
    id: 'plugin-mem',
    package: 'opencode-mem',
    category: 'meta',
    name: 'Локальная память с векторным поиском',
    author: 'opencode-mem',
    version: '3.3.0',
    tagline: 'Постоянная память на локальной базе Turso с векторным поиском — без облака.',
    description:
      'Плагин opencode-mem. Хранит воспоминания агента локально в Turso и ищет по ним векторным поиском, чтобы возвращать нужный контекст в новых задачах.',
    whatYouGet: [
      'Локальное хранение памяти',
      'Векторный поиск по воспоминаниям',
      'Без внешних сервисов',
    ],
    tags: ['память', 'Turso', 'векторный поиск', 'локальные'],
  },
  {
    id: 'plugin-rules',
    package: 'opencode-rules',
    category: 'meta',
    name: 'Правила проекта из Markdown',
    author: 'Joe Maples',
    version: '2.0.0',
    tagline:
      'Находит markdown-файлы с правилами и подмешивает их в системный промпт агента.',
    description:
      'Плагин opencode-rules. Автоматически находит правила в markdown-файлах проекта и внедряет их в системный промпт, чтобы агент соблюдал конвенции.',
    whatYouGet: [
      'Правила из markdown в промпте',
      'Единые конвенции для команды',
      'Без ручного копирования инструкций',
    ],
    tags: ['правила', 'промпт', 'конвенции', 'markdown'],
  },
  {
    id: 'plugin-dcp',
    package: '@tarquinen/opencode-dcp',
    category: 'productivity',
    name: 'Динамическое сокращение контекста',
    author: 'tarquinen',
    version: '3.2.2',
    tagline: 'Экономит токены, очищая устаревшие выводы инструментов из истории диалога.',
    description:
      'Плагин Dynamic Context Pruning (@tarquinen/opencode-dcp). Убирает устаревшие и дублирующие выводы инструментов из контекста, снижая расход токенов и оставляя важное.',
    whatYouGet: [
      'Очистка устаревших выводов инструментов',
      'Меньше расход токенов',
      'Более длинные продуктивные сессии',
    ],
    tags: ['контекст', 'токены', 'pruning', 'экономия'],
  },
  {
    id: 'plugin-rag',
    package: 'opencode-rag-plugin',
    category: 'dev',
    name: 'Локальный RAG-поиск по коду',
    author: 'Christoph Döllinger',
    version: '2.14.3',
    tagline: 'Семантический поиск по кодовой базе на локальных эмбеддингах.',
    description:
      'Плагин opencode-rag-plugin. Строит локальный индекс кодовой базы и даёт агенту семантический поиск, чтобы быстрее находить нужные файлы и фрагменты кода.',
    whatYouGet: [
      'Семантический поиск по коду',
      'Локальный индекс без облака',
      'Быстрый поиск нужных файлов',
    ],
    tags: ['RAG', 'поиск', 'код', 'эмбеддинги'],
  },
  {
    id: 'plugin-auto-resume',
    package: 'opencode-auto-resume',
    category: 'productivity',
    name: 'Автопродолжение сессий',
    author: 'Daniele Scasciafratte (mte90)',
    version: '1.2.18',
    tagline: 'Автоматически возобновляет зависшие сессии, когда поток модели прервался.',
    description:
      'Плагин opencode-auto-resume. Отслеживает сессии, которые перестали получать ответ, и автоматически отправляет продолжение, если модель зависла.',
    whatYouGet: [
      'Обнаружение зависших сессий',
      'Автоматическое продолжение',
      'Меньше ручных «продолжай»',
    ],
    tags: ['сессии', 'автоматизация', 'стабильность'],
  },
  {
    id: 'plugin-models-discovery',
    package: 'opencode-models-discovery',
    category: 'integrations',
    name: 'Автопоиск совместимых моделей',
    author: 'yuhp',
    version: '2.7.0',
    tagline:
      'Находит OpenAI-совместимые модели у провайдера и добавляет их в конфигурацию OpenCode.',
    description:
      'Плагин opencode-models-discovery. Опрашивает OpenAI-совместимый эндпоинт и автоматически добавляет найденные модели с динамической конфигурацией провайдеров.',
    whatYouGet: [
      'Автоматическое обнаружение моделей',
      'Динамические провайдеры',
      'Меньше ручной настройки моделей',
    ],
    tags: ['модели', 'провайдеры', 'OpenAI-совместимые'],
  },
  {
    id: 'plugin-pty',
    package: 'opencode-pty',
    category: 'dev',
    name: 'Интерактивные PTY-процессы',
    author: 'shekohex',
    version: '0.4.0',
    tagline: 'Запуск фоновых процессов в псевдотерминале: ввод, вывод и управление.',
    description:
      'Плагин opencode-pty. Даёт агенту интерактивные PTY-сессии: запуск фоновых процессов, отправка ввода и чтение вывода.',
    whatYouGet: [
      'Фоновые PTY-процессы',
      'Отправка ввода и чтение вывода',
      'Интерактивные CLI-инструменты',
    ],
    tags: ['терминал', 'PTY', 'процессы'],
  },
  {
    id: 'plugin-command-hooks',
    package: 'opencode-command-hooks',
    category: 'devops',
    name: 'Хуки на события агента',
    author: 'Shane Bishop',
    version: '0.8.0',
    tagline: 'Привязывает shell-команды к событиям инструментов, субагентов и сессий.',
    description:
      'Плагин opencode-command-hooks. Позволяет декларативно запускать shell-команды в ответ на события инструментов, субагентов и сессий.',
    whatYouGet: [
      'Shell-команды на события',
      'Хуки инструментов и сессий',
      'Декларативная настройка',
    ],
    tags: ['хуки', 'автоматизация', 'события', 'shell'],
  },
  {
    id: 'plugin-lazy-loader',
    package: 'opencode-lazy-loader',
    category: 'meta',
    name: 'Ленивая загрузка MCP из навыков',
    author: 'keybrdist',
    version: '1.0.4',
    tagline:
      'Подключает MCP-серверы, описанные внутри навыков, только когда навык понадобился.',
    description:
      'Плагин opencode-lazy-loader. Читает MCP-серверы, встроенные в навыки, и загружает их по требованию, не раздувая контекст заранее.',
    whatYouGet: [
      'MCP-серверы из навыков по требованию',
      'Меньше лишних инструментов в контексте',
      'Совместимость с Agent Skills',
    ],
    tags: ['MCP', 'навыки', 'ленивая загрузка'],
  },
  {
    id: 'plugin-plannotator',
    package: '@plannotator/opencode',
    category: 'productivity',
    name: 'Plannotator: ревью планов',
    author: 'Plannotator',
    version: '0.29.60',
    tagline:
      'Интерактивное ревью планов и диффов в браузере: выделяйте, комментируйте и утверждайте до начала работы.',
    description:
      'Плагин Plannotator (@plannotator/opencode). Открывает план агента в браузере для визуальной разметки: комментарии к блокам, пометки об удалении и правки возвращаются агенту до того, как он начнёт писать код.',
    whatYouGet: [
      'Визуальное ревью плана в браузере',
      'Комментарии и пометки к блокам плана',
      'Согласование правок до старта реализации',
    ],
    tags: ['планирование', 'ревью', 'UI', 'Plannotator'],
  },
  {
    id: 'plugin-oh-my-opencode',
    package: 'oh-my-opencode',
    category: 'meta',
    name: 'Oh My OpenCode: оркестрация агентов',
    author: 'YeonGyu-Kim',
    version: '5.1.201',
    tagline:
      'Батарейки-включены для OpenCode: мультимодельная оркестрация, параллельные фоновые агенты, LSP/AST-инструменты.',
    description:
      'Плагин oh-my-opencode. Расширяет OpenCode готовой оркестрацией: распределяет задачи между моделями и специализированными агентами, запускает фоновых агентов параллельно и добавляет инструменты LSP и AST.',
    whatYouGet: [
      'Мультимодельная оркестрация задач',
      'Параллельные фоновые агенты',
      'LSP- и AST-инструменты для кода',
    ],
    tags: ['оркестрация', 'агенты', 'LSP', 'AST'],
  },
  {
    id: 'plugin-magic-context',
    package: '@cortexkit/opencode-magic-context',
    category: 'meta',
    name: 'Magic Context: память и контекст',
    author: 'CortexKit',
    version: '0.49.181',
    tagline:
      'Кросс-сессионная память и осмысленное управление контекстом для долгих проектов.',
    description:
      'Плагин Magic Context (@cortexkit/opencode-magic-context). Запоминает важное между сессиями и аккуратно управляет контекстом диалога, чтобы агент не терял нить в длинных проектах.',
    whatYouGet: [
      'Память между сессиями',
      'Управление контекстом длинных диалогов',
      'Меньше повторных объяснений',
    ],
    tags: ['память', 'контекст', 'сессии'],
  },
  {
    id: 'plugin-gitlab-auth',
    package: 'opencode-gitlab-auth',
    category: 'integrations',
    name: 'Вход в GitLab',
    author: 'vglafirov',
    version: '3.0.0',
    tagline:
      'Авторизация GitLab в OpenCode: OAuth и персональные токены для корпоративного GitLab.',
    description:
      'Плагин opencode-gitlab-auth. Добавляет провайдер авторизации GitLab через OAuth или personal access token, чтобы использовать OpenCode с корпоративным и self-hosted GitLab.',
    whatYouGet: [
      'OAuth-вход в GitLab',
      'Поддержка персональных токенов',
      'Self-hosted GitLab',
    ],
    tags: ['GitLab', 'OAuth', 'авторизация', 'корпоративный'],
  },
  {
    id: 'plugin-quota',
    package: '@slkiser/opencode-quota',
    category: 'productivity',
    name: 'Квоты и лимиты провайдеров',
    author: 'slkiser',
    version: '6.7.1',
    tagline:
      'Показывает квоты, лимиты и расходы по подпискам и API-ключам прямо в OpenCode (для OpenCode 2.x).',
    description:
      'Плагин opencode-quota (@slkiser/opencode-quota). Отслеживает остатки квот, скорость сброса лимитов и расходы для подключённых провайдеров (GitHub Copilot, OpenAI, Z.ai и других), чтобы не упираться в лимиты внезапно.',
    whatYouGet: [
      'Остатки квот и лимитов',
      'Расход и оценка затрат',
      'Уведомления о приближении лимита',
    ],
    tags: ['квоты', 'лимиты', 'расходы', 'провайдеры'],
  },
  {
    id: 'plugin-rate-limit-fallback',
    package: '@azumag/opencode-rate-limit-fallback',
    category: 'productivity',
    name: 'Fallback при лимитах',
    author: 'azumag',
    version: '1.70.11',
    tagline:
      'Автоматически переключает модель, когда провайдер отвечает 429 или 5xx, и возвращается обратно.',
    description:
      'Плагин opencode-rate-limit-fallback. При ошибках лимитов (429/5xx) временно переключает сессию на резервную модель из настроенного списка, а после восстановления возвращает основную.',
    whatYouGet: [
      'Автопереключение на резервную модель',
      'Обработка 429 и 5xx',
      'Возврат к основной модели',
    ],
    tags: ['fallback', 'лимиты', 'надёжность', 'модели'],
  },
  {
    id: 'plugin-otel',
    package: '@devtheops/opencode-plugin-otel',
    category: 'devops',
    name: 'OpenTelemetry-телеметрия',
    author: 'DEVtheOPS',
    version: '2.1.0',
    tagline:
      'Экспортирует трейсы, метрики и логи OpenCode в любой OTLP-совместимый коллектор.',
    description:
      'Плагин OpenTelemetry (@devtheops/opencode-plugin-otel). Отправляет телеметрию OpenCode V2 (трейсы, метрики, логи) через OTLP в ваш наблюдательный стек — Grafana, Honeycomb, Datadog или собственный коллектор.',
    whatYouGet: [
      'Трейсы, метрики и логи по OTLP',
      'Совместимость с OpenCode V2',
      'Работа с любым OTLP-коллектором',
    ],
    tags: ['OpenTelemetry', 'OTLP', 'наблюдаемость', 'телеметрия'],
  },
  {
    id: 'plugin-langfuse',
    package: '@langfuse/opencode-observability-plugin',
    category: 'integrations',
    name: 'Langfuse: наблюдаемость сессий',
    author: 'Langfuse',
    version: '0.7.0',
    tagline:
      'Отправляет в Langfuse ход сессий, вызовы инструментов и использование токенов для анализа и отладки.',
    description:
      'Официальный плагин Langfuse (@langfuse/opencode-observability-plugin). Экспортирует сессии OpenCode, шаги агента, вызовы инструментов и расход токенов в Langfuse, чтобы анализировать качество, стоимость и поведение агента.',
    whatYouGet: [
      'Трейсы сессий и шагов агента',
      'Учёт токенов и стоимости',
      'Аналитика в Langfuse',
    ],
    tags: ['Langfuse', 'LLM-наблюдаемость', 'трассировка', 'аналитика'],
  },
  {
    id: 'plugin-browser',
    package: 'opencode-browser-plugin',
    category: 'web',
    name: 'Браузер Playwright для агента',
    author: 'heimoshuiyu',
    version: '1.0.1',
    tagline:
      'Полноценные браузерные инструменты на Playwright: вкладки, снимки, клики, ввод и профили.',
    description:
      'Плагин opencode-browser-plugin. Встраивает в OpenCode автоматизацию браузера на Playwright: открытие вкладок, снимки и ссылки элементов, клики и ввод, запуск в headless- или видимом режиме с сохранением профиля.',
    whatYouGet: [
      'Вкладки, снимки и ссылки элементов',
      'Клики, ввод и навигация',
      'Headless и видимый режим с профилем',
    ],
    tags: ['браузер', 'Playwright', 'автоматизация', 'web'],
  },
  {
    id: 'plugin-voice-dictation',
    package: 'opencode-voice-dictation',
    category: 'productivity',
    name: 'Голосовой ввод и озвучка',
    author: 'Fran Carlos',
    version: '0.26.2',
    tagline:
      'Офлайн-диктовка и чтение ответов вслух для OpenCode Desktop и TUI на Windows, Linux и macOS.',
    description:
      'Плагин opencode-voice-dictation. Добавляет локальное распознавание речи для ввода промптов голосом и озвучивание ответов агента — работает офлайн на Windows, Linux и macOS, в Desktop 2.6.1+ и TUI.',
    whatYouGet: [
      'Офлайн-диктовка промптов',
      'Чтение ответов вслух',
      'Windows, Linux и macOS',
    ],
    tags: ['голос', 'диктовка', 'TTS', 'офлайн'],
  },
  {
    id: 'plugin-telegram',
    package: 'opencode-telegram',
    category: 'productivity',
    name: 'Telegram-уведомления и ответы',
    author: 'lifening',
    version: '0.3.0',
    tagline:
      'Присылает события сессий в Telegram и позволяет отвечать на запросы разрешений прямо из чата.',
    description:
      'Плагин opencode-telegram. Отправляет уведомления о завершении задач и запросах разрешений в Telegram-бота, а ответы из чата передаёт обратно агенту — нужно указать токен бота и chat id.',
    whatYouGet: [
      'Уведомления о событиях в Telegram',
      'Ответы на запросы разрешений из чата',
      'Работа через токен бота и chat id',
    ],
    tags: ['Telegram', 'уведомления', 'бот', 'удалённо'],
  },
]);
