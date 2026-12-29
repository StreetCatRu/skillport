'use strict';

/**
 * Установка, обновление и удаление расширений Skillport.
 *
 * Поддерживаются три вида расширений:
 *   • skill  — навык Agent Skills: скачивается tar.gz-архив папки репозитория
 *              GitHub (codeload), распаковывается в памяти и копируется в
 *              папку навыков выбранного агента;
 *   • mcp    — MCP-сервер: запись command/args/env в конфигурацию агента
 *              (JSON или TOML) с резервной копией исходного файла;
 *   • plugin — плагин OpenCode: npm-пакет в массиве plugins файла opencode.json.
 *
 * Модуль ничего не знает о конкретных расширениях каталога: всё, что нужно,
 * приходит в нормализованном `spec` и `values`. Перед записью данные ещё раз
 * проверяются, чтобы исключить подмену путей и произвольные команды.
 */

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const https = require('node:https');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { detectTargets, findOnPath } = require('./targets.cjs');

/* -------------------------------------------------------------------------- */
/*  Ограничения и шаблоны                                                     */
/* -------------------------------------------------------------------------- */

const MAX_ARCHIVE_BYTES = 60 * 1024 * 1024;
const MAX_UNPACKED_BYTES = 160 * 1024 * 1024;
const MAX_SKILL_BYTES = 100 * 1024 * 1024;
const MAX_SKILL_FILES = 1500;
const MAX_TAR_ENTRIES = 5000;
const MAX_REDIRECTS = 5;
const MAX_FIELD_VALUE = 4000;
const MAX_TMP_ASSET_BYTES = 4 * 1024 * 1024;

const GITHUB_OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const GITHUB_REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;
const MCP_SLUG_RE = /^[a-z0-9][a-z0-9._-]{0,60}$/;
const NPM_PACKAGE_RE = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]{0,120}$/;
/* Пакет MCP-сервера может быть указан с тегом версии: @playwright/mcp@latest. */
const MCP_PACKAGE_RE = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]{0,120}(?:@[A-Za-z0-9._-]{1,40})?$/;
const ENV_KEY_RE = /^[A-Za-z_][A-Za-z0-9_]{0,127}$/;
const ARG_KEY_RE = /^[A-Za-z][A-Za-z0-9_]{0,40}$/;
const ARG_FLAG_RE = /^--?[A-Za-z0-9][A-Za-z0-9-]*=?$/;
const SEGMENT_RE = /^[\p{L}\p{N}._@ +()-]{1,120}$/u;
const WINDOWS_RESERVED_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

const BACKUP_SUFFIX = '.skillport-backup';
const USER_AGENT = 'Skillport';
const IS_WINDOWS = process.platform === 'win32';

/* -------------------------------------------------------------------------- */
/*  Мелкие помощники                                                          */
/* -------------------------------------------------------------------------- */

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isDirectory(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

function userError(message) {
  return new Error(message);
}

function timestampForFile() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return (
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  );
}

/* -------------------------------------------------------------------------- */
/*  Проверка описания расширения (spec)                                       */
/* -------------------------------------------------------------------------- */

function sanitizeRelativeDir(input) {
  if (input === undefined || input === null || input === '') return '';
  if (typeof input !== 'string' || input.length > 240) {
    throw userError('Некорректный путь к навыку в репозитории');
  }
  const segments = input.replace(/\\/g, '/').split('/').filter((segment) => segment !== '');
  if (segments.length > 10) throw userError('Слишком глубокий путь к навыку');
  for (const segment of segments) {
    if (segment === '.' || segment === '..' || !SEGMENT_RE.test(segment)) {
      throw userError('Некорректный путь к навыку в репозитории');
    }
  }
  return segments.join('/');
}

function sanitizeSpec(kind, raw) {
  if (!isPlainObject(raw)) throw userError('Некорректное описание расширения');

  if (kind === 'skill') {
    if (raw.kind !== 'skill') throw userError('Некорректное описание навыка');
    const source = raw.source;
    if (!isPlainObject(source) || source.type !== 'github') {
      throw userError('Некорректный источник навыка');
    }
    const owner = typeof source.owner === 'string' ? source.owner.trim() : '';
    const repo = typeof source.repo === 'string' ? source.repo.trim() : '';
    if (!GITHUB_OWNER_RE.test(owner) || !GITHUB_REPO_RE.test(repo) || repo === '.' || repo === '..') {
      throw userError('Некорректный репозиторий навыка');
    }
    const ref = typeof source.ref === 'string' && source.ref.trim() ? source.ref.trim() : 'main';
    const refSegments = ref.split('/');
    if (
      ref.length > 120 ||
      ref.includes('..') ||
      refSegments.some((segment) => segment === '' || segment === '.' || !/^[A-Za-z0-9._-]+$/.test(segment))
    ) {
      throw userError('Некорректная ветка репозитория навыка');
    }
    const dir = sanitizeRelativeDir(source.dir);
    const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
    if (!SLUG_RE.test(slug)) throw userError('Некорректное имя папки навыка');
    return { kind: 'skill', source: { type: 'github', owner, repo, ref, dir }, slug };
  }

  if (kind === 'mcp') {
    if (raw.kind !== 'mcp') throw userError('Некорректное описание MCP-сервера');
    const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
    if (!MCP_SLUG_RE.test(slug)) throw userError('Некорректный ключ MCP-сервера');
    if (raw.runner !== 'npx' && raw.runner !== 'uvx') {
      throw userError('Некорректный способ запуска MCP-сервера');
    }
    const packageName = typeof raw.package === 'string' ? raw.package.trim() : '';
    if (!MCP_PACKAGE_RE.test(packageName)) throw userError('Некорректное имя пакета MCP-сервера');

    const args = [];
    if (raw.args !== undefined) {
      if (!Array.isArray(raw.args) || raw.args.length > 30) {
        throw userError('Некорректные аргументы запуска MCP-сервера');
      }
      for (const item of raw.args) {
        if (typeof item !== 'string' || item.length > 200 || /[\u0000-\u001f\u007f]/.test(item)) {
          throw userError('Некорректные аргументы запуска MCP-сервера');
        }
        args.push(item);
      }
    }

    const fields = [];
    if (raw.fields !== undefined) {
      if (!Array.isArray(raw.fields) || raw.fields.length > 20) {
        throw userError('Некорректное описание параметров MCP-сервера');
      }
      const seenKeys = new Set();
      for (const field of raw.fields) {
        if (!isPlainObject(field)) throw userError('Некорректное описание параметров MCP-сервера');
        const target = field.target === 'args' ? 'args' : field.target === 'env' ? 'env' : null;
        if (!target) throw userError('Некорректное описание параметров MCP-сервера');
        const key = typeof field.key === 'string' ? field.key.trim() : '';
        if (target === 'env' && !ENV_KEY_RE.test(key)) {
          throw userError('Некорректное имя переменной окружения в описании MCP-сервера');
        }
        if (target === 'args' && !ARG_KEY_RE.test(key)) {
          throw userError('Некорректное имя параметра запуска MCP-сервера');
        }
        const dedupeKey = `${target}:${key}`;
        if (seenKeys.has(dedupeKey)) continue;
        seenKeys.add(dedupeKey);

        let flag;
        if (target === 'args' && typeof field.flag === 'string' && field.flag !== '') {
          if (!ARG_FLAG_RE.test(field.flag)) {
            throw userError('Некорректный флаг аргумента в описании MCP-сервера');
          }
          flag = field.flag;
        }

        const entry = {
          key,
          label:
            typeof field.label === 'string' && field.label.trim()
              ? field.label.trim().slice(0, 80)
              : key,
          target,
          required: field.required === true,
          secret: field.secret === true,
        };
        if (flag) entry.flag = flag;
        if (typeof field.defaultValue === 'string') {
          const expanded = field.defaultValue.replaceAll('{home}', os.homedir());
          entry.defaultValue = (
            field.defaultValue.startsWith('{home}') ? path.normalize(expanded) : expanded
          ).slice(0, 1000);
        }
        if (typeof field.placeholder === 'string') entry.placeholder = field.placeholder.slice(0, 120);
        if (typeof field.help === 'string') entry.help = field.help.slice(0, 300);
        fields.push(entry);
      }
    }

    return {
      kind: 'mcp',
      slug,
      runner: raw.runner,
      package: packageName,
      args,
      fields,
    };
  }

  if (kind === 'plugin') {
    if (raw.kind !== 'plugin') throw userError('Некорректное описание плагина');
    const packageName = typeof raw.package === 'string' ? raw.package.trim() : '';
    if (!NPM_PACKAGE_RE.test(packageName)) throw userError('Некорректное имя npm-пакета плагина');
    return { kind: 'plugin', package: packageName };
  }

  throw userError('Неизвестный тип расширения');
}

