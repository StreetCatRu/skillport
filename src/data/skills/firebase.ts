import { defineSkills } from './builder';

/** Официальные навыки Firebase (firebase/agent-skills). */
export const firebaseSkills = defineSkills([
  {
    id: 'firebase-basics',
    name: 'Firebase CLI: вход и проекты',
    category: 'dev',
    slug: 'firebase-basics',
    owner: 'firebase',
    repo: 'agent-skills',
    dir: 'skills/firebase-basics',
    author: 'Firebase',
    tagline:
      'Настройка Firebase CLI: установка, вход в аккаунт, создание и выбор проекта, скачивание конфигов приложения.',
    description:
      'Официальный навык Firebase (firebase-basics). Помогает агенту настроить firebase-tools: проверить версию, войти в аккаунт, создать или выбрать проект, переключить активный проект и скачать google-services.json или GoogleService-Info.plist.',
    whatYouGet: [
      'Установка и проверка Firebase CLI',
      'Вход в аккаунт и выбор проекта',
      'Конфиги приложения для Android и iOS',
    ],
    tags: ['Firebase', 'CLI', 'firebase-tools', 'настройка'],
  },
  {
    id: 'firebase-firestore',
    name: 'Cloud Firestore',
    category: 'dev',
    slug: 'firebase-firestore',
    owner: 'firebase',
    repo: 'agent-skills',
    dir: 'skills/firebase-firestore',
    author: 'Firebase',
    tagline:
      'Проектирование, запросы и настройка Cloud Firestore: модели данных, индексы, правила и SDK.',
    description:
      'Официальный навык Firebase (firebase-firestore). Помогает создавать и сопровождать базы Cloud Firestore: моделировать данные, задавать индексы и правила безопасности, писать запросы и подключать SDK для Web, Admin, Python, iOS, Android и Flutter.',
    whatYouGet: [
      'Моделирование данных и индексы',
      'Запросы и интеграция SDK',
      'Правила безопасности Firestore',
    ],
    tags: ['Firebase', 'Firestore', 'NoSQL', 'база данных'],
  },
  {
    id: 'firebase-auth-basics',
    name: 'Аутентификация Firebase',
    category: 'dev',
    slug: 'firebase-auth-basics',
    owner: 'firebase',
    repo: 'agent-skills',
    dir: 'skills/firebase-auth-basics',
    author: 'Firebase',
    tagline:
      'Вход и управление пользователями в Firebase Authentication: провайдеры, сессии и защита данных.',
    description:
      'Официальный навык Firebase (firebase-auth-basics). Помогает добавить в приложение вход и управление пользователями через Firebase Authentication: настроить провайдеров входа, работать с сессиями и защищать данные правилами доступа.',
    whatYouGet: [
      'Настройка провайдеров входа',
      'Регистрация, вход и управление пользователями',
      'Защита данных через правила доступа',
    ],
    tags: ['Firebase', 'Authentication', 'вход', 'пользователи'],
  },
  {
    id: 'firebase-app-hosting-basics',
    name: 'Firebase App Hosting (SSR)',
    category: 'devops',
    slug: 'firebase-app-hosting-basics',
    owner: 'firebase',
    repo: 'agent-skills',
    dir: 'skills/firebase-app-hosting-basics',
    author: 'Firebase',
    tagline:
      'Деплой full-stack приложений Next.js и Angular с SSR на Firebase App Hosting: секреты, CI/CD и биллинг.',
    description:
      'Официальный навык Firebase (firebase-app-hosting-basics). Помогает разворачивать приложения с серверным рендерингом на Firebase App Hosting: настройка apphosting.yaml и firebase.json, управление секретами, подключение GitHub CI/CD и требования тарифа Blaze.',
    whatYouGet: [
      'Деплой Next.js и Angular с SSR',
      'Секреты и CI/CD из GitHub',
      'Настройка apphosting.yaml и firebase.json',
    ],
    tags: ['Firebase', 'App Hosting', 'SSR', 'деплой'],
  },
  {
    id: 'firebase-security-rules-auditor',
    name: 'Аудит правил безопасности Firebase',
    category: 'dev',
    slug: 'firebase-security-rules-auditor',
    owner: 'firebase',
    repo: 'agent-skills',
    dir: 'skills/firebase-security-rules-auditor',
    author: 'Firebase',
    tagline:
      'Проверяет правила Firestore и Cloud Storage на уязвимости: эскалация прав, обход ролей, лимиты и типизация.',
    description:
      'Официальный навык Firebase (firebase-security-rules-auditor). Проводит ревью и ред-тим правил безопасности Firestore и Cloud Storage: ищет повышение привилегий, обход ролей, несоответствия create и update, исчерпание ресурсов, проблемы типизации и размеров.',
    whatYouGet: [
      'Ревью правил Firestore и Storage',
      'Поиск эскалации прав и обхода ролей',
      'Чек-лист ред-тим проверки по баллам',
    ],
    tags: ['Firebase', 'Security Rules', 'аудит', 'безопасность'],
  },
]);
