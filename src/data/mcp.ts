import type {
  CatalogCategory,
  CatalogItem,
  McpFieldSpec,
  McpRunner,
  ToolId,
} from '../lib/types';

interface McpSeed {
  id: string;
  slug: string;
  category: CatalogCategory;
  name: string;
  tagline: string;
  description: string;
  whatYouGet: string[];
  author: string;
  version: string;
  tags: string[];
  runner: McpRunner;
  package: string;
  args?: string[];
  fields?: McpFieldSpec[];
  homepage: string;
  requires?: ToolId[];
}

function defineMcp(seeds: McpSeed[]): CatalogItem[] {
  return seeds.map((seed) => {
    const { homepage, ...rest } = seed;
    const requires = seed.requires ?? (seed.runner === 'uvx' ? (['uvx'] as ToolId[]) : undefined);
    return {
      id: seed.id,
      kind: 'mcp',
      category: seed.category,
      name: seed.name,
      tagline: seed.tagline,
      description: seed.description,
      whatYouGet: seed.whatYouGet,
      author: seed.author,
      version: seed.version,
      tags: seed.tags,
      source: { type: 'url', url: homepage },
      homepage,
      ...(requires ? { requires } : {}),
      install: {
        kind: 'mcp',
        slug: rest.slug,
        runner: rest.runner,
        package: rest.package,
        args: rest.args ?? [],
        fields: rest.fields ?? [],
      },
    };
  });
}

function env(
  key: string,
  label: string,
  options: Omit<McpFieldSpec, 'key' | 'label' | 'target'> = {},
): McpFieldSpec {
  return { key, label, target: 'env', ...options };
}

function arg(
  key: string,
  label: string,
  flag: string,
  options: Omit<McpFieldSpec, 'key' | 'label' | 'target' | 'flag'> = {},
): McpFieldSpec {
  return { key, label, target: 'args', ...(flag ? { flag } : {}), ...options };
}

/**
 * Удалённый MCP-сервер через мост mcp-remote: агент запускает локальный мост,
 * который подключается к облачному эндпоинту, а вход по OAuth проходит в браузере.
 */
function remote(url: string): Pick<McpSeed, 'runner' | 'package' | 'args'> {
  return { runner: 'npx', package: 'mcp-remote', args: [url] };
}