/* -------------------------------------------------------------------------- */
/*  Цели установки                                                            */
/* -------------------------------------------------------------------------- */

function resolveTarget(targetId) {
  const info = detectTargets();
  const target = info.targets.find((entry) => entry.id === targetId);
  if (!target) throw userError('Неизвестный ИИ-агент');
  return { target, homeDir: info.homeDir };
}

/* -------------------------------------------------------------------------- */
/*  Проверка инструментов                                                     */
/* -------------------------------------------------------------------------- */

const TOOL_DEFINITIONS = [
  {
    id: 'npx',
    command: 'npx',
    label: 'Node.js · npx',
    hint: 'Нужен для запуска MCP-серверов на Node.js. Установите Node.js 18+ с nodejs.org.',
    extraPaths(home, win) {
      return win
        ? [
            path.join(home, 'AppData', 'Roaming', 'npm', 'npx.cmd'),
            path.join(home, 'AppData', 'Local', 'Programs', 'nodejs', 'npx.cmd'),
            'C:\\Program Files\\nodejs\\npx.cmd',
          ]
        : ['/usr/local/bin/npx', '/opt/homebrew/bin/npx', path.join(home, '.local', 'bin', 'npx')];
    },
  },
  {
    id: 'uvx',
    command: 'uvx',
    label: 'uv · uvx',
    hint: 'Нужен для запуска MCP-серверов на Python. Установите uv с docs.astral.sh/uv.',
    extraPaths(home, win) {
      return win
        ? [
            path.join(home, '.local', 'bin', 'uvx.exe'),
            path.join(home, '.cargo', 'bin', 'uvx.exe'),
          ]
        : [
            path.join(home, '.local', 'bin', 'uvx'),
            path.join(home, '.cargo', 'bin', 'uvx'),
            '/opt/homebrew/bin/uvx',
            '/usr/local/bin/uvx',
          ];
    },
  },
  {
    id: 'git',
    command: 'git',
    label: 'Git',
    hint: 'Нужен для скачивания навыков с GitHub. Установите Git с git-scm.com.',
    extraPaths(home, win) {
      return win
        ? ['C:\\Program Files\\Git\\cmd\\git.exe']
        : ['/usr/bin/git', '/opt/homebrew/bin/git', '/usr/local/bin/git'];
    },
  },
  {
    id: 'bun',
    command: 'bun',
    label: 'Bun · необязательно',
    hint: 'OpenCode использует Bun для установки npm-плагинов, если не находит npm. Поставьте его с bun.sh, если плагины не ставятся.',
    extraPaths(home, win) {
      return win
        ? [path.join(home, '.bun', 'bin', 'bun.exe')]
        : [path.join(home, '.bun', 'bin', 'bun'), '/opt/homebrew/bin/bun', '/usr/local/bin/bun'];
    },
  },
];

function locateTool(definition, home, win) {
  const onPath = findOnPath(definition.command);
  if (onPath) return onPath;
  for (const candidate of definition.extraPaths(home, win)) {
    if (isFile(candidate)) return candidate;
  }
  return null;
}

function checkTools() {
  const home = os.homedir();
  const win = process.platform === 'win32';
  return {
    checkedAt: new Date().toISOString(),
    tools: TOOL_DEFINITIONS.map((definition) => {
      const found = locateTool(definition, home, win);
      return {
        id: definition.id,
        label: definition.label,
        hint: definition.hint,
        available: Boolean(found),
        path: found,
      };
    }),
  };
}

/* -------------------------------------------------------------------------- */
/*  Навыки (Agent Skills): загрузка tar.gz с GitHub                           */
/* -------------------------------------------------------------------------- */

const DOWNLOAD_ERROR_MESSAGES = {
  ENOTFOUND: 'Не удалось связаться с GitHub. Проверьте подключение к интернету и повторите попытку.',
  EAI_AGAIN: 'Не удалось связаться с GitHub. Проверьте подключение к интернету и повторите попытку.',
  ECONNREFUSED: 'Не удалось связаться с GitHub. Проверьте подключение к интернету и повторите попытку.',
  ECONNRESET: 'Соединение с GitHub прервалось. Повторите попытку.',
  ETIMEDOUT: 'Превышено время ожидания загрузки с GitHub. Повторите попытку.',
  ESOCKETTIMEDOUT: 'Превышено время ожидания загрузки с GitHub. Повторите попытку.',
  CANCELLED: 'Превышено время ожидания загрузки с GitHub. Повторите попытку.',
};

