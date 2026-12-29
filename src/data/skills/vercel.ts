import { defineSkills } from './builder';

/** Навыки Vercel: vercel-labs/agent-skills и vercel-labs/skills (find-skills). */
export const vercelSkills = defineSkills([
  {
    id: 'vercel-web-design-guidelines',
    name: 'Аудит интерфейсов',
    category: 'design',
    slug: 'web-design-guidelines',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/web-design-guidelines',
    author: 'Vercel',
    version: '1.1.0',
    tagline:
      'Ревью UI-кода по Web Interface Guidelines: доступность, UX, адаптивность и лучшие практики.',
    description:
      'Навык Vercel (web-design-guidelines) для проверки интерфейса на соответствие Web Interface Guidelines: помогает найти проблемы доступности, юзабилити и визуальной иерархии ещё до релиза.',
    whatYouGet: [
      'Проверка доступности и клавиатурной навигации',
      'Аудит UX, адаптивности и визуальной иерархии',
      'Конкретные замечания по коду интерфейса',
    ],
    tags: ['UI', 'доступность', 'UX', 'ревью'],
  },
  {
    id: 'vercel-react-best-practices',
    name: 'React и Next.js: производительность',
    category: 'dev',
    slug: 'vercel-react-best-practices',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/react-best-practices',
    author: 'Vercel',
    version: '1.0.0',
    tagline:
      '70 правил Vercel Engineering по оптимизации React- и Next.js-приложений, расставленных по влиянию.',
    description:
      'Навык Vercel (vercel-react-best-practices) с 70 правилами производительности React и Next.js в 8 категориях. Агент применяет их при написании, ревью и рефакторинге компонентов, загрузке данных и работе с бандлом.',
    whatYouGet: [
      '70 правил в 8 категориях по влиянию на скорость',
      'Оптимизация рендера, данных и бандла',
      'Применение при написании, ревью и рефакторинге',
    ],
    tags: ['React', 'Next.js', 'производительность', 'frontend'],
  },
  {
    id: 'vercel-composition-patterns',
    name: 'Композиция React-компонентов',
    category: 'dev',
    slug: 'vercel-composition-patterns',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/composition-patterns',
    author: 'Vercel',
    version: '1.0.0',
    tagline:
      'Паттерны масштабируемой композиции React-компонентов: вместо булевых флагов — явные варианты и слоты.',
    description:
      'Навык Vercel (vercel-composition-patterns). Помогает рефакторить разросшиеся компоненты: заменять булевы пропсы и условную логику на композицию, слоты и явные варианты.',
    whatYouGet: [
      'Рефакторинг компонентов с булевыми флагами',
      'Явные варианты, слоты и compound-компоненты',
      'Меньше связности и проще поддержка',
    ],
    tags: ['React', 'композиция', 'рефакторинг', 'паттерны'],
  },
  {
    id: 'vercel-react-view-transitions',
    name: 'Плавные переходы в React',
    category: 'web',
    slug: 'vercel-react-view-transitions',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/react-view-transitions',
    author: 'Vercel',
    version: '1.0.0',
    tagline:
      'Анимации навигации и списков на View Transition API: компонент ViewTransition, addTransitionType и CSS-псевдоэлементы.',
    description:
      'Навык Vercel (vercel-react-view-transitions). Учит использовать React View Transitions и CSS View Transitions API для нативных на вид анимаций переходов между страницами, состояниями и списками.',
    whatYouGet: [
      'Компонент ViewTransition и addTransitionType',
      'Анимации переходов между страницами и состояниями',
      'Учёт prefers-reduced-motion',
    ],
    tags: ['React', 'анимации', 'View Transitions', 'CSS'],
  },
  {
    id: 'vercel-react-native-skills',
    name: 'React Native и Expo',
    category: 'dev',
    slug: 'vercel-react-native-skills',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/react-native-skills',
    author: 'Vercel',
    version: '1.0.0',
    tagline:
      'Лучшие практики React Native и Expo для быстрых и стабильных мобильных приложений.',
    description:
      'Навык Vercel (vercel-react-native-skills). Собраны рекомендации по архитектуре, навигации, спискам, анимациям и производительности мобильных приложений на React Native и Expo.',
    whatYouGet: [
      'Практики производительности списков и рендера',
      'Навигация, анимации и работа с платформой',
      'Структура проекта на Expo',
    ],
    tags: ['React Native', 'Expo', 'мобильные', 'производительность'],
  },
  {
    id: 'vercel-deploy-to-vercel',
    name: 'Деплой на Vercel',
    category: 'devops',
    slug: 'deploy-to-vercel',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/deploy-to-vercel',
    author: 'Vercel',
    version: '4.0.0',
    tagline:
      'Деплой приложений и сайтов на Vercel: предпросмотр, продакшен, ссылки и проверка результата.',
    description:
      'Навык Vercel (deploy-to-vercel). Проведёт агента по деплою проекта на Vercel: выбор способа (CLI, Git, API), создание preview- и production-деплоя, проверка статуса и получение ссылок.',
    whatYouGet: [
      'Preview- и production-деплой прямо из чата',
      'Проверка статуса и ссылок после выкладки',
      'Подсказки по конфигурации проекта',
    ],
    tags: ['Vercel', 'деплой', 'preview', 'CI/CD'],
  },
  {
    id: 'vercel-cli-with-tokens',
    name: 'Vercel CLI по токенам',
    category: 'devops',
    slug: 'vercel-cli-with-tokens',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/vercel-cli-with-tokens',
    author: 'Vercel',
    version: '1.0.0',
    tagline:
      'Управление проектами Vercel через CLI с токеном доступа — без интерактивного входа.',
    description:
      'Навык Vercel (vercel-cli-with-tokens). Помогает работать с Vercel CLI, когда авторизация выполнена через токен, а не интерактивный логин: деплой, переменные окружения, домены, логи.',
    whatYouGet: [
      'Деплой и управление проектами без интерактивного логина',
      'Работа с токенами, переменными окружения и доменами',
      'Безопасные сценарии для CI и автоматизации',
    ],
    tags: ['Vercel', 'CLI', 'токены', 'автоматизация'],
  },
  {
    id: 'vercel-optimize',
    name: 'Оптимизация Vercel',
    category: 'devops',
    slug: 'vercel-optimize',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/vercel-optimize',
    author: 'Vercel',
    version: '1.2.0',
    tagline:
      'Снижение расходов и ускорение проектов на Vercel: метрики, конфигурация и точечные улучшения.',
    description:
      'Навык Vercel (vercel-optimize). Собирает метрики использования и производительности проекта на Vercel, находит дорогие и медленные места и предлагает изменения в конфигурации и коде.',
    whatYouGet: [
      'Анализ расходов и метрик проекта',
      'Рекомендации по кэшированию и инфраструктуре',
      'Оптимизация для Next.js, SvelteKit, Nuxt и Astro',
    ],
    tags: ['Vercel', 'оптимизация', 'расходы', 'производительность'],
  },
  {
    id: 'vercel-writing-guidelines',
    name: 'Редактура текстов и документации',
    category: 'docs',
    slug: 'writing-guidelines',
    owner: 'vercel-labs',
    repo: 'agent-skills',
    dir: 'skills/writing-guidelines',
    author: 'Vercel',
    version: '1.0.0',
    tagline:
      'Проверка документации и прозы на соответствие Writing Guidelines: ясность, тон и структура.',
    description:
      'Навык Vercel (writing-guidelines). Помогает ревьюить документацию, статьи и интерфейсные тексты: находит канцелярит, лишние слова и непоследовательный тон, предлагает правки.',
    whatYouGet: [
      'Ревью текстов по единым правилам',
      'Правки по тону, ясности и структуре',
      'Проверка документации и интерфейсных надписей',
    ],
    tags: ['редактура', 'документация', 'текст', 'стиль'],
  },
  {
    id: 'vercel-find-skills',
    name: 'Поиск навыков',
    category: 'meta',
    slug: 'find-skills',
    owner: 'vercel-labs',
    repo: 'skills',
    dir: 'skills/find-skills',
    author: 'Vercel',
    version: '1.9.1',
    tagline:
      'Помогает агенту находить и устанавливать подходящие навыки из открытой экосистемы Agent Skills.',
    description:
      'Навык Vercel (find-skills). Учит агента искать нужные навыки в открытой экосистеме и устанавливать их, когда пользователь спрашивает, есть ли подходящая возможность для задачи.',
    whatYouGet: [
      'Поиск навыков в открытой экосистеме',
      'Подсказки, как установить найденный навык',
      'Ответ на вопрос «есть ли навык для задачи»',
    ],
    tags: ['поиск', 'установка', 'навыки'],
  },
]);
