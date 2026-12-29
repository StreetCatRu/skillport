# Skillport

Настольный каталог навыков (skills), MCP-серверов и плагинов для ИИ-агентов —
OpenCode, Claude Code, Codex, Cursor, Copilot, Cline, Gemini, Qwen и Antigravity.
Помогает найти нужное расширение и установить его в выбранного агента в пару кликов.

## Состав проекта

| Папка | Назначение |
| --- | --- |
| `src/` | Интерфейс на React + TypeScript (Vite), локали: русский, английский, китайский |
| `electron/` | Главный процесс: установщик расширений в конфиги агентов, история операций, обнаружение целей |
| `cli/` | Терминальный установщик `catalog` — [cli/README.md](cli/README.md) |
| `launcher/` | Windows-лаунчер (C# / WinForms): скачивает свежий релиз с GitHub Releases и запускает приложение |
| `scripts/` | Экспорт каталога для CLI, генерация иконки, вспомогательные скрипты |

## Разработка

Нужны Node.js 20+ и npm.

```powershell
npm install
npm run dev     # Vite + Electron в режиме разработки
npm run build   # проверка типов, сборка интерфейса и экспорт каталога для CLI
npm start       # сборка и запуск приложения
```

## Сборка установщика

```powershell
npm run dist    # NSIS-установщик и portable-версия в release/
```

Лаунчер собирается встроенным компилятором .NET Framework:

```powershell
powershell -ExecutionPolicy Bypass -File launcher\build.ps1
```

## CLI

```powershell
.\cli\catalog.cmd list
.\cli\catalog.cmd install mcp-context7 --agent opencode
```

Подробнее — в [cli/README.md](cli/README.md).

## Лицензия

MIT
