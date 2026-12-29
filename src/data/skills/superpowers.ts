import { defineSkills } from './builder';

/** Методология Superpowers (Jesse Vincent, obra/superpowers). */
export const superpowersSkills = defineSkills([
  {
    id: 'superpowers-brainstorming',
    name: 'Мозговой штурм',
    category: 'productivity',
    slug: 'brainstorming',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/brainstorming',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Превращает сырую идею в согласованное решение: вопросы, альтернативы и спецификация до начала работы.',
    description:
      'Навык из методологии Superpowers (brainstorming). Помогает агенту выяснить, чего на самом деле хочет пользователь, прежде чем писать код: исследует задачу вопросами и фиксирует договорённости.',
    whatYouGet: [
      'Вопросы, которые проясняют реальную цель',
      'Сравнение альтернатив до начала работы',
      'Зафиксированные договорённости и спецификация',
    ],
    tags: ['планирование', 'требования', 'superpowers'],
  },
  {
    id: 'superpowers-writing-plans',
    name: 'Планирование реализации',
    category: 'productivity',
    slug: 'writing-plans',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/writing-plans',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Превращает требования в пошаговый план работ ещё до того, как агент прикоснётся к коду.',
    description:
      'Навык из методологии Superpowers (writing-plans). Учит агента разбивать спецификацию на понятные шаги с проверками, файлами и критериями готовности.',
    whatYouGet: [
      'План работ с шагами и критериями готовности',
      'Явные зависимости и точки проверки',
      'Основа для последующего выполнения',
    ],
    tags: ['планирование', 'план', 'superpowers'],
  },
  {
    id: 'superpowers-executing-plans',
    name: 'Выполнение планов',
    category: 'productivity',
    slug: 'executing-plans',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/executing-plans',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Дисциплинированное выполнение плана в текущей сессии: по шагам, с проверками и паузами для ревью.',
    description:
      'Навык Superpowers (executing-plans). Задаёт порядок выполнения готового плана: последовательные шаги, проверка результата после каждого, фиксация отклонений.',
    whatYouGet: [
      'Последовательное выполнение шагов плана',
      'Проверки после каждого этапа',
      'Контроль отклонений от плана',
    ],
    tags: ['планирование', 'выполнение', 'superpowers'],
  },
  {
    id: 'superpowers-subagent-driven-development',
    name: 'Разработка через субагентов',
    category: 'productivity',
    slug: 'subagent-driven-development',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/subagent-driven-development',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Оркестрация реализации плана силами субагентов: изоляция задач, ревью и сбор результата.',
    description:
      'Навык Superpowers (subagent-driven-development). Раздаёт независимые задачи плана субагентам, задаёт им контекст, а затем проверяет и интегрирует результаты.',
    whatYouGet: [
      'Распределение задач между субагентами',
      'Изолированный контекст и понятные критерии',
      'Ревью и интеграция результатов',
    ],
    tags: ['субагенты', 'планирование', 'superpowers'],
  },
  {
    id: 'superpowers-dispatching-parallel-agents',
    name: 'Параллельные агенты',
    category: 'productivity',
    slug: 'dispatching-parallel-agents',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/dispatching-parallel-agents',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Когда задач две или больше и они независимы — запускаем их параллельно, а не по очереди.',
    description:
      'Навык Superpowers (dispatching-parallel-agents). Помогает выделить независимые подзадачи и запустить их одновременно, не смешивая контекст и состояние.',
    whatYouGet: [
      'Выделение независимых подзадач',
      'Одновременный запуск без общих файлов',
      'Сбор и проверка результатов',
    ],
    tags: ['субагенты', 'параллелизм', 'superpowers'],
  },
  {
    id: 'superpowers-systematic-debugging',
    name: 'Системная отладка',
    category: 'dev',
    slug: 'systematic-debugging',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/systematic-debugging',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Дисциплина поиска первопричины: сначала гипотеза и проверка, потом исправление — без лечения симптомов.',
    description:
      'Навык из методологии Superpowers (systematic-debugging). Заставляет агента найти корневую причину ошибки до того, как предлагать исправления, и подтверждать гипотезы фактами.',
    whatYouGet: [
      'Поиск первопричины до исправления',
      'Проверка гипотез фактами и логами',
      'Защита от «лечения симптомов»',
    ],
    tags: ['отладка', 'баги', 'superpowers'],
  },
  {
    id: 'superpowers-test-driven-development',
    name: 'Разработка через тесты',
    category: 'dev',
    slug: 'test-driven-development',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/test-driven-development',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline: 'Цикл TDD: сначала падающий тест, затем минимальный код и рефакторинг.',
    description:
      'Навык из методологии Superpowers (test-driven-development). Напоминает агенту железное правило: не писать код реализации, пока тест не написан и не упал.',
    whatYouGet: [
      'Цикл «красный — зелёный — рефакторинг»',
      'Запрет на код без падающего теста',
      'Тесты как спецификация поведения',
    ],
    tags: ['TDD', 'тесты', 'superpowers'],
  },
  {
    id: 'superpowers-requesting-code-review',
    name: 'Запрос код-ревью',
    category: 'dev',
    slug: 'requesting-code-review',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/requesting-code-review',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Помогает оформить задачу на ревью: что проверить, на что смотреть и как убедиться в результате.',
    description:
      'Навык Superpowers (requesting-code-review). Подсказывает, как правильно запросить ревью после завершения задачи или перед слиянием: контекст, требования и фокус проверки.',
    whatYouGet: [
      'Чёткое описание изменений для ревьюера',
      'Сверка результата с требованиями',
      'Список мест, где нужен особый взгляд',
    ],
    tags: ['ревью', 'код-ревью', 'superpowers'],
  },
  {
    id: 'superpowers-receiving-code-review',
    name: 'Работа с замечаниями ревью',
    category: 'dev',
    slug: 'receiving-code-review',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/receiving-code-review',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Как отвечать на замечания код-ревью: проверить факты, понять суть и не соглашаться вслепую.',
    description:
      'Навык Superpowers (receiving-code-review). Учит агента технически строго принимать обратную связь: уточнять непонятное, проверять утверждения и только потом вносить правки.',
    whatYouGet: [
      'Проверка замечаний до внесения правок',
      'Уточняющие вопросы вместо догадок',
      'Аргументированные ответы на спорные замечания',
    ],
    tags: ['ревью', 'обратная связь', 'superpowers'],
  },
  {
    id: 'superpowers-verification-before-completion',
    name: 'Проверка перед завершением',
    category: 'dev',
    slug: 'verification-before-completion',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/verification-before-completion',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Нельзя объявлять работу готовой, пока не запущены проверки и не подтверждён результат.',
    description:
      'Навык Superpowers (verification-before-completion). Требует перед словами «готово», «исправлено» или «проходит» выполнить команды проверки и убедиться в результате своими глазами.',
    whatYouGet: [
      'Обязательные команды проверки перед отчётом',
      'Сверка с исходными требованиями',
      'Честный статус вместо «должно работать»',
    ],
    tags: ['проверка', 'тесты', 'superpowers'],
  },
  {
    id: 'superpowers-using-git-worktrees',
    name: 'Изолированные git-worktree',
    category: 'dev',
    slug: 'using-git-worktrees',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/using-git-worktrees',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Выделяет отдельный worktree под задачу, чтобы эксперименты не задели основной рабочий каталог.',
    description:
      'Навык Superpowers (using-git-worktrees). Помогает создать изолированное рабочее пространство через git worktree или нативные инструменты агента перед началом фичи.',
    whatYouGet: [
      'Отдельный worktree для фичи или эксперимента',
      'Чистый основной каталог',
      'Корректная уборка после завершения',
    ],
    tags: ['git', 'worktree', 'изоляция', 'superpowers'],
  },
  {
    id: 'superpowers-finishing-a-development-branch',
    name: 'Завершение ветки',
    category: 'dev',
    slug: 'finishing-a-development-branch',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/finishing-a-development-branch',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Что делать, когда работа готова и тесты проходят: слить, открыть PR или прибраться.',
    description:
      'Навык Superpowers (finishing-a-development-branch). Помогает довести ветку до конца: проверить тесты, выбрать способ интеграции и аккуратно завершить работу.',
    whatYouGet: [
      'Проверка готовности ветки к слиянию',
      'Выбор между merge, PR и очисткой',
      'Аккуратное завершение работы',
    ],
    tags: ['git', 'ветки', 'PR', 'superpowers'],
  },
  {
    id: 'superpowers-writing-skills',
    name: 'Написание навыков',
    category: 'meta',
    slug: 'writing-skills',
    owner: 'obra',
    repo: 'superpowers',
    dir: 'skills/writing-skills',
    author: 'Jesse Vincent (obra)',
    version: '7.1.0',
    tagline:
      'Как писать, редактировать и проверять навыки Agent Skills, чтобы они надёжно срабатывали.',
    description:
      'Навык Superpowers (writing-skills). Руководство по созданию качественных навыков: структура SKILL.md, формулировки, тестирование и проверка перед публикацией.',
    whatYouGet: [
      'Структура и стиль SKILL.md',
      'Проверка срабатывания навыка',
      'Чек-лист перед публикацией',
    ],
    tags: ['навыки', 'SKILL.md', 'мета', 'superpowers'],
  },
]);
