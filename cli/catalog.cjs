#!/usr/bin/env node
'use strict';

/**
 * Skillport CLI — установка расширений из каталога без ИИ-агента.
 *
 * Использует тот же установщик (electron/installer.cjs) и тот же файл
 * состояния (skillport.json), что и настольное приложение, поэтому
 * установленное из терминала видно в приложении и наоборот.
 *
 * Команды:
 *   catalog list [--installed] [--agent <id>] [--kind <kind>] [--search <text>]
 *   catalog install <id> --agent <id> [--value KEY=VALUE ...]
 *   catalog uninstall <id> --agent <id>
 *   catalog update [id] [--agent <id>] [--dry-run]
 *   catalog info <id>
 *   catalog agents
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const projectDir = path.resolve(__dirname, '..');
const installer = require(path.join(projectDir, 'electron', 'installer.cjs'));
const { detectTargets, TARGET_IDS } = require(path.join(projectDir, 'electron', 'targets.cjs'));

/* -------------------------------------------------------------------------- */
/*  Оформление вывода                                                         */
/* -------------------------------------------------------------------------- */

const USE_COLOR = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
const paint = (code) => (text) => (USE_COLOR ? `\x1b[${code}m${text}\x1b[0m` : String(text));
const bold = paint('1');
const dim = paint('2');
const green = paint('32');
const red = paint('31');
const yellow = paint('33');
const cyan = paint('36');

function print(text = '') {
  process.stdout.write(`${text}\n`);
}

function printError(text) {
  process.stderr.write(`${red('Ошибка:')} ${text}\n`);
}

function formatTable(headers, rows) {
  const widths = headers.map((header, column) =>
    Math.max(String(header).length, ...rows.map((row) => String(row[column] ?? '').length)),
  );
  const formatRow = (cells) =>
    cells
      .map((cell, column) => String(cell ?? '').padEnd(widths[column]))
      .join('  ')
      .trimEnd();
  return [
    formatRow(headers.map((header) => bold(header))),
    dim(widths.map((width) => '─'.repeat(width)).join('  ')),
    ...rows.map(formatRow),
  ].join('\n');
}

/* -------------------------------------------------------------------------- */
/*  Каталог и состояние                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Снимок удалённого каталога, сохранённый приложением (или `catalog refresh`).
 * Проверяется тем же валидатором, что и в приложении; при любой проблеме
 * возвращается null — CLI работает со встроенным каталогом.
 */
function loadRemoteCatalogSnapshot() {
  const disabled = String(process.env.SKILLPORT_CATALOG_DISABLED || '')
    .trim()
    .toLowerCase();
  if (disabled === '1' || disabled === 'true' || disabled === 'yes') return null;
  const cacheFile = path.join(path.dirname(resolveStoreFile()), 'catalog-cache.json');
  let text;
  try {
    text = fs.readFileSync(cacheFile, 'utf8');
  } catch {
    return null;
  }
  try {
    const stored = JSON.parse(text);
    if (!stored || typeof stored !== 'object' || !stored.catalog) return null;
    const { validateRemoteCatalog } = require(path.join(projectDir, 'electron', 'remoteCatalog.cjs'));
    const checked = validateRemoteCatalog(stored.catalog);
    if (!checked.ok) return null;
    return {
      generatedAt: checked.catalog.generatedAt,
      items: checked.catalog.items,
    };
  } catch {
    return null;
  }
}

