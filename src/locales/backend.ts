/**
 * Строки, которые приходят в интерфейс из main-процесса (ошибки установщика,
 * диагностика, откат, история). Ключ — русский оригинал (точное совпадение или
 * шаблон с `{name}`), значение — английский перевод. Используется только для
 * английского интерфейса; для русского строки показываются как есть.
 */
export const BACKEND_EN: Record<string, string> = {
  // --- Валидация описания расширения ---
  'Некорректный путь к навыку в репозитории': 'Invalid skill path in the repository',
  'Слишком глубокий путь к навыку': 'Skill path is too deep',
  'Некорректное описание расширения': 'Invalid extension description',
  'Некорректное описание навыка': 'Invalid skill description',
  'Некорректный источник навыка': 'Invalid skill source',
  'Некорректный репозиторий навыка': 'Invalid skill repository',
  'Некорректная ветка репозитория навыка': 'Invalid skill repository branch',
  'Некорректное имя папки навыка': 'Invalid skill folder name',
  'Некорректное описание MCP-сервера': 'Invalid MCP server description',
  'Некорректный ключ MCP-сервера': 'Invalid MCP server key',
  'Некорректный способ запуска MCP-сервера': 'Invalid MCP server launch method',
  'Некорректное имя пакета MCP-сервера': 'Invalid MCP server package name',
  'Некорректные аргументы запуска MCP-сервера': 'Invalid MCP server launch arguments',
  'Некорректное описание параметров MCP-сервера': 'Invalid MCP server parameters description',
  'Некорректное имя переменной окружения в описании MCP-сервера':
    'Invalid environment variable name in the MCP server description',
  'Некорректное имя параметра запуска MCP-сервера':
    'Invalid launch parameter name in the MCP server description',
  'Некорректный флаг аргумента в описании MCP-сервера':
    'Invalid argument flag in the MCP server description',
  'Некорректное описание плагина': 'Invalid plugin description',
  'Некорректное имя npm-пакета плагина': 'Invalid plugin npm package name',
  'Неизвестный тип расширения': 'Unknown extension type',
  'Неизвестный ИИ-агент': 'Unknown AI agent',

  // --- Сеть и GitHub ---
  'Не удалось связаться с GitHub. Проверьте подключение к интернету и повторите попытку.':
    'Could not reach GitHub. Check your internet connection and try again.',
  'Соединение с GitHub прервалось. Повторите попытку.': 'The connection to GitHub was interrupted. Try again.',
  'Превышено время ожидания загрузки с GitHub. Повторите попытку.':
    'Downloading from GitHub timed out. Try again.',
  'Некорректный адрес загрузки': 'Invalid download address',
  'Загрузка навыков разрешена только по HTTPS': 'Skills can only be downloaded over HTTPS',
  'Слишком много перенаправлений при загрузке': 'Too many redirects while downloading',
  'Некорректный адрес перенаправления': 'Invalid redirect address',
  'Не найдено на GitHub': 'Not found on GitHub',
  'GitHub ответил ошибкой {status}. Повторите попытку позже.':
    'GitHub responded with error {status}. Try again later.',
  'GitHub ответил ошибкой {status}': 'GitHub responded with error {status}',
  'Архив репозитория слишком большой для установки навыка':
    'The repository archive is too large to install the skill',
  'Не удалось скачать навык с GitHub. Повторите попытку.':
    'Could not download the skill from GitHub. Try again.',
  'Репозиторий {owner}/{repo} не найден на GitHub или недоступен без авторизации.':
    'Repository {owner}/{repo} was not found on GitHub or is unavailable without authorization.',
  'Некорректный адрес предпросмотра': 'Invalid preview address',
  'Предпросмотр доступен только по HTTPS': 'Preview is only available over HTTPS',
  'Слишком много перенаправлений': 'Too many redirects',
  'SKILL.md не найден в репозитории — возможно, структура репозитория изменилась.':
    'SKILL.md was not found in the repository — the repository structure may have changed.',
  'Не удалось загрузить SKILL.md': 'Could not load SKILL.md',

  // --- Архив и файлы навыка ---
  'Архив с навыком повреждён': 'The skill archive is corrupted',
  'В архиве слишком много файлов': 'There are too many files in the archive',
  'Архив с навыком пуст': 'The skill archive is empty',
  'В репозитории не найдена папка «{dir}». Возможно, структура репозитория изменилась.':
    'Folder “{dir}” was not found in the repository. The repository structure may have changed.',
  'В папке навыка есть символические ссылки — установка такого навыка небезопасна.':
    'The skill folder contains symbolic links — installing such a skill is unsafe.',
  'Недопустимое имя файла в архиве: {name}': 'Invalid file name in the archive: {name}',
  'Недопустимое имя файла для Windows: {name}': 'Invalid file name for Windows: {name}',
  'Файл навыка слишком большой': 'A skill file is too large',
  'Навык слишком большой: суммарный размер файлов превышает 100 МБ':
    'The skill is too large: total file size exceeds 100 MB',
  'В навыке слишком много файлов': 'The skill contains too many files',
  'В выбранной папке нет файлов навыка': 'The selected folder contains no skill files',
  'В выбранной папке нет файла SKILL.md — похоже, это не навык формата Agent Skills.':
    'The selected folder has no SKILL.md file — it does not look like an Agent Skills skill.',
  'Архив с навыком слишком большой после распаковки':
    'The skill archive is too large after extraction',
  'Не удалось распаковать архив с навыком — возможно, он повреждён':
    'Could not extract the skill archive — it may be corrupted',
  'Архив содержит недопустимый путь к файлу': 'The archive contains an invalid file path',
  'После распаковки не найден файл SKILL.md': 'SKILL.md was not found after extraction',
  'Некорректная папка для установки навыка': 'Invalid skill installation folder',
  'Не удалось обновить папку навыка: возможно, файлы открыты в другой программе':
    'Could not update the skill folder: the files may be open in another program',
  'Не удалось записать навык в папку агента: {error}':
    'Could not write the skill into the agent’s folder: {error}',
  'Установленная папка находится вне каталога навыков агента — удаление отменено':
    'The installed folder is outside the agent’s skills directory — removal cancelled',
  'Не удалось удалить папку навыка: {error}': 'Could not remove the skill folder: {error}',
  'ошибка файловой системы': 'file system error',
  'ошибка доступа': 'access error',

  // --- Конфигурация агентов ---
  'Не удалось прочитать {file}: {error}': 'Could not read {file}: {error}',
  'Не удалось разобрать {file}: файл повреждён. Исправьте его вручную и повторите.':
    'Could not parse {file}: the file is corrupted. Fix it manually and try again.',
  'Файл {file} должен содержать JSON-объект': 'File {file} must contain a JSON object',
  'Не удалось создать резервную копию {file}: {error}':
    'Could not create a backup of {file}: {error}',
  'Не удалось записать {file}: {error}': 'Could not write {file}: {error}',
  'Слишком длинное значение поля «{label}»': 'The value of field “{label}” is too long',
  'Поле «{label}» содержит недопустимые символы': 'Field “{label}” contains invalid characters',
  'Заполните обязательное поле {label}': 'Fill in the required field {label}',
  'Раздел "mcp" в opencode.json имеет неожиданный формат — ожидался объект':
    'The "mcp" section in opencode.json has an unexpected format — an object was expected',
  'Раздел "mcpServers" в конфигурации имеет неожиданный формат — ожидался объект':
    'The "mcpServers" section in the configuration has an unexpected format — an object was expected',
  'Не удалось подготовить раздел MCP в конфигурации агента':
    'Could not prepare the MCP section in the agent configuration',
  '{target}: установка MCP-серверов не поддерживается':
    '{target}: MCP server installation is not supported',
  'Плагины OpenCode можно установить только в OpenCode. Смените цель установки.':
    'OpenCode plugins can only be installed into OpenCode. Change the install target.',
  'Поле "{key}" в opencode.json должно быть массивом':
    'Field "{key}" in opencode.json must be an array',

  // --- Диагностика ---
  'Не указан путь к папке навыка': 'Skill folder path is not specified',
  'Папка навыка не найдена: {folder}': 'Skill folder not found: {folder}',
  'В папке навыка нет файла SKILL.md: {folder}': 'The skill folder has no SKILL.md file: {folder}',
  'Не указан ключ MCP-сервера': 'MCP server key is not specified',
  'Файл конфигурации не найден: {file}': 'Configuration file not found: {file}',
  'Секция [mcp_servers.{slug}] не найдена в {file}':
    'Section [mcp_servers.{slug}] was not found in {file}',
  'Запись «{slug}» не найдена в {file}': 'Entry “{slug}” was not found in {file}',
  'Не удалось проверить {file}': 'Could not verify {file}',
  'Не указано имя npm-пакета плагина': 'Plugin npm package name is not specified',
  'Плагин «{slug}» не найден в списке plugins файла {file}':
    'Plugin “{slug}” was not found in the plugins list of {file}',
  'Агент «{id}» не найден в реестре — проверить установку нельзя':
    'Agent “{id}” was not found in the registry — cannot verify the installation',

  // --- История и откат ---
  'Некорректный идентификатор резервной копии': 'Invalid backup identifier',
  'Не указан путь к конфигурации': 'Configuration path is not specified',
  'Повреждённые данные резервной копии': 'Corrupted backup data',
  'Резервная копия конфигурации не найдена': 'Configuration backup not found',
  'Не удалось удалить {file}: {error}': 'Could not remove {file}: {error}',
  'Путь папки навыка занят файлом — восстановление отменено':
    'The skill folder path is occupied by a file — restore cancelled',
  'Резервная копия папки навыка не найдена': 'Skill folder backup not found',
  'Не удалось очистить текущую папку навыка: {error}':
    'Could not clean the current skill folder: {error}',
  'Неизвестный тип резервной копии': 'Unknown backup type',
  'Операция завершилась ошибкой': 'The operation failed',
  'Для этой операции не сохранён снимок состояния': 'No state snapshot was saved for this operation',
  'Изменение уже отменено откатом': 'The change has already been undone by a rollback',
  'Сначала откатите более поздние изменения этого файла':
    'Roll back later changes to this file first',
  'Некорректный запрос': 'Invalid request',
  'Некорректный запрос установки': 'Invalid install request',
  'Некорректный запрос удаления': 'Invalid removal request',
  'Некорректный запрос отката': 'Invalid rollback request',
  'Операция не найдена в истории': 'Operation not found in history',
  'Откат этой операции недоступен': 'Rollback of this operation is unavailable',
  'Не удалось сохранить текущее состояние перед откатом: {error}':
    'Could not save the current state before rollback: {error}',
  'Не удалось восстановить файлы из резервной копии':
    'Could not restore files from the backup',
  'Откат выполнен: «{name}» в {target}.': 'Rollback completed: “{name}” in {target}.',
  'Не удалось выполнить откат': 'Could not roll back',
  'Не удалось установить расширение': 'Could not install the extension',
  'Не удалось удалить расширение': 'Could not remove the extension',
  'Не удалось выполнить диагностику': 'Could not run diagnostics',
  'Файл или папка ещё не созданы': 'The file or folder has not been created yet',
  'Не удалось открыть папку': 'Could not open the folder',
};
