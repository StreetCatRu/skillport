export const ruSettings = {
  'settings.eyebrow': 'Параметры',
  'settings.description':
    'Оформление, язык, стартовая страница, инструменты установки и сведения о среде целевого ИИ-агента. Всё сохраняется автоматически.',
  'settings.autosave': 'Автосохранение',

  'settings.appearance.title': 'Оформление',
  'settings.appearance.subtitle': 'Тема интерфейса и анимации',
  'settings.theme.aria': 'Тема оформления',
  'settings.theme.dark': 'Тёмная',
  'settings.theme.light': 'Светлая',
  'settings.theme.system': 'Системная',
  'settings.language.title': 'Язык интерфейса',
  'settings.language.subtitle': 'Язык меню, подсказок и каталога расширений',
  'settings.language.aria': 'Язык интерфейса',
  'settings.language.hint':
    'Применяется сразу и сохраняется вместе с настройками — перезапуск приложения не нужен.',
  'settings.animations.title': 'Анимации интерфейса',
  'settings.animations.desc': 'Плавные переходы, парящие карточки и подсветка.',

  'settings.start.title': 'Запуск',
  'settings.start.subtitle': 'Что открывать при старте Skillport',
  'settings.startPage.title': 'Стартовая страница',
  'settings.startPage.desc': 'Применится при следующем запуске приложения.',

  'settings.tools.title': 'Инструменты',
  'settings.tools.subtitle': 'Нужны для скачивания навыков и запуска MCP-серверов',
  'settings.tools.found': 'найден',
  'settings.tools.missing': 'не найден',
  'settings.tools.checking': 'Проверяем…',
  'settings.tools.check': 'Проверить инструменты',
  'settings.tools.checkedAt': 'Проверено в {time}',

  'settings.target.title': 'Целевой агент',
  'settings.target.subtitle': 'Среда, в которую Skillport будет устанавливать расширения',
  'settings.target.pending': 'Проверяем окружение…',
  'settings.target.checkedAt': 'Проверено в {time}',
  'settings.target.binaryWrapper': 'Исполняемый файл · обёртка openhop',
  'settings.target.binaryManual': 'Исполняемый файл · указано вручную',
  'settings.target.binary': 'Исполняемый файл',
  'settings.target.wrapperHint':
    'Это обёртка openhop, а не официальный opencode.exe. Настоящий бинарник не найден в PATH — при необходимости укажите путь к нему вручную ниже.',
  'settings.target.wrapperPath': 'Обёртка openhop в PATH (не используется)',
  'settings.target.binaryNotInPath':
    'Не найден в PATH — среда определена по конфигурации',
  'settings.target.skills': 'Навыки',
  'settings.target.mcpConfig': 'MCP-конфигурация',
  'settings.target.mcpNotCreated': 'Файл ещё не создан · {path}',
  'settings.target.notFound':
    '{name}: среда не найдена. Установите агента, выберите другого или укажите путь к исполняемому файлу вручную ниже, затем нажмите «Проверить снова».',
  'settings.target.manualMissing': 'Файл по указанному вручную пути не найден: ',

  'settings.manual.title': 'Путь к исполняемому файлу вручную',
  'settings.manual.used': 'Используется',
  'settings.manual.hint':
    'Если агент установлен в нестандартное место или команда в PATH указывает на обёртку, укажите полный путь к файлу. Путь сохраняется сразу и запускает повторную проверку среды.',
  'settings.manual.placeholderOther': 'Полный путь к исполняемому файлу {target}',
  'settings.manual.aria': 'Путь к исполняемому файлу {target}',
  'settings.manual.saving': 'Сохраняем…',
  'settings.manual.set': 'Указать путь',
  'settings.manual.reset': 'Сбросить',
  'settings.manual.notFound': 'Файл не найден: {path}. Проверьте путь и попробуйте снова.',

  'settings.callout.strong': 'Бережное отношение к конфигурации.',
  'settings.callout.text':
    ' Перед изменением существующего файла Skillport сохраняет резервную копию с суффиксом .skillport-backup. Навыки копируются только в папку навыков выбранного агента.',

  'settings.target.checking': 'Проверяем…',
  'settings.target.recheck': 'Проверить снова',
  'settings.target.allAgents': 'Все агенты',

  'settings.about.title': 'О приложении',
  'settings.about.subtitle': 'Версия, среда выполнения и данные',
  'settings.about.version': 'Версия',
  'settings.about.installWorks': 'Установка работает',
  'settings.about.env': 'Среда',
  'settings.about.dataFolder': 'Папка данных',
  'settings.about.copyDataAria': 'Скопировать путь к папке данных',
  'settings.about.copyPathTitle': 'Скопировать путь',
  'settings.about.open': 'Открыть',
  'settings.about.resetArmed': 'Нажмите ещё раз, чтобы сбросить',
  'settings.about.reset': 'Сбросить настройки',
  'settings.about.folderError': 'Не удалось открыть папку',
  'settings.about.autosaveNote': 'Изменения сохраняются автоматически',
} as const;
