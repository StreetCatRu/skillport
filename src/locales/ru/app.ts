export const ruApp = {
  'toast.dismiss': 'Закрыть уведомление',
  'toast.savePathError': 'Не удалось сохранить путь к исполняемому файлу.',
  'toast.uninstalled': '«{name}» удалён из {target}.',
  'toast.uninstallFailed': 'Не удалось удалить «{name}».',
  'toast.updateIncompatible': '«{name}» несовместим с агентом {target}.',
  'toast.updateNeedsFields':
    '«{name}»: у MCP-сервера есть параметры (ключи или переменные). Откройте карточку, проверьте значения и нажмите «Переустановить».',
  'toast.updated': '«{name}» обновлён до v{version} в {target}.',
  'toast.updateFailed': 'Не удалось обновить «{name}».',
  'toast.updateAllNothingParams':
    'Автоматически обновить нечего: у доступных обновлений есть параметры подключения. Откройте карточку и нажмите «Переустановить».',
  'toast.updateAllNothing': 'Обновлений нет — установлены актуальные версии.',
  'toast.updateAll.updated': 'Обновлено: {n}',
  'toast.updateAll.failedOneDetail': '«{name}»: {error}',
  'toast.updateAll.failed': 'не удалось: {n} ({detail})',
  'toast.updateAll.skipped': 'пропущено: {n} — нужно ввести параметры',
  'toast.rollbackDone': 'Откат выполнен.',
  'toast.catalogUpdated': 'Каталог обновлён: расширений — {n}, наборов — {bundles}.',
  'toast.catalogUpToDate': 'Каталог уже актуален.',
  'toast.catalogUpdateFailed':
    'Не удалось обновить каталог — используется сохранённая версия.',
  'toast.catalogReset': 'Возвращён встроенный каталог.',

  'hero.chip.skills': 'навыки',
  'hero.chip.servers': 'серверы',
  'hero.chip.plugins': 'плагины',
} as const;
