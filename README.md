# Skillport

Настольный каталог навыков (skills), MCP-серверов и плагинов для ИИ-агентов —
OpenCode, Claude Code, Codex, Cursor, Copilot, Cline, Gemini, Qwen и Antigravity.
Помогает найти нужное расширение и установить его в выбранного агента в пару кликов.

## Установка

1. Откройте страницу [Releases](https://github.com/StreetCatRu/skillport/releases/latest).
2. Скачайте `Skillport-Launcher.exe` — это единственный файл, который нужно скачать вручную.
3. Запустите его: лаунчер сам скачает архив с приложением, установит Skillport в
   `%LocalAppData%\Programs\Skillport`, создаст ярлыки на рабочем столе и в меню «Пуск»
   и запустит приложение.

При следующих запусках лаунчер проверяет обновления на GitHub и сам обновляет приложение.
Права администратора не нужны, нужен только доступ в интернет.

> Windows может показать предупреждение SmartScreen о неизвестном издателе: файлы подписаны
> самоподписанным сертификатом Skillport, который не входит в доверенные корневые центры Windows.
> Нажмите «Подробнее» → «Выполнить в любом случае» либо снимите блокировку файла в его свойствах
> (галочка «Разблокировать»).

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
npm run dist    # NSIS-установщик, portable-версия и zip-архив для лаунчера в release/
```

Лаунчер собирается встроенным компилятором .NET Framework:

```powershell
powershell -ExecutionPolicy Bypass -File launcher\build.ps1
```

Релиз публикуется автоматически: поставьте тег вида `v1.1.0` и отправьте его в GitHub —
workflow `.github/workflows/release.yml` соберёт приложение и лаунчер и приложит к релизу
`Skillport-<версия>-win-x64.zip`, установщик, portable-версию и `Skillport-Launcher.exe`.
Если в секретах репозитория заданы `SKILLPORT_SIGN_PFX_BASE64` и `SKILLPORT_SIGN_PFX_PASSWORD`,
файлы подписываются сертификатом. Лаунчер ищет последний релиз через GitHub API, скачивает
из него zip-архив для Windows x64 и умеет обновлять сам себя.

Снимок каталога для удалённых обновлений публикуется workflow `.github/workflows/catalog.yml`
в ветку `catalog` при изменениях каталога в `main`.

## CLI

```powershell
.\cli\catalog.cmd list
.\cli\catalog.cmd install mcp-context7 --agent opencode
```

Подробнее — в [cli/README.md](cli/README.md).

## Лицензия

MIT
