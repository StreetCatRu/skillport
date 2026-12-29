import { defineSkills } from './builder';

/** Навыки Cloudflare (cloudflare/skills): Workers, Wrangler и производительность веба. */
export const cloudflareSkills = defineSkills([
  {
    id: 'cloudflare-workers-best-practices',
    name: 'Cloudflare Workers: практики',
    category: 'devops',
    slug: 'workers-best-practices',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/workers-best-practices',
    author: 'Cloudflare',
    tagline:
      'Лучшие практики Workers для продакшена: конфигурация, лимиты, производительность.',
    description:
      'Навык Cloudflare (workers-best-practices). Содержит рекомендации для продакшен-приложений на Cloudflare Workers: структура проекта, конфигурация, лимиты и типичные ошибки.',
    whatYouGet: [
      'Продакшен-конфигурация Workers',
      'Учёт лимитов и типичных ошибок',
      'Рекомендации по производительности',
    ],
    tags: ['Cloudflare', 'Workers', 'serverless'],
  },
  {
    id: 'cloudflare-wrangler',
    name: 'Wrangler CLI',
    category: 'devops',
    slug: 'wrangler',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/wrangler',
    author: 'Cloudflare',
    tagline: 'Работа с Wrangler в существующих проектах: локальная разработка, превью, деплой.',
    description:
      'Навык Cloudflare (wrangler). Помогает запускать и отлаживать команды Wrangler в проектах с wrangler.jsonc, wrangler.json или wrangler.toml.',
    whatYouGet: [
      'Локальная разработка и превью',
      'Деплой и управление окружениями',
      'Диагностика ошибок Wrangler',
    ],
    tags: ['Cloudflare', 'CLI', 'деплой'],
  },
  {
    id: 'cloudflare-web-perf',
    name: 'Аудит производительности сайта',
    category: 'web',
    slug: 'web-perf',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/web-perf',
    author: 'Cloudflare',
    tagline: 'Диагностика загрузки и интерактивности: Core Web Vitals и оценка Lighthouse.',
    description:
      'Навык Cloudflare (web-perf). Помогает аудировать и ускорять сайты: анализирует Core Web Vitals и оценку Lighthouse, находит узкие места загрузки и взаимодействия.',
    whatYouGet: [
      'Анализ Core Web Vitals',
      'Диагностика медленной загрузки',
      'Рекомендации по ускорению',
    ],
    tags: ['производительность', 'Core Web Vitals', 'Lighthouse', 'Cloudflare'],
  },
  {
    id: 'cloudflare-agents-sdk',
    name: 'Cloudflare Agents SDK',
    category: 'devops',
    slug: 'agents-sdk',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/agents-sdk',
    author: 'Cloudflare',
    tagline: 'Разработка и отладка приложений на Cloudflare Agents SDK.',
    description:
      'Навык Cloudflare (agents-sdk). Помогает писать, ревьюить и отлаживать приложения на пакете agents: агенты с состоянием, инструменты и интеграции.',
    whatYouGet: [
      'Приложения на пакете agents',
      'Состояние и инструменты агентов',
      'Отладка и ревью кода',
    ],
    tags: ['Cloudflare', 'Agents', 'SDK'],
  },
  {
    id: 'cloudflare-durable-objects',
    name: 'Durable Objects',
    category: 'devops',
    slug: 'durable-objects',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/durable-objects',
    author: 'Cloudflare',
    tagline: 'Durable Objects для устойчивого состояния и координации в Workers.',
    description:
      'Навык Cloudflare (durable-objects). Помогает проектировать, писать и отлаживать Durable Objects для хранения состояния и координации запросов.',
    whatYouGet: [
      'Хранение состояния в Durable Objects',
      'Координация и блокировки',
      'Отладка и ревью кода',
    ],
    tags: ['Cloudflare', 'Workers', 'состояние'],
  },
  {
    id: 'cloudflare-nextjs-on-cloudflare',
    name: 'Next.js на Cloudflare',
    category: 'devops',
    slug: 'nextjs-on-cloudflare',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/nextjs-on-cloudflare',
    author: 'Cloudflare',
    tagline: 'Перенос и запуск Next.js-приложений на Cloudflare Workers с vinext.',
    description:
      'Навык Cloudflare (nextjs-on-cloudflare). Помогает запускать Next.js на Workers через vinext: новый проект, миграция существующего приложения и выбор подхода.',
    whatYouGet: [
      'Next.js на Cloudflare Workers',
      'Миграция существующего приложения',
      'Выбор между поддерживаемыми подходами',
    ],
    tags: ['Next.js', 'Cloudflare', 'Workers', 'vinext'],
  },
  {
    id: 'cloudflare-cloudflare',
    name: 'Cloudflare: выбор продукта',
    category: 'devops',
    slug: 'cloudflare',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/cloudflare',
    author: 'Cloudflare',
    tagline:
      'Помогает выбрать подходящий продукт Cloudflare под задачу: Workers, хранилища, AI, сеть и безопасность.',
    description:
      'Навык Cloudflare (cloudflare). Определяет, какой продукт платформы нужен для задачи — Workers, KV, D1, R2, Durable Objects, AI-сервисы и другое — и подсказывает, к какому профильному навыку перейти.',
    whatYouGet: [
      'Подбор продукта Cloudflare под задачу',
      'Навигация по возможностям платформы',
      'Переход к нужному профильному навыку',
    ],
    tags: ['Cloudflare', 'выбор продукта', 'платформа'],
  },
  {
    id: 'cloudflare-workers-development',
    name: 'Разработка на Cloudflare Workers',
    category: 'dev',
    slug: 'workers-development',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/workers-development',
    author: 'Cloudflare',
    tagline:
      'Создание, тестирование и деплой Workers через Wrangler и Vite-плагин: конфигурация, биндинги, секреты, тесты.',
    description:
      'Навык Cloudflare (workers-development). Помогает вести разработку на Workers: настройка Wrangler и Vite-плагина, биндинги и секреты, локальная отладка, тестирование и деплой в продакшен.',
    whatYouGet: [
      'Настройка Wrangler и Vite-плагина',
      'Биндинги, секреты и окружения',
      'Тесты и деплой воркера',
    ],
    tags: ['Cloudflare', 'Workers', 'Wrangler', 'Vite'],
  },
  {
    id: 'cloudflare-frameworks-on-cloudflare',
    name: 'Фреймворки на Cloudflare',
    category: 'dev',
    slug: 'frameworks-on-cloudflare',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/frameworks-on-cloudflare',
    author: 'Cloudflare',
    tagline:
      'Запуск Next.js, Astro, SvelteKit, React Router, TanStack и других фреймворков на Cloudflare Workers.',
    description:
      'Навык Cloudflare (frameworks-on-cloudflare). Помогает разворачивать популярные веб-фреймворки на Workers: выбор адаптера и конфигурации, статические ассеты, серверный рендеринг и маршрутизация.',
    whatYouGet: [
      'Выбор адаптера и конфигурации фреймворка',
      'SSR и статические ассеты на Workers',
      'Деплой фреймворк-приложения на Cloudflare',
    ],
    tags: ['Cloudflare', 'Next.js', 'Astro', 'SvelteKit', 'фреймворки'],
  },
  {
    id: 'cloudflare-workers-profiling',
    name: 'Профилирование Workers',
    category: 'devops',
    slug: 'workers-profiling',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/workers-profiling',
    author: 'Cloudflare',
    tagline:
      'Диагностика медленных и дорогих Workers: профилирование CPU, тяжёлые вызовы и оптимизация производительности.',
    description:
      'Навык Cloudflare (workers-profiling). Помогает находить причины медленной работы и высоких затрат Workers: профилирует выполнение, вычисляет стоимость и находит тяжёлые вызовы и лишние операции.',
    whatYouGet: [
      'Профилирование CPU-времени воркера',
      'Поиск тяжёлых вызовов и узких мест',
      'Снижение задержек и стоимости',
    ],
    tags: ['Cloudflare', 'Workers', 'производительность', 'профилирование'],
  },
  {
    id: 'cloudflare-cf-cli',
    name: 'Cloudflare CLI (cf)',
    category: 'devops',
    slug: 'cf-cli',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/cf-cli',
    author: 'Cloudflare',
    tagline:
      'Управление Cloudflare из терминала через CLI cf: аккаунты, ресурсы, запросы к API и автоматизация операций.',
    description:
      'Навык Cloudflare (cf-cli). Учит работать с Cloudflare CLI (cf): выполнять типовые операции и запросы к API из терминала, управлять ресурсами аккаунта и автоматизировать рутинные действия.',
    whatYouGet: [
      'Команды Cloudflare CLI для повседневных задач',
      'Управление ресурсами и запросы к API',
      'Автоматизация операций из терминала',
    ],
    tags: ['Cloudflare', 'CLI', 'cf', 'API'],
  },
  {
    id: 'cloudflare-email-service',
    name: 'Cloudflare Email Service',
    category: 'dev',
    slug: 'cloudflare-email-service',
    owner: 'cloudflare',
    repo: 'skills',
    dir: 'skills/cloudflare-email-service',
    author: 'Cloudflare',
    tagline:
      'Отправка и обработка почты на Cloudflare: Email Service, маршрутизация, обработчики писем и статусы доставки.',
    description:
      'Навык Cloudflare (cloudflare-email-service). Помогает настроить работу с почтой на Cloudflare: отправка писем через Email Service, маршрутизация и обработка входящих через Email Workers, валидация и статусы доставки.',
    whatYouGet: [
      'Отправка писем через Cloudflare',
      'Обработка входящих в Email Workers',
      'Маршрутизация и статусы доставки',
    ],
    tags: ['Cloudflare', 'Email', 'почта', 'Workers'],
  },
]);
