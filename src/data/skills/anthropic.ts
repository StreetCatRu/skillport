import { defineSkills } from './builder';

/** Официальные навыки Anthropic из репозитория anthropics/skills. */
export const anthropicSkills = defineSkills([
  {
    id: 'anthropic-frontend-design',
    name: 'Дизайн интерфейсов',
    category: 'design',
    slug: 'frontend-design',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/frontend-design',
    author: 'Anthropic',
    tagline:
      'Задаёт смелую визуальную стилистику новым интерфейсам: палитра, типографика и композиция без шаблонных решений.',
    description:
      'Официальный навык Anthropic (frontend-design). Помогает агенту проектировать выразительные интерфейсы: выбирать осознанное визуальное направление, работать с типографикой и цветом и избегать узнаваемых шаблонных клише.',
    whatYouGet: [
      'Осознанное визуальное направление вместо шаблонного',
      'Типографика, палитра и композиция под характер продукта',
      'Доведение существующего интерфейса до цельного стиля',
    ],
    tags: ['дизайн', 'UI', 'вёрстка', 'типографика'],
  },
  {
    id: 'anthropic-canvas-design',
    name: 'Графический дизайн',
    category: 'design',
    slug: 'canvas-design',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/canvas-design',
    author: 'Anthropic',
    tagline:
      'Оригинальные постеры и статичная графика в PNG и PDF на основе продуманной дизайн-философии.',
    description:
      'Официальный навык Anthropic (canvas-design). Сначала формулирует дизайн-концепцию, а затем воплощает её в статичной работе: постере, иллюстрации или другом визуальном артефакте в PNG или PDF.',
    whatYouGet: [
      'Постеры, афиши и иллюстрации в PNG и PDF',
      'Сначала дизайн-концепция, потом визуальное воплощение',
      'Работа с сеткой, типографикой и цветом',
    ],
    tags: ['дизайн', 'графика', 'постеры', 'PDF'],
  },
  {
    id: 'anthropic-algorithmic-art',
    name: 'Генеративное искусство',
    category: 'design',
    slug: 'algorithmic-art',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/algorithmic-art',
    author: 'Anthropic',
    tagline:
      'Генеративная графика на p5.js: арт из кода с воспроизводимым сидом и интерактивными параметрами.',
    description:
      'Официальный навык Anthropic (algorithmic-art). Создаёт алгоритмические арт-объекты на p5.js: задаёт seed для воспроизводимости, выносит параметры в интерактивную панель и помогает исследовать вариации.',
    whatYouGet: [
      'Арт из кода на p5.js с воспроизводимым seed',
      'Интерактивные параметры для исследования вариаций',
      'Готовый результат, который открывается в браузере',
    ],
    tags: ['p5.js', 'генеративное искусство', 'креатив', 'код'],
  },
  {
    id: 'anthropic-theme-factory',
    name: 'Темы оформления',
    category: 'design',
    slug: 'theme-factory',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/theme-factory',
    author: 'Anthropic',
    tagline:
      'Десять готовых тем (цвета, шрифты, акценты), которые применяются к слайдам, документам, отчётам и HTML-страницам.',
    description:
      'Официальный навык Anthropic (theme-factory). Набор из десяти продуманных тем оформления: агент подбирает подходящую под задачу и применяет единый стиль к презентациям, документам, отчётам и лендингам.',
    whatYouGet: [
      '10 готовых цветовых схем и пар шрифтов',
      'Единый стиль для слайдов, документов и HTML',
      'Быстрый способ сделать артефакт аккуратным и цельным',
    ],
    tags: ['темы', 'оформление', 'шрифты', 'цвета'],
  },
  {
    id: 'anthropic-web-artifacts-builder',
    name: 'Веб-артефакты',
    category: 'web',
    slug: 'web-artifacts-builder',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/web-artifacts-builder',
    author: 'Anthropic',
    tagline:
      'Сложные интерактивные HTML-артефакты на React, Tailwind и shadcn/ui — от идеи до готовой страницы.',
    description:
      'Официальный навык Anthropic (web-artifacts-builder). Собирает многосоставные интерактивные веб-артефакты на React, Tailwind CSS и shadcn/ui, помогает с инициализацией проекта и сборкой в один HTML-файл.',
    whatYouGet: [
      'Многоэкранные интерактивные прототипы',
      'React + Tailwind + shadcn/ui без ручной настройки',
      'Сборка артефакта в один самодостаточный HTML',
    ],
    tags: ['React', 'Tailwind', 'прототипы', 'HTML'],
  },
  {
    id: 'anthropic-docx',
    name: 'Word-документы',
    category: 'docs',
    slug: 'docx',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/docx',
    author: 'Anthropic',
    tagline:
      'Создание, чтение и редактирование файлов .docx и .dotx: отчёты, письма, шаблоны с оглавлением и таблицами.',
    description:
      'Официальный навык Anthropic (docx) для работы с документами Word: создание файлов через docx-js, редактирование существующих документов, извлечение содержимого, работа с изображениями, исправлениями и комментариями.',
    whatYouGet: [
      'Создание и редактирование .docx и .dotx',
      'Таблицы, изображения, оглавления и колонтитулы',
      'Чтение комментариев, правок и извлечение текста',
    ],
    tags: ['Word', 'документы', 'офис'],
  },
  {
    id: 'anthropic-pdf',
    name: 'PDF-документы',
    category: 'docs',
    slug: 'pdf',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/pdf',
    author: 'Anthropic',
    tagline:
      'Извлечение текста и таблиц, объединение и разделение PDF, заполнение форм, водяные знаки и OCR.',
    description:
      'Официальный навык Anthropic (pdf) для любых операций с PDF: чтение и извлечение данных, сборка и разбиение файлов, поворот страниц, водяные знаки, шифрование, работа с формами и OCR сканов.',
    whatYouGet: [
      'Извлечение текста и таблиц из PDF',
      'Объединение, разделение, поворот и водяные знаки',
      'Заполнение форм, шифрование и OCR сканов',
    ],
    tags: ['документы', 'OCR', 'формы'],
  },
  {
    id: 'anthropic-pptx',
    name: 'Презентации PowerPoint',
    category: 'docs',
    slug: 'pptx',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/pptx',
    author: 'Anthropic',
    tagline:
      'Создание и правка презентаций .pptx: колоды слайдов, шаблоны, заметки докладчика и единый стиль.',
    description:
      'Официальный навык Anthropic (pptx) для работы с презентациями: сборка новых колод на pptxgenjs, редактирование существующих файлов и шаблонов, чтение текста слайдов, заметок и комментариев.',
    whatYouGet: [
      'Сборка колод слайдов на pptxgenjs',
      'Правка существующих презентаций и шаблонов',
      'Текст слайдов, заметки докладчика и комментарии',
    ],
    tags: ['PowerPoint', 'презентации', 'офис'],
  },
  {
    id: 'anthropic-xlsx',
    name: 'Таблицы Excel',
    category: 'docs',
    slug: 'xlsx',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/xlsx',
    author: 'Anthropic',
    tagline:
      'Работа с .xlsx и .csv: формулы, форматирование, графики, чистка и реструктуризация табличных данных.',
    description:
      'Официальный навык Anthropic (xlsx) для электронных таблиц: чтение и редактирование .xlsx, .xlsm и .csv, формулы и форматирование через openpyxl, массовые операции с данными через pandas.',
    whatYouGet: [
      'Чтение и правка .xlsx, .xlsm и .csv',
      'Формулы, форматирование и графики через openpyxl',
      'Массовые операции с данными через pandas',
    ],
    tags: ['Excel', 'таблицы', 'CSV', 'офис'],
  },
  {
    id: 'anthropic-doc-coauthoring',
    name: 'Соавторство документов',
    category: 'docs',
    slug: 'doc-coauthoring',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/doc-coauthoring',
    author: 'Anthropic',
    tagline:
      'Пошаговый процесс написания документации, спецификаций и RFC: контекст, структура и проверка на читателе.',
    description:
      'Официальный навык Anthropic (doc-coauthoring). Проводит через три этапа совместной работы над документом: сбор контекста, уточнение структуры и проверку текста на свежем читателе.',
    whatYouGet: [
      'Сбор контекста и требований к документу',
      'Уточнение структуры и формулировок',
      'Проверка текста на «свежем» читателе',
    ],
    tags: ['документация', 'спецификации', 'RFC', 'текст'],
  },
  {
    id: 'anthropic-internal-comms',
    name: 'Внутренние коммуникации',
    category: 'docs',
    slug: 'internal-comms',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/internal-comms',
    author: 'Anthropic',
    tagline:
      'Помогает писать статусы, рассылки, объявления и дайджесты в едином корпоративном стиле.',
    description:
      'Официальный навык Anthropic (internal-comms). Содержит шаблоны и рекомендации для внутренних коммуникаций: статус-апдейты, новостные дайджесты, объявления и письма команде.',
    whatYouGet: [
      'Шаблоны статус-апдейтов и дайджестов',
      'Единый тон и структура для рассылок',
      'Быстрые объявления и письма команде',
    ],
    tags: ['коммуникации', 'рассылки', 'статусы', 'текст'],
  },
  {
    id: 'anthropic-slack-gif-creator',
    name: 'GIF для Slack',
    category: 'media',
    slug: 'slack-gif-creator',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/slack-gif-creator',
    author: 'Anthropic',
    tagline: 'Анимированные GIF, оптимизированные под ограничения и стиль Slack.',
    description:
      'Официальный навык Anthropic (slack-gif-creator). Помогает придумывать и собирать анимированные GIF под Slack: учитывает лимиты по размеру и разрешению, даёт идеи анимаций и утилиты для проверки.',
    whatYouGet: [
      'Анимации с учётом лимитов Slack',
      'Проверка размера и параметров GIF',
      'Идеи и шаблоны для эмодзи-гифок',
    ],
    tags: ['GIF', 'Slack', 'анимация', 'эмодзи'],
  },
  {
    id: 'anthropic-skill-creator',
    name: 'Создание навыков',
    category: 'meta',
    slug: 'skill-creator',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/skill-creator',
    author: 'Anthropic',
    tagline: 'Создать новый навык с нуля, улучшить существующий и измерить точность его срабатывания.',
    description:
      'Официальный навык Anthropic (skill-creator). Помогает проектировать новые навыки, редактировать и оптимизировать уже готовые, запускать проверки и сравнивать результаты, а также уточнять описание для надёжного срабатывания.',
    whatYouGet: [
      'Проектирование нового навыка с нуля',
      'Улучшение описания и структуры SKILL.md',
      'Проверка и сравнение результатов работы навыка',
    ],
    tags: ['навыки', 'SKILL.md', 'мета'],
  },
  {
    id: 'anthropic-mcp-builder',
    name: 'Разработка MCP-серверов',
    category: 'meta',
    slug: 'mcp-builder',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/mcp-builder',
    author: 'Anthropic',
    tagline: 'Проектирование и сборка качественных MCP-серверов на Python (FastMCP) или TypeScript.',
    description:
      'Официальный навык Anthropic (mcp-builder). Пошаговое руководство по созданию MCP-серверов, которые дают LLM удобные инструменты для работы с внешними API и сервисами.',
    whatYouGet: [
      'Проектирование инструментов MCP-сервера',
      'Реализация на Python (FastMCP) или TypeScript',
      'Рекомендации по описаниям, схемам и тестам',
    ],
    tags: ['MCP', 'API', 'Python', 'TypeScript'],
  },
  {
    id: 'anthropic-webapp-testing',
    name: 'Тестирование веб-приложений',
    category: 'web',
    slug: 'webapp-testing',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/webapp-testing',
    author: 'Anthropic',
    tagline:
      'Проверка локальных веб-приложений через Playwright: сценарии, скриншоты, отладка интерфейса и логи браузера.',
    description:
      'Официальный навык Anthropic (webapp-testing) для взаимодействия с локальными веб-приложениями: проверка функциональности фронтенда, отладка поведения UI, снимки экрана и просмотр логов браузера.',
    whatYouGet: [
      'Сценарии проверки локальных веб-приложений',
      'Скриншоты и отладка поведения интерфейса',
      'Просмотр логов браузера через Playwright',
    ],
    tags: ['Playwright', 'тестирование', 'браузер'],
  },
  {
    id: 'anthropic-claude-api',
    name: 'Справочник по Claude API',
    category: 'dev',
    slug: 'claude-api',
    owner: 'anthropics',
    repo: 'skills',
    dir: 'skills/claude-api',
    author: 'Anthropic',
    tagline:
      'Актуальный справочник по Claude API: модели, вызов инструментов, кэширование промптов и агентные паттерны.',
    description:
      'Официальный навык Anthropic (claude-api). Даёт агенту выверенные знания об API Claude: выбор модели, tool use, кэширование промптов, стриминг, пакетная обработка и другие возможности платформы.',
    whatYouGet: [
      'Актуальные имена моделей и параметры вызовов',
      'Tool use, кэширование промптов и стриминг',
      'Паттерны для агентных приложений на Claude',
    ],
    tags: ['Claude', 'API', 'Anthropic', 'SDK'],
  },
]);
