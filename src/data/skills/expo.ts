import { defineSkills } from './builder';

/** Официальные навыки Expo (expo/skills, плагин expo). */
export const expoSkills = defineSkills([
  {
    id: 'expo-router',
    name: 'Expo Router: навигация',
    category: 'dev',
    slug: 'expo-router',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-router',
    author: 'Expo',
    tagline:
      'Маршрутизация в Expo Router: файловые маршруты, группы, динамические сегменты, Link с превью и структура папок.',
    description:
      'Официальный навык Expo (expo-router). Помогает строить навигацию в Expo Router: файловые маршруты, группы и динамические сегменты, организацию папок, компонент Link с превью и контекстными меню, stacks, tabs и модальные экраны.',
    whatYouGet: [
      'Файловые маршруты, группы и динамические сегменты',
      'Link с превью и контекстными меню',
      'Структура папок и типы маршрутов',
    ],
    tags: ['Expo', 'Expo Router', 'React Native', 'навигация'],
  },
  {
    id: 'expo-native-ui',
    name: 'Нативные экраны Expo',
    category: 'design',
    slug: 'expo-native-ui',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-native-ui',
    author: 'Expo',
    tagline:
      'Экраны, ощущающиеся нативными: гайдлайны Apple, семантические цвета, нативные контролы, SF Symbols и эффекты.',
    description:
      'Официальный навык Expo (expo-native-ui). Помогает собирать красивые и нативные экраны Expo: стилизация по Apple HIG, семантические цвета и тёмная тема, нативные контролы, SF Symbols, работа с медиа, визуальные эффекты и градиенты.',
    whatYouGet: [
      'Стилизация по Apple HIG и семантические цвета',
      'Нативные контролы и SF Symbols',
      'Медиа, градиенты и визуальные эффекты',
    ],
    tags: ['Expo', 'iOS', 'нативный UI', 'React Native'],
  },
  {
    id: 'expo-ui',
    name: 'Нативные компоненты @expo/ui',
    category: 'design',
    slug: 'expo-ui',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-ui',
    author: 'Expo',
    tagline:
      'Настоящий SwiftUI на iOS и Jetpack Compose на Android из React Native через пакет @expo/ui.',
    description:
      'Официальный навык Expo (expo-ui). Учит использовать @expo/ui для нативных элементов: bottom sheets, pickers, переключатели, контекстные меню и другие контролы, которые выглядят и работают как системные на iOS и Android.',
    whatYouGet: [
      'SwiftUI на iOS и Jetpack Compose на Android',
      'BottomSheet, pickers и системные контролы',
      'Нативный вид без самодельных аналогов',
    ],
    tags: ['Expo', '@expo/ui', 'SwiftUI', 'Jetpack Compose'],
  },
  {
    id: 'expo-design-system',
    name: 'Дизайн-система Expo-приложения',
    category: 'design',
    slug: 'expo-design-system',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-design-system',
    author: 'Expo',
    tagline:
      'Тема, дизайн-токены и переиспользуемые компоненты Expo-приложения без разнобоя и шаблонных экранов.',
    description:
      'Официальный навык Expo (expo-design-system). Помогает создать или расширить тему приложения, дизайн-токены и конвенции компонентов: лечит несогласованные стили, типовые «ИИ-экраны» и разъехавшиеся отступы с цветами.',
    whatYouGet: [
      'Тема и дизайн-токены приложения',
      'Конвенции переиспользуемых компонентов',
      'Единый стиль экранов и состояний',
    ],
    tags: ['Expo', 'дизайн-система', 'токены', 'тема'],
  },
  {
    id: 'expo-animation',
    name: 'Анимации в React Native и Expo',
    category: 'design',
    slug: 'expo-animation',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-animation',
    author: 'Expo',
    tagline:
      'Анимации в Expo: нужно ли анимировать, в каком потоке считать и как выбрать между Reanimated, Gesture Handler и Layout Animation.',
    description:
      'Официальный навык Expo (expo-animation). Помогает принимать решения об анимации в правильном порядке: стоит ли её вообще делать, на каком потоке считать, какие API использовать — Reanimated, Gesture Handler, Layout Animation — и как избежать рывков.',
    whatYouGet: [
      'Выбор инструмента и потока для анимации',
      'Плавные жестовые и layout-анимации',
      'Практики производительности в React Native',
    ],
    tags: ['Expo', 'Reanimated', 'анимация', 'React Native'],
  },
  {
    id: 'expo-data-fetching',
    name: 'Загрузка данных в Expo',
    category: 'dev',
    slug: 'expo-data-fetching',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-data-fetching',
    author: 'Expo',
    tagline:
      'Запросы к API в Expo: fetch, React Query и SWR, авторизация, кэш, ретраи, офлайн и оптимистичные обновления.',
    description:
      'Официальный навык Expo (expo-data-fetching). Помогает реализовать и отладить загрузку данных в Expo-приложении: вызовы fetch, React Query или SWR, авторизованные запросы, кэширование, повторы, офлайн-режим и оптимистичные обновления.',
    whatYouGet: [
      'Слой данных на React Query или SWR',
      'Авторизованные запросы и кэширование',
      'Ретраи, офлайн и оптимистичные обновления',
    ],
    tags: ['Expo', 'React Query', 'fetch', 'данные'],
  },
  {
    id: 'expo-module',
    name: 'Нативные модули Expo',
    category: 'dev',
    slug: 'expo-module',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-module',
    author: 'Expo',
    tagline:
      'Создание нативных модулей и представлений на Expo Modules API: Swift, Kotlin, TypeScript и DSL.',
    description:
      'Официальный навык Expo (expo-module). Помогает писать собственные нативные модули и view для Expo на Expo Modules API: определение модуля через DSL, нативные представления, события, привязки к Swift и Kotlin и типизация в TypeScript.',
    whatYouGet: [
      'Нативные модули на Swift и Kotlin',
      'Нативные представления и события',
      'TypeScript-обёртки и Expo Modules API',
    ],
    tags: ['Expo', 'Expo Modules', 'Swift', 'Kotlin'],
  },
  {
    id: 'expo-web-to-native',
    name: 'Из веб-приложения в нативное на Expo',
    category: 'dev',
    slug: 'expo-web-to-native',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/expo-web-to-native',
    author: 'Expo',
    tagline:
      'Миграция веб-приложения на React в нативные iOS и Android через Expo: маршруты, навигация и платформенные API.',
    description:
      'Официальный навык Expo (expo-web-to-native). Помогает перенести существующее веб-приложение на Next.js или Vite в мобильное приложение Expo: адаптирует маршрутизацию и навигацию, заменяет веб-API на нативные и подключает платформенные возможности.',
    whatYouGet: [
      'План миграции React-веба в Expo',
      'Замена веб-навигации и API на нативные',
      'Доступ к платформенным возможностям iOS и Android',
    ],
    tags: ['Expo', 'миграция', 'React Native', 'web-to-native'],
  },
  {
    id: 'eas-update',
    name: 'EAS Update: OTA-обновления',
    category: 'devops',
    slug: 'eas-update',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/eas-update',
    author: 'Expo',
    tagline:
      'Настройка и выпуск OTA-обновлений JavaScript и ассетов через expo-updates и EAS CLI.',
    description:
      'Официальный навык Expo (eas-update). Помогает настроить обновления «по воздуху»: конфигурация expo-updates и каналов, публикация обновлений через EAS CLI, проверка совместимости с нативной сборкой и откат проблемных релизов.',
    whatYouGet: [
      'Настройка expo-updates и каналов',
      'Публикация OTA-обновлений через EAS CLI',
      'Проверка совместимости и откаты',
    ],
    tags: ['Expo', 'EAS Update', 'OTA', 'обновления'],
  },
  {
    id: 'eas-app-stores',
    name: 'EAS: сборка и публикация в сторы',
    category: 'devops',
    slug: 'eas-app-stores',
    owner: 'expo',
    repo: 'skills',
    dir: 'plugins/expo/skills/eas-app-stores',
    author: 'Expo',
    tagline:
      'Сборка и отправка iOS- и Android-приложений через EAS в TestFlight, App Store и Google Play.',
    description:
      'Официальный навык Expo (eas-app-stores). Помогает собирать и публиковать приложения на EAS: настройка профилей сборки, подпись сертификатов и ключей, загрузка в TestFlight и App Store, отправка в Google Play для проектов Expo и React Native.',
    whatYouGet: [
      'Профили сборки EAS для iOS и Android',
      'Подписи, сертификаты и ключи',
      'Публикация в TestFlight, App Store и Google Play',
    ],
    tags: ['Expo', 'EAS', 'App Store', 'Google Play'],
  },
]);
