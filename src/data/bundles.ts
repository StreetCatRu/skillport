import type { Bundle, BundleLocalizedEntry, Locale } from '../lib/types';

/**
 * Тематические наборы расширений («Наборы»): подборки навыков, MCP-серверов
 * и плагинов под типовые задачи. Устанавливаются одной кнопкой в выбранного
 * агента; несовместимые с агентом позиции и MCP с обязательными параметрами
 * аккуратно пропускаются.
 *
 * Список наборов, как и каталог, можно обновить без релиза приложения:
 * снимок удалённого каталога содержит `bundles` и `bundleLocales`.
 */

export const bundleItems: Bundle[] = [
  {
    id: 'bundle-frontend',
    name: 'Фронтенд-разработка',
    tagline: 'Дизайн интерфейсов, React-практики и браузерная проверка в одном комплекте.',
    description:
      'Набор для фронтендера: официальный навык Anthropic по дизайну интерфейсов, гайдлайны Vercel по React и композиции компонентов, актуальная документация библиотек через Context7 и браузерная автоматизация Playwright.',
    items: [
      'anthropic-frontend-design',
      'vercel-web-design-guidelines',
      'vercel-react-best-practices',
      'vercel-composition-patterns',
      'mcp-context7',
      'mcp-playwright',
    ],
    tone: 'lime',
    icon: 'palette',
    updatedAt: '2026-12-27',
  },
  {
    id: 'bundle-ui-motion',
    name: 'UI, анимации и вкус',
    tagline: 'Инженерная эстетика, микровзаимодействия и плавные переходы без лишних усилий.',
    description:
      'Подборка навыков Emil Kowalski и других авторов о том, как доводить интерфейс до ощущения качественного продукта: анимации, жесты, устранение скачков вёрстки, моушн-дизайн и View Transitions в React.',
    items: [
      'emil-design-eng',
      'emil-improve-animations',
      'emil-fix-layout-shift',
      'emil-gestures',
      'motion-design',
      'vercel-react-view-transitions',
    ],
    tone: 'iris',
    icon: 'sparkles',
    updatedAt: '2026-12-27',
  },
  {
    id: 'bundle-backend',
    name: 'Бэкенд и базы данных',
    tagline: 'Postgres, Prisma, Supabase и Neon: надёжные практики работы с данными.',
    description:
      'Навыки для серверной разработки: проектирование схем и запросов в Postgres, настройка Prisma ORM и клиента, работа с Supabase и лучшие практики облачных баз данных PlanetScale и Neon.',
    items: [
      'prisma-orm-setup',
      'prisma-postgres-setup',
      'planetscale-postgres',
      'neon-postgres',
      'supabase-postgres-best-practices',
      'supabase',
    ],
    tone: 'aqua',
    icon: 'server',
    updatedAt: '2026-12-27',
  },
  {
    id: 'bundle-quality',
    name: 'Качество кода и безопасность',
    tagline: 'TDD, системная отладка, код-ревью и аудит безопасности по умолчанию.',
    description:
      'Комплект для инженерной дисциплины: дисциплина test-driven development и системной отладки из Superpowers, код-ревью по стандартам Matt Pocock, практики безопасной разработки OpenAI и инженерия безопасности Addy Osmani.',
    items: [
      'superpowers-test-driven-development',
      'superpowers-systematic-debugging',
      'superpowers-requesting-code-review',
      'mattpocock-code-review',
      'openai-security-best-practices',
      'addyosmani-security-and-hardening',
    ],
    tone: 'amber',
    icon: 'shield',
    updatedAt: '2026-12-27',
  },
  {
    id: 'bundle-docs',
    name: 'Документы и таблицы',
    tagline: 'Word, PDF, презентации, Excel и превращение файлов в Markdown.',
    description:
      'Официальные навыки Anthropic для работы с офисными документами и таблицами плюс MCP-сервер MarkItDown, который переводит документы и файлы в чистый Markdown для контекста агента.',
    items: [
      'anthropic-docx',
      'anthropic-pdf',
      'anthropic-pptx',
      'anthropic-xlsx',
      'anthropic-doc-coauthoring',
      'mcp-markitdown',
    ],
    tone: 'lime',
    icon: 'file',
    updatedAt: '2026-12-27',
  },
  {
    id: 'bundle-research',
    name: 'Исследования и документация',
    tagline: 'Поиск по документации, репозиториям и первоисточникам прямо из агента.',
    description:
      'Набор для изучения кода и технологий: MCP-серверы DeepWiki, Microsoft Learn, Cloudflare Docs и grep.app для поиска по репозиториям, MarkItDown для чтения файлов и навык Matt Pocock о research по первоисточникам.',
    items: [
      'mcp-deepwiki',
      'mcp-microsoft-learn',
      'mcp-cloudflare-docs',
      'mcp-grep-app',
      'mcp-markitdown',
      'mattpocock-research',
    ],
    tone: 'aqua',
    icon: 'search',
    updatedAt: '2026-12-27',
  },
  {
    id: 'bundle-opencode',
    name: 'OpenCode: комфортная работа',
    tagline: 'Плагины OpenCode для уведомлений, памяти, правил и экономии контекста.',
    description:
      'Подборка плагинов OpenCode: уведомления и звуки, учёт токенов, автопродолжение сессий, правила проекта из Markdown, хуки на события агента, а также навык планирования реализации из Superpowers. Плагины устанавливаются только в OpenCode, остальные агенты получат совместимый навык.',
    items: [
      'plugin-notifier',
      'plugin-token-usage',
      'plugin-auto-resume',
      'plugin-command-hooks',
      'plugin-rules',
      'superpowers-writing-plans',
    ],
    tone: 'iris',
    icon: 'rocket',
    updatedAt: '2026-12-27',
  },
];

