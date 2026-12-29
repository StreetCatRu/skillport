import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const projectDir = path.resolve(import.meta.dirname, '..');
const remote = require(path.join(projectDir, 'electron', 'remoteCatalog.cjs'));

const snapshotPath = path.join(projectDir, 'dist', 'catalog-remote.json');
const bundledPath = path.join(projectDir, 'dist', 'catalog.json');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const snapshot = readJson(snapshotPath);
const bundled = readJson(bundledPath);

function tempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function jsonResponse(body, init = {}) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return new Response(text, {
    status: 200,
    headers: { 'content-type': 'application/json', ...(init.headers || {}) },
    ...init,
  });
}

/* ------------------------------ Снимок каталога ---------------------------- */

test('снимок удалённого каталога проходит строгую проверку', () => {
  const result = remote.validateRemoteCatalog(snapshot);
  assert.equal(result.ok, true, result.error);
  assert.equal(result.catalog.schema, remote.SCHEMA_VERSION);
  assert.equal(result.catalog.items.length, bundled.items.length);
});

test('в снимке есть наборы, и каждый ссылается на существующие расширения', () => {
  const bundles = snapshot.bundles;
  assert.ok(Array.isArray(bundles) && bundles.length >= 5, 'ожидаются наборы расширений');
  const ids = new Set(snapshot.items.map((item) => item.id));
  const bundleIds = new Set();
  for (const bundle of bundles) {
    assert.ok(!bundleIds.has(bundle.id), `дубликат набора: ${bundle.id}`);
    bundleIds.add(bundle.id);
    assert.ok(bundle.items.length >= 2, `в наборе ${bundle.id} меньше двух позиций`);
    assert.equal(new Set(bundle.items).size, bundle.items.length, `повторы в наборе ${bundle.id}`);
    for (const itemId of bundle.items) {
      assert.ok(ids.has(itemId), `набор ${bundle.id} ссылается на неизвестное расширение ${itemId}`);
    }
    assert.ok(bundle.name.trim() && bundle.tagline.trim() && bundle.description.trim());
    for (const locale of ['en', 'zh']) {
      const localized = snapshot.bundleLocales?.[locale]?.[bundle.id];
      assert.ok(localized, `набор ${bundle.id}: нет перевода (${locale})`);
      assert.ok(localized.name.trim(), `набор ${bundle.id}: нет имени (${locale})`);
      assert.ok(localized.tagline.trim(), `набор ${bundle.id}: нет подзаголовка (${locale})`);
      assert.ok(localized.description.trim(), `набор ${bundle.id}: нет описания (${locale})`);
    }
  }
});

test('у каждого расширения заполнены локализованные поля', () => {
  for (const item of snapshot.items) {
    assert.ok(item.name.trim() && item.tagline.trim() && item.description.trim(), `${item.id}: пустые поля`);
    for (const locale of ['en', 'zh']) {
      const localized = snapshot.locales?.[locale]?.[item.id];
      assert.ok(localized, `${item.id}: нет перевода (${locale})`);
      assert.ok(localized.name.trim(), `${item.id}: нет имени (${locale})`);
      assert.ok(localized.tagline.trim(), `${item.id}: нет подзаголовка (${locale})`);
      assert.ok(localized.description.trim(), `${item.id}: нет описания (${locale})`);
    }
  }
});

test('кривые снимки отклоняются валидатором', () => {
  const clone = () => JSON.parse(JSON.stringify(snapshot));

  const wrongSchema = clone();
  wrongSchema.schema = 99;
  assert.equal(remote.validateRemoteCatalog(wrongSchema).ok, false);

  const duplicate = clone();
  duplicate.items.push(JSON.parse(JSON.stringify(duplicate.items[0])));
  assert.equal(remote.validateRemoteCatalog(duplicate).ok, false);

  const badBundle = clone();
  badBundle.bundles[0].items.push('no-such-extension');
  assert.equal(remote.validateRemoteCatalog(badBundle).ok, false);

  /* Неизвестная иконка не роняет снимок: она заменяется безопасной по умолчанию. */
  const badIcon = clone();
  badIcon.bundles[0].icon = 'not-an-icon';
  const normalizedIcon = remote.validateRemoteCatalog(badIcon);
  assert.equal(normalizedIcon.ok, true);
  assert.equal(normalizedIcon.catalog.bundles[0].icon, 'sparkles');

  const emptyBundle = clone();
  emptyBundle.bundles[0].items = [];
  assert.equal(remote.validateRemoteCatalog(emptyBundle).ok, false);

  const badKind = clone();
  badKind.items[0].kind = 'virus';
  assert.equal(remote.validateRemoteCatalog(badKind).ok, false);

  const notObject = remote.validateRemoteCatalog(null);
  assert.equal(notObject.ok, false);
});

