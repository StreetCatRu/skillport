import { defineSkills } from './builder';

/** Официальные навыки Prisma (prisma/skills). */
export const prismaSkills = defineSkills([
  {
    id: 'prisma-orm-setup',
    name: 'Настройка Prisma ORM',
    category: 'dev',
    slug: 'prisma-orm-setup',
    owner: 'prisma',
    repo: 'skills',
    dir: 'prisma-orm-setup',
    author: 'Prisma',
    tagline:
      'Установка и подключение Prisma ORM к базе: Prisma 6, 7 и 8, DATABASE_URL, генерация клиента и диагностика.',
    description:
      'Официальный навык Prisma (prisma-orm-setup). Помогает настроить Prisma ORM в приложении или починить подключение существующего проекта на Prisma 6, 7 или 8: схема, DATABASE_URL, генерация клиента, драйверы и типовые ошибки подключения.',
    whatYouGet: [
      'Подключение Prisma к вашей базе данных',
      'Схема, генерация клиента и миграции',
      'Диагностика проблем с подключением',
    ],
    tags: ['Prisma', 'ORM', 'база данных', 'настройка'],
  },
  {
    id: 'prisma-client-api',
    name: 'Prisma Client API',
    category: 'dev',
    slug: 'prisma-client-api',
    owner: 'prisma',
    repo: 'skills',
    dir: 'prisma-client-api',
    author: 'Prisma',
    tagline:
      'Справочник по Prisma Client: запросы, фильтры, операторы, CRUD-методы, связи и выборки.',
    description:
      'Официальный навык Prisma (prisma-client-api). Помогает писать запросы к базе через Prisma Client: модель запросов и фильтров, операторы, CRUD-операции, связи, вложенные выборки, транзакции и методы клиента.',
    whatYouGet: [
      'Фильтры, операторы и сортировка',
      'CRUD, связи и вложенные выборки',
      'Транзакции и методы Prisma Client',
    ],
    tags: ['Prisma', 'Prisma Client', 'запросы', 'TypeScript'],
  },
  {
    id: 'prisma-cli',
    name: 'Prisma CLI',
    category: 'dev',
    slug: 'prisma-cli',
    owner: 'prisma',
    repo: 'skills',
    dir: 'prisma-cli',
    author: 'Prisma',
    tagline:
      'Команды Prisma CLI для Prisma 7: init, generate, migrate, db push и другие рабочие сценарии.',
    description:
      'Официальный навык Prisma (prisma-cli). Справочник по командной строке Prisma для существующих проектов на Prisma 7: инициализация, генерация клиента, миграции, синхронизация схемы и работа с базой.',
    whatYouGet: [
      'Команды init, generate и migrate',
      'Работа со схемой и базой из терминала',
      'Сценарии для Prisma 7',
    ],
    tags: ['Prisma', 'CLI', 'миграции', 'терминал'],
  },
  {
    id: 'prisma-postgres-setup',
    name: 'Prisma Postgres',
    category: 'data',
    slug: 'prisma-postgres-setup',
    owner: 'prisma',
    repo: 'skills',
    dir: 'prisma-postgres-setup',
    author: 'Prisma',
    tagline:
      'Получение или переиспользование базы Prisma Postgres и подключение приложения, когда своей базы ещё нет.',
    description:
      'Официальный навык Prisma (prisma-postgres-setup). Применяется, когда проекту нужна база данных: помогает создать или переиспользовать Prisma Postgres, получить строку подключения и настроить приложение на работу с ней.',
    whatYouGet: [
      'Создание или переиспользование Prisma Postgres',
      'Строка подключения и настройка окружения',
      'Быстрый старт с базой для нового проекта',
    ],
    tags: ['Prisma', 'Postgres', 'база данных', 'быстрый старт'],
  },
]);