/** Переводы встроенных наборов для английского и китайского интерфейса. */
export const bundleLocales: Record<'en' | 'zh', Record<string, BundleLocalizedEntry>> = {
  en: {
    'bundle-frontend': {
      name: 'Frontend Development',
      tagline: 'Interface design, React practices, and browser verification in one kit.',
      description:
        'A kit for frontend work: Anthropic’s official interface design skill, Vercel guidelines on React and component composition, up-to-date library docs via Context7, and Playwright browser automation.',
    },
    'bundle-ui-motion': {
      name: 'UI, Motion & Taste',
      tagline: 'Engineering aesthetics, micro-interactions, and smooth transitions with less effort.',
      description:
        'A collection of skills about making an interface feel like a quality product: animation, gestures, layout shift fixes, motion design, and React View Transitions.',
    },
    'bundle-backend': {
      name: 'Backend & Databases',
      tagline: 'Postgres, Prisma, Supabase, and Neon: solid data practices.',
      description:
        'Skills for server-side development: Postgres schema and query design, Prisma ORM and client setup, working with Supabase, and cloud database best practices for PlanetScale and Neon.',
    },
    'bundle-quality': {
      name: 'Code Quality & Security',
      tagline: 'TDD, systematic debugging, code review, and security audits by default.',
      description:
        'A kit for engineering discipline: test-driven development and systematic debugging from Superpowers, Matt Pocock’s code review standards, OpenAI secure development practices, and Addy Osmani’s security engineering.',
    },
    'bundle-docs': {
      name: 'Documents & Spreadsheets',
      tagline: 'Word, PDF, slides, Excel, and turning files into Markdown.',
      description:
        'Official Anthropic skills for office documents and spreadsheets plus the MarkItDown MCP server that converts documents and files into clean Markdown for the agent’s context.',
    },
    'bundle-research': {
      name: 'Research & Documentation',
      tagline: 'Search docs, repositories, and primary sources right from your agent.',
      description:
        'A kit for studying code and technologies: DeepWiki, Microsoft Learn, Cloudflare Docs, and grep.app MCP servers, MarkItDown for reading files, and Matt Pocock’s research-from-primary-sources skill.',
    },
    'bundle-opencode': {
      name: 'OpenCode: Smooth Workflow',
      tagline: 'OpenCode plugins for notifications, memory, rules, and context savings.',
      description:
        'A selection of OpenCode plugins: notifications and sounds, token usage, auto-resuming sessions, project rules from Markdown, event hooks, and the Superpowers implementation-planning skill. Plugins install into OpenCode only; other agents receive the compatible skill.',
    },
  },
  zh: {
    'bundle-frontend': {
      name: '前端开发',
      tagline: '界面设计、React 实践和浏览器验证，一包搞定。',
      description:
        '面向前端开发的全套工具：Anthropic 官方界面设计技能、Vercel 的 React 与组件组合指南、通过 Context7 获取最新库文档，以及 Playwright 浏览器自动化。',
    },
    'bundle-ui-motion': {
      name: '界面、动效与品味',
      tagline: '工程美学、微交互和流畅过渡，轻松打造精致产品感。',
      description:
        '一组让界面拥有高品质产品感的技能：动画、手势、布局跳动修复、动效设计以及 React View Transitions。',
    },
    'bundle-backend': {
      name: '后端与数据库',
      tagline: 'Postgres、Prisma、Supabase 与 Neon：扎实的数据实践。',
      description:
        '服务端开发技能：Postgres 表结构与查询设计、Prisma ORM 与客户端配置、Supabase 实践，以及 PlanetScale 和 Neon 云数据库最佳实践。',
    },
    'bundle-quality': {
      name: '代码质量与安全',
      tagline: '默认遵循 TDD、系统化调试、代码审查与安全审计。',
      description:
        '工程规范工具包：Superpowers 的测试驱动开发与系统化调试、Matt Pocock 的代码审查标准、OpenAI 安全开发实践，以及 Addy Osmani 的安全工程技能。',
    },
    'bundle-docs': {
      name: '文档与表格',
      tagline: 'Word、PDF、演示文稿、Excel，以及把文件转换为 Markdown。',
      description:
        'Anthropic 官方办公文档与表格技能，外加 MarkItDown MCP 服务器，可将文档和文件转换为干净的 Markdown 供智能体使用。',
    },
    'bundle-research': {
      name: '调研与文档检索',
      tagline: '直接在智能体中搜索文档、代码仓库和第一手资料。',
      description:
        '用于研究代码与技术的工具包：DeepWiki、Microsoft Learn、Cloudflare Docs 和 grep.app MCP 服务器，MarkItDown 文件阅读，以及 Matt Pocock 的一手资料调研技能。',
    },
    'bundle-opencode': {
      name: 'OpenCode 舒适工作流',
      tagline: '用于通知、记忆、规则和节省上下文的 OpenCode 插件。',
      description:
        '精选 OpenCode 插件：通知与音效、令牌用量统计、会话自动续接、基于 Markdown 的项目规则、事件钩子，以及 Superpowers 的实现规划技能。插件仅安装到 OpenCode，其他智能体会获得兼容的技能。',
    },
  },
};