function requestBuffer(url, redirectsLeft) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      reject(userError('Некорректный адрес загрузки'));
      return;
    }
    if (parsed.protocol !== 'https:') {
      reject(userError('Загрузка навыков разрешена только по HTTPS'));
      return;
    }

    const request = https.get(
      parsed,
      { headers: { 'User-Agent': USER_AGENT, Accept: '*/*' }, timeout: 45000 },
      (response) => {
        const status = response.statusCode || 0;

        if (status >= 300 && status < 400 && response.headers.location) {
          response.resume();
          if (redirectsLeft <= 0) {
            reject(userError('Слишком много перенаправлений при загрузке'));
            return;
          }
          let nextUrl;
          try {
            nextUrl = new URL(response.headers.location, parsed).toString();
          } catch {
            reject(userError('Некорректный адрес перенаправления'));
            return;
          }
          requestBuffer(nextUrl, redirectsLeft - 1).then(resolve, reject);
          return;
        }

        if (status === 404) {
          response.resume();
          reject(Object.assign(new Error('Не найдено на GitHub'), { notFound: true }));
          return;
        }

        if (status !== 200) {
          response.resume();
          reject(userError(`GitHub ответил ошибкой ${status}. Повторите попытку позже.`));
          return;
        }

        const chunks = [];
        let size = 0;
        response.on('data', (chunk) => {
          size += chunk.length;
          if (size > MAX_ARCHIVE_BYTES) {
            request.destroy(Object.assign(new Error('too-large'), { tooLarge: true }));
            return;
          }
          chunks.push(chunk);
        });
        response.on('end', () => resolve(Buffer.concat(chunks)));
        response.on('error', (error) => {
          if (error && error.tooLarge) {
            reject(userError('Архив репозитория слишком большой для установки навыка'));
          } else {
            reject(mapNetworkError(error));
          }
        });
      },
    );

    request.on('timeout', () => {
      request.destroy(Object.assign(new Error('timeout'), { code: 'CANCELLED' }));
    });

    request.on('error', (error) => {
      if (error && error.tooLarge) {
        reject(userError('Архив репозитория слишком большой для установки навыка'));
        return;
      }
      reject(mapNetworkError(error));
    });
  });
}

function mapNetworkError(error) {
  if (error && error.code && DOWNLOAD_ERROR_MESSAGES[error.code]) {
    return userError(DOWNLOAD_ERROR_MESSAGES[error.code]);
  }
  if (error && /too-large/i.test(error.message || '')) {
    return userError('Архив репозитория слишком большой для установки навыка');
  }
  if (error instanceof Error && /^(Не удалось|Превышено|GitHub|Слишком|Некорректный)/.test(error.message)) {
    return error;
  }
  return userError('Не удалось скачать навык с GitHub. Повторите попытку.');
}

async function downloadSkillArchive(owner, repo, ref) {
  const encodedOwner = encodeURIComponent(owner);
  const encodedRepo = encodeURIComponent(repo);
  const encodedRef = String(ref || '')
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const refs = [];
  for (const candidate of [encodedRef, 'HEAD', 'refs/heads/main', 'refs/heads/master']) {
    if (candidate && !refs.includes(candidate)) refs.push(candidate);
  }
  const candidates = refs.map(
    (candidate) => `https://codeload.github.com/${encodedOwner}/${encodedRepo}/tar.gz/${candidate}`,
  );

  for (const url of candidates) {
    try {
      return await requestBuffer(url, MAX_REDIRECTS);
    } catch (error) {
      if (error && error.notFound) continue;
      throw error;
    }
  }
  throw userError(`Репозиторий ${owner}/${repo} не найден на GitHub или недоступен без авторизации.`);
}

/* --------------------------- Предпросмотр SKILL.md -------------------------- */

const MAX_PREVIEW_BYTES = 180 * 1024;