function loadCatalog() {
  const candidates = [
    process.env.SKILLPORT_CATALOG,
    path.join(__dirname, 'catalog.json'),
    path.join(projectDir, 'dist', 'catalog.json'),
  ].filter(Boolean);

  for (const file of candidates) {
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch (error) {
      if (error && error.code === 'ENOENT') continue;
      throw new Error(`Не удалось прочитать каталог ${file}: ${error.message}`);
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Файл каталога ${file} повреждён: ${error.message}`);
    }
    if (!data || !Array.isArray(data.items)) continue;

    /* Явный SKILLPORT_CATALOG — это подмена каталога для тестов, удалённый
       снимок в этом случае не подмешиваем. */
    if (!process.env.SKILLPORT_CATALOG) {
      const remote = loadRemoteCatalogSnapshot();
      if (remote) {
        return {
          ...data,
          generatedAt: remote.generatedAt,
          count: remote.items.length,
          items: remote.items,
        };
      }
    }
    return data;
  }
  throw new Error(
    'Не найден catalog.json. Запустите «npm run catalog:export» (или «npm run build») в папке Skillport.',
  );
}

/** Путь к skillport.json — тот же, что использует настольное приложение. */
function resolveStoreFile() {
  if (process.env.SKILLPORT_STORE) return path.resolve(process.env.SKILLPORT_STORE);
  const appName = 'Skillport';
  let userData;
  if (process.env.SKILLPORT_USER_DATA_DIR) {
    userData = path.resolve(process.env.SKILLPORT_USER_DATA_DIR);
  } else if (process.platform === 'win32') {
    userData = path.join(
      process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
      appName,
    );
  } else if (process.platform === 'darwin') {
    userData = path.join(os.homedir(), 'Library', 'Application Support', appName);
  } else {
    userData = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), appName);
  }
  return path.join(userData, 'skillport.json');
}

function readStore() {
  const file = resolveStoreFile();
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return { file, data: { installed: {} }, exists: false };
    }
    throw new Error(`Не удалось прочитать ${file}: ${error.message}`);
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(
      `Файл настроек ${file} повреждён (${error.message}). Исправьте его вручную или удалите — приложение создаст новый.`,
    );
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`Файл настроек ${file} повреждён: ожидался JSON-объект.`);
  }
  if (!data.installed || typeof data.installed !== 'object' || Array.isArray(data.installed)) {
    data.installed = {};
  }
  return { file, data, exists: true };
}

function writeStore(store) {
  const file = store.file;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = `${JSON.stringify(store.data, null, 2)}\n`;
  const temporary = `${file}.cli-${process.pid}.tmp`;
  fs.writeFileSync(temporary, text, 'utf8');
  try {
    fs.renameSync(temporary, file);
  } catch (error) {
    /* На Windows переименование поверх файла, открытого другим процессом,
       может не сработать — пишем напрямую. */
    try {
      fs.writeFileSync(file, text, 'utf8');
    } catch {
      throw new Error(`Не удалось сохранить ${file}: ${error.message}`);
    } finally {
      fs.rmSync(temporary, { force: true });
    }
  }
}

function getTargets() {
  let manual = {};
  try {
    const store = readStore();
    manual = (store.data.prefs && store.data.prefs.targetPaths) || {};
  } catch {
    manual = {};
  }
  return detectTargets(manual).targets;
}

function findTarget(targets, targetId) {
  const target = targets.find((entry) => entry.id === targetId);
  if (!target) {
    throw new Error(
      `Неизвестный агент «${targetId}». Доступные: ${targets.map((entry) => entry.id).join(', ')}.`,
    );
  }
  return target;
}

/* -------------------------------------------------------------------------- */
/*  Поиск и сравнение версий                                                  */
/* -------------------------------------------------------------------------- */

function itemKeyHints(item) {
  const install = item.install || {};
  const hints = [item.id];
  if (typeof install.slug === 'string') hints.push(install.slug);
  if (typeof install.package === 'string') hints.push(install.package);
  return hints;
}

/** Ищет элемент каталога по точному id, slug или имени npm-пакета. */
function resolveItem(catalog, query) {
  if (!query) throw new Error('Укажите идентификатор расширения (например, mcp-context7).');
  const needle = String(query).trim();
  const byId = catalog.items.find((item) => item.id === needle);
  if (byId) return byId;

  const lower = needle.toLowerCase();
  const byCaseInsensitiveId = catalog.items.filter((item) => item.id.toLowerCase() === lower);
  if (byCaseInsensitiveId.length === 1) return byCaseInsensitiveId[0];

  const byKey = catalog.items.filter((item) =>
    itemKeyHints(item).some((hint) => hint.toLowerCase() === lower),
  );
  if (byKey.length === 1) return byKey[0];
  if (byKey.length > 1) {
    throw new Error(
      `Неоднозначное имя «${needle}» — подходят несколько расширений: ${byKey
        .map((item) => item.id)
        .join(', ')}. Укажите точный id.`,
    );
  }

  const similar = catalog.items
    .filter(
      (item) =>
        item.id.toLowerCase().includes(lower) ||
        String(item.name).toLowerCase().includes(lower) ||
        itemKeyHints(item).some((hint) => hint.toLowerCase().includes(lower)),
    )
    .slice(0, 6);
  const suffix =
    similar.length > 0
      ? ` Возможно, вы имели в виду: ${similar.map((item) => item.id).join(', ')}.`
      : '';
  throw new Error(`Расширение «${needle}» не найдено в каталоге.${suffix} Список: catalog list.`);
}

function versionParts(version) {
  return String(version || '0')
    .replace(/^v/i, '')
    .split(/[.+-]/)
    .map((part) => Number.parseInt(part.replace(/^\D*/, ''), 10))
    .map((value) => (Number.isFinite(value) ? value : 0));
}

function compareVersions(a, b) {
  const left = versionParts(a);
  const right = versionParts(b);
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

function checkCompatibility(item, target) {
  const install = item.install || {};
  if (item.kind === 'plugin' && target.id !== 'opencode') {
    return 'Плагин работает только в OpenCode';
  }
  if (Array.isArray(item.compatibility) && !item.compatibility.includes(target.id)) {
    return `Только ${item.compatibility.join(', ')}`;
  }
  if (item.kind === 'mcp' && !target.capabilities.mcp) {
    return `${target.name}: MCP-серверы не поддерживаются`;
  }
  if (item.kind === 'skill' && !target.capabilities.skills) {
    return `${target.name}: навыки не поддерживаются`;
  }
  if (!install || install.kind !== item.kind) return 'В каталоге некорректное описание установки';
  return null;
}

function normalizeValues(values) {
  const result = {};
  for (const [key, value] of Object.entries(values || {})) {
    result[key] = value;
  }
  return result;
}

/** Проверяет обязательные поля MCP до скачивания и подсказывает --value. */
function findMissingFields(item, values) {
  if (item.kind !== 'mcp') return [];
  const fields = (item.install && item.install.fields) || [];
  return fields.filter((field) => {
    if (!field.required) return false;
    const value = normalizeValues(values)[field.key];
    if (typeof value === 'string' && value.trim()) return false;
    return !(typeof field.defaultValue === 'string' && field.defaultValue.trim());
  });
}

function describeStage(stage) {
  if (stage === 'download') return 'загрузка репозитория с GitHub…';
  if (stage === 'unpack') return 'распаковка архива…';
  if (stage === 'write') return 'запись файлов…';
  return String(stage);
}

function buildRecord(item, targetId, result) {
  return {
    itemId: item.id,
    kind: item.kind,
    targetId,
    name: String(item.name || item.id).slice(0, 160),
    version: typeof item.version === 'string' ? item.version.slice(0, 40) : '1.0.0',
    installedAt: new Date().toISOString(),
    path: result && typeof result.path === 'string' ? result.path : null,
    slug: result && typeof result.slug === 'string' ? result.slug : null,
    sourceUrl:
      item.source && typeof item.source.url === 'string' && /^https:\/\//i.test(item.source.url)
        ? item.source.url.slice(0, 500)
        : null,
  };
}

function saveRecord(targetId, record) {
  const store = readStore();
  if (!store.data.installed[targetId] || typeof store.data.installed[targetId] !== 'object') {
    store.data.installed[targetId] = {};
  }
  store.data.installed[targetId][record.itemId] = record;
  writeStore(store);
}

function deleteRecord(targetId, itemId) {
  const store = readStore();
  const bucket = store.data.installed[targetId];
  if (!bucket || !(itemId in bucket)) return false;
  delete bucket[itemId];
  if (Object.keys(bucket).length === 0) delete store.data.installed[targetId];
  writeStore(store);
  return true;
}

/* -------------------------------------------------------------------------- */
/*  Команды                                                                   */
/* -------------------------------------------------------------------------- */

function printHelp() {
  print(`${bold('Skillport CLI')} — каталог навыков, MCP-серверов и плагинов без ИИ-агента

${bold('Использование:')}
  catalog list [--installed] [--agent <id>] [--kind skill|mcp|plugin] [--search <текст>] [--json]
  catalog install <id> --agent <id> [--value KEY=VALUE ...]
  catalog uninstall <id> --agent <id>
  catalog update [id] [--agent <id>] [--dry-run] [--value KEY=VALUE ...]
  catalog info <id>
  catalog agents
  catalog help

${bold('Примеры:')}
  catalog install mcp-context7 --agent opencode
  catalog install mcp-github --agent claude --value GITHUB_PERSONAL_ACCESS_TOKEN=ghp_...
  catalog install anthropic-frontend-design --agent cursor
  catalog list --search дизайн
  catalog list --installed
  catalog update --dry-run
  catalog update --agent opencode

${bold('Агенты:')} ${Array.from(TARGET_IDS).join(', ')}

Установка попадает в те же папки и конфиги агентов и отмечается в skillport.json,
что и у настольного приложения Skillport.`);
}

function cmdList(flags) {
  if (flags.installed) return listInstalled(flags);

  const catalog = loadCatalog();
  const kindLabels = Object.fromEntries((catalog.kinds || []).map((entry) => [entry.kind, entry.plural]));
  const categoryLabels = Object.fromEntries(
    (catalog.categories || []).map((entry) => [entry.id, entry.label]),
  );
  const search = flags.search ? String(flags.search).toLowerCase() : '';

  let items = catalog.items;
  if (flags.kind) {
    if (!['skill', 'mcp', 'plugin'].includes(flags.kind)) {
      throw new Error(`Неизвестный тип «${flags.kind}». Допустимо: skill, mcp, plugin.`);
    }
    items = items.filter((item) => item.kind === flags.kind);
  }
  if (flags.category) {
    items = items.filter((item) => item.category === flags.category);
  }
  if (search) {
    items = items.filter((item) => {
      const haystack = [
        item.id,
        item.name,
        item.tagline,
        item.author,
        ...(item.tags || []),
        ...itemKeyHints(item),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(search);
    });
  }

  if (flags.json) {
    print(JSON.stringify(items, null, 2));
    return 0;
  }

  if (items.length === 0) {
    print('Ничего не найдено. Попробуйте изменить фильтры или поисковый запрос.');
    return 0;
  }

  const rows = items.map((item) => [
    item.id,
    kindLabels[item.kind] || item.kind,
    item.name,
    item.version,
    categoryLabels[item.category] || item.category,
  ]);
  print(formatTable(['ID', 'ТИП', 'НАЗВАНИЕ', 'ВЕРСИЯ', 'КАТЕГОРИЯ'], rows));
  print('');
  print(
    `${dim(`Показано ${items.length} из ${catalog.items.length}.`)} Установить: ${cyan(
      'catalog install <id> --agent opencode',
    )}`,
  );
  return 0;
}

function listInstalled(flags) {
  const store = readStore();
  const catalog = (() => {
    try {
      return loadCatalog();
    } catch {
      return null;
    }
  })();
  const byId = new Map(((catalog && catalog.items) || []).map((item) => [item.id, item]));
  const targets = getTargets();
  const targetNames = Object.fromEntries(targets.map((target) => [target.id, target.name]));
  const search = flags.search ? String(flags.search).toLowerCase() : '';

  const records = [];
  for (const [targetId, bucket] of Object.entries(store.data.installed)) {
    if (flags.agent && targetId !== flags.agent) continue;
    if (!bucket || typeof bucket !== 'object') continue;
    for (const record of Object.values(bucket)) {
      if (!record || typeof record !== 'object') continue;
      if (flags.kind && record.kind !== flags.kind) continue;
      if (search) {
        const haystack = `${record.itemId} ${record.name} ${record.slug || ''} ${targetId}`.toLowerCase();
        if (!haystack.includes(search)) continue;
      }
      const item = byId.get(record.itemId);
      records.push({
        agent: targetId,
        agentName: targetNames[targetId] || targetId,
        itemId: record.itemId,
        name: record.name || (item && item.name) || record.itemId,
        kind: record.kind,
        version: record.version || (item && item.version) || '—',
        installedAt: record.installedAt || null,
        path: record.path || null,
        slug: record.slug || null,
        updateAvailable: Boolean(item && compareVersions(item.version, record.version) > 0),
        latestVersion: item ? item.version : null,
      });
    }
  }

  records.sort(
    (left, right) =>
      left.agent.localeCompare(right.agent) || left.name.localeCompare(right.name, 'ru'),
  );

  if (flags.json) {
    print(JSON.stringify(records, null, 2));
    return 0;
  }

  if (records.length === 0) {
    print('Ничего не установлено.');
    print(dim('Установить расширение: catalog install <id> --agent opencode'));
    return 0;
  }

  const rows = records.map((record) => [
    record.agentName,
    record.itemId,
    record.name,
    record.version + (record.updateAvailable ? ` → ${record.latestVersion}` : ''),
    record.installedAt ? record.installedAt.slice(0, 10) : '—',
    record.path || '—',
  ]);
  print(formatTable(['АГЕНТ', 'ID', 'НАЗВАНИЕ', 'ВЕРСИЯ', 'УСТАНОВЛЕНО', 'ПУТЬ'], rows));
  const updates = records.filter((record) => record.updateAvailable).length;
  print('');
  print(
    `${dim(`Установлено: ${records.length}. Файл состояния: ${store.file}`)}${
      updates > 0 ? ` ${yellow(`Доступно обновлений: ${updates} — catalog update.`)}` : ''
    }`,
  );
  return 0;
}

function cmdInfo(positional) {
  const catalog = loadCatalog();
  const item = resolveItem(catalog, positional[0]);
  const categoryLabels = Object.fromEntries(
    (catalog.categories || []).map((entry) => [entry.id, entry.label]),
  );
  const kindLabels = Object.fromEntries(
    (catalog.kinds || []).map((entry) => [entry.kind, entry.singular]),
  );

  print(bold(`${item.name} (${item.id})`));
  print(
    `Тип: ${kindLabels[item.kind] || item.kind} · Категория: ${
      categoryLabels[item.category] || item.category
    } · Версия: ${item.version}`,
  );
  const meta = [item.author ? `Автор: ${item.author}` : null, item.license ? `Лицензия: ${item.license}` : null]
    .filter(Boolean)
    .join(' · ');
  if (meta) print(meta);
  if (item.verified !== undefined) print(`Проверено: ${item.verified ? 'да (официальный источник)' : 'нет'}`);
  if (item.tagline) print('');
  if (item.tagline) print(item.tagline);
  if (item.description) print(`\n${item.description}`);

  if (Array.isArray(item.whatYouGet) === false && Array.isArray(item.requires) && item.requires.length > 0) {
    print(`\nТребуется: ${item.requires.join(', ')}`);
  }

  const install = item.install || {};
  if (item.kind === 'mcp') {
    const fields = install.fields || [];
    if (fields.length > 0) {
      print('\nПараметры (передаются через --value KEY=VALUE):');
      for (const field of fields) {
        const required = field.required ? 'обязательный' : 'необязательный';
        const fallback = field.defaultValue ? `, по умолчанию: ${field.defaultValue}` : '';
        print(`  • ${field.key} — ${field.label} (${required}${fallback})`);
      }
    }
    print(`\nЗапуск: ${install.runner === 'uvx' ? 'uvx' : 'npx'} ${install.package}`);
  }

  const fieldsHint =
    item.kind === 'mcp' && (install.fields || []).some((field) => field.required)
      ? ' --value KEY=VALUE'
      : '';
  print(`\nУстановить: ${cyan(`catalog install ${item.id} --agent opencode${fieldsHint}`)}`);
  return 0;
}

function cmdAgents() {
  const targets = getTargets();
  const rows = targets.map((target) => [
    target.id,
    target.name,
    target.installed ? `да (${target.detectedBy})` : 'нет',
    target.mcpConfigPath || target.configDir || '—',
    [
      target.capabilities.skills ? 'навыки' : null,
      target.capabilities.mcp ? 'MCP' : null,
      target.capabilities.plugins ? 'плагины' : null,
    ]
      .filter(Boolean)
      .join(', '),
  ]);
  print(formatTable(['ID', 'АГЕНТ', 'ОБНАРУЖЕН', 'КОНФИГ', 'ПОДДЕРЖКА'], rows));
  print('');
  print(
    dim(
      'Агент со статусом «нет» не найден на компьютере, но установка в него всё равно возможна — файлы будут созданы по стандартному пути.',
    ),
  );
  return 0;
}

async function cmdInstall(positional, flags) {
  const catalog = loadCatalog();
  const item = resolveItem(catalog, positional[0]);
  if (!flags.agent) {
    throw new Error(
      `Укажите агента: --agent <id>. Доступные: ${Array.from(TARGET_IDS).join(', ')}.`,
    );
  }
  const targets = getTargets();
  const target = findTarget(targets, flags.agent);
  const incompatibility = checkCompatibility(item, target);
  if (incompatibility) {
    throw new Error(`«${item.name}» несовместим с агентом ${target.name}: ${incompatibility}.`);
  }

  const values = normalizeValues(flags.values);
  const missing = findMissingFields(item, values);
  if (missing.length > 0) {
    const lines = missing.map(
      (field) => `  --value ${field.key}=<${field.label}${field.secret ? ', секрет' : ''}>`,
    );
    throw new Error(`Не заполнены обязательные параметры:\n${lines.join('\n')}`);
  }

  print(`${bold('Установка')} «${item.name}» (${item.id}) → ${target.name} (${target.id})`);
  if (!target.installed) {
    print(
      dim(
        `  Примечание: ${target.name} не обнаружен на компьютере — конфигурация будет создана по стандартному пути.`,
      ),
    );
  }

  const storeBefore = readStore();
  const previous = storeBefore.data.installed[target.id] && storeBefore.data.installed[target.id][item.id];
  if (previous) {
    print(dim(`  Расширение уже установлено (версия ${previous.version}); перезаписываем.`));
  }

  let lastStage = null;
  const result = await installer.installItem({
    kind: item.kind,
    targetId: target.id,
    spec: item.install,
    values,
    onProgress: (stage) => {
      if (stage === lastStage) return;
      lastStage = stage;
      print(dim(`  … ${describeStage(stage)}`));
    },
  });

  const record = buildRecord(item, target.id, result);
  saveRecord(target.id, record);

  print(`${green('Готово.')} ${item.name} ${record.version} установлен для ${target.name}.`);
  print(`  Путь: ${record.path || '—'}`);
  if (item.kind === 'mcp' || item.kind === 'plugin') {
    print(`  Конфигурация: ${target.mcpConfigPath}`);
  }
  print(dim(`  Запись сохранена в ${readStore().file}`));
  return 0;
}

async function cmdUninstall(positional, flags) {
  const store = readStore();
  const query = positional[0];
  if (!query) throw new Error('Укажите идентификатор расширения (например, mcp-context7).');
  if (!flags.agent) {
    throw new Error(
      `Укажите агента: --agent <id>. Доступные: ${Array.from(TARGET_IDS).join(', ')}.`,
    );
  }
  const targets = getTargets();
  const target = findTarget(targets, flags.agent);

  let catalog = null;
  try {
    catalog = loadCatalog();
  } catch {
    catalog = null;
  }

  /* Сначала ищем запись об установке по точному id, затем — по slug/пакету. */
  const bucket = store.data.installed[target.id] || {};
  let record = bucket[query] || null;
  let item = catalog ? catalog.items.find((entry) => entry.id === query) || null : null;
  if (!record && catalog) {
    const matches = Object.values(bucket).filter((entry) => {
      const candidate = catalog.items.find((catalogItem) => catalogItem.id === entry.itemId);
      return candidate
        ? itemKeyHints(candidate).some((hint) => hint.toLowerCase() === String(query).toLowerCase())
        : entry.itemId.toLowerCase() === String(query).toLowerCase();
    });
    if (matches.length === 1) {
      record = matches[0];
      item = catalog.items.find((entry) => entry.id === record.itemId) || null;
    } else if (matches.length > 1) {
      throw new Error(
        `Неоднозначное имя «${query}» — установлены: ${matches.map((entry) => entry.itemId).join(', ')}.`,
      );
    }
  }
  if (!record) {
    throw new Error(
      `Расширение «${query}» не установлено для агента ${target.name} (${target.id}).`,
    );
  }
  if (!item) {
    throw new Error(
      `«${query}» установлен (${record.path || 'путь неизвестен'}), но отсутствует в каталоге — удалите файл вручную.`,
    );
  }
  const incompatibility = checkCompatibility(item, target);
  if (incompatibility) {
    /* Удалять записи из конфига можно независимо от совместимости —
       важно лишь, чтобы spec был корректен. */
  }

  await installer.uninstallItem({
    kind: record.kind || item.kind,
    targetId: target.id,
    spec: item.install,
    record,
  });
  deleteRecord(target.id, record.itemId);

  print(`${green('Удалено.')} ${record.name || item.name} (${record.itemId}) из ${target.name}.`);
  if (record.path) print(`  Путь: ${record.path}`);
  return 0;
}

async function cmdUpdate(positional, flags) {
  const catalog = loadCatalog();
  const byId = new Map(catalog.items.map((item) => [item.id, item]));
  const store = readStore();
  const targets = getTargets();
  const values = normalizeValues(flags.values);
  const onlyId = positional[0] ? resolveItem(catalog, positional[0]) : null;

  const candidates = [];
  const skipped = [];
  for (const [targetId, bucket] of Object.entries(store.data.installed)) {
    if (flags.agent && targetId !== flags.agent) continue;
    if (!bucket || typeof bucket !== 'object') continue;
    for (const record of Object.values(bucket)) {
      if (!record || typeof record !== 'object') continue;
      if (onlyId && record.itemId !== onlyId.id) continue;
      const item = byId.get(record.itemId);
      if (!item) {
        skipped.push({ targetId, record, reason: 'расширение отсутствует в каталоге' });
        continue;
      }
      if (compareVersions(item.version, record.version) > 0) {
        candidates.push({ targetId, record, item });
      }
    }
  }

  if (candidates.length === 0) {
    if (onlyId) {
      print(`Обновлений для «${onlyId.name}» (${onlyId.id}) нет — установлена актуальная версия.`);
    } else {
      print('Обновлений нет — установленные расширения совпадают с версией каталога.');
    }
    return 0;
  }

  const targetNames = Object.fromEntries(targets.map((target) => [target.id, target.name]));
  print(bold(`Доступно обновлений: ${candidates.length}`));
  for (const { targetId, record, item } of candidates) {
    print(
      `  • ${item.id} (${targetNames[targetId] || targetId}): ${record.version} → ${green(item.version)}`,
    );
  }
  for (const entry of skipped) {
    if (entry.record.itemId === (onlyId && onlyId.id)) {
      print(dim(`  Пропущено ${entry.record.itemId}: ${entry.reason}.`));
    }
  }

  if (flags['dry-run']) {
    print(dim('Пробный запуск: ничего не изменено. Уберите --dry-run, чтобы обновить.'));
    return 0;
  }

  let failed = 0;
  for (const { targetId, record, item } of candidates) {
    const target = findTarget(targets, targetId);
    const incompatibility = checkCompatibility(item, target);
    if (incompatibility) {
      printError(`«${item.name}» (${item.id}) несовместим с ${target.name}: ${incompatibility}.`);
      failed += 1;
      continue;
    }
    const missing = findMissingFields(item, values);
    if (missing.length > 0) {
      printError(
        `Для обновления «${item.id}» не хватает параметров: ${missing
          .map((field) => `--value ${field.key}=<${field.label}>`)
          .join(' ')}`,
      );
      failed += 1;
      continue;
    }

    print(`${bold('Обновление')} «${item.name}» (${item.id}) → ${item.version} для ${target.name}`);
    try {
      const result = await installer.installItem({
        kind: item.kind,
        targetId,
        spec: item.install,
        values,
        onProgress: (stage) => print(dim(`  … ${describeStage(stage)}`)),
      });
      const next = buildRecord(item, targetId, result);
      saveRecord(targetId, next);
      print(`${green('Готово.')} ${item.name} ${item.version}.`);
    } catch (error) {
      printError(`Не удалось обновить «${item.id}»: ${error && error.message ? error.message : error}`);
      failed += 1;
    }
  }

  return failed > 0 ? 1 : 0;
}

/* -------------------------------------------------------------------------- */
/*  Разбор аргументов и точка входа                                           */
/* -------------------------------------------------------------------------- */

const VALUE_FLAGS = new Set(['agent', 'kind', 'category', 'search']);
const BOOLEAN_FLAGS = new Set(['installed', 'dry-run', 'json', 'help', 'force']);

function parseArgs(argv) {
  const positional = [];
  const flags = { values: {} };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--') {
      positional.push(...argv.slice(index + 1));
      break;
    }
    if (arg === '-h') {
      flags.help = true;
      continue;
    }
    if (arg === '-a') {
      const value = argv[index + 1];
      if (value === undefined) throw new Error('После -a нужно указать идентификатор агента.');
      flags.agent = value;
      index += 1;
      continue;
    }
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }

    let name = arg.slice(2);
    let inlineValue;
    const equals = name.indexOf('=');
    if (equals !== -1) {
      inlineValue = name.slice(equals + 1);
      name = name.slice(0, equals);
    }

    if (name === 'value' || name === 'env') {
      let pair = inlineValue;
      if (pair === undefined) {
        pair = argv[index + 1];
        index += 1;
      }
      if (pair === undefined) throw new Error(`После --${name} нужно указать KEY=VALUE.`);
      const separator = pair.indexOf('=');
      if (separator <= 0) {
        throw new Error(`Неверный формат --${name} «${pair}»: ожидается KEY=VALUE.`);
      }
      flags.values[pair.slice(0, separator).trim()] = pair.slice(separator + 1);
      continue;
    }

    if (BOOLEAN_FLAGS.has(name)) {
      flags[name] = true;
      continue;
    }

    if (VALUE_FLAGS.has(name)) {
      let value = inlineValue;
      if (value === undefined) {
        value = argv[index + 1];
        index += 1;
      }
      if (value === undefined || value === '') {
        throw new Error(`После --${name} нужно указать значение.`);
      }
      flags[name] = value;
      continue;
    }

    throw new Error(`Неизвестный параметр: --${name}. Подсказка: catalog help.`);
  }

  return { positional, flags };
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv[0] === 'help' || argv[0] === '--help' || argv[0] === '-h') {
    printHelp();
    return 0;
  }
  const command = argv[0];
  const { positional, flags } = parseArgs(argv.slice(1));
  if (flags.help) {
    printHelp();
    return 0;
  }

  switch (command) {
    case 'list':
    case 'ls':
      return cmdList(flags);
    case 'info':
    case 'show':
      return cmdInfo(positional);
    case 'agents':
      return cmdAgents();
    case 'install':
    case 'add':
      return cmdInstall(positional, flags);
    case 'uninstall':
    case 'remove':
    case 'rm':
      return cmdUninstall(positional, flags);
    case 'update':
    case 'upgrade':
      return cmdUpdate(positional, flags);
    default:
      throw new Error(`Неизвестная команда «${command}». Подсказка: catalog help.`);
  }
}

main()
  .then((code) => {
    process.exitCode = code || 0;
  })
  .catch((error) => {
    printError(error && error.message ? error.message : String(error));
    process.exitCode = 1;
  });
