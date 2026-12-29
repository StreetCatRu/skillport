'use strict';

/**
 * Удалённый каталог Skillport: загрузка, строгая проверка и кэширование
 * снимка каталога, опубликованного отдельно от релиза приложения.
 *
 * Формат снимка (schema 1) собирается scripts/export-catalog.mjs и публикуется
 * в ветку `catalog` (catalog.json). Приложение и CLI забирают его по HTTPS,
 * проверяют целиком и только после этого подменяют встроенный каталог.
 * Любая ошибка проверки означает отказ от снимка: приложение продолжает
 * работать со встроенным каталогом или прошлым удачным кэшем.
 */

const fs = require('node:fs');
const path = require('node:path');
const { sanitizeSpec } = require('./installer.cjs');
const { TARGET_IDS } = require('./targets.cjs');

const SCHEMA_VERSION = 1;
const DEFAULT_CATALOG_URL =
  'https://raw.githubusercontent.com/StreetCatRu/skillport/catalog/catalog.json';
const CACHE_FILE_NAME = 'catalog-cache.json';
const MAX_CATALOG_BYTES = 8 * 1024 * 1024;
const MAX_ITEMS = 2000;
const MAX_BUNDLES = 100;
const FETCH_TIMEOUT_MS = 15000;

const ITEM_ID_RE = /^[a-z0-9][a-z0-9-]{1,80}$/;
const KINDS = new Set(['skill', 'mcp', 'plugin']);
const CATEGORIES = new Set([
  'design',
  'docs',
  'media',
  'dev',
  'web',
  'data',
  'search',
  'devops',
  'integrations',
  'productivity',
  'meta',
]);
const TOOLS = new Set(['npx', 'uvx', 'git', 'bun']);
const SOURCE_TYPES = new Set(['github', 'url', 'local']);
const BUNDLE_TONES = new Set(['lime', 'aqua', 'iris', 'amber']);
const BUNDLE_ICONS = new Set([
  'rocket',
  'palette',
  'server',
  'shield',
  'sparkles',
  'terminal',
  'file',
  'search',
  'layers',
]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/* -------------------------------------------------------------------------- */
/*  Настройки из окружения                                                    */
/* -------------------------------------------------------------------------- */

function isDisabledFlag(value) {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

/** Адрес снимка каталога. Можно переопределить через SKILLPORT_CATALOG_URL. */
function resolveCatalogUrl(env = process.env) {
  const raw = typeof env.SKILLPORT_CATALOG_URL === 'string' ? env.SKILLPORT_CATALOG_URL.trim() : '';
  const candidate = raw || DEFAULT_CATALOG_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return DEFAULT_CATALOG_URL;
    return parsed.toString();
  } catch {
    return DEFAULT_CATALOG_URL;
  }
}

function isCatalogEnabled(env = process.env) {
  return !isDisabledFlag(env.SKILLPORT_CATALOG_DISABLED);
}

/* -------------------------------------------------------------------------- */
/*  Проверка снимка                                                           */
/* -------------------------------------------------------------------------- */

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanTextList(value, maxItems, maxLength) {
  if (!Array.isArray(value)) return [];
  const result = [];
  const seen = new Set();
  for (const entry of value) {
    if (result.length >= maxItems) break;
    const text = cleanText(entry, maxLength);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    result.push(text);
  }
  return result;
}

function cleanHttpUrl(value, maxLength = 500) {
  const text = cleanText(value, maxLength);
  if (!text) return null;
  try {
    const parsed = new URL(text);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeDependencies(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const entry of value) {
    if (result.length >= 20 || !isPlainObject(entry)) continue;
    const label = cleanText(entry.label, 160);
    if (!label) continue;
    const dependency = { label, kind: entry.kind === 'extension' ? 'extension' : 'runtime' };
    if (dependency.kind === 'extension' && typeof entry.itemId === 'string' && ITEM_ID_RE.test(entry.itemId)) {
      dependency.itemId = entry.itemId;
    }
    result.push(dependency);
  }
  return result;
}

function sanitizeRemoteItem(raw) {
  if (!isPlainObject(raw)) throw new Error('запись каталога не является объектом');
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!ITEM_ID_RE.test(id)) {
    throw new Error(`некорректный идентификатор «${String(raw.id).slice(0, 40)}»`);
  }
  if (!KINDS.has(raw.kind)) throw new Error(`${id}: неизвестный тип расширения`);
  if (!CATEGORIES.has(raw.category)) throw new Error(`${id}: неизвестная категория`);

  const name = cleanText(raw.name, 120);
  const tagline = cleanText(raw.tagline, 240);
  const description = cleanText(raw.description, 2400);
  if (!name || !tagline || !description) {
    throw new Error(`${id}: не заполнены название, слоган или описание`);
  }

  let install;
  try {
    install = sanitizeSpec(raw.kind, raw.install);
  } catch (error) {
    throw new Error(`${id}: ${error && error.message ? error.message : 'некорректное описание установки'}`);
  }
  if (install.kind === 'skill') {
    const { owner, repo, ref, dir } = install.source;
    const suffix = dir ? `/${dir}` : '';
    install.source.url = `https://github.com/${owner}/${repo}/tree/${ref}${suffix}`;
  }

  const item = {
    id,
    kind: raw.kind,
    category: raw.category,
    name,
    tagline,
    description,
    whatYouGet: cleanTextList(raw.whatYouGet, 12, 320),
    author: cleanText(raw.author, 80) || 'Skillport',
    version: cleanText(raw.version, 40) || '1.0.0',
    tags: cleanTextList(raw.tags, 12, 40),
    install,
    requires: Array.isArray(raw.requires)
      ? [...new Set(raw.requires.filter((tool) => TOOLS.has(tool)))]
      : [],
    verified: raw.verified === true,
    popularity: Number.isFinite(raw.popularity)
      ? Math.min(Math.max(Math.round(raw.popularity), 0), 1e9)
      : 0,
  };

  if (Array.isArray(raw.compatibility)) {
    const compatibility = [...new Set(raw.compatibility.filter((target) => TARGET_IDS.has(target)))];
    if (compatibility.length > 0) item.compatibility = compatibility;
  }

  const homepage = cleanHttpUrl(raw.homepage);
  if (homepage) item.homepage = homepage;

  if (isPlainObject(raw.source)) {
    const url = cleanHttpUrl(raw.source.url);
    if (url) {
      item.source = {
        type: SOURCE_TYPES.has(raw.source.type) ? raw.source.type : 'url',
        url,
      };
    }
  }

  const license = cleanText(raw.license, 40);
  if (license) item.license = license;

  if (typeof raw.updatedAt === 'string' && DATE_RE.test(raw.updatedAt)) {
    item.updatedAt = raw.updatedAt;
  }

  const dependencies = sanitizeDependencies(raw.dependencies);
  if (dependencies.length > 0) item.dependencies = dependencies;

  return item;
}

function sanitizeLocalizedEntry(raw) {
  if (!isPlainObject(raw)) return null;
  const name = cleanText(raw.name, 120);
  const tagline = cleanText(raw.tagline, 240);
  const description = cleanText(raw.description, 2400);
  if (!name || !tagline || !description) return null;
  const entry = {
    name,
    tagline,
    description,
    whatYouGet: cleanTextList(raw.whatYouGet, 12, 320),
    tags: cleanTextList(raw.tags, 12, 40),
  };
  if (isPlainObject(raw.fields)) {
    const fields = {};
    for (const [key, value] of Object.entries(raw.fields).slice(0, 20)) {
      if (!/^[A-Za-z0-9_.-]{1,64}$/.test(key) || !isPlainObject(value)) continue;
      const label = cleanText(value.label, 120);
      if (!label) continue;
      fields[key] = { label, help: cleanText(value.help, 400) };
    }
    if (Object.keys(fields).length > 0) entry.fields = fields;
  }
  if (Array.isArray(raw.dependencies)) {
    const dependencies = raw.dependencies
      .map((value) => cleanText(value, 160))
      .filter(Boolean)
      .slice(0, 20);
    if (dependencies.length > 0) entry.dependencies = dependencies;
  }
  return entry;
}

function sanitizeLocaleMap(raw) {
  const result = {};
  if (!isPlainObject(raw)) return result;
  for (const locale of ['en', 'zh']) {
    const table = raw[locale];
    if (!isPlainObject(table)) continue;
    const entries = {};
    for (const [id, value] of Object.entries(table)) {
      if (!ITEM_ID_RE.test(id)) continue;
      const entry = sanitizeLocalizedEntry(value);
      if (entry) entries[id] = entry;
    }
    result[locale] = entries;
  }
  return result;
}

function sanitizeBundle(raw, itemIds) {
  if (!isPlainObject(raw)) throw new Error('набор не является объектом');
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!ITEM_ID_RE.test(id)) {
    throw new Error(`некорректный идентификатор набора «${String(raw.id).slice(0, 40)}»`);
  }
  const name = cleanText(raw.name, 120);
  const tagline = cleanText(raw.tagline, 240);
  const description = cleanText(raw.description, 1200);
  if (!name || !tagline || !description) {
    throw new Error(`${id}: не заполнены название, слоган или описание набора`);
  }
  if (!Array.isArray(raw.items)) throw new Error(`${id}: не указан состав набора`);
  const items = [];
  for (const entry of raw.items) {
    if (items.length >= 40) break;
    const itemId = typeof entry === 'string' ? entry.trim() : '';
    if (!itemIds.has(itemId)) throw new Error(`${id}: неизвестное расширение «${itemId}»`);
    if (!items.includes(itemId)) items.push(itemId);
  }
  if (items.length === 0) throw new Error(`${id}: набор пуст`);

  const bundle = {
    id,
    name,
    tagline,
    description,
    items,
    tone: BUNDLE_TONES.has(raw.tone) ? raw.tone : 'lime',
    icon: BUNDLE_ICONS.has(raw.icon) ? raw.icon : 'sparkles',
  };
  if (typeof raw.updatedAt === 'string' && DATE_RE.test(raw.updatedAt)) {
    bundle.updatedAt = raw.updatedAt;
  }
  return bundle;
}