function requestText(url, redirectsLeft) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      reject(userError('Некорректный адрес предпросмотра'));
      return;
    }
    if (parsed.protocol !== 'https:') {
      reject(userError('Предпросмотр доступен только по HTTPS'));
      return;
    }

    const request = https.get(
      parsed,
      {
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/plain, text/markdown, */*' },
        timeout: 15000,
      },
      (response) => {
        const status = response.statusCode || 0;
        if (status >= 300 && status < 400 && response.headers.location) {
          response.resume();
          if (redirectsLeft <= 0) {
            reject(userError('Слишком много перенаправлений'));
            return;
          }
          let nextUrl;
          try {
            nextUrl = new URL(response.headers.location, parsed).toString();
          } catch {
            reject(userError('Некорректный адрес перенаправления'));
            return;
          }
          requestText(nextUrl, redirectsLeft - 1).then(resolve, reject);
          return;
        }
        if (status === 404) {
          response.resume();
          reject(Object.assign(new Error('not-found'), { notFound: true }));
          return;
        }
        if (status !== 200) {
          response.resume();
          reject(userError(`GitHub ответил ошибкой ${status}`));
          return;
        }
        const chunks = [];
        let size = 0;
        response.on('data', (chunk) => {
          size += chunk.length;
          if (size > MAX_PREVIEW_BYTES) {
            chunks.push(chunk.subarray(0, Math.max(0, chunk.length - (size - MAX_PREVIEW_BYTES))));
            request.destroy();
            resolve(Buffer.concat(chunks).toString('utf8'));
            return;
          }
          chunks.push(chunk);
        });
        response.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        response.on('error', (error) => reject(mapNetworkError(error)));
      },
    );

    request.on('timeout', () => {
      request.destroy(Object.assign(new Error('timeout'), { code: 'CANCELLED' }));
    });
    request.on('error', (error) => reject(mapNetworkError(error)));
  });
}

/**
 * Загружает настоящий SKILL.md навыка с GitHub (raw.githubusercontent.com),
 * чтобы показать его в карточке до установки. Ничего не записывает на диск.
 */
async function fetchSkillPreview(spec) {
  const safeSpec = sanitizeSpec('skill', spec);
  const { owner, repo, dir, ref } = safeSpec.source;
  const refs = [];
  for (const candidate of [ref, 'HEAD', 'main', 'master']) {
    if (candidate && !refs.includes(candidate)) refs.push(candidate);
  }
  const encodedDir = dir
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const base = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const filePath = `${base}/${'{ref}'}/${encodedDir}/SKILL.md`;

  let lastError = null;
  for (const candidate of refs) {
    const encodedRef = candidate
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    const url = filePath.replace('{ref}', encodedRef);
    try {
      const content = await requestText(url, MAX_REDIRECTS);
      return {
        ok: true,
        content,
        url: `https://github.com/${owner}/${repo}/blob/${candidate}/${dir}/SKILL.md`,
      };
    } catch (error) {
      if (error && error.notFound) continue;
      lastError = error;
      break;
    }
  }
  return {
    ok: false,
    error:
      lastError && lastError.message
        ? lastError.message
        : 'SKILL.md не найден в репозитории — возможно, структура репозитория изменилась.',
  };
}

/* ------------------------------- Разбор tar ------------------------------- */

function readCString(buffer, start, length) {
  const slice = buffer.subarray(start, start + length);
  const zeroIndex = slice.indexOf(0);
  return slice.toString('utf8', 0, zeroIndex === -1 ? slice.length : zeroIndex);
}

function parseOctal(buffer, start, length) {
  const text = readCString(buffer, start, length).trim();
  if (!text) return 0;
  const value = Number.parseInt(text, 8);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function parsePaxRecords(data) {
  const records = {};
  let offset = 0;
  while (offset < data.length) {
    const space = data.indexOf(0x20, offset);
    if (space === -1) break;
    const length = Number.parseInt(data.toString('utf8', offset, space), 10);
    if (!Number.isFinite(length) || length <= 0 || offset + length > data.length) break;
    const record = data.toString('utf8', space + 1, offset + length);
    const equals = record.indexOf('=');
    if (equals > 0) {
      records[record.slice(0, equals)] = record.slice(equals + 1).replace(/\n$/, '');
    }
    offset += length;
  }
  return records;
}

/**
 * Разбирает tar-архив из памяти в список файлов и папок.
 * Поддерживаются обычные заголовки ustar, префикс, а также расширенные
 * заголовки pax ('x') и GNU longname ('L'). Символические и жёсткие ссылки
 * запрещены: архив навыка не должен выходить за пределы своей папки.
 */
function parseTar(tar) {
  const entries = [];
  let offset = 0;
  let pendingName = null;
  let entryCount = 0;

  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512);

    let allZero = true;
    for (let index = 0; index < 512; index += 1) {
      if (header[index] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;

    const name = readCString(header, 0, 100);
    const size = parseOctal(header, 124, 12);
    const typeFlag = String.fromCharCode(header[156] || 0x30);
    const prefix = readCString(header, 345, 155);
    const dataStart = offset + 512;
    const dataEnd = dataStart + size;
    if (dataEnd > tar.length) throw userError('Архив с навыком повреждён');

    const padded = Math.ceil(size / 512) * 512;

    if (typeFlag === 'L') {
      pendingName = readCString(tar, dataStart, Math.min(size, 4096));
      offset = dataStart + padded;
      continue;
    }
    if (typeFlag === 'K') {
      offset = dataStart + padded;
      continue;
    }
    if (typeFlag === 'x' || typeFlag === 'g') {
      const records = parsePaxRecords(tar.subarray(dataStart, dataEnd));
      if (typeFlag === 'x' && typeof records.path === 'string') {
        pendingName = records.path;
      }
      offset = dataStart + padded;
      continue;
    }

    entryCount += 1;
    if (entryCount > MAX_TAR_ENTRIES) throw userError('В архиве слишком много файлов');

    const fullName = pendingName || (prefix ? `${prefix}/${name}` : name);
    pendingName = null;

    if (typeFlag === '1' || typeFlag === '2') {
      /* Ссылки запрещены только внутри устанавливаемой папки — проверяем это
         позже, когда известно, какие файлы относятся к навыку. */
      entries.push({ type: 'link', name: fullName, data: null, size: 0 });
      offset = dataStart + padded;
      continue;
    }
    if (typeFlag !== '0' && typeFlag !== '\u0000' && typeFlag !== '5') {
      offset = dataStart + padded;
      continue;
    }

    entries.push({
      type: typeFlag === '5' ? 'dir' : 'file',
      name: fullName,
      data: typeFlag === '5' ? null : tar.subarray(dataStart, dataEnd),
      size,
    });

    offset = dataStart + padded;
  }

  return entries;
}

function normalizeArchiveSegments(rawName) {
  if (typeof rawName !== 'string' || rawName === '') return null;
  if (rawName.includes('\u0000') || rawName.includes('\\')) return null;
  if (rawName.startsWith('/') || /^[A-Za-z]:/.test(rawName)) return null;
  const segments = rawName.split('/').filter((segment) => segment !== '' && segment !== '.');
  if (segments.length === 0) return null;
  for (const segment of segments) {
    if (segment === '..' || segment.length > 180) return null;
  }
  return segments;
}

/* Извлекает из архива файлы выбранной папки (или корня репозитория). */
function extractSkillEntries(tar, sourceDir) {
  const parsed = parseTar(tar);

  const prepared = [];
  for (const entry of parsed) {
    const segments = normalizeArchiveSegments(entry.name);
    if (!segments) continue;
    prepared.push({ ...entry, segments });
  }
  if (prepared.length === 0) throw userError('Архив с навыком пуст');

  /* GitHub упаковывает репозиторий в папку вида «repo-ветка-хеш». Отрезаем её,
     если она общая для всех записей архива. */
  const roots = new Set(prepared.map((entry) => entry.segments[0]));
  const stripRoot = roots.size === 1;
  const normalized = [];
  for (const entry of prepared) {
    const segments = stripRoot ? entry.segments.slice(1) : entry.segments;
    if (segments.length === 0) continue;
    normalized.push({ ...entry, segments });
  }

  const dirSegments = sourceDir ? sourceDir.split('/') : [];
  let selected = normalized;
  if (dirSegments.length > 0) {
    selected = normalized.filter((entry) => {
      if (entry.segments.length < dirSegments.length) return false;
      for (let index = 0; index < dirSegments.length; index += 1) {
        if (entry.segments[index] !== dirSegments[index]) return false;
      }
      return true;
    });
    if (selected.length === 0) {
      throw userError(
        `В репозитории не найдена папка «${sourceDir}». Возможно, структура репозитория изменилась.`,
      );
    }
  }

  const files = [];
  let totalBytes = 0;

  for (const entry of selected) {
    const relative = entry.segments.slice(dirSegments.length);
    if (relative.length === 0) continue;
    if (entry.type === 'link') {
      throw userError(
        'В папке навыка есть символические ссылки — установка такого навыка небезопасна.',
      );
    }
    for (const segment of relative) {
      if (!SEGMENT_RE.test(segment)) {
        throw userError(`Недопустимое имя файла в архиве: ${segment.slice(0, 60)}`);
      }
      if (
        IS_WINDOWS &&
        (WINDOWS_RESERVED_RE.test(segment) || segment.endsWith('.') || segment.endsWith(' '))
      ) {
        throw userError(`Недопустимое имя файла для Windows: ${segment.slice(0, 60)}`);
      }
    }
    if (entry.type === 'dir') continue;
    if (entry.size > MAX_SKILL_BYTES) throw userError('Файл навыка слишком большой');
    totalBytes += entry.size;
    if (totalBytes > MAX_SKILL_BYTES) {
      throw userError('Навык слишком большой: суммарный размер файлов превышает 100 МБ');
    }
    if (files.length >= MAX_SKILL_FILES) throw userError('В навыке слишком много файлов');
    files.push({ relative, data: entry.data });
  }

  if (files.length === 0) throw userError('В выбранной папке нет файлов навыка');

  const hasSkillFile = files.some(
    (file) => file.relative.length === 1 && file.relative[0].toLowerCase() === 'skill.md',
  );
  if (!hasSkillFile) {
    throw userError(
      'В выбранной папке нет файла SKILL.md — похоже, это не навык формата Agent Skills.',
    );
  }

  return files;
}

/* Имя из frontmatter SKILL.md: по спецификации Agent Skills папка навыка
   должна совпадать с полем name, а не с именем каталога в репозитории. */
function parseFrontmatterName(markdown) {
  const normalized = markdown.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const nameLine = match[1].match(/^name:\s*(.+?)\s*$/m);
  if (!nameLine) return null;
  return nameLine[1].replace(/^['"]|['"]$/g, '').trim();
}

function resolveSkillFolderName(files, fallbackSlug) {
  const skillFile = files.find(
    (file) => file.relative.length === 1 && file.relative[0].toLowerCase() === 'skill.md',
  );
  if (!skillFile) return fallbackSlug;
  const frontmatterName = parseFrontmatterName(skillFile.data.toString('utf8'));
  const candidate = frontmatterName ? frontmatterName.toLowerCase() : '';
  return candidate && SLUG_RE.test(candidate) ? candidate : fallbackSlug;
}

async function installSkill({ target, homeDir }, spec, hooks) {
  void homeDir;
  hooks.progress('download');
  const archive = await downloadSkillArchive(spec.source.owner, spec.source.repo, spec.source.ref);

  hooks.progress('unpack');
  let tar;
  try {
    tar = zlib.gunzipSync(archive, { maxOutputLength: MAX_UNPACKED_BYTES });
  } catch (error) {
    if (error && /buffer|length|too large/i.test(String(error.message || error.code || ''))) {
      throw userError('Архив с навыком слишком большой после распаковки');
    }
    throw userError('Не удалось распаковать архив с навыком — возможно, он повреждён');
  }
  const files = extractSkillEntries(tar, spec.source.dir);
  const folderName = resolveSkillFolderName(files, spec.slug);

  hooks.progress('write');
  const stagingRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'skillport-skill-'));
  const stagingSkill = path.join(stagingRoot, 'skill');
  const skillsDir = target.skillsDir;
  const destination = path.join(skillsDir, folderName);
  let backupDir = null;

  try {
    const stagingResolved = path.resolve(stagingSkill);
    await fsp.mkdir(stagingSkill, { recursive: true });

    for (const file of files) {
      const filePath = path.resolve(stagingSkill, ...file.relative);
      if (filePath !== stagingResolved && !filePath.startsWith(stagingResolved + path.sep)) {
        throw userError('Архив содержит недопустимый путь к файлу');
      }
      await fsp.mkdir(path.dirname(filePath), { recursive: true });
      await fsp.writeFile(filePath, file.data);
    }

    const stagedNames = await fsp.readdir(stagingSkill);
    if (!stagedNames.some((name) => name.toLowerCase() === 'skill.md')) {
      throw userError('После распаковки не найден файл SKILL.md');
    }

    await fsp.mkdir(skillsDir, { recursive: true });
    const resolvedSkillsDir = path.resolve(skillsDir);
    if (path.dirname(path.resolve(destination)) !== resolvedSkillsDir) {
      throw userError('Некорректная папка для установки навыка');
    }

    if (fs.existsSync(destination)) {
      backupDir = path.join(skillsDir, `.${folderName}.skillport-backup-${timestampForFile()}`);
      try {
        await fsp.rename(destination, backupDir);
      } catch (error) {
        if (error && error.code === 'EXDEV') {
          await fsp.cp(destination, backupDir, { recursive: true });
          await fsp.rm(destination, { recursive: true, force: true });
        } else {
          throw userError('Не удалось обновить папку навыка: возможно, файлы открыты в другой программе');
        }
      }
    }

    try {
      await fsp.rename(stagingSkill, destination);
    } catch (error) {
      if (error && error.code === 'EXDEV') {
        await fsp.cp(stagingSkill, destination, { recursive: true });
      } else {
        throw error;
      }
    }

    if (backupDir) {
      await fsp.rm(backupDir, { recursive: true, force: true }).catch(() => undefined);
      backupDir = null;
    }

    return { path: destination, slug: folderName };
  } catch (error) {
    if (backupDir && fs.existsSync(backupDir) && !fs.existsSync(destination)) {
      await fsp.rename(backupDir, destination).catch(() => undefined);
    }
    if (error instanceof Error && /^(Не удалось|Архив|После|Некорректн|Не найдено|В архиве)/.test(error.message)) {
      throw error;
    }
    throw userError(`Не удалось записать навык в папку агента: ${error.message || 'ошибка файловой системы'}`);
  } finally {
    await fsp.rm(stagingRoot, { recursive: true, force: true }).catch(() => undefined);
  }
}

async function uninstallSkill({ target }, spec, record) {
  const skillsDir = path.resolve(target.skillsDir);
  const recordedPath = record && typeof record.path === 'string' && record.path ? record.path : null;
  const destination = recordedPath
    ? path.resolve(recordedPath)
    : path.resolve(skillsDir, spec.slug);
  if (path.dirname(destination) !== skillsDir || destination === skillsDir) {
    throw userError('Установленная папка находится вне каталога навыков агента — удаление отменено');
  }
  try {
    if (fs.existsSync(destination)) {
      await fsp.rm(destination, { recursive: true, force: true });
    }
  } catch (error) {
    throw userError(
      `Не удалось удалить папку навыка: ${error.message || 'ошибка файловой системы'}`,
    );
  }
}

/* -------------------------------------------------------------------------- */
/*  Конфигурационные файлы                                                    */
/* -------------------------------------------------------------------------- */

/** Убирает комментарии и висячие запятые из JSONC (opencode.jsonc). */
function parseJsonc(text) {
  let output = '';
  let inString = false;
  let escaped = false;
  let index = 0;

  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];

    if (inString) {
      output += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      index += 1;
      continue;
    }

    if (char === '"') {
      inString = true;
      output += char;
      index += 1;
      continue;
    }
    if (char === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') index += 1;
      continue;
    }
    if (char === '/' && next === '*') {
      index += 2;
      while (index < text.length && !(text[index] === '*' && text[index + 1] === '/')) index += 1;
      index += 2;
      continue;
    }
    output += char;
    index += 1;
  }

  /* Удаляем висячие запятые перед закрывающими скобками вне строк. */
  let cleaned = '';
  inString = false;
  escaped = false;
  for (let cursor = 0; cursor < output.length; cursor += 1) {
    const char = output[cursor];
    if (inString) {
      cleaned += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      cleaned += char;
      continue;
    }
    if (char === ',') {
      let lookahead = cursor + 1;
      while (lookahead < output.length && /\s/.test(output[lookahead])) lookahead += 1;
      const nextChar = output[lookahead];
      if (nextChar === '}' || nextChar === ']') continue;
    }
    cleaned += char;
  }
  return JSON.parse(cleaned);
}

async function readConfigObject(file) {
  let text;
  try {
    text = await fsp.readFile(file, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') return { data: {}, exists: false };
    throw userError(`Не удалось прочитать ${path.basename(file)}: ${error.message || 'ошибка доступа'}`);
  }
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  if (!withoutBom.trim()) return { data: {}, exists: true };

  let data;
  try {
    data = JSON.parse(withoutBom);
  } catch {
    /* Конфигурация OpenCode может содержать комментарии и висячие запятые
       даже в файле opencode.json — пробуем разобрать как JSONC. */
    try {
      data = parseJsonc(withoutBom);
    } catch {
      throw userError(
        `Не удалось разобрать ${path.basename(file)}: файл повреждён. Исправьте его вручную и повторите.`,
      );
    }
  }
  if (!isPlainObject(data)) {
    throw userError(`Файл ${path.basename(file)} должен содержать JSON-объект`);
  }
  return { data, exists: true };
}

async function writeConfigText(file, content) {
  await fsp.mkdir(path.dirname(file), { recursive: true });

  if (isFile(file)) {
    try {
      const existing = await fsp.readFile(file, 'utf8');
      await fsp.writeFile(`${file}${BACKUP_SUFFIX}`, existing, 'utf8');
    } catch (error) {
      throw userError(
        `Не удалось создать резервную копию ${path.basename(file)}: ${error.message || 'ошибка доступа'}`,
      );
    }
  }

  const temporary = `${file}.skillport-${process.pid}-${Date.now()}.tmp`;
  try {
    await fsp.writeFile(temporary, content, 'utf8');
    try {
      await fsp.rename(temporary, file);
    } catch (renameError) {
      /* На Windows переименование поверх открытого файла может не сработать —
         пробуем записать напрямую. */
      try {
        await fsp.writeFile(file, content, 'utf8');
      } catch {
        throw renameError;
      } finally {
        await fsp.rm(temporary, { force: true }).catch(() => undefined);
      }
    }
  } catch (error) {
    await fsp.rm(temporary, { force: true }).catch(() => undefined);
    throw userError(
      `Не удалось записать ${path.basename(file)}: ${error.message || 'ошибка доступа'}`,
    );
  }
}

/* -------------------------------------------------------------------------- */
/*  MCP-серверы                                                               */
/* -------------------------------------------------------------------------- */

function buildMcpLaunch(spec, values) {
  const env = {};
  const fieldArgs = [];
  const provided = isPlainObject(values) ? values : {};

  for (const field of spec.fields || []) {
    const raw = typeof provided[field.key] === 'string' ? provided[field.key] : '';
    let value = raw.replace(/[\r\n]+/g, ' ').trim();
    if (!value && field.defaultValue) value = field.defaultValue;

    if (!value) {
      if (field.required) {
        const title =
          field.label && field.label !== field.key
            ? `«${field.label}» (${field.key})`
            : `«${field.key}»`;
        throw userError(`Заполните обязательное поле ${title}`);
      }
      continue;
    }
    if (value.length > MAX_FIELD_VALUE) {
      throw userError(`Слишком длинное значение поля «${field.label}»`);
    }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) {
      throw userError(`Поле «${field.label}» содержит недопустимые символы`);
    }

    if (field.target === 'env') {
      env[field.key] = value;
    } else if (field.flag) {
      fieldArgs.push(`${field.flag}${value}`);
    } else {
      fieldArgs.push(value);
    }
  }

  const home = os.homedir();
  const baseArgs = (spec.args || []).map((arg) => arg.replaceAll('{home}', home));
  const packageArgs = [...baseArgs, ...fieldArgs];

  /* На Windows npx — это npx.cmd: напрямую такой файл не запускается без
     оболочки, поэтому запускаем через «cmd /c npx», как рекомендуют MCP-серверы. */
  if (spec.runner === 'uvx') {
    return { command: 'uvx', args: [spec.package, ...packageArgs], env };
  }
  if (IS_WINDOWS) {
    return { command: 'cmd', args: ['/c', 'npx', '-y', spec.package, ...packageArgs], env };
  }
  return { command: 'npx', args: ['-y', spec.package, ...packageArgs], env };
}

function buildMcpEntry(targetId, launch, isOpenCodeV2 = false) {
  const hasEnv = Object.keys(launch.env).length > 0;
  const envPart = hasEnv ? { env: launch.env } : {};

  switch (targetId) {
    case 'opencode':
      /* OpenCode: command — единый массив «исполняемый файл + аргументы».
         В старом формате (серверы прямо в mcp) есть поле enabled, в новом
         (mcp.servers) его нет — отключение задаётся полем disabled. */
      return {
        type: 'local',
        command: [launch.command, ...launch.args],
        ...(isOpenCodeV2 ? {} : { enabled: true }),
        ...(hasEnv ? { environment: launch.env } : {}),
      };
    case 'copilot':
      return {
        type: 'local',
        command: launch.command,
        args: launch.args,
        ...envPart,
        tools: ['*'],
      };
    case 'cline':
      return {
        command: launch.command,
        args: launch.args,
        ...envPart,
        disabled: false,
        autoApprove: [],
      };
    case 'gemini':
    case 'qwen':
      return {
        command: launch.command,
        args: launch.args,
        ...envPart,
        timeout: 30000,
      };
    default:
      /* Claude Code, Cursor, Antigravity — стандартный формат MCP. */
      return {
        command: launch.command,
        args: launch.args,
        ...envPart,
      };
  }
}

function resolveJsonContainer(data, targetId, forWrite) {
  if (targetId === 'opencode') {
    if (data.mcp === undefined) {
      if (!forWrite) return { container: null, isOpenCodeV2: false };
      data.mcp = {};
    }
    if (!isPlainObject(data.mcp)) {
      throw userError('Раздел "mcp" в opencode.json имеет неожиданный формат — ожидался объект');
    }
    if (isPlainObject(data.mcp.servers)) {
      return { container: data.mcp.servers, isOpenCodeV2: true };
    }
    return { container: data.mcp, isOpenCodeV2: false };
  }

  if (data.mcpServers === undefined) {
    if (!forWrite) return { container: null, isOpenCodeV2: false };
    data.mcpServers = {};
  }
  if (!isPlainObject(data.mcpServers)) {
    throw userError('Раздел "mcpServers" в конфигурации имеет неожиданный формат — ожидался объект');
  }
  return { container: data.mcpServers, isOpenCodeV2: false };
}

async function installMcpJson({ target }, spec, launch) {
  const file = target.mcpConfigPath;
  const { data } = await readConfigObject(file);
  const { container, isOpenCodeV2 } = resolveJsonContainer(data, target.id, true);
  if (!isPlainObject(container)) {
    throw userError('Не удалось подготовить раздел MCP в конфигурации агента');
  }
  container[spec.slug] = buildMcpEntry(target.id, launch, isOpenCodeV2);
  if (target.id === 'opencode' && data.$schema === undefined) {
    data.$schema = 'https://opencode.ai/config.json';
  }
  await writeConfigText(file, `${JSON.stringify(data, null, 2)}\n`);
  return file;
}

async function uninstallMcpJson({ target }, spec) {
  const file = target.mcpConfigPath;
  if (!isFile(file)) return;
  const { data } = await readConfigObject(file);
  const { container } = resolveJsonContainer(data, target.id, false);
  if (!container || !(spec.slug in container)) return;
  delete container[spec.slug];
  await writeConfigText(file, `${JSON.stringify(data, null, 2)}\n`);
}

/* ------------------------------ Codex (TOML) ------------------------------ */

/* JSON-строка — валидная TOML basic string (экранирует \\, \", \n и т. п.). */
function tomlString(value) {
  return JSON.stringify(String(value));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findTomlSection(text, slug) {
  const safeSlug = escapeRegExp(slug);
  const lines = text.split(/\r?\n/);
  const headerRe = new RegExp(
    `^[ \\t]*\\[[ \\t]*mcp_servers\\.(?:"${safeSlug}"|'${safeSlug}'|${safeSlug})[ \\t]*\\][ \\t]*(?:#.*)?$`,
  );
  const startIndex = lines.findIndex((line) => headerRe.test(line));
  if (startIndex === -1) return null;
  let endIndex = lines.length;
  for (let index = startIndex + 1; index < lines.length; index += 1) {
    if (/^\s*\[/.test(lines[index])) {
      endIndex = index;
      break;
    }
  }
  return { lines, startIndex, endIndex };
}

/* Убирает и управляемый блок Skillport, и неуправляемую секцию с тем же
   именем (чтобы при записи не появилось дублей ключей TOML). */
function removeCodexMcp(text, slug) {
  const safeSlug = escapeRegExp(slug);
  const blockRe = new RegExp(
    `(?:^|\\r?\\n)# >>> skillport:${safeSlug}\\r?\\n[\\s\\S]*?# <<< skillport:${safeSlug}[ \\t]*(?=\\r?\\n|$)`,
    'g',
  );
  let current = text.replace(blockRe, '');
  const section = findTomlSection(current, slug);
  if (section) {
    const { lines, startIndex, endIndex } = section;
    lines.splice(startIndex, endIndex - startIndex);
    current = lines.join('\n');
  }
  return current;
}

function buildCodexMcpBlock(slug, launch) {
  const lines = [`# >>> skillport:${slug}`, `[mcp_servers.${slug}]`];
  lines.push(`command = ${tomlString(launch.command)}`);
  lines.push(`args = [${launch.args.map(tomlString).join(', ')}]`);
  const envKeys = Object.keys(launch.env);
  if (envKeys.length > 0) {
    const pairs = envKeys.map((key) => `${tomlString(key)} = ${tomlString(launch.env[key])}`);
    lines.push(`env = { ${pairs.join(', ')} }`);
  }
  lines.push(`# <<< skillport:${slug}`);
  return lines.join('\n');
}

function normalizeTomlText(text) {
  return text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

async function readTextFile(file) {
  try {
    return await fsp.readFile(file, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw userError(`Не удалось прочитать ${path.basename(file)}: ${error.message || 'ошибка доступа'}`);
  }
}

/* Codex config.toml правим текстово: сохраняем комментарии и форматирование
   остальных секций, а свою секцию оборачиваем в маркеры Skillport. */
async function installMcpToml({ target }, spec, launch) {
  const file = target.mcpConfigPath;
  const raw = await readTextFile(file);
  const before = normalizeTomlText(raw || '');
  const block = buildCodexMcpBlock(spec.slug, launch);
  const cleaned = removeCodexMcp(before, spec.slug)
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '');
  const next = `${cleaned.trimEnd()}${cleaned.trim() ? '\n\n' : ''}${block}\n`;
  if (raw !== null && before === next) return file;
  await writeConfigText(file, next);
  return file;
}

async function uninstallMcpToml({ target }, spec) {
  const file = target.mcpConfigPath;
  const raw = await readTextFile(file);
  if (raw === null) return;
  const before = normalizeTomlText(raw);
  const next = removeCodexMcp(before, spec.slug)
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '');
  const normalized = next.trim() ? `${next.trimEnd()}\n` : '';
  if (normalized === before) return;
  await writeConfigText(file, normalized);
}

async function installMcp({ target, homeDir }, spec, values, hooks) {
  if (!target.capabilities.mcp) {
    throw userError(`${target.name}: установка MCP-серверов не поддерживается`);
  }
  void homeDir;
  const launch = buildMcpLaunch(spec, values);
  hooks.progress('write');
  if (target.id === 'codex') return installMcpToml({ target }, spec, launch);
  const file = await installMcpJson({ target }, spec, launch);
  return file;
}

async function uninstallMcp({ target }, spec) {
  if (target.id === 'codex') {
    await uninstallMcpToml({ target }, spec);
    return;
  }
  await uninstallMcpJson({ target }, spec);
}

/* -------------------------------------------------------------------------- */
/*  Плагины OpenCode                                                          */
/* -------------------------------------------------------------------------- */

/* Имя npm-пакета без тега версии: «foo@1.2.3» и «@scope/foo@latest» → без @…. */
function normalizeNpmName(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('@')) {
    const slash = trimmed.indexOf('/');
    if (slash === -1) return trimmed;
    const at = trimmed.indexOf('@', slash);
    return at === -1 ? trimmed : trimmed.slice(0, at);
  }
  const at = trimmed.indexOf('@');
  return at === -1 ? trimmed : trimmed.slice(0, at);
}

/* Запись плагина в opencode.json: строка, [пакет, опции] или { package }. */
function pluginEntryName(entry) {
  if (typeof entry === 'string') return normalizeNpmName(entry);
  if (Array.isArray(entry) && typeof entry[0] === 'string') return normalizeNpmName(entry[0]);
  if (isPlainObject(entry) && typeof entry.package === 'string') return normalizeNpmName(entry.package);
  return null;
}

const PLUGIN_KEYS = ['plugins', 'plugin'];

async function installPlugin({ target }, spec, hooks) {
  if (!target.capabilities.plugins || target.id !== 'opencode') {
    throw userError('Плагины OpenCode можно установить только в OpenCode. Смените цель установки.');
  }
  const file = target.mcpConfigPath;
  const { data } = await readConfigObject(file);

  for (const key of PLUGIN_KEYS) {
    if (data[key] !== undefined && !Array.isArray(data[key])) {
      throw userError(`Поле "${key}" в opencode.json должно быть массивом`);
    }
  }

  const key = Array.isArray(data.plugins) ? 'plugins' : Array.isArray(data.plugin) ? 'plugin' : 'plugins';
  const entries = Array.isArray(data[key]) ? data[key] : [];
  const wanted = normalizeNpmName(spec.package);
  const already = entries.some((entry) => pluginEntryName(entry) === wanted);

  hooks.progress('write');
  if (already) return file;

  entries.push(spec.package);
  data[key] = entries;
  await writeConfigText(file, `${JSON.stringify(data, null, 2)}\n`);
  return file;
}

async function uninstallPlugin({ target }, spec) {
  if (target.id !== 'opencode') return;
  const file = target.mcpConfigPath;
  if (!isFile(file)) return;
  const { data } = await readConfigObject(file);
  const wanted = normalizeNpmName(spec.package);
  let changed = false;

  for (const key of PLUGIN_KEYS) {
    if (!Array.isArray(data[key])) continue;
    const next = data[key].filter((entry) => pluginEntryName(entry) !== wanted);
    if (next.length !== data[key].length) {
      data[key] = next;
      changed = true;
    }
  }
  if (!changed) return;

  await writeConfigText(file, `${JSON.stringify(data, null, 2)}\n`);
}

/* -------------------------------------------------------------------------- */
/*  Диагностика установленного                                                */
/* -------------------------------------------------------------------------- */

/* Проверяем только файлы на диске: есть ли папка навыка с SKILL.md, осталась
   ли запись MCP-сервера или плагина в конфигурации агента. Каталог для этого
   не нужен — достаточно записи об установке из skillport.json. */

function skillDiagnosticFolder(target, record) {
  if (typeof record.path === 'string' && record.path.trim()) return record.path;
  if (typeof record.slug === 'string' && record.slug.trim()) {
    return path.join(target.skillsDir, record.slug.trim());
  }
  return null;
}

async function diagnoseSkillRecord(target, record) {
  const problems = [];
  const folder = skillDiagnosticFolder(target, record);
  if (!folder) {
    problems.push('Не указан путь к папке навыка');
  } else if (!isDirectory(folder)) {
    problems.push(`Папка навыка не найдена: ${folder}`);
  } else if (!isFile(path.join(folder, 'SKILL.md'))) {
    problems.push(`В папке навыка нет файла SKILL.md: ${folder}`);
  }
  return problems;
}

async function diagnoseMcpRecord(target, record) {
  const problems = [];
  const slug = typeof record.slug === 'string' ? record.slug.trim() : '';
  if (!slug) return ['Не указан ключ MCP-сервера'];
  const file = target.mcpConfigPath;

  if (target.id === 'codex') {
    const raw = await readTextFile(file);
    if (raw === null) {
      problems.push(`Файл конфигурации не найден: ${file}`);
    } else if (!findTomlSection(normalizeTomlText(raw), slug)) {
      problems.push(`Секция [mcp_servers.${slug}] не найдена в ${path.basename(file)}`);
    }
    return problems;
  }

  try {
    const { data, exists } = await readConfigObject(file);
    if (!exists) {
      problems.push(`Файл конфигурации не найден: ${file}`);
      return problems;
    }
    const { container } = resolveJsonContainer(data, target.id, false);
    if (!container || !(slug in container)) {
      problems.push(`Запись «${slug}» не найдена в ${path.basename(file)}`);
    }
  } catch (error) {
    problems.push(
      (error && error.message) || `Не удалось проверить ${path.basename(file)}`,
    );
  }
  return problems;
}

async function diagnosePluginRecord(target, record) {
  const problems = [];
  const file = target.mcpConfigPath;
  const wanted = normalizeNpmName(record.slug || '');
  if (!wanted) return ['Не указано имя npm-пакета плагина'];

  try {
    const { data, exists } = await readConfigObject(file);
    if (!exists) {
      problems.push(`Файл конфигурации не найден: ${file}`);
      return problems;
    }
    let found = false;
    for (const key of PLUGIN_KEYS) {
      if (!Array.isArray(data[key])) continue;
      if (data[key].some((entry) => pluginEntryName(entry) === wanted)) {
        found = true;
        break;
      }
    }
    if (!found) {
      problems.push(`Плагин «${record.slug}» не найден в списке plugins файла ${path.basename(file)}`);
    }
  } catch (error) {
    problems.push(
      (error && error.message) || `Не удалось проверить ${path.basename(file)}`,
    );
  }
  return problems;
}

async function diagnoseInstalled(installed, targets) {
  const targetById = new Map((targets || []).map((target) => [target.id, target]));
  const entries = [];

  for (const [targetId, bucket] of Object.entries(installed || {})) {
    if (!bucket || typeof bucket !== 'object') continue;
    const target = targetById.get(targetId) || null;
    for (const record of Object.values(bucket)) {
      if (!record || typeof record !== 'object') continue;
      let problems;
      if (!target) {
        problems = [`Агент «${targetId}» не найден в реестре — проверить установку нельзя`];
      } else if (record.kind === 'skill') {
        problems = await diagnoseSkillRecord(target, record);
      } else if (record.kind === 'mcp') {
        problems = await diagnoseMcpRecord(target, record);
      } else if (record.kind === 'plugin') {
        problems = await diagnosePluginRecord(target, record);
      } else {
        problems = ['Неизвестный тип расширения'];
      }
      entries.push({
        itemId: typeof record.itemId === 'string' ? record.itemId : '',
        targetId,
        kind: record.kind || 'skill',
        name: typeof record.name === 'string' && record.name ? record.name : String(record.itemId || ''),
        status: problems.length > 0 ? 'error' : 'ok',
        problems,
      });
    }
  }

  const summary = { total: entries.length, ok: 0, warning: 0, error: 0 };
  for (const entry of entries) {
    if (entry.status === 'error') summary.error += 1;
    else summary.ok += 1;
  }
  return { entries, summary };
}

const SKILL_BACKUP_RE = /^\..+\.skillport-backup-\d{8}-\d{6}$/;

/* Резервные копии, которые установщик оставляет рядом с файлами агентов:
   <конфиг>.skillport-backup и временные папки навыков при прерванном обновлении. */
async function scanBackups(targets) {
  const backups = [];
  for (const target of targets || []) {
    if (target.mcpConfigPath) {
      const configBackup = `${target.mcpConfigPath}${BACKUP_SUFFIX}`;
      if (isFile(configBackup)) {
        let stat = null;
        try {
          stat = await fsp.stat(configBackup);
        } catch {
          stat = null;
        }
        backups.push({
          kind: 'config',
          targetId: target.id,
          targetName: target.name,
          path: configBackup,
          modifiedAt: stat ? stat.mtime.toISOString() : null,
          size: stat ? stat.size : 0,
        });
      }
    }

    if (!target.skillsDir || !isDirectory(target.skillsDir)) continue;
    let entries = [];
    try {
      entries = await fsp.readdir(target.skillsDir, { withFileTypes: true });
    } catch {
      entries = [];
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || !SKILL_BACKUP_RE.test(entry.name)) continue;
      const fullPath = path.join(target.skillsDir, entry.name);
      let stat = null;
      try {
        stat = await fsp.stat(fullPath);
      } catch {
        stat = null;
      }
      backups.push({
        kind: 'skill',
        targetId: target.id,
        targetName: target.name,
        path: fullPath,
        modifiedAt: stat ? stat.mtime.toISOString() : null,
        size: 0,
      });
    }
  }
  return backups;
}

/* -------------------------------------------------------------------------- */
/*  Публичный API                                                             */
/* -------------------------------------------------------------------------- */

function noopProgress() {}

async function installItem({ kind, targetId, spec, values, onProgress }) {
  const safeSpec = sanitizeSpec(kind, spec);
  const { target, homeDir } = resolveTarget(targetId);
  const hooks = { progress: typeof onProgress === 'function' ? onProgress : noopProgress };

  if (safeSpec.kind === 'skill') {
    return installSkill({ target, homeDir }, safeSpec, hooks);
  }
  if (safeSpec.kind === 'mcp') {
    const pathToConfig = await installMcp({ target, homeDir }, safeSpec, values, hooks);
    return { path: pathToConfig, slug: safeSpec.slug };
  }
  if (safeSpec.kind === 'plugin') {
    const pathToConfig = await installPlugin({ target }, safeSpec, hooks);
    return { path: pathToConfig, slug: safeSpec.package };
  }
  throw userError('Неизвестный тип расширения');
}

async function uninstallItem({ kind, targetId, spec, record }) {
  const safeSpec = sanitizeSpec(kind, spec);
  const { target } = resolveTarget(targetId);

  if (safeSpec.kind === 'skill') {
    await uninstallSkill({ target }, safeSpec, record);
    return;
  }
  if (safeSpec.kind === 'mcp') {
    await uninstallMcp({ target }, safeSpec);
    return;
  }
  if (safeSpec.kind === 'plugin') {
    await uninstallPlugin({ target }, safeSpec);
    return;
  }
  throw userError('Неизвестный тип расширения');
}

module.exports = {
  installItem,
  uninstallItem,
  checkTools,
  sanitizeSpec,
  fetchSkillPreview,
  diagnoseInstalled,
  scanBackups,
};
