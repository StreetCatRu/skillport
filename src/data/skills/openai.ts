import { defineSkills } from './builder';

/** Навыки OpenAI из репозитория openai/skills (папка curated). */
export const openaiSkills = defineSkills([
  {
    id: 'openai-gh-fix-ci',
    name: 'Починка CI в GitHub Actions',
    category: 'devops',
    slug: 'gh-fix-ci',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/gh-fix-ci',
    author: 'OpenAI',
    tagline:
      'Разбирает упавшие проверки PR в GitHub Actions, находит причину и предлагает исправление.',
    description:
      'Навык OpenAI (gh-fix-ci). Через gh CLI смотрит упавшие проверки пулл-реквеста, изучает логи, формулирует план исправления и вносит изменения после согласования.',
    whatYouGet: [
      'Анализ упавших проверок PR',
      'Чтение логов GitHub Actions через gh',
      'План и исправление после подтверждения',
    ],
    tags: ['GitHub Actions', 'CI', 'gh'],
  },
  {
    id: 'openai-gh-address-comments',
    name: 'Ответы на комментарии ревью',
    category: 'dev',
    slug: 'gh-address-comments',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/gh-address-comments',
    author: 'OpenAI',
    tagline: 'Обрабатывает комментарии и замечания к PR в GitHub с помощью gh CLI.',
    description:
      'Навык OpenAI (gh-address-comments). Помогает пройтись по комментариям ревью и issue в открытом PR: проверяет авторизацию gh, читает замечания и вносит правки.',
    whatYouGet: [
      'Сбор комментариев ревью текущего PR',
      'Проверка авторизации gh CLI',
      'Правки по замечаниям',
    ],
    tags: ['GitHub', 'PR', 'ревью'],
  },
  {
    id: 'openai-yeet',
    name: 'Коммит, пуш и PR одной командой',
    category: 'dev',
    slug: 'yeet',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/yeet',
    author: 'OpenAI',
    tagline: 'Быстрый флоу: stage, commit, push и создание Pull Request через GitHub CLI.',
    description:
      'Навык OpenAI (yeet). Запускается, когда пользователь явно просит закоммитить, запушить и открыть PR за один шаг через gh CLI.',
    whatYouGet: [
      'Оформление коммита и пуша',
      'Создание PR через gh',
      'Единый сценарий без ручных команд',
    ],
    tags: ['git', 'commit', 'push', 'PR'],
  },
  {
    id: 'openai-security-best-practices',
    name: 'Аудит безопасности кода',
    category: 'dev',
    slug: 'security-best-practices',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/security-best-practices',
    author: 'OpenAI',
    tagline:
      'Ревью безопасности с учётом языка и фреймворка: типичные уязвимости и их устранение.',
    description:
      'Навык OpenAI (security-best-practices). Проводит проверку кода на соответствие лучшим практикам безопасности для конкретного языка и фреймворка и предлагает улучшения.',
    whatYouGet: [
      'Чек-лист уязвимостей под ваш стек',
      'Замечания по конкретным файлам',
      'Рекомендации по исправлению',
    ],
    tags: ['безопасность', 'аудит', 'ревью'],
  },
  {
    id: 'openai-security-threat-model',
    name: 'Моделирование угроз',
    category: 'dev',
    slug: 'security-threat-model',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/security-threat-model',
    author: 'OpenAI',
    tagline:
      'Строит модель угроз репозитория: границы доверия, активы, сценарии атак и меры защиты.',
    description:
      'Навык OpenAI (security-threat-model). На основе кода и архитектуры репозитория описывает границы доверия, активы, возможности атакующих и пути атак, оформляя результат в Markdown.',
    whatYouGet: [
      'Границы доверия и активы системы',
      'Сценарии атак и способы защиты',
      'Готовый Markdown-документ с моделью угроз',
    ],
    tags: ['безопасность', 'угрозы', 'архитектура'],
  },
  {
    id: 'openai-jupyter-notebook',
    name: 'Jupyter-ноутбуки',
    category: 'data',
    slug: 'jupyter-notebook',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/jupyter-notebook',
    author: 'OpenAI',
    tagline:
      'Создание и правка .ipynb для экспериментов, исследований и обучающих материалов.',
    description:
      'Навык OpenAI (jupyter-notebook). Помогает создавать, редактировать и запускать Jupyter-ноутбуки для экспериментов и туториалов, используя готовые шаблоны.',
    whatYouGet: [
      'Новые ноутбуки из шаблонов',
      'Редактирование существующих .ipynb',
      'Структура экспериментов и туториалов',
    ],
    tags: ['Jupyter', 'Python', 'данные'],
  },
  {
    id: 'openai-speech',
    name: 'Озвучка текста',
    category: 'media',
    slug: 'speech',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/speech',
    author: 'OpenAI',
    tagline:
      'Текст в речь через OpenAI Audio API: дикторская озвучка, подсказки для доступности, пакетная генерация.',
    description:
      'Навык OpenAI (speech). Превращает текст в аудио с помощью OpenAI Audio API и встроенного CLI: поддерживает выбор голоса, формата и пакетную генерацию озвучки.',
    whatYouGet: [
      'Озвучка текста через OpenAI Audio API',
      'Выбор голоса, скорости и формата',
      'Пакетная генерация аудиофайлов',
    ],
    tags: ['TTS', 'аудио', 'озвучка'],
  },
  {
    id: 'openai-transcribe',
    name: 'Транскрибация аудио',
    category: 'media',
    slug: 'transcribe',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/transcribe',
    author: 'OpenAI',
    tagline:
      'Переводит аудио и видео в текст с опциональной диаризацией и подсказками по спикерам.',
    description:
      'Навык OpenAI (transcribe). Транскрибирует записи встреч, интервью и видео, умеет разделять спикеров и подсказывать имена участников.',
    whatYouGet: [
      'Текст из аудио и видео',
      'Диаризация и подсказки по спикерам',
      'Расшифровка интервью и встреч',
    ],
    tags: ['транскрибация', 'аудио', 'спикеры'],
  },
  {
    id: 'openai-cli-creator',
    name: 'Создание CLI из API',
    category: 'dev',
    slug: 'cli-creator',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/cli-creator',
    author: 'OpenAI',
    tagline:
      'Собирает удобную командную строку из OpenAPI-спецификации, curl-примеров, SDK или веб-приложения.',
    description:
      'Навык OpenAI (cli-creator). Помогает агенту спроектировать и собрать композируемый CLI для API или сервиса на основе документации, OpenAPI и существующих скриптов.',
    whatYouGet: [
      'Дизайн команд и аргументов',
      'Генерация CLI по OpenAPI или curl',
      'Обёртка вокруг существующего API или скрипта',
    ],
    tags: ['CLI', 'OpenAPI', 'API'],
  },
  {
    id: 'openai-winui-app',
    name: 'Приложения WinUI 3',
    category: 'dev',
    slug: 'winui-app',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/winui-app',
    author: 'OpenAI',
    tagline:
      'Разработка современных настольных приложений Windows на C# и Windows App SDK с WinUI 3.',
    description:
      'Навык OpenAI (winui-app). Помогает создавать и развивать WinUI 3 приложения: шаблоны проекта, паттерны WinUI Gallery, Windows App SDK и Community Toolkit.',
    whatYouGet: [
      'Создание проекта WinUI 3 на C#',
      'Паттерны интерфейса из WinUI Gallery',
      'Работа с Windows App SDK и Community Toolkit',
    ],
    tags: ['WinUI 3', 'C#', 'Windows'],
  },
  {
    id: 'openai-aspnet-core',
    name: 'ASP.NET Core',
    category: 'dev',
    slug: 'aspnet-core',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/aspnet-core',
    author: 'OpenAI',
    tagline:
      'Разработка веб-приложений на ASP.NET Core по актуальным официальным рекомендациям.',
    description:
      'Навык OpenAI (aspnet-core). Помогает писать и ревьюить приложения ASP.NET Core: Blazor, Razor Pages, MVC, Minimal API, контроллеры и веб-API.',
    whatYouGet: [
      'Blazor, Razor Pages, MVC и Minimal API',
      'Архитектура и ревью веб-приложений',
      'Актуальные официальные рекомендации .NET',
    ],
    tags: ['ASP.NET Core', 'C#', '.NET'],
  },
  {
    id: 'openai-openai-docs',
    name: 'Документация OpenAI',
    category: 'search',
    slug: 'openai-docs',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/openai-docs',
    author: 'OpenAI',
    tagline:
      'Актуальные ответы о продуктах, API и Codex со ссылками на официальную документацию.',
    description:
      'Навык OpenAI (openai-docs). Помогает агенту отвечать на вопросы о платформе OpenAI и Codex, опираясь на свежую официальную документацию и цитируя источники.',
    whatYouGet: [
      'Свежие сведения об API и моделях OpenAI',
      'Ответы о Codex и его возможностях',
      'Ссылки на официальную документацию',
    ],
    tags: ['OpenAI', 'документация', 'API'],
  },
  {
    id: 'openai-playwright',
    name: 'Автоматизация браузера',
    category: 'web',
    slug: 'playwright',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/playwright',
    author: 'OpenAI',
    tagline:
      'Автоматизация реального браузера из терминала через Playwright CLI: навигация, формы, скриншоты.',
    description:
      'Навык OpenAI (playwright). Управляет браузером через playwright-cli или встроенные обёртки: навигация, заполнение форм, снимки, извлечение данных и отладка UI-сценариев.',
    whatYouGet: [
      'Навигация и сценарии в реальном браузере',
      'Скриншоты и извлечение данных',
      'Отладка UI-потоков',
    ],
    tags: ['Playwright', 'браузер', 'автоматизация', 'тестирование'],
  },
  {
    id: 'openai-chatgpt-apps',
    name: 'Приложения для ChatGPT',
    category: 'dev',
    slug: 'chatgpt-apps',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/chatgpt-apps',
    author: 'OpenAI',
    tagline:
      'Сборка приложений ChatGPT с интерактивным интерфейсом, MCP-сервером, виджетами и публикацией после локальной проверки.',
    description:
      'Навык OpenAI (chatgpt-apps). Помогает строить ChatGPT Apps: MCP-сервер с инструментами, интерактивный UI и виджеты, локальный запуск для проверки и подготовку приложения к загрузке в ChatGPT.',
    whatYouGet: [
      'Каркас приложения ChatGPT с MCP-сервером',
      'Интерактивный интерфейс и виджеты',
      'Локальная проверка перед публикацией',
    ],
    tags: ['ChatGPT', 'Apps SDK', 'MCP', 'OpenAI'],
  },
  {
    id: 'openai-figma-implement-design',
    name: 'Вёрстка по макету Figma',
    category: 'design',
    slug: 'figma-implement-design',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/figma-implement-design',
    author: 'OpenAI',
    tagline:
      'Переводит выбранный макет Figma в продакшн-код один в один: токены, раскладка, компоненты и визуальная сверка.',
    description:
      'Навык OpenAI (figma-implement-design). Получает контекст дизайна через Figma MCP, разбирает дерево слоёв, переменные и стили и реализует интерфейс в коде проекта, сверяя результат с макетом.',
    whatYouGet: [
      'Точный перенос макета Figma в код',
      'Использование токенов, переменных и компонентов',
      'Визуальная сверка готового интерфейса',
    ],
    tags: ['Figma', 'вёрстка', 'дизайн', 'MCP'],
  },
  {
    id: 'openai-linear',
    name: 'Linear: задачи и проекты',
    category: 'productivity',
    slug: 'linear',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/linear',
    author: 'OpenAI',
    tagline:
      'Ведение работы в Linear через MCP: проекты, issues, статусы, комментарии и циклы.',
    description:
      'Навык OpenAI (linear). Помогает агенту работать с Linear через MCP-сервер: искать и создавать задачи, раскладывать их по проектам и циклам, обновлять статусы, оставлять комментарии и собирать сводки.',
    whatYouGet: [
      'Поиск, создание и обновление задач',
      'Проекты, циклы и статусы',
      'Комментарии и сводки по работе',
    ],
    tags: ['Linear', 'задачи', 'проекты', 'MCP'],
  },
  {
    id: 'openai-notion-knowledge-capture',
    name: 'Захват знаний в Notion',
    category: 'productivity',
    slug: 'notion-knowledge-capture',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/notion-knowledge-capture',
    author: 'OpenAI',
    tagline:
      'Превращает обсуждения, исследования и решения в структурированные страницы базы знаний Notion.',
    description:
      'Навык OpenAI (notion-knowledge-capture). Помогает сохранять итоги чатов, исследования и принятые решения в Notion: выбирает подходящую базу, раскладывает информацию по свойствам и оформляет страницу так, чтобы её было легко найти позже.',
    whatYouGet: [
      'Структурированные записи в базах Notion',
      'Перенос решений и находок из чата',
      'Единый формат страниц базы знаний',
    ],
    tags: ['Notion', 'база знаний', 'заметки', 'MCP'],
  },
  {
    id: 'openai-notion-spec-to-implementation',
    name: 'Спецификация из Notion в код',
    category: 'dev',
    slug: 'notion-spec-to-implementation',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/notion-spec-to-implementation',
    author: 'OpenAI',
    tagline:
      'Находит спецификацию в Notion, разбирает требования на задачи и реализует их с отслеживанием прогресса.',
    description:
      'Навык OpenAI (notion-spec-to-implementation). Читает спецификацию или PRD из Notion через MCP, составляет план реализации, создаёт задачи и последовательно воплощает требования в коде, отмечая прогресс.',
    whatYouGet: [
      'Чтение спецификации и требований из Notion',
      'План реализации и декомпозиция на задачи',
      'Пошаговое выполнение с отметками прогресса',
    ],
    tags: ['Notion', 'спецификация', 'PRD', 'реализация'],
  },
  {
    id: 'openai-sentry',
    name: 'Sentry: разбор ошибок',
    category: 'devops',
    slug: 'sentry',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/sentry',
    author: 'OpenAI',
    tagline:
      'Читает ошибки и трейсы в Sentry через CLI, находит причину и предлагает исправление.',
    description:
      'Навык OpenAI (sentry). Через Sentry CLI получает список недавних ошибок, изучает стектрейсы, теги и частоту и помогает локализовать и исправить проблему в коде.',
    whatYouGet: [
      'Список свежих ошибок из Sentry',
      'Анализ стектрейсов и контекста',
      'Локализация и исправление причины',
    ],
    tags: ['Sentry', 'ошибки', 'мониторинг', 'CLI'],
  },
  {
    id: 'openai-vercel-deploy',
    name: 'Деплой на Vercel',
    category: 'devops',
    slug: 'vercel-deploy',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/vercel-deploy',
    author: 'OpenAI',
    tagline: 'Разворачивает приложение или сайт на Vercel и возвращает ссылку на превью.',
    description:
      'Навык OpenAI (vercel-deploy). Деплоит проект из текущей папки на Vercel, отслеживает статус сборки и отдаёт ссылку на живой деплой или превью для проверки.',
    whatYouGet: [
      'Деплой проекта на Vercel',
      'Отслеживание статуса сборки',
      'Ссылка на превью для проверки',
    ],
    tags: ['Vercel', 'деплой', 'превью', 'хостинг'],
  },
  {
    id: 'openai-security-ownership-map',
    name: 'Карта владельцев кода и рисков',
    category: 'devops',
    slug: 'security-ownership-map',
    owner: 'openai',
    repo: 'skills',
    dir: 'skills/.curated/security-ownership-map',
    author: 'OpenAI',
    tagline:
      'Анализирует git-историю и строит карту владельцев файлов, bus-factor и чувствительных участков кода.',
    description:
      'Навык OpenAI (security-ownership-map). Разбирает историю репозитория, чтобы показать, кто владеет какими файлами, где сосредоточен риск bus-factor и какие чувствительные участки кода зависят от одного человека.',
    whatYouGet: [
      'Карта владельцев файлов и модулей',
      'Оценка bus-factor и зон риска',
      'Выявление чувствительного кода без резерва',
    ],
    tags: ['git', 'владельцы кода', 'bus-factor', 'безопасность'],
  },
]);