function sanitizeBundleLocales(raw) {
  const result = {};
  if (!isPlainObject(raw)) return result;
  for (const locale of ['en', 'zh']) {
    const table = raw[locale];
    if (!isPlainObject(table)) continue;
    const entries = {};
    for (const [id, value] of Object.entries(table)) {
      if (!ITEM_ID_RE.test(id) || !isPlainObject(value)) continue;
      const name = cleanText(value.name, 120);
      const tagline = cleanText(value.tagline, 240);
      const description = cleanText(value.description, 1200);
      if (!name || !tagline || !description) continue;
      entries[id] = { name, tagline, description };
    }
    result[locale] = entries;
  }
  return result;
}

/**
 * Проверяет и нормализует снимок удалённого каталога.
 * Возвращает { ok: true, catalog } либо { ok: false, error } — без исключений.
 */
function validateRemoteCatalog(raw) {
  try {
    if (!isPlainObject(raw)) return { ok: false, error: 'снимок каталога не является объектом' };
    if (raw.schema !== SCHEMA_VERSION) {
      return { ok: false, error: `неподдерживаемая версия схемы каталога (${String(raw.schema)})` };
    }
    if (!Array.isArray(raw.items)) return { ok: false, error: 'в снимке нет списка расширений' };
    if (raw.items.length === 0 || raw.items.length > MAX_ITEMS) {
      return { ok: false, error: 'недопустимое число расширений в снимке' };
    }

    const items = [];
    const ids = new Set();
    for (const entry of raw.items) {
      const item = sanitizeRemoteItem(entry);
      if (ids.has(item.id)) return { ok: false, error: `повторяющийся идентификатор «${item.id}»` };
      ids.add(item.id);
      items.push(item);
    }

    let bundles = [];
    if (raw.bundles !== undefined) {
      if (!Array.isArray(raw.bundles) || raw.bundles.length > MAX_BUNDLES) {
        return { ok: false, error: 'недопустимый список наборов' };
      }
      const bundleIds = new Set();
      for (const entry of raw.bundles) {
        const bundle = sanitizeBundle(entry, ids);
        if (bundleIds.has(bundle.id)) {
          return { ok: false, error: `повторяющийся идентификатор набора «${bundle.id}»` };
        }
        bundleIds.add(bundle.id);
        bundles.push(bundle);
      }
    }

    const generatedAt = typeof raw.generatedAt === 'string' && !Number.isNaN(Date.parse(raw.generatedAt))
      ? raw.generatedAt
      : new Date().toISOString();

    const catalog = {
      schema: SCHEMA_VERSION,
      generatedAt,
      items,
      locales: sanitizeLocaleMap(raw.locales),
      bundles,
      bundleLocales: sanitizeBundleLocales(raw.bundleLocales),
    };
    return { ok: true, catalog };
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : 'повреждённый снимок каталога' };
  }
}

