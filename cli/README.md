# Skillport CLI (`catalog`)

Терминальный установщик расширений из каталога Skillport — ставит навыки,
MCP-серверы и плагины OpenCode напрямую, без запуска ИИ-агента и без траты
токенов. Использует тот же установщик и тот же `skillport.json`, что и
настольное приложение, поэтому установленное из терминала видно в приложении
(и наоборот — после перезагрузки окна или нажатия «Обновить»).

## Запуск

Из папки проекта:

```powershell
.\cli\catalog.cmd list
```

Или через npm-скрипт (работает в любой ОС):

```powershell
npm run catalog -- list
npm run catalog -- install mcp-context7 --agent opencode
```

Чтобы команда `catalog` была доступна из любого каталога, добавьте
`G:\Skillport\cli` в `PATH` (или выполните `npm link` в папке проекта — npm
создаст глобальную обёртку `catalog` из поля `bin`).

## Команды

| Команда | Что делает |
| --- | --- |
| `catalog list [--kind skill\|mcp\|plugin] [--search <текст>] [--json]` | Каталог расширений |
| `catalog list --installed [--agent <id>]` | Что установлено и куда |
| `catalog install <id> --agent <id> [--value KEY=VALUE ...]` | Установить / перезаписать |
| `catalog uninstall <id> --agent <id>` | Удалить |
| `catalog update [id] [--agent <id>] [--dry-run] [--value KEY=VALUE ...]` | Обновить установленные до версий из каталога |
| `catalog info <id>` | Карточка расширения, параметры, команда установки |
| `catalog agents` | Агенты на компьютере и их конфиги |
| `catalog help` | Справка |

Агенты (`--agent`): `opencode`, `claude`, `codex`, `cursor`, `copilot`, `cline`,
`gemini`, `qwen`, `antigravity`.

Идентификатор (`<id>`) — из первой колонки `catalog list` (например,
`mcp-context7`, `anthropic-frontend-design`). Дополнительно можно указать
`slug` навыка или имя npm-пакета, если оно однозначно.

## Примеры

```powershell
catalog install mcp-context7 --agent opencode
catalog install mcp-github --agent claude --value GITHUB_PERSONAL_ACCESS_TOKEN=ghp_xxx
catalog install vercel-composition-patterns --agent cursor
catalog list --search дизайн
catalog list --installed
catalog info mcp-context7
catalog update --dry-run
catalog update --agent opencode
catalog uninstall mcp-context7 --agent opencode
```

## Как это устроено

- `cli/catalog.json` — снимок каталога, который генерируется из
  `src/data/catalog.ts` командой `npm run catalog:export` (и автоматически
  после `npm run build`).
- Установка вызывает `electron/installer.cjs` — тот же код, что у GUI:
  навыки распаковываются в папку навыков агента (имя папки берётся из `name`
  в `SKILL.md`), MCP-серверы и плагины прописываются в конфиг агента с
  резервной копией.
- Файл состояния: `%APPDATA%\Skillport\skillport.json` (Windows),
  `~/Library/Application Support/Skillport/skillport.json` (macOS),
  `$XDG_CONFIG_HOME/Skillport/skillport.json` (Linux). Переопределяется
  переменными `SKILLPORT_USER_DATA_DIR` или `SKILLPORT_STORE` (путь к файлу).
- Если настольное приложение открыто, оно само подхватит изменения из
  `skillport.json` при следующем действии; чтобы увидеть их в списке
  «Установлено», обновите окно (F5 / перезапуск).

Секреты, переданные через `--value`, попадают в конфиг агента и в историю
командной строки — для чувствительных токенов используйте переменные
окружения агента или вводите значения в GUI.