/* ----------------------- Удалённый каталог наборов ----------------------- */

let remoteBundles: Bundle[] | null = null;
let remoteBundleLocales: Partial<Record<'en' | 'zh', Record<string, BundleLocalizedEntry>>> | null = null;

/** Подменяет наборы снимком удалённого каталога; null возвращает встроенные. */
export function setRemoteBundles(
  bundles: Bundle[] | null,
  locales?: Partial<Record<'en' | 'zh', Record<string, BundleLocalizedEntry>>> | null,
): void {
  remoteBundles = bundles;
  remoteBundleLocales = bundles ? locales ?? null : null;
}

export function getBaseBundles(): Bundle[] {
  return remoteBundles ?? bundleItems;
}

/** Наборы на выбранном языке: переводы удалённого снимка важнее встроенных. */
export function getBundles(locale: Locale = 'ru'): Bundle[] {
  const list = getBaseBundles();
  if (locale === 'ru') return list;
  const content: Record<string, BundleLocalizedEntry> = {
    ...(locale === 'en' || locale === 'zh' ? bundleLocales[locale] : {}),
    ...(remoteBundleLocales?.[locale] ?? {}),
  };
  return list.map((bundle) => {
    const entry = content[bundle.id];
    return entry
      ? { ...bundle, name: entry.name, tagline: entry.tagline, description: entry.description }
      : bundle;
  });
}