/* -------------------------------------------------------------------------- */
/*  Кэш в папке данных приложения                                             */
/* -------------------------------------------------------------------------- */

function getCacheFile(userDataDir) {
  return path.join(userDataDir, CACHE_FILE_NAME);
}

function readCacheFile(userDataDir) {
  try {
    const raw = fs.readFileSync(getCacheFile(userDataDir), 'utf8');
    if (raw.length > MAX_CATALOG_BYTES) return null;
    const stored = JSON.parse(raw);
    if (!isPlainObject(stored) || !isPlainObject(stored.catalog)) return null;
    return {
      url: typeof stored.url === 'string' ? stored.url : '',
      etag: typeof stored.etag === 'string' ? stored.etag : '',
      fetchedAt: typeof stored.fetchedAt === 'string' ? stored.fetchedAt : null,
      checkedAt: typeof stored.checkedAt === 'string' ? stored.checkedAt : null,
      catalog: stored.catalog,
    };
  } catch {
    return null;
  }
}

function writeCacheFile(userDataDir, cache) {
  const file = getCacheFile(userDataDir);
  const temporary = `${file}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(temporary, JSON.stringify(cache), 'utf8');
  try {
    fs.renameSync(temporary, file);
  } catch {
    /* На Windows переименование поверх открытого файла может не сработать. */
    try {
      fs.writeFileSync(file, JSON.stringify(cache), 'utf8');
    } finally {
      try {
        fs.rmSync(temporary, { force: true });
      } catch {
        /* временный файл уберётся при следующей записи */
      }
    }
  }
}

/**
 * Текущее состояние удалённого каталога без обращения к сети:
 * данные из кэша (если он есть и прошёл проверку) либо пустой снимок.
 */
function getRemoteState(userDataDir, env = process.env) {
  const enabled = isCatalogEnabled(env);
  const url = resolveCatalogUrl(env);
  const cache = enabled ? readCacheFile(userDataDir) : null;
  let catalog = null;
  let fetchedAt = null;
  let checkedAt = null;
  if (cache) {
    const checked = validateRemoteCatalog(cache.catalog);
    if (checked.ok) {
      catalog = checked.catalog;
      fetchedAt = cache.fetchedAt;
      checkedAt = cache.checkedAt;
    }
  }
  return { enabled, url, catalog, fetchedAt, checkedAt };
}

/* -------------------------------------------------------------------------- */
/*  Загрузка из сети                                                          */
/* -------------------------------------------------------------------------- */

async function fetchWithTimeout(fetchImpl, url, init, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Обновляет кэш удалённого каталога. Возвращает
 * { ok, updated, error?, state } — state всегда актуален для UI.
 * fetchImpl совместим с fetch(url, init) (в приложении — net.fetch Electron).
 */
async function refreshRemoteCatalog({
  userDataDir,
  fetchImpl,
  env = process.env,
  timeoutMs = FETCH_TIMEOUT_MS,
}) {
  const before = getRemoteState(userDataDir, env);
  if (!before.enabled) {
    return { ok: false, updated: false, error: 'offline', state: before };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, updated: false, error: 'fetch unavailable', state: before };
  }

  const cache = readCacheFile(userDataDir);
  const url = before.url;
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'Skillport-Desktop',
  };
  const sameUrl = Boolean(cache && cache.url === url);
  if (sameUrl && cache.etag) headers['If-None-Match'] = cache.etag;

  const now = new Date().toISOString();
  try {
    const response = await fetchWithTimeout(fetchImpl, url, { headers, redirect: 'follow' }, timeoutMs);

    if (response.status === 304) {
      if (before.catalog && cache) {
        writeCacheFile(userDataDir, { ...cache, url, checkedAt: now });
      }
      return { ok: true, updated: false, state: getRemoteState(userDataDir, env) };
    }
    if (!response.ok) {
      return {
        ok: false,
        updated: false,
        error: `HTTP ${response.status}`,
        state: getRemoteState(userDataDir, env),
      };
    }

    const text = await response.text();
    if (typeof text !== 'string' || text.length === 0) {
      return { ok: false, updated: false, error: 'empty response', state: getRemoteState(userDataDir, env) };
    }
    if (Buffer.byteLength(text, 'utf8') > MAX_CATALOG_BYTES) {
      return { ok: false, updated: false, error: 'catalog too large', state: getRemoteState(userDataDir, env) };
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, updated: false, error: 'invalid JSON', state: getRemoteState(userDataDir, env) };
    }
    const checked = validateRemoteCatalog(parsed);
    if (!checked.ok) {
      return { ok: false, updated: false, error: checked.error, state: getRemoteState(userDataDir, env) };
    }

    const etag = typeof response.headers?.get === 'function' ? response.headers.get('etag') || '' : '';
    const changed = !before.catalog || JSON.stringify(before.catalog) !== JSON.stringify(checked.catalog);
    const nextCache = {
      url,
      etag,
      fetchedAt: now,
      checkedAt: now,
      catalog: changed || !cache ? checked.catalog : (before.catalog || checked.catalog),
    };
    // Если снимок не изменился, оставляем прежнюю дату обновления, чтобы UI
    // показывал, когда каталог действительно менялся.
    if (!changed && cache && sameUrl) {
      nextCache.fetchedAt = cache.fetchedAt || now;
    }
    writeCacheFile(userDataDir, nextCache);
    return { ok: true, updated: changed, state: getRemoteState(userDataDir, env) };
  } catch (error) {
    const aborted = error && (error.name === 'AbortError' || error.name === 'TimeoutError');
    return {
      ok: false,
      updated: false,
      error: aborted ? 'timeout' : (error && error.message) || 'network error',
      state: getRemoteState(userDataDir, env),
    };
  }
}

/** Удаляет кэш удалённого каталога — приложение вернётся к встроенному. */
function clearRemoteCache(userDataDir, env = process.env) {
  try {
    fs.rmSync(getCacheFile(userDataDir), { force: true });
  } catch {
    /* файла нет или он занят — состояние всё равно читается как встроенное */
  }
  return getRemoteState(userDataDir, env);
}

module.exports = {
  SCHEMA_VERSION,
  DEFAULT_CATALOG_URL,
  CACHE_FILE_NAME,
  resolveCatalogUrl,
  isCatalogEnabled,
  validateRemoteCatalog,
  getRemoteState,
  refreshRemoteCatalog,
  clearRemoteCache,
};
