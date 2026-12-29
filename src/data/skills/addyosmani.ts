import { defineSkills } from './builder';

/** Навыки Addy Osmani: инженерные практики высокого качества для агентов. */
export const addyosmaniSkills = defineSkills([
  {
    id: 'addyosmani-accessibility-engineering',
    name: 'Инженерия доступности (WCAG 2.2)',
    category: 'web',
    slug: 'accessibility-engineering',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/accessibility-engineering',
    author: 'Addy Osmani',
    tagline: 'Аудит страниц и компонентов на WCAG 2.2 AA и исправление найденных нарушений.',
    description:
      'Навык Addy Osmani (accessibility-engineering). Проверяет существующие интерфейсы на соответствие WCAG 2.2 AA, запускает axe-core или pa11y, разбирает нарушения и исправляет семантику, клавиатурную навигацию, контраст и ARIA.',
    whatYouGet: [
      'Аудит доступности по WCAG 2.2 AA',
      'Разбор нарушений axe-core и pa11y',
      'Исправление семантики и клавиатурной навигации',
    ],
    tags: ['доступность', 'a11y', 'WCAG', 'axe-core'],
  },
  {
    id: 'addyosmani-api-and-interface-design',
    name: 'Проектирование API и интерфейсов',
    category: 'dev',
    slug: 'api-and-interface-design',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/api-and-interface-design',
    author: 'Addy Osmani',
    tagline: 'Стабильные API и границы модулей: REST, GraphQL, типы и контракты между компонентами.',
    description:
      'Навык Addy Osmani (api-and-interface-design). Помогает проектировать публичные интерфейсы и границы модулей: эндпоинты REST и GraphQL, типовые контракты, обработку ошибок и обратную совместимость.',
    whatYouGet: [
      'Проектирование REST и GraphQL эндпоинтов',
      'Типовые контракты и границы модулей',
      'Обратная совместимость и обработка ошибок',
    ],
    tags: ['API', 'REST', 'GraphQL', 'архитектура'],
  },
  {
    id: 'addyosmani-performance-optimization',
    name: 'Оптимизация производительности',
    category: 'dev',
    slug: 'performance-optimization',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/performance-optimization',
    author: 'Addy Osmani',
    tagline: 'Ускорение приложения на всех уровнях: фронтенд, бэкенд, запросы и базы данных.',
    description:
      'Навык Addy Osmani (performance-optimization). Применяется, когда есть требования к скорости или подозрение на регрессию: анализирует Core Web Vitals, время загрузки, запросы, кэширование и узкие места на бэкенде.',
    whatYouGet: [
      'Анализ Core Web Vitals и времени загрузки',
      'Оптимизация запросов и кэширования',
      'Поиск узких мест по всему стеку',
    ],
    tags: ['производительность', 'Core Web Vitals', 'оптимизация', 'бэкенд'],
  },
  {
    id: 'addyosmani-security-and-hardening',
    name: 'Безопасность и укрепление кода',
    category: 'dev',
    slug: 'security-and-hardening',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/security-and-hardening',
    author: 'Addy Osmani',
    tagline:
      'Укрепляет код против уязвимостей: пользовательский ввод, аутентификация, хранение данных и интеграции.',
    description:
      'Навык Addy Osmani (security-and-hardening). Помогает аудировать обработчики ввода, логины, хранение данных и внешние интеграции, закрывать типовые уязвимости и выстраивать безопасные практики по умолчанию.',
    whatYouGet: [
      'Аудит ввода, аутентификации и хранения данных',
      'Закрытие типовых уязвимостей',
      'Безопасные практики по умолчанию',
    ],
    tags: ['безопасность', 'security', 'аудит', 'hardening'],
  },
  {
    id: 'addyosmani-spec-driven-development',
    name: 'Разработка от спецификации',
    category: 'dev',
    slug: 'spec-driven-development',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/spec-driven-development',
    author: 'Addy Osmani',
    tagline:
      'Пишет спецификацию до кода: цели, объём, требования и критерии приёмки для новой фичи или проекта.',
    description:
      'Навык Addy Osmani (spec-driven-development). Применяется в начале работы над проектом, фичей или крупным изменением, когда спецификации ещё нет: помогает оформить PRD с целями, границами, требованиями и критериями приёмки.',
    whatYouGet: [
      'Спецификация и PRD до написания кода',
      'Цели, объём и критерии приёмки',
      'Меньше переделок из-за размытых требований',
    ],
    tags: ['спецификация', 'PRD', 'требования', 'планирование'],
  },
  {
    id: 'addyosmani-observability-and-instrumentation',
    name: 'Наблюдаемость и инструментирование',
    category: 'devops',
    slug: 'observability-and-instrumentation',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/observability-and-instrumentation',
    author: 'Addy Osmani',
    tagline:
      'Логи, метрики, трейсы и алерты, чтобы поведение в продакшене было видимым и диагностируемым.',
    description:
      'Навык Addy Osmani (observability-and-instrumentation). Помогает инструментировать код при добавлении логирования, метрик, трейсинга и алертов — чтобы после релиза фичи можно было подтвердить её работу и быстро найти причину сбоя.',
    whatYouGet: [
      'Логирование, метрики и трейсинг',
      'Алерты на ключевые сигналы',
      'Диагностируемость продакшена',
    ],
    tags: ['наблюдаемость', 'логи', 'метрики', 'трейсинг'],
  },
  {
    id: 'addyosmani-shipping-and-launch',
    name: 'Релиз и запуск в продакшен',
    category: 'devops',
    slug: 'shipping-and-launch',
    owner: 'addyosmani',
    repo: 'agent-skills',
    dir: 'skills/shipping-and-launch',
    author: 'Addy Osmani',
    tagline:
      'Предрелизный чек-лист, мониторинг, поэтапный выкат и план отката перед запуском в продакшен.',
    description:
      'Навык Addy Osmani (shipping-and-launch). Готовит фичу или продукт к продакшену: собирает чек-лист перед деплоем, настраивает мониторинг и алерты, планирует поэтапный выкат и действия на случай проблем.',
    whatYouGet: [
      'Предрелизный чек-лист',
      'Мониторинг и поэтапный выкат',
      'План отката и реакции на инциденты',
    ],
    tags: ['релиз', 'деплой', 'продакшен', 'чек-лист'],
  },
]);