/* ------------------------- Загрузка и кэширование ------------------------- */

test('refreshRemoteCatalog сохраняет снимок и не считает его новым при повторе', async () => {
  const userDataDir = tempDir('skillport-remote-');
  const env = { SKILLPORT_CATALOG_URL: 'https://example.test/catalog.json' };
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return jsonResponse(snapshot);
  };

  const first = await remote.refreshRemoteCatalog({ userDataDir, env, fetchImpl });
  assert.equal(first.ok, true);
  assert.equal(first.updated, true);
  assert.ok(first.state.catalog);
  assert.equal(first.state.catalog.items.length, snapshot.items.length);

  const second = await remote.refreshRemoteCatalog({ userDataDir, env, fetchImpl });
  assert.equal(second.ok, true);
  assert.equal(second.updated, false);
  assert.equal(calls, 2);

  const state = remote.getRemoteState(userDataDir, env);
  assert.ok(state.catalog);
  assert.ok(state.fetchedAt);
  assert.ok(state.checkedAt);
  assert.equal(state.enabled, true);
  assert.equal(state.url, 'https://example.test/catalog.json');

  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('битый ответ не затирает прошлый удачный снимок', async () => {
  const userDataDir = tempDir('skillport-remote-');
  const env = { SKILLPORT_CATALOG_URL: 'https://example.test/catalog.json' };

  await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => jsonResponse(snapshot),
  });

  const invalid = await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => jsonResponse({ schema: 1, items: 'nope', bundles: [] }),
  });
  assert.equal(invalid.ok, false);
  assert.equal(invalid.updated, false);
  assert.ok(invalid.state.catalog);
  assert.equal(invalid.state.catalog.items.length, snapshot.items.length);

  const httpError = await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => new Response('nope', { status: 500 }),
  });
  assert.equal(httpError.ok, false);
  assert.equal(httpError.state.catalog.items.length, snapshot.items.length);

  const networkError = await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => {
      throw new TypeError('network down');
    },
  });
  assert.equal(networkError.ok, false);
  assert.equal(networkError.state.catalog.items.length, snapshot.items.length);

  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('304 Not Modified обновляет время проверки и оставляет каталог', async () => {
  const userDataDir = tempDir('skillport-remote-');
  const env = { SKILLPORT_CATALOG_URL: 'https://example.test/catalog.json' };
  const first = await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => jsonResponse(snapshot, { headers: { etag: '"v1"' } }),
  });
  assert.equal(first.updated, true);

  let seenIfNoneMatch = null;
  const second = await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async (_url, init) => {
      seenIfNoneMatch = init?.headers?.['If-None-Match'] ?? null;
      return new Response(null, { status: 304 });
    },
  });
  assert.equal(seenIfNoneMatch, '"v1"');
  assert.equal(second.ok, true);
  assert.equal(second.updated, false);
  assert.ok(second.state.catalog);
  assert.equal(second.state.catalog.items.length, snapshot.items.length);

  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('сброс кэша возвращает встроенный каталог', async () => {
  const userDataDir = tempDir('skillport-remote-');
  const env = { SKILLPORT_CATALOG_URL: 'https://example.test/catalog.json' };
  await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => jsonResponse(snapshot),
  });
  const state = remote.clearRemoteCache(userDataDir, env);
  assert.equal(state.catalog, null);
  assert.equal(remote.getRemoteState(userDataDir, env).catalog, null);
  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('отключение через окружение запрещает загрузку', async () => {
  const userDataDir = tempDir('skillport-remote-');
  const env = {
    SKILLPORT_CATALOG_URL: 'https://example.test/catalog.json',
    SKILLPORT_CATALOG_DISABLED: '1',
  };
  let called = 0;
  const result = await remote.refreshRemoteCatalog({
    userDataDir,
    env,
    fetchImpl: async () => {
      called += 1;
      return jsonResponse(snapshot);
    },
  });
  assert.equal(called, 0);
  assert.equal(result.ok, false);
  assert.equal(result.state.enabled, false);
  assert.equal(result.state.catalog, null);
  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('испорченный файл кэша игнорируется', () => {
  const userDataDir = tempDir('skillport-remote-');
  fs.writeFileSync(path.join(userDataDir, remote.CACHE_FILE_NAME), '{not json', 'utf8');
  const state = remote.getRemoteState(userDataDir, {});
  assert.equal(state.catalog, null);
  fs.rmSync(userDataDir, { recursive: true, force: true });
});

test('путь по умолчанию указывает на ветку catalog', () => {
  assert.match(remote.DEFAULT_CATALOG_URL, /^https:\/\/raw\.githubusercontent\.com\/.+\/catalog\/catalog\.json$/);
  assert.equal(remote.resolveCatalogUrl({}), remote.DEFAULT_CATALOG_URL);
});
