import { defineSkills } from './builder';

/** Официальные навыки Supabase (supabase/agent-skills). */
export const supabaseSkills = defineSkills([
  {
    id: 'supabase',
    name: 'Supabase: работа с проектом',
    category: 'dev',
    slug: 'supabase',
    owner: 'supabase',
    repo: 'agent-skills',
    dir: 'skills/supabase',
    author: 'Supabase',
    tagline:
      'Работа с проектом Supabase через CLI и MCP: база, Auth, Edge Functions, Storage и политики доступа.',
    description:
      'Официальный навык Supabase (supabase). Помогает агенту вести проект Supabase: локальное и облачное окружение, таблицы и миграции Postgres, аутентификация, Edge Functions, хранилище файлов и RLS-политики.',
    whatYouGet: [
      'Подключение Supabase CLI и MCP-сервера',
      'Схема базы, миграции и RLS-политики',
      'Auth, Edge Functions и Storage в одном флоу',
    ],
    tags: ['Supabase', 'Postgres', 'BaaS', 'RLS'],
  },
  {
    id: 'supabase-postgres-best-practices',
    name: 'Лучшие практики Postgres в Supabase',
    category: 'data',
    slug: 'supabase-postgres-best-practices',
    owner: 'supabase',
    repo: 'agent-skills',
    dir: 'skills/supabase-postgres-best-practices',
    author: 'Supabase',
    tagline:
      'Правила проектирования и оптимизации Postgres в Supabase: индексы, RLS, запросы и миграции.',
    description:
      'Официальный навык Supabase (supabase-postgres-best-practices). Собирает рекомендации по эффективной работе с Postgres на Supabase: индексы под запросы, производительность RLS, планы выполнения, безопасные миграции и типовые ошибки.',
    whatYouGet: [
      'Индексы и оптимизация запросов',
      'Производительные RLS-политики',
      'Безопасные миграции схемы',
    ],
    tags: ['Postgres', 'Supabase', 'SQL', 'оптимизация'],
  },
]);
