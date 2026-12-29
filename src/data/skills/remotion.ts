import { defineSkills } from './builder';

/** Навыки Remotion (remotion-dev/skills): создание видео на React. */
const REMOTION_VERSION = '4.0.552';

export const remotionSkills = defineSkills([
  {
    id: 'remotion-best-practices',
    name: 'Видео на React',
    category: 'media',
    slug: 'remotion-best-practices',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-best-practices',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline:
      'Навыки Remotion для программного создания видео: проект, разметка, анимация, элементы, карты и рендер.',
    description:
      'Официальный навык Remotion (remotion-best-practices) — маршрутизатор по созданию видео в React: запуск нового проекта, вёрстка композиций, анимация, работа с медиа, картами и рендеринг.',
    whatYouGet: [
      'Маршрутизация по всем темам Remotion',
      'Создание проекта, разметка и анимация',
      'Рендер, медиа, карты и интерактивность',
    ],
    tags: ['Remotion', 'React', 'видео', 'анимация'],
  },
  {
    id: 'remotion-create',
    name: 'Новый Remotion-проект',
    category: 'media',
    slug: 'remotion-create',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-create',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline: 'Создаёт новый видеопроект на Remotion с нужной структурой и композициями.',
    description:
      'Навык Remotion (remotion-create). Помогает начать новый видео-проект на React: инициализация, структура композиций и первые кадры.',
    whatYouGet: [
      'Инициализация нового Remotion-проекта',
      'Структура композиций',
      'Старт создания видео в React',
    ],
    tags: ['Remotion', 'видео', 'React'],
  },
  {
    id: 'remotion-render',
    name: 'Рендер видео',
    category: 'media',
    slug: 'remotion-render',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-render',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline: 'Экспорт композиции Remotion в видео, аудио или статичный кадр.',
    description:
      'Навык Remotion (remotion-render). Подсказывает, как отрендерить видео, аудио или изображение из композиции Remotion, в том числе через CLI и облачный рендер.',
    whatYouGet: [
      'Рендер в MP4, аудио или кадр',
      'Команды и параметры рендера',
      'Подсказки по качеству и форматам',
    ],
    tags: ['Remotion', 'рендер', 'экспорт'],
  },
  {
    id: 'remotion-captions',
    name: 'Субтитры в видео',
    category: 'media',
    slug: 'remotion-captions',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-captions',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline: 'Добавление и стилизация субтитров в видео на Remotion.',
    description:
      'Навык Remotion (remotion-captions). Помогает добавлять, синхронизировать и оформлять субтитры в композициях Remotion.',
    whatYouGet: ['Добавление субтитров', 'Стилизация и тайминг', 'Готовые компоненты для титров'],
    tags: ['Remotion', 'субтитры', 'видео'],
  },
  {
    id: 'remotion-maps',
    name: 'Карты в видео',
    category: 'media',
    slug: 'remotion-maps',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-maps',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline: 'Картографические видео в Remotion: маршруты, маркеры, геоданные и 3D-пролёты.',
    description:
      'Навык Remotion (remotion-maps). Помогает строить видео с картами: статичные карты, анимированные маршруты и маркеры, Mapbox, MapLibre, GeoJSON.',
    whatYouGet: [
      'Статичные и анимированные карты',
      'Маршруты, маркеры и геоданные',
      'Интеграция с Mapbox и MapLibre',
    ],
    tags: ['Remotion', 'карты', 'геоданные'],
  },
  {
    id: 'remotion-markup',
    name: 'Тексты, фигуры и измерения в Remotion',
    category: 'media',
    slug: 'remotion-markup',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-markup',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline:
      'Разметка видео в Remotion: текст, фигуры, градиенты, размеры, позиционирование и адаптивные раскладки.',
    description:
      'Навык Remotion (remotion-markup). Помогает строить визуальную разметку композиций: заголовки и тексты, фигуры, градиенты, точные размеры и позиционирование, измерение текста и адаптацию под разные форматы кадра.',
    whatYouGet: [
      'Текст, фигуры и градиенты в кадре',
      'Точные размеры и позиционирование',
      'Адаптация разметки под форматы видео',
    ],
    tags: ['Remotion', 'текст', 'вёрстка', 'видео'],
  },
  {
    id: 'remotion-interactivity',
    name: 'Интерактивность в Remotion',
    category: 'media',
    slug: 'remotion-interactivity',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-interactivity',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline:
      'Интерактивные композиции Remotion: параметры через input props, Studio-контролы и поведение в плеере.',
    description:
      'Навык Remotion (remotion-interactivity). Помогает делать композиции интерактивными: передавать параметры через input props, настраивать их в Remotion Studio, обрабатывать события и использовать возможности встроенного плеера.',
    whatYouGet: [
      'Параметры композиций через input props',
      'Настройка свойств в Remotion Studio',
      'Интерактивное поведение в плеере',
    ],
    tags: ['Remotion', 'интерактивность', 'props', 'Studio'],
  },
  {
    id: 'remotion-multimedia',
    name: 'Видео, аудио и изображения в Remotion',
    category: 'media',
    slug: 'remotion-multimedia',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-multimedia',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline:
      'Работа с медиа в Remotion: видео и аудио, изображения, монтаж, громкость, скорость и синхронизация.',
    description:
      'Навык Remotion (remotion-multimedia). Помогает монтировать медиа в композициях Remotion: вставка видео и аудио, обрезка и секвенции, управление громкостью и скоростью, изображения и синхронизация дорожек.',
    whatYouGet: [
      'Монтаж видео и аудио в Remotion',
      'Обрезка, скорость и громкость',
      'Синхронизация дорожек и изображений',
    ],
    tags: ['Remotion', 'видео', 'аудио', 'монтаж'],
  },
  {
    id: 'remotion-studio',
    name: 'Remotion Studio',
    category: 'media',
    slug: 'remotion-studio',
    owner: 'remotion-dev',
    repo: 'skills',
    dir: 'skills/remotion-studio',
    author: 'Remotion',
    version: REMOTION_VERSION,
    tagline:
      'Работа с Remotion Studio: предпросмотр композиций, отладка, рендер и проверка результата.',
    description:
      'Навык Remotion (remotion-studio). Помогает запускать и использовать Remotion Studio: открывать композиции в браузере, управлять предпросмотром и свойствами, отлаживать тайминг и рендерить видео для проверки.',
    whatYouGet: [
      'Запуск и навигация по Remotion Studio',
      'Отладка композиций и тайминга',
      'Рендер видео для проверки результата',
    ],
    tags: ['Remotion', 'Studio', 'предпросмотр', 'рендер'],
  },
]);