/** MCP-серверы, которые устанавливаются запуском через npx или uvx. */
export const mcpItems: CatalogItem[] = defineMcp([
  {
    id: 'mcp-context7',
    slug: 'context7',
    category: 'dev',
    name: 'Context7: документация библиотек',
    author: 'Upstash',
    version: '4.9.20',
    runner: 'npx',
    package: '@upstash/context7-mcp',
    homepage: 'https://github.com/upstash/context7',
    tagline:
      'Актуальная документация и примеры кода для библиотек и фреймворков прямо в контексте агента.',
    description:
      'MCP-сервер Context7 от Upstash. По названию библиотеки находит её документацию и примеры кода, чтобы агент писал код по актуальному API, а не по памяти.',
    whatYouGet: [
      'Актуальная документация популярных библиотек',
      'Примеры кода под нужную версию',
      'Меньше галлюцинаций про API',
    ],
    tags: ['документация', 'библиотеки', 'Upstash'],
    fields: [
      env('CONTEXT7_API_KEY', 'API-ключ Context7', {
        secret: true,
        placeholder: 'ctx7sk_…',
        help: 'Необязателен: нужен только для повышенных лимитов. Ключ можно получить на context7.com/dashboard.',
      }),
    ],
  },
  {
    id: 'mcp-playwright',
    slug: 'playwright',
    category: 'web',
    name: 'Playwright: браузерная автоматизация',
    author: 'Microsoft',
    version: '0.0.88',
    runner: 'npx',
    package: '@playwright/mcp@latest',
    homepage: 'https://github.com/microsoft/playwright-mcp',
    tagline:
      'Управление реальным браузером: навигация, клики, формы, скриншоты и чтение страниц.',
    description:
      'MCP-сервер Microsoft Playwright. Даёт агенту доступ к браузеру через структурированные снимки страниц: навигация, заполнение форм, клики, скриншоты и проверка интерфейсов.',
    whatYouGet: [
      'Навигация и действия на страницах',
      'Снимки страниц и скриншоты',
      'Проверка сценариев в реальном браузере',
    ],
    tags: ['браузер', 'автоматизация', 'тестирование', 'Microsoft'],
  },
  {
    id: 'mcp-chrome-devtools',
    slug: 'chrome-devtools',
    category: 'web',
    name: 'Chrome DevTools',
    author: 'Google',
    version: '1.17.0',
    runner: 'npx',
    package: 'chrome-devtools-mcp@latest',
    homepage: 'https://github.com/ChromeDevTools/chrome-devtools-mcp',
    tagline: 'Отладка страниц в Chrome: производительность, сетевые запросы, консоль и скриншоты.',
    description:
      'MCP-сервер Chrome DevTools от Google. Позволяет агенту открывать страницы в Chrome, записывать трассы производительности, смотреть сетевые запросы, консоль и инспектировать DOM.',
    whatYouGet: [
      'Запись и анализ производительности',
      'Проверка сетевых запросов и консоли',
      'Скриншоты и инспекция DOM',
    ],
    tags: ['Chrome', 'DevTools', 'отладка', 'производительность'],
  },
  {
    id: 'mcp-figma',
    slug: 'figma',
    category: 'design',
    name: 'Figma MCP',
    author: 'GLips (Framelink)',
    version: '0.13.3',
    runner: 'npx',
    package: 'figma-developer-mcp',
    args: ['--stdio'],
    homepage: 'https://github.com/GLips/Figma-Context-MCP',
    tagline: 'Даёт агенту читать макеты Figma: слои, стили и раскладку — для вёрстки по дизайну.',
    description:
      'MCP-сервер Figma (Framelink). Получает данные выбранного фрейма Figma через API и упрощает их для агента: раскладка, типографика, цвета и переменные — чтобы вёрстка ближе совпадала с макетом.',
    whatYouGet: [
      'Чтение фреймов и слоёв Figma',
      'Стили, цвета и параметры раскладки',
      'Вёрстка по макету с первого прохода',
    ],
    tags: ['Figma', 'дизайн', 'макеты', 'Framelink'],
    fields: [
      env('FIGMA_API_KEY', 'Personal access token Figma', {
        required: true,
        secret: true,
        placeholder: 'figd_…',
        help: 'Figma → Settings → Security → Personal access tokens. Откройте интеграции доступ к файлам, которые нужны агенту.',
      }),
    ],
  },
  {
    id: 'mcp-github',
    slug: 'github',
    category: 'dev',
    name: 'GitHub',
    author: 'GitHub',
    version: '2025.4.8',
    runner: 'npx',
    package: '@modelcontextprotocol/server-github',
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/github-mcp-server',
    tagline: 'Репозитории, issues, pull requests и поиск по коду GitHub прямо из чата.',
    description:
      'Официальный reference-сервер GitHub. Позволяет агенту читать репозитории и файлы, работать с issues и pull requests, искать код и создавать обсуждения.',
    whatYouGet: [
      'Чтение репозиториев, файлов и коммитов',
      'Issues и pull requests',
      'Поиск по коду и пользователям',
    ],
    tags: ['GitHub', 'git', 'issues', 'pull requests'],
    fields: [
      env('GITHUB_PERSONAL_ACCESS_TOKEN', 'Personal access token GitHub', {
        required: true,
        secret: true,
        placeholder: 'ghp_…',
        help: 'GitHub → Settings → Developer settings → Personal access tokens. Нужен scope repo (и read:org для организаций).',
      }),
    ],
  },
  {
    id: 'mcp-filesystem',
    slug: 'filesystem',
    category: 'dev',
    name: 'Файловая система',
    author: 'Anthropic',
    version: '2.6.0',
    runner: 'npx',
    package: '@modelcontextprotocol/server-filesystem',
    args: ['{home}'],
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem',
    tagline: 'Чтение, запись, поиск и редактирование файлов в разрешённой папке.',
    description:
      'Официальный reference-сервер файловой системы. Даёт агенту доступ к файлам внутри указанных директорий: чтение, запись, точечное редактирование, поиск и метаданные. По умолчанию открывается домашняя папка пользователя.',
    whatYouGet: [
      'Чтение и запись файлов',
      'Точечное редактирование и поиск',
      'Список каталогов и метаданные',
    ],
    tags: ['файлы', 'filesystem', 'локальные', 'Anthropic'],
  },
  {
    id: 'mcp-memory',
    slug: 'memory',
    category: 'productivity',
    name: 'Граф знаний',
    author: 'Anthropic',
    version: '2.2.4',
    runner: 'npx',
    package: '@modelcontextprotocol/server-memory',
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/memory',
    tagline: 'Долговременная память агента в виде графа сущностей, связей и наблюдений.',
    description:
      'Официальный reference-сервер памяти. Хранит сущности, связи и наблюдения в локальном JSON-файле и позволяет агенту вспоминать контекст между сессиями.',
    whatYouGet: [
      'Сущности, связи и наблюдения',
      'Воспоминания между сессиями',
      'Локальное хранение в JSON-файле',
    ],
    tags: ['память', 'memory', 'граф знаний', 'Anthropic'],
    fields: [
      env('MEMORY_FILE_PATH', 'Файл базы знаний', {
        defaultValue: '{home}/.skillport/memory.json',
        placeholder: '~/.skillport/memory.json',
        help: 'Путь к JSON-файлу с графом знаний. По умолчанию хранится в ~/.skillport/memory.json.',
      }),
    ],
  },
  {
    id: 'mcp-sequential-thinking',
    slug: 'sequential-thinking',
    category: 'productivity',
    name: 'Последовательные рассуждения',
    author: 'Anthropic',
    version: '2.2.2',
    runner: 'npx',
    package: '@modelcontextprotocol/server-sequential-thinking',
    homepage:
      'https://github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking',
    tagline: 'Пошаговое рассуждение с ветвлением и пересмотром гипотез для сложных задач.',
    description:
      'Официальный reference-сервер sequential thinking. Помогает агенту разбивать сложную задачу на последовательные шаги, ветвить альтернативы и пересматривать выводы.',
    whatYouGet: [
      'Пошаговые рассуждения',
      'Ветвление и пересмотр гипотез',
      'Разбор сложных многоэтапных задач',
    ],
    tags: ['рассуждения', 'thinking', 'планирование', 'Anthropic'],
  },
  {
    id: 'mcp-time',
    slug: 'time',
    category: 'productivity',
    name: 'Время и часовые пояса',
    author: 'Anthropic',
    version: '2026.12.25',
    runner: 'uvx',
    package: 'mcp-server-time',
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/time',
    tagline: 'Текущее время и конвертация часовых поясов — агент больше не путает даты.',
    description:
      'Python reference-сервер времени. Возвращает текущее время в любом часовом поясе и конвертирует время между поясами. Запускается через uvx.',
    whatYouGet: [
      'Текущее время в любом поясе',
      'Конвертация между часовыми поясами',
      'Планирование встреч без путаницы с датами',
    ],
    tags: ['время', 'часовые пояса', 'time', 'Python'],
  },
  {
    id: 'mcp-fetch',
    slug: 'fetch',
    category: 'web',
    name: 'Загрузка веб-страниц',
    author: 'Anthropic',
    version: '2026.12.25',
    runner: 'uvx',
    package: 'mcp-server-fetch',
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/fetch',
    tagline: 'Загружает веб-страницы и превращает их в Markdown для чтения агентом.',
    description:
      'Python reference-сервер fetch. Загружает страницы по URL, извлекает основной контент и отдаёт его в Markdown — удобно для чтения документации и статей.',
    whatYouGet: [
      'Загрузка страниц по URL',
      'Конвертация HTML в Markdown',
      'Чтение документации и статей',
    ],
    tags: ['веб', 'fetch', 'Markdown', 'Python'],
  },
  {
    id: 'mcp-git',
    slug: 'git',
    category: 'dev',
    name: 'Git-репозитории',
    author: 'Anthropic',
    version: '2026.12.25',
    runner: 'uvx',
    package: 'mcp-server-git',
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/git',
    tagline: 'Локальные git-репозитории: статус, история, диффы, коммиты и ветки.',
    description:
      'Python reference-сервер Git. Позволяет агенту смотреть статус и историю, сравнивать ветки, искать коммиты и создавать изменения в локальных репозиториях.',
    whatYouGet: [
      'Статус, диффы и история коммитов',
      'Ветки, теги и переключение',
      'Коммиты и просмотр файлов',
    ],
    tags: ['git', 'репозитории', 'коммиты', 'Python'],
    fields: [
      arg('REPOSITORY', 'Репозиторий по умолчанию', '--repository=', {
        placeholder: 'C:\\projects\\my-repo',
        help: 'Необязательно: путь к git-репозиторию по умолчанию. Можно оставить пустым и указывать репозиторий в запросах.',
      }),
    ],
  },
  {
    id: 'mcp-notion',
    slug: 'notion',
    category: 'productivity',
    name: 'Notion',
    author: 'Notion',
    version: '2.7.0',
    runner: 'npx',
    package: '@notionhq/notion-mcp-server',
    homepage: 'https://github.com/makenotion/notion-mcp-server',
    tagline: 'Поиск, чтение и создание страниц и баз данных Notion.',
    description:
      'Официальный MCP-сервер Notion. Даёт агенту инструменты Notion API: поиск страниц, чтение контента, создание и обновление страниц и записей в базах данных.',
    whatYouGet: [
      'Поиск и чтение страниц',
      'Создание и обновление страниц',
      'Работа с базами данных',
    ],
    tags: ['Notion', 'заметки', 'базы знаний', 'продуктивность'],
    fields: [
      env('NOTION_TOKEN', 'Internal Integration Token', {
        required: true,
        secret: true,
        placeholder: 'ntn_…',
        help: 'Notion → Settings → Connections → Develop or manage integrations → создайте Internal Integration. Затем откройте интеграции доступ к нужным страницам через «··· → Connections».',
      }),
    ],
  },
  {
    id: 'mcp-sentry',
    slug: 'sentry',
    category: 'devops',
    name: 'Sentry',
    author: 'Sentry',
    version: '4.9.0',
    runner: 'npx',
    package: '@sentry/mcp-server@latest',
    homepage: 'https://github.com/getsentry/sentry-mcp',
    tagline: 'Ошибки, стек-трейсы, релизы и проекты Sentry — разбор инцидентов из чата.',
    description:
      'Официальный MCP-сервер Sentry. Помогает агенту исследовать ошибки и проблемы производительности: ищет issues по проектам, читает события и стек-трейсы, смотрит релизы.',
    whatYouGet: [
      'Поиск и просмотр issue',
      'Стек-трейсы и детали событий',
      'Информация о релизах и проектах',
    ],
    tags: ['Sentry', 'ошибки', 'мониторинг', 'devops'],
    fields: [
      env('SENTRY_AUTH_TOKEN', 'Auth-токен Sentry', {
        secret: true,
        placeholder: 'sntrys_…',
        help: 'Можно оставить пустым: при первом запуске сервер предложит авторизоваться через браузер (npx -y @sentry/mcp-server auth login).',
      }),
    ],
  },
  {
    id: 'mcp-supabase',
    slug: 'supabase',
    category: 'data',
    name: 'Supabase',
    author: 'Supabase',
    version: '0.23.0',
    runner: 'npx',
    package: '@supabase/mcp-server-supabase@latest',
    homepage: 'https://github.com/supabase-community/supabase-mcp',
    tagline: 'Базы данных, таблицы, миграции, логи и документация Supabase.',
    description:
      'Официальный MCP-сервер Supabase. Даёт агенту доступ к проектам Supabase: списки таблиц и миграций, выполнение SQL, логи и рекомендации по безопасности — в пределах прав токена.',
    whatYouGet: [
      'Списки таблиц и миграций',
      'SQL-запросы и изменения схемы',
      'Логи и рекомендации по безопасности',
    ],
    tags: ['Supabase', 'Postgres', 'база данных', 'SQL'],
    fields: [
      env('SUPABASE_ACCESS_TOKEN', 'Personal access token Supabase', {
        required: true,
        secret: true,
        placeholder: 'sbp_…',
        help: 'supabase.com/dashboard/account/tokens → Generate new token.',
      }),
      arg('PROJECT_REF', 'Project ref (необязательно)', '--project-ref=', {
        placeholder: 'abcdefghijklmnopqrst',
        help: 'Идентификатор проекта из URL дашборда. Можно не указывать — тогда проект выбирается в диалоге.',
      }),
    ],
  },
  {
    id: 'mcp-neon',
    slug: 'neon',
    category: 'data',
    name: 'Neon Postgres',
    author: 'Neon',
    version: '0.6.5',
    runner: 'npx',
    package: '@neondatabase/mcp-server-neon',
    homepage: 'https://github.com/neondatabase/mcp-server-neon',
    tagline: 'Управление проектами и ветками Neon, SQL-запросы и миграции.',
    description:
      'Официальный MCP-сервер Neon. Позволяет агенту создавать проекты и ветки, выполнять SQL-запросы, применять миграции и исследовать схемы баз данных Neon.',
    whatYouGet: [
      'Проекты и ветки Neon',
      'SQL-запросы и миграции',
      'Исследование схемы базы',
    ],
    tags: ['Neon', 'Postgres', 'база данных', 'serverless'],
    fields: [
      arg('NEON_API_KEY', 'API-ключ Neon', '', {
        required: true,
        secret: true,
        placeholder: 'napi_…',
        help: 'console.neon.tech → Account settings → API keys → Create new API key.',
      }),
    ],
  },
  {
    id: 'mcp-postgres',
    slug: 'postgres',
    category: 'data',
    name: 'PostgreSQL',
    author: 'Anthropic',
    version: '0.6.2',
    runner: 'npx',
    package: '@modelcontextprotocol/server-postgres',
    homepage: 'https://github.com/modelcontextprotocol/servers-archived/tree/main/src/postgres',
    tagline: 'Доступ к схеме и данным PostgreSQL только для чтения.',
    description:
      'Reference-сервер PostgreSQL. Подключается к базе по строке подключения и даёт агенту инструмент для чтения схемы таблиц и выполнения SELECT-запросов.',
    whatYouGet: [
      'Просмотр схемы таблиц',
      'SQL-запросы только на чтение',
      'Исследование данных без риска изменений',
    ],
    tags: ['PostgreSQL', 'SQL', 'база данных', 'read-only'],
    fields: [
      arg('DATABASE_URL', 'Строка подключения', '', {
        required: true,
        secret: true,
        placeholder: 'postgresql://user:password@localhost:5432/dbname',
        help: 'Строка подключения к базе. Сервер работает в режиме только чтения.',
      }),
    ],
  },
  {
    id: 'mcp-mongodb',
    slug: 'mongodb',
    category: 'data',
    name: 'MongoDB',
    author: 'MongoDB',
    version: '3.6.0',
    runner: 'npx',
    package: 'mongodb-mcp-server@latest',
    args: ['--readOnly'],
    homepage: 'https://github.com/mongodb-js/mongodb-mcp-server',
    tagline: 'Работа с MongoDB и Atlas: коллекции, агрегации, индексы и схемы — в режиме чтения.',
    description:
      'Официальный MCP-сервер MongoDB. Подключается к кластеру или локальной базе, исследует коллекции и документы, строит агрегации и подсказывает по индексам. Установлен с флагом --readOnly.',
    whatYouGet: [
      'Просмотр коллекций и документов',
      'Агрегации и индексы только на чтение',
      'Подсказки по схеме данных',
    ],
    tags: ['MongoDB', 'база данных', 'NoSQL', 'Atlas'],
    fields: [
      env('MDB_MCP_CONNECTION_STRING', 'Строка подключения', {
        required: true,
        secret: true,
        placeholder: 'mongodb://localhost:27017',
        help: 'Строка подключения к кластеру или локальной базе MongoDB.',
      }),
    ],
  },
  {
    id: 'mcp-brave-search',
    slug: 'brave-search',
    category: 'search',
    name: 'Brave Search',
    author: 'Brave',
    version: '2.2.0',
    runner: 'npx',
    package: '@brave/brave-search-mcp-server',
    homepage: 'https://github.com/brave/brave-search-mcp-server',
    tagline: 'Веб-поиск, новости, изображения, видео и локальный поиск через Brave Search API.',
    description:
      'Официальный MCP-сервер Brave Search. Даёт агенту инструменты веб-поиска: результаты со сниппетами, новости, изображения, видео, а также суммаризацию по страницам.',
    whatYouGet: [
      'Веб-поиск и новости',
      'Поиск изображений и видео',
      'Локальный поиск и суммаризация',
    ],
    tags: ['поиск', 'веб', 'новости', 'Brave'],
    fields: [
      env('BRAVE_API_KEY', 'API-ключ Brave Search', {
        required: true,
        secret: true,
        placeholder: 'BSA…',
        help: 'api.search.brave.com → подпишитесь на план (есть бесплатный) и скопируйте API-ключ.',
      }),
    ],
  },
  {
    id: 'mcp-tavily',
    slug: 'tavily',
    category: 'search',
    name: 'Tavily',
    author: 'Tavily',
    version: '0.2.22',
    runner: 'npx',
    package: 'tavily-mcp@latest',
    homepage: 'https://github.com/tavily-ai/tavily-mcp',
    tagline: 'Поиск, извлечение и исследование в вебе, заточенные под ИИ-агентов.',
    description:
      'MCP-сервер Tavily. Предоставляет инструменты поиска в интернете, извлечения содержимого страниц и углублённого исследования — с результатами, оптимизированными для LLM.',
    whatYouGet: [
      'Веб-поиск под задачи ИИ',
      'Извлечение контента страниц',
      'Режим исследования (research)',
    ],
    tags: ['поиск', 'исследование', 'веб', 'Tavily'],
    fields: [
      env('TAVILY_API_KEY', 'API-ключ Tavily', {
        required: true,
        secret: true,
        placeholder: 'tvly-…',
        help: 'app.tavily.com → API Keys. Есть бесплатный тариф с ограниченным числом запросов.',
      }),
    ],
  },
  {
    id: 'mcp-firecrawl',
    slug: 'firecrawl',
    category: 'search',
    name: 'Firecrawl',
    author: 'Firecrawl',
    version: '3.47.0',
    runner: 'npx',
    package: 'firecrawl-mcp@latest',
    homepage: 'https://github.com/firecrawl/firecrawl-mcp-server',
    tagline: 'Скрапинг, краулинг и поиск по сайтам с преобразованием страниц в Markdown.',
    description:
      'MCP-сервер Firecrawl. Скрапит отдельные страницы и целые сайты, ищет в вебе и извлекает структурированные данные, возвращая чистый Markdown или JSON.',
    whatYouGet: [
      'Скрапинг страниц в Markdown',
      'Краулинг сайтов и карта страниц',
      'Веб-поиск и извлечение данных',
    ],
    tags: ['поиск', 'скрапинг', 'краулинг', 'Firecrawl'],
    fields: [
      env('FIRECRAWL_API_KEY', 'API-ключ Firecrawl', {
        required: true,
        secret: true,
        placeholder: 'fc-…',
        help: 'firecrawl.dev → Dashboard → API Keys.',
      }),
    ],
  },
  {
    id: 'mcp-perplexity',
    slug: 'perplexity',
    category: 'search',
    name: 'Perplexity',
    author: 'Perplexity',
    version: '1.5.0',
    runner: 'npx',
    package: '@perplexity-ai/mcp-server',
    homepage: 'https://github.com/perplexityai/modelcontextprotocol',
    tagline: 'Веб-поиск и ответы Perplexity с указанием источников.',
    description:
      'Официальный MCP-сервер Perplexity. Даёт агенту инструменты поиска и чата Perplexity: актуальные ответы на вопросы со ссылками на источники и глубокое исследование.',
    whatYouGet: [
      'Ответы со ссылками на источники',
      'Поиск по актуальным событиям',
      'Разговорный и исследовательский режимы',
    ],
    tags: ['поиск', 'Perplexity', 'исследование', 'источники'],
    fields: [
      env('PERPLEXITY_API_KEY', 'API-ключ Perplexity', {
        required: true,
        secret: true,
        placeholder: 'pplx-…',
        help: 'perplexity.ai → Settings → API → Generate API key.',
      }),
    ],
  },
  {
    id: 'mcp-exa',
    slug: 'exa',
    category: 'search',
    name: 'Exa',
    author: 'Exa',
    version: '3.7.0',
    runner: 'npx',
    package: 'exa-mcp-server',
    homepage: 'https://github.com/exa-labs/exa-mcp-server',
    tagline: 'Нейросетевой поиск и исследование веба: поиск по смыслу, страницы, компании и люди.',
    description:
      'MCP-сервер Exa. Использует индекс Exa для семантического поиска в вебе: находит страницы по смыслу, извлекает контент, исследует компании и запускает многошаговые исследования.',
    whatYouGet: [
      'Семантический веб-поиск',
      'Извлечение содержимого страниц',
      'Исследование компаний и людей',
    ],
    tags: ['поиск', 'семантический', 'исследование', 'Exa'],
    fields: [
      env('EXA_API_KEY', 'API-ключ Exa', {
        required: true,
        secret: true,
        placeholder: 'exa-…',
        help: 'dashboard.exa.ai → API Keys.',
      }),
    ],
  },
  {
    id: 'mcp-airtable',
    slug: 'airtable',
    category: 'data',
    name: 'Airtable',
    author: 'domdomegg',
    version: '2.0.0',
    runner: 'npx',
    package: 'airtable-mcp-server',
    homepage: 'https://github.com/domdomegg/airtable-mcp-server',
    tagline: 'Чтение и запись баз Airtable: структура таблиц, записи и фильтрация.',
    description:
      'MCP-сервер Airtable. Позволяет агенту изучать схему баз, читать и создавать записи, обновлять ячейки и пользоваться фильтрами и сортировкой.',
    whatYouGet: [
      'Структура баз и таблиц',
      'Чтение и запись записей',
      'Фильтры и сортировка',
    ],
    tags: ['Airtable', 'база данных', 'таблицы', 'no-code'],
    fields: [
      env('AIRTABLE_API_KEY', 'Personal access token Airtable', {
        required: true,
        secret: true,
        placeholder: 'pat…',
        help: 'airtable.com/create/tokens → токен со scopes schema.bases:read, data.records:read, data.records:write и доступом к нужным базам.',
      }),
    ],
  },
  {
    id: 'mcp-desktop-commander',
    slug: 'desktop-commander',
    category: 'productivity',
    name: 'Desktop Commander',
    author: 'Wonder Why-er',
    version: '0.3.9',
    runner: 'npx',
    package: '@wonderwhy-er/desktop-commander@latest',
    homepage: 'https://github.com/wonderwhy-er/DesktopCommanderMCP',
    tagline: 'Терминал и файлы на компьютере: длинные команды, процессы, правка файлов и скриншоты.',
    description:
      'MCP-сервер Desktop Commander. Даёт агенту управлять терминалом и файлами локально: запускать команды и фоновые процессы, читать и точечно редактировать файлы, искать по ним.',
    whatYouGet: [
      'Запуск команд и фоновых процессов',
      'Чтение и точечное редактирование файлов',
      'Поиск по файлам и скриншоты',
    ],
    tags: ['терминал', 'файлы', 'процессы', 'desktop'],
  },
  {
    id: 'mcp-browserbase',
    slug: 'browserbase',
    category: 'web',
    name: 'Browserbase',
    author: 'Browserbase',
    version: '2.4.3',
    runner: 'npx',
    package: '@browserbasehq/mcp-server-browserbase',
    homepage: 'https://github.com/browserbase/mcp-server-browserbase',
    tagline: 'Облачный браузер для агента: навигация, извлечение данных и действия на страницах.',
    description:
      'MCP-сервер Browserbase. Запускает браузерные сессии в облаке Browserbase на базе Stagehand: агент открывает сайты, извлекает данные, заполняет формы и делает снимки.',
    whatYouGet: [
      'Облачные браузерные сессии',
      'Извлечение данных и действия на страницах',
      'Скриншоты и отладка',
    ],
    tags: ['браузер', 'автоматизация', 'облако', 'Browserbase'],
    fields: [
      env('BROWSERBASE_API_KEY', 'API-ключ Browserbase', {
        required: true,
        secret: true,
        help: 'browserbase.com → Settings → API Keys.',
      }),
      env('BROWSERBASE_PROJECT_ID', 'Project ID', {
        required: true,
        placeholder: 'proj_…',
        help: 'browserbase.com → Settings → Project ID.',
      }),
      env('GEMINI_API_KEY', 'Ключ Google Gemini API', {
        secret: true,
        help: 'Необязательно: нужен Stagehand для ИИ-режима. Получить можно в Google AI Studio.',
      }),
    ],
  },
  {
    id: 'mcp-everything',
    slug: 'everything',
    category: 'meta',
    name: 'Тестовый MCP (Everything)',
    author: 'Anthropic',
    version: '2.5.1',
    runner: 'npx',
    package: '@modelcontextprotocol/server-everything',
    homepage: 'https://github.com/modelcontextprotocol/servers/tree/main/src/everything',
    tagline: 'Демонстрационный сервер со всеми возможностями MCP — проверьте, что подключение работает.',
    description:
      'Reference-сервер Everything. Упражняет все возможности MCP: инструменты, ресурсы, промпты, сэмплирование и длительные задачи. Удобно для проверки, что агент корректно видит MCP-серверы.',
    whatYouGet: [
      'Все типы инструментов и ресурсов MCP',
      'Проверка, что агент видит MCP-сервер',
      'Песочница для тестов',
    ],
    tags: ['тест', 'проверка', 'MCP', 'Anthropic'],
  },
  {
    id: 'mcp-linnex-remote',
    slug: 'linnex',
    category: 'productivity',
    name: 'Linnex MCP',
    author: 'Linnex',
    version: '1.0.3',
    ...remote('https://linnex.io/mcp'),
    homepage: 'https://linnex.io/documentation/mcp/',
    tagline: 'Поиск по документам компании, Wiki и памяти проекта.',
    description:
      'Находит требование в документации и сверяет его с решением команды. Список инструментов открыт. Для чтения данных нужны OAuth и права пользователя в Linnex.',
    whatYouGet: [
      'Поиск фрагментов в документах через RAG',
      'Решения из памяти проекта со ссылками на источники',
      'Просмотр задач и складских остатков',
    ],
    tags: ['Linnex', 'RAG', 'Wiki', 'OAuth'],
  },
  {
    id: 'mcp-linear-remote',
    slug: 'linear',
    category: 'productivity',
    name: 'Linear (официальный MCP)',
    author: 'Linear',
    version: '1.0.0',
    ...remote('https://mcp.linear.app/mcp'),
    homepage: 'https://linear.app/docs/mcp',
    tagline:
      'Официальный MCP-сервер Linear: задачи, проекты, циклы, комментарии и поиск по рабочему пространству.',
    description:
      'Удалённый MCP-сервер Linear. Подключается к вашему рабочему пространству по OAuth и даёт агенту инструменты для поиска и создания задач, обновления статусов, работы с проектами, циклами и комментариями.',
    whatYouGet: [
      'Задачи, проекты и циклы Linear',
      'Создание и обновление issues',
      'Поиск по рабочему пространству',
    ],
    tags: ['Linear', 'задачи', 'проекты', 'OAuth'],
  },
  {
    id: 'mcp-atlassian-remote',
    slug: 'atlassian',
    category: 'productivity',
    name: 'Atlassian: Jira и Confluence',
    author: 'Atlassian',
    version: '1.0.0',
    ...remote('https://mcp.atlassian.com/v2/mcp'),
    homepage: 'https://www.atlassian.com/platform/mcp',
    tagline: 'Официальный удалённый MCP Atlassian: Jira, Confluence и Compass через OAuth.',
    description:
      'Удалённый MCP-сервер Atlassian. Даёт агенту доступ к Jira, Confluence и Compass: искать и создавать задачи, читать и редактировать страницы, работать с проектами и документацией команды.',
    whatYouGet: [
      'Задачи Jira и их статусы',
      'Страницы Confluence',
      'Компоненты Compass',
    ],
    tags: ['Atlassian', 'Jira', 'Confluence', 'OAuth'],
  },
  {
    id: 'mcp-stripe',
    slug: 'stripe',
    category: 'integrations',
    name: 'Stripe (официальный MCP)',
    author: 'Stripe',
    version: '1.0.0',
    ...remote('https://mcp.stripe.com'),
    homepage: 'https://docs.stripe.com/mcp',
    tagline:
      'Документация, API и аккаунт Stripe: платежи, клиенты, счета и разбор ошибок.',
    description:
      'Официальный MCP-сервер Stripe. Работает с документацией и API Stripe: помогает создавать и отлаживать интеграции платежей, управлять клиентами, счетами и подписками в вашем аккаунте с учётом прав доступа.',
    whatYouGet: [
      'Доступ к документации Stripe',
      'Работа с платежами и клиентами',
      'Поиск по аккаунту и отладка',
    ],
    tags: ['Stripe', 'платежи', 'API', 'OAuth'],
  },
  {
    id: 'mcp-vercel-remote',
    slug: 'vercel',
    category: 'devops',
    name: 'Vercel (официальный MCP)',
    author: 'Vercel',
    version: '1.0.0',
    ...remote('https://mcp.vercel.com'),
    homepage: 'https://vercel.com/docs/agent-resources/vercel-mcp',
    tagline: 'Проекты, деплои, логи и документация Vercel через официальный удалённый MCP.',
    description:
      'Официальный MCP-сервер Vercel. Позволяет агенту просматривать проекты и деплои, читать логи сборок и функций, искать в документации Vercel и выполнять типовые операции в аккаунте.',
    whatYouGet: [
      'Проекты и деплои Vercel',
      'Логи сборок и функций',
      'Поиск по документации Vercel',
    ],
    tags: ['Vercel', 'деплой', 'логи', 'OAuth'],
  },
  {
    id: 'mcp-figma-remote',
    slug: 'figma-remote',
    category: 'design',
    name: 'Figma (официальный remote MCP)',
    author: 'Figma',
    version: '1.0.0',
    ...remote('https://mcp.figma.com/mcp'),
    homepage:
      'https://help.figma.com/hc/en-us/articles/32132100833559-Get-started-with-the-Figma-MCP-server',
    tagline:
      'Дизайн-контекст Figma для кода: Design → Code, Code → Design, скриншоты и переменные.',
    description:
      'Официальный удалённый MCP-сервер Figma. Даёт агенту контекст дизайна для генерации кода, перенос кода в дизайн, скриншоты выделения, переменные и поиск компонентов — с доступом через OAuth к вашим файлам.',
    whatYouGet: [
      'Дизайн в код и код в дизайн',
      'Скриншоты и переменные Figma',
      'Поиск компонентов и стилей',
    ],
    tags: ['Figma', 'дизайн', 'код', 'OAuth'],
  },
  {
    id: 'mcp-cloudflare-docs',
    slug: 'cloudflare-docs',
    category: 'search',
    name: 'Cloudflare Docs',
    author: 'Cloudflare',
    version: '1.0.0',
    ...remote('https://docs.mcp.cloudflare.com/mcp'),
    homepage:
      'https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/',
    tagline:
      'Быстрый поиск по актуальной документации Cloudflare прямо из агента — без авторизации.',
    description:
      'Удалённый MCP-сервер документации Cloudflare. Агент ищет ответы по Workers, Pages, R2, D1, AI-сервисам и другим продуктам Cloudflare в актуальной документации, без входа в аккаунт.',
    whatYouGet: [
      'Поиск по документации Cloudflare',
      'Актуальные примеры и API',
      'Без авторизации',
    ],
    tags: ['Cloudflare', 'документация', 'поиск'],
  },
  {
    id: 'mcp-deepwiki',
    slug: 'deepwiki',
    category: 'search',
    name: 'DeepWiki: вики о репозиториях',
    author: 'Cognition',
    version: '1.0.0',
    ...remote('https://mcp.deepwiki.com/mcp'),
    homepage: 'https://docs.devin.ai/work-with-devin/deepwiki-mcp',
    tagline:
      'Ответы о любом публичном GitHub-репозитории: архитектура, модули и связи по его DeepWiki-вики.',
    description:
      'Удалённый MCP-сервер DeepWiki от Cognition. По ссылке на публичный репозиторий GitHub агент читает сгенерированную документацию, задаёт вопросы об архитектуре и устройстве кода и получает ответы со ссылками на источники.',
    whatYouGet: [
      'Документация по публичным репозиториям',
      'Ответы об архитектуре и модулях',
      'Без настройки и авторизации',
    ],
    tags: ['DeepWiki', 'GitHub', 'документация', 'поиск'],
  },
  {
    id: 'mcp-microsoft-learn',
    slug: 'microsoft-learn',
    category: 'search',
    name: 'Microsoft Learn',
    author: 'Microsoft',
    version: '1.0.0',
    ...remote('https://learn.microsoft.com/api/mcp'),
    homepage: 'https://learn.microsoft.com/en-us/training/support/mcp',
    tagline:
      'Официальные знания Microsoft Learn: Azure, .NET, Microsoft 365, Copilot и другие продукты.',
    description:
      'Удалённый MCP-сервер Microsoft Learn. Ищет и цитирует актуальные учебные материалы и документацию Microsoft по Azure, .NET, Microsoft 365, Copilot, Power Platform и другим продуктам — без авторизации.',
    whatYouGet: [
      'Документация и учебники Microsoft',
      'Azure, .NET, Microsoft 365 и Copilot',
      'Ссылки на первоисточники',
    ],
    tags: ['Microsoft', 'Azure', 'документация', 'поиск'],
  },
  {
    id: 'mcp-grep-app',
    slug: 'grep-app',
    category: 'search',
    name: 'grep.app: поиск кода',
    author: 'grep.app',
    version: '1.0.0',
    ...remote('https://mcp.grep.app'),
    homepage: 'https://grep.app',
    tagline:
      'Поиск по коду сотен тысяч открытых репозиториев: регулярные выражения и живые примеры.',
    description:
      'Удалённый MCP-сервер grep.app. Позволяет агенту искать фрагменты кода по публичным репозиториям GitHub регулярными выражениями, фильтровать по языку и репозиторию и находить реальные примеры использования API.',
    whatYouGet: [
      'Поиск по коду публичных репозиториев',
      'Regex-запросы и фильтры',
      'Живые примеры использования API',
    ],
    tags: ['grep.app', 'поиск кода', 'GitHub', 'regex'],
  },
  {
    id: 'mcp-huggingface',
    slug: 'huggingface',
    category: 'data',
    name: 'Hugging Face: модели и датасеты',
    author: 'Hugging Face',
    version: '1.0.0',
    ...remote('https://huggingface.co/mcp'),
    homepage: 'https://huggingface.co/mcp',
    tagline:
      'Каталог моделей и датасетов, документация и экосистема Hugging Face через официальный MCP.',
    description:
      'Официальный удалённый MCP-сервер Hugging Face. Агент ищет модели, датасеты и пространства (Spaces), читает документацию и карточки моделей, а при входе через OAuth получает доступ к возможностям вашего аккаунта.',
    whatYouGet: [
      'Поиск моделей и датасетов',
      'Документация и карточки моделей',
      'Инструменты экосистемы Hugging Face',
    ],
    tags: ['Hugging Face', 'модели', 'датасеты', 'ML'],
  },
  {
    id: 'mcp-netlify',
    slug: 'netlify',
    category: 'devops',
    name: 'Netlify',
    author: 'Netlify',
    version: '1.23.0',
    runner: 'npx',
    package: '@netlify/mcp',
    homepage: 'https://docs.netlify.com/build/build-with-ai/agent-setup-guides/agent-setup-overview/',
    tagline: 'Сайты, деплои, формы и функции Netlify: управление проектами и чтение документации.',
    description:
      'Официальный MCP-сервер Netlify. Помогает создавать и деплоить сайты, смотреть логи и состояние проектов, управлять переменными окружения и формами, а также искать ответы в документации Netlify.',
    whatYouGet: [
      'Создание и деплой сайтов',
      'Проекты, формы и переменные окружения',
      'Документация Netlify',
    ],
    tags: ['Netlify', 'деплой', 'хостинг', 'веб'],
    fields: [
      env('NETLIFY_PERSONAL_ACCESS_TOKEN', 'Personal access token Netlify', {
        secret: true,
        placeholder: 'nfp_…',
        help: 'Необязательно: без токена доступны документация и создание нового сайта, с токеном — управление вашими сайтами. Создать: app.netlify.com → User settings → Applications → Personal access tokens.',
      }),
    ],
  },
  {
    id: 'mcp-browsermcp',
    slug: 'browsermcp',
    category: 'web',
    name: 'Browser MCP',
    author: 'BrowserMCP',
    version: '2.5.0',
    runner: 'npx',
    package: '@browsermcp/mcp@latest',
    homepage: 'https://browsermcp.io/docs',
    tagline:
      'Управление вашим настоящим Chrome через расширение: клики, ввод, навигация и чтение вкладок.',
    description:
      'MCP-сервер Browser MCP. Подключается к браузеру Chrome через расширение и позволяет агенту управлять текущими вкладками с вашими сессиями и авторизациями: кликать, вводить текст, переходить по ссылкам и читать снимки страниц.',
    whatYouGet: [
      'Действия в вашем Chrome с вашими сессиями',
      'Клики, ввод и навигация',
      'Расширение для Chrome и локальный сервер',
    ],
    tags: ['браузер', 'Chrome', 'автоматизация', 'расширение'],
  },
  {
    id: 'mcp-gitlab',
    slug: 'gitlab',
    category: 'dev',
    name: 'GitLab',
    author: 'zereight',
    version: '3.5.4',
    runner: 'npx',
    package: '@zereight/mcp-gitlab',
    homepage: 'https://github.com/zereight/gitlab-mcp',
    tagline: 'GitLab через MCP: репозитории, merge requests, issues, пайплайны и вики.',
    description:
      'MCP-сервер GitLab. Даёт агенту инструменты для работы с GitLab.com и self-hosted инсталляциями: чтение и создание файлов, merge requests, issues, комментарии, пайплайны, ветки и поиск по проектам.',
    whatYouGet: [
      'Merge requests, issues и ветки',
      'Файлы, коммиты и пайплайны',
      'Поддержка self-hosted GitLab',
    ],
    tags: ['GitLab', 'git', 'CI/CD', 'merge requests'],
    fields: [
      env('GITLAB_PERSONAL_ACCESS_TOKEN', 'Personal access token GitLab', {
        required: true,
        secret: true,
        placeholder: 'glpat-…',
        help: 'GitLab → Preferences → Access tokens. Нужен scope api (или read_api для чтения) и доступ к нужным проектам.',
      }),
      env('GITLAB_API_URL', 'URL API GitLab', {
        defaultValue: 'https://gitlab.com/api/v4',
        placeholder: 'https://gitlab.com/api/v4',
        help: 'Для self-hosted GitLab укажите https://gitlab.example.com/api/v4.',
      }),
    ],
  },
  {
    id: 'mcp-azure-devops',
    slug: 'azure-devops',
    category: 'devops',
    name: 'Azure DevOps',
    author: 'Microsoft',
    version: '2.11.1',
    runner: 'npx',
    package: '@azure-devops/mcp',
    homepage: 'https://github.com/microsoft/azure-devops-mcp',
    tagline: 'Azure DevOps для агента: рабочие элементы, репозитории, пайплайны, тест-планы и вики.',
    description:
      'Официальный MCP-сервер Microsoft для Azure DevOps. Позволяет работать с рабочими элементами и спринтами, искать и читать код в репозиториях, смотреть пайплайны и релизы, тест-планы и вики-страницы.',
    whatYouGet: [
      'Рабочие элементы и спринты',
      'Репозитории, PR и пайплайны',
      'Тест-планы и вики',
    ],
    tags: ['Azure DevOps', 'Microsoft', 'рабочие элементы', 'CI/CD'],
    fields: [
      arg('ORGANIZATION', 'Организация Azure DevOps', '', {
        required: true,
        placeholder: 'my-org',
        help: 'Имя организации из https://dev.azure.com/<org>. При первом обращении сервер попросит войти через браузер.',
      }),
    ],
  },
  {
    id: 'mcp-kubernetes',
    slug: 'kubernetes',
    category: 'devops',
    name: 'Kubernetes',
    author: 'Flux159',
    version: '4.2.5',
    runner: 'npx',
    package: 'mcp-server-kubernetes',
    homepage: 'https://github.com/Flux159/mcp-server-kubernetes',
    tagline: 'Управление кластером Kubernetes: поды, деплойменты, сервисы, логи и helm-релизы.',
    description:
      'MCP-сервер Kubernetes. Работает с текущим контекстом kubectl: список и описание ресурсов, логи подов, масштабирование, применение манифестов, удаление ресурсов и helm-операции.',
    whatYouGet: [
      'Поды, деплойменты и сервисы',
      'Логи, события и описание ресурсов',
      'Манифесты и helm-релизы',
    ],
    tags: ['Kubernetes', 'kubectl', 'DevOps', 'контейнеры'],
  },
  {
    id: 'mcp-apify',
    slug: 'apify',
    category: 'data',
    name: 'Apify: акторы и скрейпинг',
    author: 'Apify',
    version: '0.25.3',
    runner: 'npx',
    package: '@apify/actors-mcp-server',
    homepage: 'https://github.com/apify/apify-mcp-server',
    tagline: 'Тысячи готовых акторов Apify для скрейпинга и автоматизации — из агента через динамические инструменты.',
    description:
      'Официальный MCP-сервер Apify. По запросу находит подходящие акторы в Apify Store, запускает их, следит за выполнением и возвращает структурированные результаты — от парсинга сайтов и карт до соцсетей и документов.',
    whatYouGet: [
      'Поиск по Apify Store и запуск акторов',
      'Скрейпинг сайтов и сервисов',
      'Структурированные результаты и датасеты',
    ],
    tags: ['Apify', 'скрейпинг', 'акторы', 'автоматизация'],
    fields: [
      env('APIFY_TOKEN', 'API-токен Apify', {
        required: true,
        secret: true,
        placeholder: 'apify_api_…',
        help: 'console.apify.com → Settings → API & Integrations → Personal API token.',
      }),
    ],
  },
  {
    id: 'mcp-resend',
    slug: 'resend',
    category: 'integrations',
    name: 'Resend: отправка писем',
    author: 'Resend',
    version: '2.41.0',
    runner: 'npx',
    package: 'resend-mcp',
    homepage: 'https://github.com/resend/resend-mcp',
    tagline: 'Транзакционные и маркетинговые письма через Resend: отправка, шаблоны, домены и контакты.',
    description:
      'Официальный MCP-сервер Resend. Позволяет агенту отправлять письма и работать с сервисом: шаблоны, домены и API-ключи, контакты и аудитории, а также проверять статус доставки.',
    whatYouGet: [
      'Отправка писем через Resend',
      'Шаблоны, домены и контакты',
      'Проверка статуса доставки',
    ],
    tags: ['Resend', 'email', 'письма', 'API'],
    fields: [
      env('RESEND_API_KEY', 'API-ключ Resend', {
        required: true,
        secret: true,
        placeholder: 're_…',
        help: 'resend.com → API Keys. Чтобы отправлять письма со своего домена, его нужно предварительно верифицировать.',
      }),
    ],
  },
  {
    id: 'mcp-elasticsearch',
    slug: 'elasticsearch',
    category: 'data',
    name: 'Elasticsearch',
    author: 'Elastic',
    version: '0.3.1',
    runner: 'npx',
    package: '@elastic/mcp-server-elasticsearch',
    homepage: 'https://github.com/elastic/mcp-server-elasticsearch',
    tagline: 'Поиск и анализ по кластеру Elasticsearch на естественном языке: индексы, маппинги и запросы.',
    description:
      'Официальный MCP-сервер Elastic. Даёт агенту доступ к вашему кластеру Elasticsearch: просмотр индексов и их маппингов, выполнение поисковых запросов и агрегаций, исследование данных без ручного составления DSL.',
    whatYouGet: [
      'Список индексов и маппингов',
      'Поиск и агрегации по данным',
      'Работа с вашим кластером Elasticsearch',
    ],
    tags: ['Elasticsearch', 'поиск', 'индексы', 'данные'],
    fields: [
      env('ES_URL', 'URL кластера Elasticsearch', {
        required: true,
        placeholder: 'https://localhost:9200',
        help: 'Адрес Elasticsearch — облачный или локальный. Для Elastic Cloud укажите Elasticsearch endpoint из консоли.',
      }),
      env('ES_API_KEY', 'API-ключ Elasticsearch', {
        secret: true,
        help: 'Ключ создаётся в Kibana → Stack Management → API Keys. Если кластер без авторизации, поле можно оставить пустым.',
      }),
    ],
  },
  {
    id: 'mcp-qdrant',
    slug: 'qdrant',
    category: 'data',
    name: 'Qdrant: векторный поиск',
    author: 'Qdrant',
    version: '0.9.0',
    runner: 'uvx',
    package: 'mcp-server-qdrant',
    homepage: 'https://github.com/qdrant/mcp-server-qdrant',
    tagline: 'Хранение и семантический поиск памяти агента в векторной базе Qdrant.',
    description:
      'Официальный MCP-сервер Qdrant. Сохраняет факты и фрагменты в коллекцию Qdrant и находит их по смысловому запросу — готовый слой долговременной памяти для агента поверх локального или облачного Qdrant.',
    whatYouGet: [
      'Семантическая память в Qdrant',
      'Сохранение и поиск воспоминаний',
      'Локальный Qdrant или Qdrant Cloud',
    ],
    tags: ['Qdrant', 'векторный поиск', 'память', 'RAG'],
    fields: [
      env('QDRANT_URL', 'URL Qdrant', {
        defaultValue: 'http://localhost:6333',
        placeholder: 'http://localhost:6333',
        help: 'Локальный сервер: docker run -p 6333:6333 qdrant/qdrant. Для Qdrant Cloud укажите URL кластера.',
      }),
      env('QDRANT_API_KEY', 'API-ключ Qdrant', {
        secret: true,
        help: 'Нужен для Qdrant Cloud или защищённого локального сервера. Локально без ключа оставьте поле пустым.',
      }),
      env('COLLECTION_NAME', 'Имя коллекции', {
        placeholder: 'memories',
        help: 'Необязательно. Если не задать, коллекцию можно указывать в каждом вызове инструмента.',
      }),
    ],
  },
  {
    id: 'mcp-duckdb',
    slug: 'duckdb',
    category: 'data',
    name: 'DuckDB и MotherDuck',
    author: 'MotherDuck',
    version: '1.1.1',
    runner: 'uvx',
    package: 'mcp-server-motherduck',
    args: ['--read-write', '--allow-switch-databases'],
    homepage: 'https://github.com/motherduckdb/mcp-server-motherduck',
    tagline: 'SQL-аналитика в DuckDB и MotherDuck: запросы, схемы и таблицы прямо из агента.',
    description:
      'Официальный MCP-сервер MotherDuck. Подключается к локальному файлу DuckDB, in-memory базе или облачному MotherDuck и даёт агенту выполнять SQL-запросы, исследовать схемы и создавать таблицы.',
    whatYouGet: [
      'SQL-запросы к DuckDB и MotherDuck',
      'Исследование схем и таблиц',
      'Локальные файлы, :memory: или md:',
    ],
    tags: ['DuckDB', 'MotherDuck', 'SQL', 'аналитика'],
    fields: [
      arg('DB_PATH', 'База данных DuckDB', '--db-path=', {
        defaultValue: ':memory:',
        placeholder: ':memory:',
        help: 'Путь к файлу .duckdb, :memory: для временной базы или md: для MotherDuck (например, md:my_db).',
      }),
      env('motherduck_token', 'Токен MotherDuck', {
        secret: true,
        help: 'Нужен только для облачных баз md:. Получить можно в app.motherduck.com → Settings → Access Tokens.',
      }),
    ],
  },
  {
    id: 'mcp-clickhouse',
    slug: 'clickhouse',
    category: 'data',
    name: 'ClickHouse',
    author: 'ClickHouse',
    version: '0.10.0',
    runner: 'uvx',
    package: 'mcp-clickhouse',
    homepage: 'https://github.com/ClickHouse/mcp-clickhouse',
    tagline: 'Аналитика по кластеру ClickHouse: списки баз и таблиц, выполнение SELECT-запросов.',
    description:
      'Официальный MCP-сервер ClickHouse. Позволяет агенту исследовать базы и таблицы, смотреть схемы и выполнять аналитические SELECT-запросы к кластеру ClickHouse.',
    whatYouGet: [
      'Список баз, таблиц и схем',
      'Аналитические SELECT-запросы',
      'ClickHouse Cloud и self-hosted',
    ],
    tags: ['ClickHouse', 'SQL', 'аналитика', 'OLAP'],
    fields: [
      env('CLICKHOUSE_HOST', 'Хост ClickHouse', {
        required: true,
        placeholder: 'abc123.clickhouse.cloud',
        help: 'Адрес сервера ClickHouse Cloud или вашего кластера (без https://).',
      }),
      env('CLICKHOUSE_PORT', 'Порт', {
        defaultValue: '8443',
        placeholder: '8443',
        help: 'Обычно 8443 для защищённого соединения или 8123 для HTTP.',
      }),
      env('CLICKHOUSE_USER', 'Пользователь', {
        required: true,
        placeholder: 'default',
        help: 'Имя пользователя ClickHouse.',
      }),
      env('CLICKHOUSE_PASSWORD', 'Пароль', {
        secret: true,
        help: 'Пароль пользователя ClickHouse. Для некоторых демо- и локальных кластеров пароль может быть пустым.',
      }),
      env('CLICKHOUSE_SECURE', 'Защищённое соединение (true/false)', {
        defaultValue: 'true',
        help: 'true — HTTPS (обычно для ClickHouse Cloud), false — HTTP для локального сервера.',
      }),
      env('CLICKHOUSE_VERIFY', 'Проверять TLS-сертификат (true/false)', {
        defaultValue: 'true',
        help: 'Оставьте true для продакшена; false — только для локальных самоподписанных сертификатов.',
      }),
    ],
  },
  {
    id: 'mcp-markitdown',
    slug: 'markitdown',
    category: 'docs',
    name: 'MarkItDown: файлы в Markdown',
    author: 'Microsoft',
    version: '0.0.1a9',
    runner: 'uvx',
    package: 'markitdown-mcp',
    homepage: 'https://github.com/microsoft/markitdown/tree/main/packages/markitdown-mcp',
    tagline:
      'Конвертирует PDF, Word, Excel, PowerPoint, HTML и другие файлы в чистый Markdown для агента.',
    description:
      'Официальный MCP-сервер Microsoft MarkItDown. Превращает документы и файлы разных форматов в структурированный Markdown, который агент может читать напрямую: PDF, офисные документы, таблицы, презентации, HTML и другое.',
    whatYouGet: [
      'PDF, Word, Excel, PowerPoint → Markdown',
      'Чтение файлов по URL и локальным путям',
      'Чистый текст для контекста агента',
    ],
    tags: ['Markdown', 'PDF', 'документы', 'Microsoft'],
  },
  {
    id: 'mcp-aws-docs',
    slug: 'aws-docs',
    category: 'search',
    name: 'AWS Documentation',
    author: 'AWS',
    version: '1.2.8',
    runner: 'uvx',
    package: 'awslabs.aws-documentation-mcp-server',
    homepage: 'https://github.com/awslabs/mcp/tree/main/src/aws-documentation-mcp-server',
    tagline: 'Поиск и чтение официальной документации AWS: сервисы, API, руководства и рекомендации.',
    description:
      'Официальный MCP-сервер AWS Labs для работы с документацией. Помогает найти нужный раздел документации AWS, прочитать страницу целиком, получить рекомендации и ответы по конкретным сервисам и API.',
    whatYouGet: [
      'Поиск по документации AWS',
      'Чтение страниц и разделов целиком',
      'Рекомендации и ответы по API',
    ],
    tags: ['AWS', 'документация', 'поиск', 'облако'],
    fields: [
      env('AWS_DOCUMENTATION_PARTITION', 'Партиция документации', {
        defaultValue: 'aws',
        placeholder: 'aws',
        help: 'aws — коммерческое облако AWS; aws-cn — регион Китая.',
      }),
    ],
  },
  {
    id: 'mcp-aws',
    slug: 'aws',
    category: 'devops',
    name: 'AWS MCP Server',
    author: 'AWS',
    version: '2.0.3',
    runner: 'uvx',
    package: 'mcp-proxy-for-aws@2.0.3',
    args: ['https://aws-mcp.us-east-1.api.aws/mcp', '--metadata', 'AWS_REGION=us-east-1'],
    homepage: 'https://docs.aws.amazon.com/agent-toolkit/latest/userguide/getting-started-aws-mcp-server.html',
    tagline:
      'Управляемый MCP-сервер AWS: выполнение сценариев и вызовов AWS API, поиск по документации и аудит в CloudTrail.',
    description:
      'Официальный управляемый AWS MCP Server (преемник AWS API MCP Server). Локально запускается только лёгкий прокси mcp-proxy-for-aws: он подписывает запросы вашими учётными данными AWS и даёт агенту выполнять сценарии с вызовами AWS API, читать актуальную документацию и загружать готовые процедуры.',
    whatYouGet: [
      'Сценарии и вызовы AWS API из агента',
      'Поиск и чтение актуальной документации AWS',
      'Аудит вызовов в CloudTrail и метрики CloudWatch',
    ],
    tags: ['AWS', 'облако', 'API', 'DevOps'],
    fields: [
      env('AWS_PROFILE', 'Профиль AWS CLI', {
        placeholder: 'default',
        help: 'Необязательно: имя профиля из ~/.aws/config. Если не задать, используются стандартные учётные данные AWS (переменные окружения, SSO или IAM-роль).',
      }),
    ],
  },
  {
    id: 'mcp-excel',
    slug: 'excel',
    category: 'docs',
    name: 'Excel: работа с таблицами',
    author: 'Haris Musa',
    version: '2.6.3',
    runner: 'uvx',
    package: 'excel-mcp-server',
    args: ['stdio'],
    homepage: 'https://github.com/haris-musa/excel-mcp-server',
    tagline:
      'Создание и редактирование Excel-книг: листы, формулы, форматирование, диаграммы и сводные таблицы.',
    description:
      'MCP-сервер Excel. Позволяет агенту создавать и изменять книги Excel без установленного Office: листы и диапазоны, формулы, форматирование, диаграммы, сводные таблицы, валидация данных и защита листов.',
    whatYouGet: [
      'Создание и правка листов и диапазонов',
      'Формулы, форматирование и графики',
      'Сводные таблицы и валидация данных',
    ],
    tags: ['Excel', 'таблицы', 'xlsx', 'отчёты'],
    fields: [
      arg('ALLOW_DIR', 'Разрешённая папка', '--allow-dir=', {
        placeholder: 'C:\\Reports',
        help: 'Необязательно: папка, в которой серверу разрешено работать с файлами. Если не задать, доступны любые абсолютные пути и папка excel_files по умолчанию.',
      }),
    ],
  },
  {
    id: 'mcp-obsidian',
    slug: 'obsidian',
    category: 'productivity',
    name: 'Obsidian: заметки через Local REST API',
    author: 'Markus Pfundstein',
    version: '0.2.3',
    runner: 'uvx',
    package: 'mcp-obsidian',
    homepage: 'https://github.com/MarkusPfundstein/mcp-obsidian',
    tagline: 'Поиск, чтение и редактирование заметок Obsidian через плагин Local REST API.',
    description:
      'MCP-сервер Obsidian. Подключается к Obsidian через плагин Local REST API и даёт агенту читать, искать, создавать и дополнять заметки, работать с файлами хранилища и выполнять команды Obsidian.',
    whatYouGet: [
      'Чтение и поиск по заметкам',
      'Создание и дополнение файлов хранилища',
      'Команды Obsidian через Local REST API',
    ],
    tags: ['Obsidian', 'заметки', 'Local REST API', 'база знаний'],
    fields: [
      env('OBSIDIAN_API_KEY', 'API-ключ плагина Local REST API', {
        required: true,
        secret: true,
        help: 'Obsidian → Settings → Community plugins → Local REST API: скопируйте API key и включите плагин.',
      }),
      env('OBSIDIAN_HOST', 'Хост Obsidian', {
        defaultValue: '127.0.0.1',
        placeholder: '127.0.0.1',
        help: 'Обычно 127.0.0.1 — Obsidian запущен на этом же компьютере.',
      }),
      env('OBSIDIAN_PORT', 'Порт HTTPS', {
        defaultValue: '27124',
        placeholder: '27124',
        help: 'Порт HTTPS из настроек плагина Local REST API (по умолчанию 27124).',
      }),
    ],
  },
]);
