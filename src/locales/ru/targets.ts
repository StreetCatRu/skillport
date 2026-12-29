export const ruTargets = {
  'targets.eyebrow': 'Интеграции',
  'targets.description':
    'Выберите ИИ-агента, в которого Skillport будет устанавливать навыки, MCP-серверы и плагины. Среда каждого агента определяется автоматически.',
  'targets.found': 'Найдено {found} из {total}',
  'targets.checkingEnvs': 'Проверяем среды…',
  'targets.checking': 'Проверяем…',
  'targets.refresh': 'Проверить снова',
  'targets.capsAria': 'Поддерживаемые расширения',
  'targets.detected': 'Обнаружен',
  'targets.missing': 'Не найден',
  'targets.program': 'Программа',
  'targets.programWrapper': 'Программа · обёртка openhop',
  'targets.programManual': 'Программа · указано вручную',
  'targets.programMissing': 'Не найден в PATH',
  'targets.configDir': 'Каталог',
  'targets.skills': 'Навыки',
  'targets.mcp': 'MCP',
  'targets.wrapperPath': 'Обёртка openhop в PATH',
  'targets.plugins': 'Плагины',
  'targets.command': 'Команда',
  'targets.more': 'Все пути и способ обнаружения',
  'targets.howInstall': 'Как установить',
  'targets.current': 'Цель установки',
  'targets.select': 'Выбрать целью установки',
  'targets.docs': 'Документация',
  'targets.manualMissing': 'Путь, указанный вручную, не найден: ',
  'targets.setManual': 'Указать путь вручную в настройках',
  'targets.detect.manual':
    'Путь к исполняемому файлу указан вручную в настройках; MCP-файл выделен серым, если он ещё не создан.',
  'targets.detect.wrapperOnly':
    'В PATH найдена только обёртка openhop, а не официальный opencode.exe. Настоящий бинарник не найден — укажите путь к нему вручную в настройках.',
  'targets.detect.binaryWithWrapper':
    'Среда найдена по реальному исполняемому файлу; обёртка openhop в PATH игнорируется. MCP-файл выделен серым, если он ещё не создан.',
  'targets.detect.binary':
    'Среда найдена по исполняемому файлу в PATH. MCP-файл выделен серым, если он ещё не создан.',
  'targets.detect.config':
    'Исполняемый файл не найден в PATH — среда определена по файлам конфигурации. MCP-файл выделен серым, если он ещё не создан.',
  'targets.footnote':
    'Skillport устанавливает расширения в агента, отмеченного как «Цель установки». Среда каждого агента определяется автоматически, а пути можно скопировать, чтобы открыть каталоги вручную.',
  'targets.loading': 'Проверяем установленные среды…',
  'targets.loadError': 'Не удалось получить список агентов. Нажмите «Проверить снова».',
} as const;
