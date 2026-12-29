import { defineSkills } from './builder';

/** Навыки Matt Pocock (mattpocock/skills): инженерные практики и продуктивность. */
export const mattPocockSkills = defineSkills([
  {
    id: 'mattpocock-grilling',
    name: 'Стресс-тест идей',
    category: 'productivity',
    slug: 'grilling',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/productivity/grilling',
    author: 'Matt Pocock',
    version: '1.3.2',
    tagline:
      'Жёсткое интервью по вашему плану или решению: дерево вопросов с рекомендованными ответами.',
    description:
      'Навык Matt Pocock (grilling). Проводит интервью по плану, решению или идее, пока не будет достигнуто полное взаимопонимание: раунды вопросов по «границе» дерева решений и рекомендованный ответ на каждый.',
    whatYouGet: [
      'Раунды неудобных вопросов по плану или решению',
      'Рекомендованный ответ на каждый вопрос',
      'Полное взаимопонимание до начала работы',
    ],
    tags: ['grill-me', 'планирование', 'вопросы', 'ревью'],
  },
  {
    id: 'mattpocock-code-review',
    name: 'Код-ревью по стандартам и спецификации',
    category: 'dev',
    slug: 'code-review',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/code-review',
    author: 'Matt Pocock',
    tagline:
      'Ревью изменений с фиксированной точки по двум осям: соответствие стандартам репозитория и спецификации.',
    description:
      'Навык Matt Pocock (code-review). Смотрит на изменения с указанного коммита, ветки или тега и проверяет их по двум осям: стандарты кода в репозитории и соответствие задаче.',
    whatYouGet: [
      'Ревью по стандартам и по спецификации',
      'Работа с фиксированной точки: коммит, ветка, тег',
      'Структурированные замечания',
    ],
    tags: ['ревью', 'стандарты', 'spec'],
  },
  {
    id: 'mattpocock-diagnosing-bugs',
    name: 'Диагностика сложных багов',
    category: 'dev',
    slug: 'diagnosing-bugs',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/diagnosing-bugs',
    author: 'Matt Pocock',
    tagline:
      'Цикл диагностики трудных багов и регрессий производительности: гипотезы, наблюдения, сужение поиска.',
    description:
      'Навык Matt Pocock (diagnosing-bugs). Запускает петлю диагностики для сложных ошибок, исключений и замедлений: от воспроизведения до подтверждённой первопричины.',
    whatYouGet: [
      'Воспроизведение и сужение области поиска',
      'Проверяемые гипотезы вместо догадок',
      'Разбор регрессий производительности',
    ],
    tags: ['отладка', 'баги', 'производительность'],
  },
  {
    id: 'mattpocock-codebase-design',
    name: 'Проектирование модулей',
    category: 'dev',
    slug: 'codebase-design',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/codebase-design',
    author: 'Matt Pocock',
    tagline:
      'Словарь и приёмы для проектирования «глубоких» модулей: интерфейсы, швы и границы.',
    description:
      'Навык Matt Pocock (codebase-design). Помогает проектировать и улучшать интерфейсы модулей: где провести шов, как скрыть сложность и сделать код удобным для изменений.',
    whatYouGet: [
      'Проектирование глубоких модулей',
      'Выбор границ и швов между частями',
      'Улучшение существующих интерфейсов',
    ],
    tags: ['архитектура', 'модули', 'интерфейсы'],
  },
  {
    id: 'mattpocock-domain-modeling',
    name: 'Доменная модель и глоссарий',
    category: 'dev',
    slug: 'domain-modeling',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/domain-modeling',
    author: 'Matt Pocock',
    tagline: 'Термины проекта, GLOSSARY.md и ADR: единый язык для команды и агента.',
    description:
      'Навык Matt Pocock (domain-modeling). Помогает строить доменную модель проекта: уточнять термины, вести глоссарий и фиксировать архитектурные решения в ADR.',
    whatYouGet: [
      'Единый глоссарий терминов проекта',
      'Запись архитектурных решений (ADR)',
      'Уточнение языка предметной области',
    ],
    tags: ['DDD', 'глоссарий', 'ADR'],
  },
  {
    id: 'mattpocock-improve-codebase-architecture',
    name: 'Улучшение архитектуры кода',
    category: 'dev',
    slug: 'improve-codebase-architecture',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/improve-codebase-architecture',
    author: 'Matt Pocock',
    tagline:
      'Сканирует кодовую базу, находит возможности углубить модули и оформляет отчёт в HTML.',
    description:
      'Навык Matt Pocock (improve-codebase-architecture). Ищет места, где архитектуру можно упростить и углубить, презентует находки визуальным HTML-отчётом и помогает проработать выбранное направление.',
    whatYouGet: [
      'Поиск возможностей углубления модулей',
      'Визуальный HTML-отчёт с находками',
      'Проработка выбранного направления',
    ],
    tags: ['архитектура', 'рефакторинг', 'HTML-отчёт'],
  },
  {
    id: 'mattpocock-prototype',
    name: 'Быстрый прототип',
    category: 'dev',
    slug: 'prototype',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/prototype',
    author: 'Matt Pocock',
    tagline:
      'Одноразовый прототип, чтобы проверить модель состояний или ощущение интерфейса до основной реализации.',
    description:
      'Навык Matt Pocock (prototype). Помогает собрать выбрасываемый прототип, который отвечает на конкретный вопрос о логике или UI, не превращаясь в продакшен-код.',
    whatYouGet: [
      'Прототип для проверки конкретной идеи',
      'Быстрая проверка модели состояний или UI',
      'Чёткая граница «выбросить после ответа»',
    ],
    tags: ['прототип', 'исследование', 'UI'],
  },
  {
    id: 'mattpocock-tdd',
    name: 'TDD: красный — зелёный — рефакторинг',
    category: 'dev',
    slug: 'tdd',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/tdd',
    author: 'Matt Pocock',
    tagline:
      'Разработка через тесты по-мэттовски: сначала падающий тест, затем минимальная реализация и рефакторинг.',
    description:
      'Навык Matt Pocock (tdd). Проводит агента через цикл разработки через тесты, включая интеграционные тесты, и не даёт писать реализацию до падающего теста.',
    whatYouGet: [
      'Цикл red-green-refactor',
      'Интеграционные тесты для фич и багфиксов',
      'Минимальная реализация под тест',
    ],
    tags: ['тесты', 'red-green-refactor'],
  },
  {
    id: 'mattpocock-to-spec',
    name: 'Разговор → спецификация',
    category: 'productivity',
    slug: 'to-spec',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/to-spec',
    author: 'Matt Pocock',
    tagline:
      'Синтезирует уже состоявшийся разговор в спецификацию и публикует её в трекер задач.',
    description:
      'Навык Matt Pocock (to-spec). Без новых интервью превращает обсуждение в структурированную спецификацию и публикует её в настроенный трекер задач.',
    whatYouGet: [
      'Спецификация из текущего диалога',
      'Публикация в issue-трекер',
      'Никаких лишних вопросов — только синтез',
    ],
    tags: ['спецификация', 'трекер задач'],
  },
  {
    id: 'mattpocock-to-tickets',
    name: 'Декомпозиция на тикеты',
    category: 'productivity',
    slug: 'to-tickets',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/to-tickets',
    author: 'Matt Pocock',
    tagline:
      'Разбивает план или спецификацию на небольшие тикеты с явными зависимостями.',
    description:
      'Навык Matt Pocock (to-tickets). Превращает план или спецификацию в набор небольших задач-«трассеров» с указанием блокирующих связей и публикует их в трекер.',
    whatYouGet: [
      'Небольшие независимые тикеты',
      'Явные блокирующие зависимости',
      'Публикация в настроенный трекер',
    ],
    tags: ['тикеты', 'декомпозиция', 'планирование'],
  },
  {
    id: 'mattpocock-implement-spec',
    name: 'Реализация спецификации',
    category: 'dev',
    slug: 'implement-spec',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/implement-spec',
    author: 'Matt Pocock',
    tagline: 'Реализует спецификацию и тикеты в коде, двигаясь по плану.',
    description:
      'Навык Matt Pocock (implement-spec). Проводит реализацию результата to-spec и to-tickets: берёт тикеты, пишет код и отмечает прогресс.',
    whatYouGet: [
      'Последовательная реализация тикетов',
      'Опора на спецификацию и план',
      'Отслеживание прогресса',
    ],
    tags: ['реализация', 'спецификация'],
  },
  {
    id: 'mattpocock-pr',
    name: 'Описание Pull Request',
    category: 'dev',
    slug: 'pr',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/pr',
    author: 'Matt Pocock',
    tagline:
      'Помогает написать понятное описание PR: зачем, что изменилось и на что смотреть.',
    description:
      'Навык Matt Pocock (pr). Собирает описание пулл-реквеста по изменениям ветки: контекст, суть и детали, которые важны ревьюеру.',
    whatYouGet: [
      'Структурированное описание PR',
      'Контекст и мотивация изменений',
      'Подсказки для ревьюера',
    ],
    tags: ['pull request', 'описание'],
  },
  {
    id: 'mattpocock-research',
    name: 'Исследование по первоисточникам',
    category: 'search',
    slug: 'research',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/research',
    author: 'Matt Pocock',
    tagline:
      'Изучает вопрос по надёжным первоисточникам и сохраняет выводы в Markdown-файл в репозитории.',
    description:
      'Навык Matt Pocock (research). Проводит исследование по документации, спецификациям и другим доверенным источникам и фиксирует результат в файле проекта.',
    whatYouGet: [
      'Проверка фактов по первоисточникам',
      'Итог в виде Markdown-файла',
      'Ссылки на использованные источники',
    ],
    tags: ['исследование', 'документация'],
  },
  {
    id: 'mattpocock-handoff',
    name: 'Передача контекста агенту',
    category: 'productivity',
    slug: 'handoff',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/productivity/handoff',
    author: 'Matt Pocock',
    tagline:
      'Сжимает текущий разговор в handoff-документ, чтобы другой агент продолжил работу.',
    description:
      'Навык Matt Pocock (handoff). Собирает ключевые решения, состояние работы и следующие шаги в компактный документ для передачи другому агенту или сессии.',
    whatYouGet: [
      'Краткая сводка текущей работы',
      'Решения, открытые вопросы и следующие шаги',
      'Готовый документ для новой сессии',
    ],
    tags: ['контекст', 'передача', 'сессии'],
  },
  {
    id: 'mattpocock-writing-for-agents',
    name: 'Тексты для агентов',
    category: 'meta',
    slug: 'writing-for-agents',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/productivity/writing-for-agents',
    author: 'Matt Pocock',
    tagline:
      'Как писать SKILL.md, AGENTS.md и CLAUDE.md, чтобы агент понимал их с первого раза.',
    description:
      'Навык Matt Pocock (writing-for-agents). Учит оформлять инструкции для агентов: навыки, AGENTS.md и CLAUDE.md — компактно, однозначно и проверяемо.',
    whatYouGet: [
      'Правила оформления инструкций для агентов',
      'Редактирование AGENTS.md и CLAUDE.md',
      'Создание и улучшение навыков',
    ],
    tags: ['AGENTS.md', 'CLAUDE.md', 'навыки'],
  },
  {
    id: 'mattpocock-grill-with-docs',
    name: 'Стресс-тест плана по документации',
    category: 'meta',
    slug: 'grill-with-docs',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/grill-with-docs',
    author: 'Matt Pocock',
    tagline:
      'Жёсткая сессия вопросов о плане с опорой на доменную модель, глоссарий и принятые в проекте решения.',
    description:
      'Навык Matt Pocock (grill-with-docs). Проверяет план на прочность, сверяя его с существующей доменной моделью и документацией: уточняет терминологию и границы, а по ходу принятия решений обновляет CONTEXT.md и ADR.',
    whatYouGet: [
      'Вопросы, вскрывающие пробелы в плане',
      'Уточнение терминов и границ домена',
      'Обновление CONTEXT.md и ADR по ходу обсуждения',
    ],
    tags: ['планирование', 'документация', 'ADR', 'ревью плана'],
  },
  {
    id: 'mattpocock-implement',
    name: 'Реализация по плану',
    category: 'dev',
    slug: 'implement',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/implement',
    author: 'Matt Pocock',
    tagline:
      'Воплощает согласованный план или спецификацию в коде, сверяясь с критериями готовности и закрывая задачи по очереди.',
    description:
      'Навык Matt Pocock (implement). Берёт подготовленный план или спецификацию и реализует его шаг за шагом: вносит изменения в код, запускает проверки и тесты и отмечает выполнение критериев, не отклоняясь от согласованного объёма.',
    whatYouGet: [
      'Пошаговая реализация согласованного плана',
      'Проверки и тесты после каждого этапа',
      'Контроль соответствия критериям готовности',
    ],
    tags: ['реализация', 'план', 'код', 'workflow'],
  },
  {
    id: 'mattpocock-retro',
    name: 'Ретроспектива сессии',
    category: 'productivity',
    slug: 'retro',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/retro',
    author: 'Matt Pocock',
    tagline:
      'Разбирает прошедшую сессию или задачу: что сработало, где агент буксовал и что улучшить в следующий раз.',
    description:
      'Навык Matt Pocock (retro). Помогает провести ретроспективу работы: фиксирует, что прошло хорошо и плохо, находит повторяющиеся ошибки и трения в процессе и превращает выводы в конкретные улучшения для следующих задач.',
    whatYouGet: [
      'Разбор удачных и неудачных решений',
      'Выявление повторяющихся трений',
      'Конкретные улучшения на следующий раз',
    ],
    tags: ['ретроспектива', 'рефлексия', 'процесс', 'улучшения'],
  },
  {
    id: 'mattpocock-triage',
    name: 'Триаж задач и issue',
    category: 'productivity',
    slug: 'triage',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/triage',
    author: 'Matt Pocock',
    tagline:
      'Помогает разобрать входящие issue: уточнить проблему, оценить важность и решить, что делать дальше.',
    description:
      'Навык Matt Pocock (triage). Приводит в порядок входящие задачи и issue: собирает недостающий контекст, воспроизводит проблему, определяет приоритет и предлагает следующий шаг — исправить, уточнить, отложить или закрыть.',
    whatYouGet: [
      'Структурированный разбор issue',
      'Оценка важности и срочности',
      'Понятное решение о следующем шаге',
    ],
    tags: ['триаж', 'issue', 'приоритеты', 'поддержка'],
  },
  {
    id: 'mattpocock-wayfinder',
    name: 'Карта маршрута к цели',
    category: 'meta',
    slug: 'wayfinder',
    owner: 'mattpocock',
    repo: 'skills',
    dir: 'skills/engineering/wayfinder',
    author: 'Matt Pocock',
    tagline:
      'Раскладывает большую неопределённую цель на понятные этапы и точки принятия решений.',
    description:
      'Навык Matt Pocock (wayfinder). Применяется, когда до цели далеко и неясен путь: помогает составить карту этапов, определить неизвестные и зависимости, выбрать первые шаги и понять, где маршрут нужно пересмотреть.',
    whatYouGet: [
      'Маршрут от текущего состояния к цели',
      'Выявление неизвестных и зависимостей',
      'Первые практические шаги и контрольные точки',
    ],
    tags: ['планирование', 'стратегия', 'декомпозиция', 'маршрут'],
  },
]);
