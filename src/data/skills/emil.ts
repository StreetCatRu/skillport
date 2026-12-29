import { defineSkills } from './builder';

/** Навыки Emil Kowalski: дизайн-инженерия, движение и полировка интерфейсов. */
export const emilSkills = defineSkills([
  {
    id: 'emil-design-eng',
    name: 'Дизайн-инженерия и полировка UI',
    category: 'design',
    slug: 'emil-design-eng',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/emil-design-eng',
    author: 'Emil Kowalski',
    tagline:
      'Правила дизайн-инженерии Emil Kowalski: когда что-то должно двигаться и как доводить детали интерфейса до ощущения качества.',
    description:
      'Навык Emil Kowalski (emil-design-eng). Помогает проектировать и полировать интерфейсы: решает, нужно ли анимировать элемент, выбирает свойства, кривые, длительности и выходы, а затем доводит движение и визуальные детали до продакшн-уровня.',
    whatYouGet: [
      'Осознанные решения об анимации элементов',
      'Подбор длительностей, easing и параметров пружин',
      'Полировка «невидимых» деталей интерфейса',
    ],
    tags: ['UI', 'дизайн', 'анимация', 'Emil Kowalski'],
  },
  {
    id: 'emil-improve-animations',
    name: 'Улучшение анимаций',
    category: 'design',
    slug: 'improve-animations',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/improve-animations',
    author: 'Emil Kowalski',
    tagline:
      'Аудит и починка существующих анимаций: убирает дёрганье, лишние кадры и неверные тайминги.',
    description:
      'Навык Emil Kowalski (improve-animations). Проверяет анимации в компоненте, диффе или целом приложении: находит причину рывков и просадок FPS, исправляет кривые, длительности и свойства и объясняет, что было не так.',
    whatYouGet: [
      'Диагностика дёрганых и лагающих анимаций',
      'Исправление таймингов и кривых',
      'Ревью движения по диффу или приложению',
    ],
    tags: ['анимация', 'ревью', 'производительность', 'motion'],
  },
  {
    id: 'emil-fix-layout-shift',
    name: 'Устранение скачков вёрстки',
    category: 'design',
    slug: 'fix-layout-shift',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/fix-layout-shift',
    author: 'Emil Kowalski',
    tagline:
      'Находит и убирает сдвиги макета: контент больше не прыгает при загрузке шрифтов, картинок и данных.',
    description:
      'Навык Emil Kowalski (fix-layout-shift). Исправляет интерфейсы, которые «едут» под курсором: скачки при подгрузке шрифтов, изображений и данных, съезжающие кнопки и текст, меняющий ширину.',
    whatYouGet: [
      'Поиск причин layout shift',
      'Правки размеров, резервирования места и загрузки',
      'Стабильная вёрстка без дёрганья',
    ],
    tags: ['вёрстка', 'layout shift', 'CLS', 'стабильность'],
  },
  {
    id: 'emil-apple-design',
    name: 'Дизайн и движение в духе Apple',
    category: 'design',
    slug: 'apple-design',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/apple-design',
    author: 'Emil Kowalski',
    tagline:
      'Подход Apple к интерфейсам и «физичному» движению, переведённый на язык веба.',
    description:
      'Навык Emil Kowalski (apple-design). Разбирает принципы интерфейсов и движения Apple применительно к вебу: пружинные анимации, инерция, drag и swipe, шторки и листы, отзывчивость на касания.',
    whatYouGet: [
      'Пружины, инерция и momentum-движение',
      'Паттерны шторок и свайпов как в iOS',
      'Ревью интерфейса по принципам Apple',
    ],
    tags: ['Apple', 'HIG', 'пружины', 'дизайн'],
  },
  {
    id: 'emil-gestures',
    name: 'Жесты, drag и шторки',
    category: 'design',
    slug: 'gestures',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/gestures',
    author: 'Emil Kowalski',
    tagline:
      'Drag, swipe и bottom sheet, которые следуют за пальцем 1:1 и остаются прерываемыми.',
    description:
      'Навык Emil Kowalski (gestures). Учит строить жестовые взаимодействия — перетаскивание, свайпы, шторки и удержания: элемент точно следует за пальцем, сохраняет скорость и может быть перехвачен в любой момент.',
    whatYouGet: [
      'Точное следование за указателем 1:1',
      'Прерываемые анимации и инерция',
      'Drag, swipe, fling и bottom sheets',
    ],
    tags: ['жесты', 'drag', 'swipe', 'bottom sheet'],
  },
  {
    id: 'emil-mobile-native',
    name: 'Нативный мобильный веб',
    category: 'design',
    slug: 'mobile-native',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/mobile-native',
    author: 'Emil Kowalski',
    tagline:
      'Небольшие CSS- и meta-правки, после которых веб-приложение ощущается как установленное на телефон.',
    description:
      'Навык Emil Kowalski (mobile-native). Убирает признаки «сайта в браузере» на телефоне: залипшие hover-состояния, вспышки подсветки тапа, странную прокрутку, неверный viewport и другие детали мобильного веба.',
    whatYouGet: [
      'Фикс залипших hover-эффектов на тач-устройствах',
      'Настройка viewport, safe-area и выделения',
      'Ощущение нативного приложения на iOS и Android',
    ],
    tags: ['мобильные', 'CSS', 'iOS', 'Android'],
  },
  {
    id: 'emil-pick-ui-library',
    name: 'Выбор UI-библиотеки',
    category: 'design',
    slug: 'pick-ui-library',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/pick-ui-library',
    author: 'Emil Kowalski',
    tagline:
      'Подбор проверенной библиотеки под задачу: примитивы, тосты, шторки, командные меню, графики, drag-and-drop.',
    description:
      'Навык Emil Kowalski (pick-ui-library). Из курируемого списка выбирает библиотеку для фронтенд-задачи — примитивы, тосты, выдвижные панели, OTP-поля, числа, графики, виртуализацию, drag-and-drop, состояние и стили.',
    whatYouGet: [
      'Готовый список проверенных библиотек под задачу',
      'Сравнение вариантов под ваш стек',
      'Меньше времени на выбор зависимостей',
    ],
    tags: ['библиотеки', 'UI', 'React', 'выбор'],
  },
  {
    id: 'emil-break-ui',
    name: 'Стресс-тест интерфейса',
    category: 'design',
    slug: 'break-ui',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/break-ui',
    author: 'Emil Kowalski',
    tagline:
      'Пытается сломать интерфейс худшими данными: длинными именами, эмодзи, пустыми полями и огромными числами.',
    description:
      'Навык Emil Kowalski (break-ui). Прогоняет UI по граничным сценариям — длинные имена, неразрывные email, имена из одной буквы, отсутствующие поля, огромные числа, ноль элементов, длинные подписи, нелатинский текст и эмодзи, — чтобы найти поломки до пользователей.',
    whatYouGet: [
      'Проверка интерфейса на экстремальных данных',
      'Найденные переполнения и поломки раскладки',
      'Список правок до релиза',
    ],
    tags: ['тестирование', 'UI', 'граничные случаи', 'качество'],
  },
  {
    id: 'emil-learn-taste',
    name: 'Обучение вкусу из правок',
    category: 'design',
    slug: 'learn-taste',
    owner: 'emilkowalski',
    repo: 'skills',
    dir: 'skills/learn-taste',
    author: 'Emil Kowalski',
    tagline:
      'Превращает ваши правки дизайна в правила с объяснением «почему» — для DESIGN.md, навыка или линтера.',
    description:
      'Навык Emil Kowalski (learn-taste). Фиксирует дизайн-правки из сессии и превращает их в переиспользуемые правила: записывает в DESIGN.md, проектный навык или проверку для линтера, чтобы агент не повторял те же ошибки.',
    whatYouGet: [
      'Правила дизайна из ваших правок',
      'Запись в DESIGN.md или проектный SKILL.md',
      'Стабильный вкус агента от сессии к сессии',
    ],
    tags: ['вкус', 'правила', 'DESIGN.md', 'память'],
  },
]);
