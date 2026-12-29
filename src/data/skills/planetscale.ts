import { defineSkills } from './builder';

/** Официальные навыки PlanetScale (planetscale/database-skills). */
export const planetscaleSkills = defineSkills([
  {
    id: 'planetscale-postgres',
    name: 'PostgreSQL: лучшие практики',
    category: 'data',
    slug: 'postgres',
    owner: 'planetscale',
    repo: 'database-skills',
    dir: 'skills/postgres',
    author: 'PlanetScale',
    tagline:
      'Лучшие практики PostgreSQL: оптимизация запросов, диагностика подключений и повышение производительности.',
    description:
      'Официальный навык PlanetScale (postgres). Собирает практические рекомендации по Postgres: анализ медленных запросов, индексы, планы выполнения, работа с подключениями и диагностика типичных проблем производительности.',
    whatYouGet: [
      'Оптимизация запросов и индексов',
      'Диагностика проблем с подключениями',
      'Практики производительности Postgres',
    ],
    tags: ['PostgreSQL', 'SQL', 'оптимизация', 'PlanetScale'],
  },
  {
    id: 'planetscale-mysql',
    name: 'MySQL и InnoDB',
    category: 'data',
    slug: 'mysql',
    owner: 'planetscale',
    repo: 'database-skills',
    dir: 'skills/mysql',
    author: 'PlanetScale',
    tagline:
      'Проектирование и ревью MySQL/InnoDB: схема, индексы, тюнинг запросов, транзакции и эксплуатация.',
    description:
      'Официальный навык PlanetScale (mysql). Помогает планировать и проверять работу с MySQL и InnoDB: создание и изменение таблиц, индексы, оптимизация запросов, транзакции и операции сопровождения базы.',
    whatYouGet: [
      'Схема и индексы под InnoDB',
      'Тюнинг запросов и транзакций',
      'Эксплуатационные практики MySQL',
    ],
    tags: ['MySQL', 'InnoDB', 'SQL', 'PlanetScale'],
  },
  {
    id: 'planetscale-vitess',
    name: 'Vitess и PlanetScale',
    category: 'data',
    slug: 'vitess',
    owner: 'planetscale',
    repo: 'database-skills',
    dir: 'skills/vitess',
    author: 'PlanetScale',
    tagline:
      'Практики Vitess для баз PlanetScale: оптимизация запросов, подключения и работа с шардированием.',
    description:
      'Официальный навык PlanetScale (vitess). Помогает работать с базами на Vitess: лучшие практики запросов, диагностика подключений, ограничения распределённых баз и оптимизация под архитектуру PlanetScale.',
    whatYouGet: [
      'Оптимизация запросов для Vitess',
      'Диагностика подключений',
      'Учёт особенностей шардированных баз',
    ],
    tags: ['Vitess', 'PlanetScale', 'MySQL', 'шардирование'],
  },
  {
    id: 'planetscale-neki',
    name: 'Neki: распределённый Postgres',
    category: 'data',
    slug: 'neki',
    owner: 'planetscale',
    repo: 'database-skills',
    dir: 'skills/neki',
    author: 'PlanetScale',
    tagline:
      'Работа с Neki, распределённым Postgres от PlanetScale: подключение, топология данных, ключи шардирования и запросы.',
    description:
      'Официальный навык PlanetScale (neki). Помогает подключаться к Neki и проектировать данные под шардированный Postgres: топология и шард-ключи, особенности запросов и типовые ограничения распределённой базы.',
    whatYouGet: [
      'Подключение к Neki и выбор шард-ключей',
      'Проектирование данных с учётом топологии',
      'Запросы к распределённому Postgres',
    ],
    tags: ['Neki', 'PlanetScale', 'Postgres', 'шардирование'],
  },
]);
