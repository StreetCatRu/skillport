import { defineSkills } from './builder';

/** Официальные навыки WordPress (WordPress/agent-skills, ветка trunk). */
export const wordpressSkills = defineSkills([
  {
    id: 'wp-block-development',
    name: 'Разработка блоков WordPress',
    category: 'dev',
    slug: 'wp-block-development',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-block-development',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Создание блоков Gutenberg: block.json, атрибуты и сериализация, supports, динамический рендер и хуки.',
    description:
      'Официальный навык WordPress (wp-block-development). Помогает разрабатывать блоки Gutenberg: метаданные block.json, register_block_type, атрибуты и сериализация, supports, динамический рендер на PHP, Editor Assets и хуки.',
    whatYouGet: [
      'Метаданные block.json и регистрация блока',
      'Атрибуты, сериализация и supports',
      'Динамический рендер и ассеты редактора',
    ],
    tags: ['WordPress', 'Gutenberg', 'блоки', 'block.json'],
  },
  {
    id: 'wp-block-themes',
    name: 'Блочные темы WordPress',
    category: 'design',
    slug: 'wp-block-themes',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-block-themes',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Разработка блочных тем: theme.json, шаблоны и части шаблонов, паттерны, вариации стилей и Site Editor.',
    description:
      'Официальный навык WordPress (wp-block-themes). Помогает создавать и дорабатывать блочные темы: глобальные настройки и стили в theme.json, шаблоны и части шаблонов, паттерны, вариации стилей и работу с редактором сайта.',
    whatYouGet: [
      'theme.json: глобальные стили и настройки',
      'Шаблоны, части шаблонов и паттерны',
      'Вариации стилей для Site Editor',
    ],
    tags: ['WordPress', 'темы', 'theme.json', 'Site Editor'],
  },
  {
    id: 'wp-plugin-development',
    name: 'Разработка плагинов WordPress',
    category: 'dev',
    slug: 'wp-plugin-development',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-plugin-development',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Архитектура плагинов WordPress: хуки, активация и деактивация, админ-интерфейс, Settings API, cron и данные.',
    description:
      'Официальный навык WordPress (wp-plugin-development). Помогает проектировать и писать плагины: структура и хуки, активация, деактивация и удаление, админ-интерфейс и Settings API, хранение данных, cron-задачи и безопасность.',
    whatYouGet: [
      'Архитектура плагина и хуки WordPress',
      'Админ-интерфейс и Settings API',
      'Безопасное хранение данных и cron',
    ],
    tags: ['WordPress', 'плагины', 'PHP', 'хуки'],
  },
  {
    id: 'wp-rest-api',
    name: 'WordPress REST API',
    category: 'dev',
    slug: 'wp-rest-api',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-rest-api',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Свои эндпоинты REST API: register_rest_route, контроллеры WP_REST_Controller, схемы аргументов и права.',
    description:
      'Официальный навык WordPress (wp-rest-api). Помогает строить, расширять и отлаживать REST-эндпоинты WordPress: регистрация маршрутов, контроллеры, схемы и валидация аргументов, проверка прав и формат ответов.',
    whatYouGet: [
      'Регистрация маршрутов и контроллеры',
      'Схемы, валидация и санитизация аргументов',
      'Проверка прав и отладка ответов',
    ],
    tags: ['WordPress', 'REST API', 'PHP', 'эндпоинты'],
  },
  {
    id: 'wp-performance',
    name: 'Производительность WordPress',
    category: 'dev',
    slug: 'wp-performance',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-performance',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Профилирование и ускорение WordPress: запросы, Server-Timing, WP-CLI doctor, кэш и оптимизация.',
    description:
      'Официальный навык WordPress (wp-performance). Помогает находить и устранять узкие места бэкенда WordPress: измеряет время выполнения и запросы через WP-CLI profile и doctor, Server-Timing и Query Monitor, оптимизирует запросы, кэш и хуки.',
    whatYouGet: [
      'Профилирование запросов и хуков',
      'Измерения через WP-CLI и Server-Timing',
      'Оптимизация кэша и тяжёлых операций',
    ],
    tags: ['WordPress', 'производительность', 'WP-CLI', 'кэш'],
  },
  {
    id: 'wp-wpcli-and-ops',
    name: 'WP-CLI и операции с WordPress',
    category: 'devops',
    slug: 'wp-wpcli-and-ops',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-wpcli-and-ops',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Безопасные операции через WP-CLI: search-replace, экспорт и импорт базы, плагины, темы, cron и кэш.',
    description:
      'Официальный навык WordPress (wp-wpcli-and-ops). Помогает выполнять рутинные и рискованные операции через wp: безопасный search-replace с учётом сериализованных данных, экспорт и импорт базы, управление плагинами, темами, пользователями и контентом, cron и сброс кэша.',
    whatYouGet: [
      'Безопасный search-replace и миграции URL',
      'Экспорт и импорт базы данных',
      'Управление плагинами, темами и cron',
    ],
    tags: ['WordPress', 'WP-CLI', 'DevOps', 'миграции'],
  },
  {
    id: 'wp-playground',
    name: 'WordPress Playground',
    category: 'dev',
    slug: 'wp-playground',
    owner: 'WordPress',
    repo: 'agent-skills',
    dir: 'skills/wp-playground',
    ref: 'trunk',
    author: 'WordPress',
    tagline:
      'Локальный и облачный WordPress Playground: запуск через @wp-playground/cli, blueprint-сборки и шаринг.',
    description:
      'Официальный навык WordPress (wp-playground). Помогает поднять WordPress без хостинга: локальный запуск через @wp-playground/cli, blueprints для воспроизводимых сборок, публикация на playground.wordpress.net и встраивание Playground в документацию и тесты.',
    whatYouGet: [
      'Локальный WordPress через @wp-playground/cli',
      'Blueprint-сборки для воспроизводимых сценариев',
      'Публикация и встраивание Playground',
    ],
    tags: ['WordPress', 'Playground', 'blueprints', 'тестирование'],
  },
]);
