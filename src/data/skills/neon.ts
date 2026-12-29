import { defineSkills } from './builder';

/** Официальные навыки Neon (neondatabase/agent-skills). */
export const neonSkills = defineSkills([
  {
    id: 'neon',
    name: 'Neon: обзор платформы',
    category: 'dev',
    slug: 'neon',
    owner: 'neondatabase',
    repo: 'agent-skills',
    dir: 'skills/neon',
    author: 'Neon',
    tagline:
      'Обзор backend-платформы Neon вокруг Lakebase Postgres: Auth, Storage, Functions, AI Gateway и Realtime.',
    description:
      'Официальный навык Neon (neon). Точка входа в платформу: помогает выбрать сервисы для логина, файлов, API и вызовов LLM, настроить CLI или MCP-сервер и следовать branch-first подходу при разработке на Neon.',
    whatYouGet: [
      'Карта сервисов Neon и выбор под задачу',
      'Настройка Neon CLI или MCP-сервера',
      'Branch-first рабочий процесс',
    ],
    tags: ['Neon', 'Postgres', 'backend', 'Lakebase'],
  },
  {
    id: 'neon-postgres',
    name: 'Lakebase Postgres в Neon',
    category: 'data',
    slug: 'neon-postgres',
    owner: 'neondatabase',
    repo: 'agent-skills',
    dir: 'skills/neon-postgres',
    author: 'Neon',
    tagline:
      'Работа с базой на Neon: подключения и пулы, миграции, ветки, автоскейлинг, восстановление и поиск.',
    description:
      'Официальный навык Neon (neon-postgres). Применяется, когда уже есть DATABASE_URL или работа идёт со схемой и SQL: пулы против прямых подключений, миграции, ветвление и сброс от родителя, автоскейлинг, масштабирование до нуля, восстановление, реплики и оптимизация egress.',
    whatYouGet: [
      'Пул-подключения и драйверы serverless',
      'Ветки, миграции и восстановление данных',
      'Оптимизация egress и ролей Postgres',
    ],
    tags: ['Neon', 'Postgres', 'ветки', 'миграции'],
  },
  {
    id: 'neon-auth',
    name: 'Аутентификация Neon Auth',
    category: 'dev',
    slug: 'neon-auth',
    owner: 'neondatabase',
    repo: 'agent-skills',
    dir: 'skills/neon-auth',
    author: 'Neon',
    tagline:
      'Вход и регистрация в приложении на Neon: Managed Better Auth, сессии, OAuth, MFA и passkeys.',
    description:
      'Официальный навык Neon (neon-auth). Помогает добавить аутентификацию в новое приложение на Neon: sign-up и sign-in, сброс пароля, OTP, magic links, организации, OAuth-провайдеры, MFA и passkeys через Managed Better Auth.',
    whatYouGet: [
      'Готовая схема входа через Managed Better Auth',
      'OAuth, magic links, OTP и passkeys',
      'Организации, роли и защита сессий',
    ],
    tags: ['Neon', 'Auth', 'Better Auth', 'аутентификация'],
  },
  {
    id: 'neon-functions',
    name: 'Neon Functions: бэкенд на ветке',
    category: 'dev',
    slug: 'neon-functions',
    owner: 'neondatabase',
    repo: 'agent-skills',
    dir: 'skills/neon-functions',
    author: 'Neon',
    tagline:
      'Serverless-функции на JavaScript/TypeScript в Neon: API, вебхуки, триггеры по расписанию и загрузкам.',
    description:
      'Официальный навык Neon (neon-functions). Помогает поднять бэкенд прямо на ветке Neon: CRUD-эндпоинты, обработчики вебхуков, длительные запросы, стриминг, SSE и WebSocket-серверы, MCP-серверы, а также триггеры по cron и загрузке в Object Storage.',
    whatYouGet: [
      'API и вебхуки на ветке Neon',
      'Триггеры по расписанию и загрузке файлов',
      'Стриминг, SSE и WebSocket-серверы',
    ],
    tags: ['Neon', 'serverless', 'Functions', 'TypeScript'],
  },
  {
    id: 'neon-ai-gateway',
    name: 'Neon AI Gateway',
    category: 'dev',
    slug: 'neon-ai-gateway',
    owner: 'neondatabase',
    repo: 'agent-skills',
    dir: 'skills/neon-ai-gateway',
    author: 'Neon',
    tagline:
      'Единый API к LLM и эмбеддингам из вашей ветки Neon: маршрутизация между провайдерами и логирование.',
    description:
      'Официальный навык Neon (neon-ai-gateway). Даёт один API-ключ для моделей OpenAI, Anthropic, Google, Meta и других: достаточно заменить base URL в OpenAI SDK, Anthropic SDK или Vercel AI SDK, чтобы вызовы LLM и генерация эмбеддингов шли через ветку Neon.',
    whatYouGet: [
      'Один ключ и base URL для всех LLM',
      'Маршрутизация между провайдерами моделей',
      'Генерация эмбеддингов и логирование вызовов',
    ],
    tags: ['Neon', 'LLM', 'AI Gateway', 'эмбеддинги'],
  },
  {
    id: 'neon-object-storage',
    name: 'Neon Object Storage',
    category: 'data',
    slug: 'neon-object-storage',
    owner: 'neondatabase',
    repo: 'agent-skills',
    dir: 'skills/neon-object-storage',
    author: 'Neon',
    tagline:
      'S3-совместимое объектное хранилище рядом с базой Neon: бакеты, загрузка и раздача файлов.',
    description:
      'Официальный навык Neon (neon-object-storage). Помогает подключить объектное хранилище Neon для файлов приложения: работа с S3-совместимым API, бакетами, загрузкой и выдачей файлов, а также связка с функциями и триггерами.',
    whatYouGet: [
      'S3-совместимый доступ к бакетам',
      'Загрузка, хранение и раздача файлов',
      'Связка с Functions и базой на ветке',
    ],
    tags: ['Neon', 'S3', 'хранилище', 'файлы'],
  },
]);
