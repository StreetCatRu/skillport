'use strict';

const {
  app,
  BrowserWindow,
  Menu,
  clipboard,
  ipcMain,
  nativeTheme,
  net,
  screen,
  session,
  shell,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { detectTargets, TARGET_IDS } = require('./targets.cjs');
const {
  installItem,
  uninstallItem,
  checkTools,
  sanitizeSpec,
  fetchSkillPreview,
  diagnoseInstalled,
  scanBackups,
} = require('./installer.cjs');
const {
  SNAPSHOT_ID_RE,
  createSnapshotId,
  captureConfigSnapshot,
  captureSkillSnapshot,
  restoreSnapshot,
  removeSnapshot,
  pruneSnapshots,
} = require('./history.cjs');
const {
  getRemoteState,
  refreshRemoteCatalog,
  clearRemoteCache,
} = require('./remoteCatalog.cjs');

const ITEM_ID_RE = /^[a-z0-9][a-z0-9-]{1,80}$/;
const CATALOG_KINDS = new Set(['skill', 'mcp', 'plugin']);
const HISTORY_LIMIT = 40;
const HISTORY_ACTIONS = new Set(['install', 'update', 'reinstall', 'uninstall', 'rollback']);
const HISTORY_ID_RE = /^[a-z0-9][a-z0-9-]{5,47}$/;
const IS_WINDOWS = process.platform === 'win32';

const APP_NAME = 'Skillport';
const APP_ID = 'com.skillport.desktop';
const devServerUrl = process.env.VITE_DEV_SERVER_URL || '';

const DEFAULT_PREFS = Object.freeze({
  theme: 'dark',
  language: 'ru',
  startPage: 'overview',
  animations: true,
  target: 'opencode',
  targetPaths: Object.freeze({}),
});

const VALID_THEMES = new Set(['dark', 'light', 'system']);
const VALID_LANGUAGES = new Set(['ru', 'en', 'zh']);
const VALID_START_PAGES = new Set(['overview', 'catalog', 'installed']);
const DEFAULT_WINDOW = Object.freeze({
  width: 1320,
  height: 840,
  x: null,
  y: null,
  maximized: false,
});

app.setName(APP_NAME);
if (process.platform === 'win32') {
  app.setAppUserModelId(APP_ID);
}

// Allows smoke tests (and advanced users) to run Skillport with an isolated profile.
if (process.env.SKILLPORT_USER_DATA_DIR) {
  const customDir = path.resolve(process.env.SKILLPORT_USER_DATA_DIR);
  fs.mkdirSync(customDir, { recursive: true });
  app.setPath('userData', customDir);
}

/* -------------------------------------------------------------------------- */
/*  Persistent store                                                          */
/* -------------------------------------------------------------------------- */

let storeCache = null;
let storeStamp = null;
let mainWindow = null;

function getStoreFile() {
  return path.join(app.getPath('userData'), 'skillport.json');
}

function getStoreStamp() {
  try {
    return fs.statSync(getStoreFile()).mtimeMs;
  } catch {
    return null;
  }
}

function sanitizeTargetPaths(input) {
  const result = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const [targetId, value] of Object.entries(input)) {
    if (!TARGET_IDS.has(targetId)) continue;
    if (typeof value !== 'string') continue;
    const trimmed = value.trim();
    if (!trimmed) continue;
    result[targetId] = trimmed.slice(0, 500);
  }
  return result;
}

function sanitizePrefs(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    theme: VALID_THEMES.has(source.theme) ? source.theme : DEFAULT_PREFS.theme,
    language: VALID_LANGUAGES.has(source.language) ? source.language : DEFAULT_PREFS.language,
    startPage: VALID_START_PAGES.has(source.startPage) ? source.startPage : DEFAULT_PREFS.startPage,
    animations: typeof source.animations === 'boolean' ? source.animations : DEFAULT_PREFS.animations,
    target: TARGET_IDS.has(source.target) ? source.target : DEFAULT_PREFS.target,
    targetPaths: sanitizeTargetPaths(source.targetPaths),
  };
}

function clampNumber(value, min, max, fallback) {
  return Number.isFinite(value) ? Math.min(Math.max(Math.round(value), min), max) : fallback;
}

function sanitizeWindowState(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    width: clampNumber(source.width, 1024, 5120, DEFAULT_WINDOW.width),
    height: clampNumber(source.height, 700, 3200, DEFAULT_WINDOW.height),
    x: Number.isFinite(source.x) ? Math.round(source.x) : null,
    y: Number.isFinite(source.y) ? Math.round(source.y) : null,
    maximized: source.maximized === true,
  };
}

function sanitizeInstalledRecord(targetId, itemId, record) {
  if (!ITEM_ID_RE.test(itemId) || !record || typeof record !== 'object') return null;
  if (!CATALOG_KINDS.has(record.kind) || typeof record.name !== 'string') return null;
  return {
    itemId,
    kind: record.kind,
    targetId,
    name: record.name.slice(0, 160),
    version: typeof record.version === 'string' ? record.version.slice(0, 40) : '1.0.0',
    installedAt:
      typeof record.installedAt === 'string' ? record.installedAt : new Date().toISOString(),
    path: typeof record.path === 'string' ? record.path : null,
    slug: typeof record.slug === 'string' ? record.slug.slice(0, 200) : null,
    sourceUrl: typeof record.sourceUrl === 'string' ? record.sourceUrl.slice(0, 500) : null,
  };
}

function sanitizeInstalled(input) {
  const result = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const [targetId, records] of Object.entries(input)) {
    if (!TARGET_IDS.has(targetId) || !records || typeof records !== 'object' || Array.isArray(records)) {
      continue;
    }
    const bucket = {};
    for (const [itemId, record] of Object.entries(records)) {
      const sanitized = sanitizeInstalledRecord(targetId, itemId, record);
      if (sanitized) bucket[itemId] = sanitized;
    }
    if (Object.keys(bucket).length > 0) result[targetId] = bucket;
  }
  return result;
}

function sanitizeSnapshot(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const id = typeof input.id === 'string' && SNAPSHOT_ID_RE.test(input.id) ? input.id : null;
  const mode = input.mode === 'config' || input.mode === 'skill' ? input.mode : null;
  const targetPath =
    typeof input.targetPath === 'string' && input.targetPath.trim()
      ? input.targetPath.slice(0, 1000)
      : null;
  if (!id || !mode || !targetPath) return null;
  return { id, mode, existed: input.existed === true, targetPath };
}

function sanitizeHistory(input) {
  if (!Array.isArray(input)) return [];
  const entries = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const id = typeof raw.id === 'string' && HISTORY_ID_RE.test(raw.id) ? raw.id : null;
    const targetId = TARGET_IDS.has(raw.targetId) ? raw.targetId : null;
    const itemId = typeof raw.itemId === 'string' && ITEM_ID_RE.test(raw.itemId) ? raw.itemId : null;
    const kind = CATALOG_KINDS.has(raw.kind) ? raw.kind : null;
    if (!id || !targetId || !itemId || !kind) continue;
    entries.push({
      id,
      at: typeof raw.at === 'string' ? raw.at : new Date().toISOString(),
      action: HISTORY_ACTIONS.has(raw.action) ? raw.action : 'install',
      result: raw.result === 'error' ? 'error' : 'ok',
      targetId,
      itemId,
      kind,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 160) : itemId,
      version: typeof raw.version === 'string' ? raw.version.slice(0, 40) : null,
      error: typeof raw.error === 'string' ? raw.error.slice(0, 500) : null,
      snapshot: sanitizeSnapshot(raw.snapshot),
      before: raw.before ? sanitizeInstalledRecord(targetId, itemId, raw.before) : null,
      rollbackOf:
        typeof raw.rollbackOf === 'string' && HISTORY_ID_RE.test(raw.rollbackOf)
          ? raw.rollbackOf
          : null,
    });
  }
  return entries.slice(0, HISTORY_LIMIT);
}

function loadStore() {
  /* Файл настроек могут менять и извне (CLI-установщик каталога), поэтому
     перечитываем его, если время изменения на диске поменялось. */
  const stamp = getStoreStamp();
  if (storeCache && stamp === storeStamp) return storeCache;

  let raw = {};
  try {
    raw = JSON.parse(fs.readFileSync(getStoreFile(), 'utf8'));
  } catch (error) {
    if (error && error.code !== 'ENOENT') {
      console.warn('[Skillport] Не удалось прочитать файл настроек:', error.message);
    }
  }

  storeCache = {
    prefs: sanitizePrefs(raw && raw.prefs),
    window: sanitizeWindowState(raw && raw.window),
    installed: sanitizeInstalled(raw && raw.installed),
    history: sanitizeHistory(raw && raw.history),
  };
  storeStamp = stamp;
  return storeCache;
}

/* -------------------------------------------------------------------------- */
/*  История операций и снимки для отката                                      */
/* -------------------------------------------------------------------------- */

function getSnapshotsDir() {
  return path.join(app.getPath('userData'), 'snapshots');
}

function normalizePathKey(targetPath) {
  const resolved = path.resolve(targetPath);
  return IS_WINDOWS ? resolved.toLowerCase() : resolved;
}

/* Представление истории для интерфейса: без путей к снимкам и записей before,
   зато с готовым ответом, можно ли откатить операцию. Откатить можно только
   последнюю успешную операцию над конкретным файлом или папкой — иначе откат
   затёр бы более поздние изменения, сделанные в этом же файле. */
function buildHistoryView(history) {
  const latestOkByPath = new Map();
  for (const entry of history) {
    if (entry.result !== 'ok' || !entry.snapshot) continue;
    const key = normalizePathKey(entry.snapshot.targetPath);
    if (!latestOkByPath.has(key)) latestOkByPath.set(key, entry.id);
  }

  return history.map((entry) => {
    let rollbackable = false;
    let rollbackBlockedReason = null;
    if (entry.result !== 'ok') {
      rollbackBlockedReason = 'Операция завершилась ошибкой';
    } else if (!entry.snapshot) {
      rollbackBlockedReason = 'Для этой операции не сохранён снимок состояния';
    } else {
      const latestId = latestOkByPath.get(normalizePathKey(entry.snapshot.targetPath));
      if (latestId === entry.id) {
        rollbackable = true;
      } else {
        const latest = history.find((candidate) => candidate.id === latestId) || null;
        rollbackBlockedReason =
          latest && latest.rollbackOf === entry.id
            ? 'Изменение уже отменено откатом'
            : 'Сначала откатите более поздние изменения этого файла';
      }
    }
    return {
      id: entry.id,
      at: entry.at,
      action: entry.action,
      result: entry.result,
      targetId: entry.targetId,
      itemId: entry.itemId,
      kind: entry.kind,
      name: entry.name,
      version: entry.version,
      error: entry.error,
      rollbackable,
      rollbackBlockedReason,
      rollbackOf: entry.rollbackOf,
    };
  });
}

function pushHistoryEntry(store, entry) {
  const full = {
    id: createSnapshotId(),
    at: new Date().toISOString(),
    result: 'ok',
    version: null,
    error: null,
    snapshot: null,
    before: null,
    rollbackOf: null,
    ...entry,
  };
  store.history = [full, ...store.history].slice(0, HISTORY_LIMIT);
  pruneSnapshots(getSnapshotsDir(), store.history);
  return full;
}

function captureForTarget(target, kind, before) {
  if (kind === 'skill') {
    if (!before || !before.path || !fs.existsSync(before.path)) return Promise.resolve(null);
    return captureSkillSnapshot(getSnapshotsDir(), before.path);
  }
  return captureConfigSnapshot(getSnapshotsDir(), target.mcpConfigPath);
}

/* Операции установки выполняем строго по очереди, чтобы не было гонок за
   файлы конфигурации агентов. */
let installQueue = Promise.resolve();

function enqueueInstall(task) {
  const run = installQueue.then(task, task);
  installQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function parseInstallRequest(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Некорректный запрос');
  }
  const itemId = typeof payload.itemId === 'string' && ITEM_ID_RE.test(payload.itemId) ? payload.itemId : null;
  const kind = CATALOG_KINDS.has(payload.kind) ? payload.kind : null;
  const targetId = TARGET_IDS.has(payload.targetId) ? payload.targetId : null;
  if (!itemId || !kind || !targetId) throw new Error('Некорректный запрос установки');
  const name = typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim().slice(0, 160) : itemId;
  const version = typeof payload.version === 'string' ? payload.version.slice(0, 40) : '1.0.0';
  const sourceUrl =
    typeof payload.sourceUrl === 'string' && /^https:\/\//i.test(payload.sourceUrl)
      ? payload.sourceUrl.slice(0, 500)
      : null;
  const spec = sanitizeSpec(kind, payload.spec);
  const values =
    payload.values && typeof payload.values === 'object' && !Array.isArray(payload.values)
      ? payload.values
      : {};
  const mode = payload.mode === 'update' ? 'update' : null;
  return { itemId, kind, targetId, name, version, sourceUrl, spec, values, mode };
}

function saveStore() {
  if (!storeCache) return;
  try {
    const file = getStoreFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tempFile = `${file}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(storeCache, null, 2), 'utf8');
    fs.renameSync(tempFile, file);
    storeStamp = getStoreStamp();
  } catch (error) {
    console.error('[Skillport] Не удалось сохранить настройки:', error.message);
  }
}

/* -------------------------------------------------------------------------- */
/*  Window                                                                    */
/* -------------------------------------------------------------------------- */

function getInitialBounds(windowState) {
  const { width, height, x, y } = windowState;
  if (x === null || y === null) return { width, height };

  const displays = screen.getAllDisplays();
  const isVisible = displays.some((display) => {
    const area = display.workArea;
    const overlapX = Math.min(x + width, area.x + area.width) - Math.max(x, area.x);
    const overlapY = Math.min(y + height, area.y + area.height) - Math.max(y, area.y);
    return overlapX >= 140 && overlapY >= 90;
  });

  return isVisible ? { width, height, x, y } : { width, height };
}

function persistWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const store = loadStore();
  const bounds = mainWindow.getNormalBounds();
  store.window = {
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    maximized: mainWindow.isMaximized(),
  };
  saveStore();
}

function createWindow() {
  const store = loadStore();
  const bounds = getInitialBounds(store.window);
  const iconPath = path.join(__dirname, '..', 'build', 'icon.ico');

  mainWindow = new BrowserWindow({
    ...bounds,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    frame: false,
    backgroundColor: store.prefs.theme === 'light' ? '#F3F5EF' : '#070A11',
    title: APP_NAME,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      devTools: !app.isPackaged || process.env.SKILLPORT_DEVTOOLS === '1',
    },
  });

  mainWindow.setMenuBarVisibility(false);

  const notifyMaximized = () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:maximized-changed', mainWindow.isMaximized());
    }
  };
  mainWindow.on('maximize', notifyMaximized);
  mainWindow.on('unmaximize', notifyMaximized);

  mainWindow.once('ready-to-show', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.show();
    if (store.window.maximized) mainWindow.maximize();
  });

  mainWindow.on('close', persistWindowState);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowed = devServerUrl ? url.startsWith(devServerUrl) : url.startsWith('file://');
    if (!allowed) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
    if (process.env.SKILLPORT_DEVTOOLS === '1') {
      mainWindow.webContents.openDevTools({ mode: 'detach' });
    }
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

/* -------------------------------------------------------------------------- */
/*  IPC                                                                       */
/* -------------------------------------------------------------------------- */

function senderWindow(event) {
  return BrowserWindow.fromWebContents(event.sender);
}

function registerIpc() {
  ipcMain.handle('settings:get', () => loadStore().prefs);

  ipcMain.handle('settings:update', (_event, patch) => {
    const store = loadStore();
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return store.prefs;
    const candidate = { ...store.prefs };
    if ('theme' in patch) candidate.theme = patch.theme;
    if ('language' in patch) candidate.language = patch.language;
    if ('startPage' in patch) candidate.startPage = patch.startPage;
    if ('animations' in patch) candidate.animations = patch.animations;
    if ('target' in patch) candidate.target = patch.target;
    if ('targetPaths' in patch) candidate.targetPaths = patch.targetPaths;
    store.prefs = sanitizePrefs(candidate);
    nativeTheme.themeSource = store.prefs.theme;
    saveStore();
    return store.prefs;
  });

  ipcMain.handle('settings:reset', () => {
    const store = loadStore();
    store.prefs = sanitizePrefs({ ...DEFAULT_PREFS });
    nativeTheme.themeSource = store.prefs.theme;
    saveStore();
    return store.prefs;
  });

  ipcMain.handle('targets:detect', () => detectTargets(loadStore().prefs.targetPaths || {}));

  /* ------------------------------ Каталог ------------------------------- */

  ipcMain.handle('catalog:state', () => loadStore().installed);

  ipcMain.handle('catalog:check-tools', () => checkTools());

  /* Удалённый каталог: снимок публикуется отдельно от релиза приложения. */
  ipcMain.handle('catalog:remote-state', () => getRemoteState(app.getPath('userData'), process.env));

  ipcMain.handle('catalog:refresh-remote', () =>
    refreshRemoteCatalog({
      userDataDir: app.getPath('userData'),
      fetchImpl: (url, init) => net.fetch(url, init),
      env: process.env,
    }),
  );

  ipcMain.handle('catalog:reset-remote', () => clearRemoteCache(app.getPath('userData'), process.env));

  ipcMain.handle('catalog:install', (event, payload) =>
    enqueueInstall(async () => {
      let request = null;
      let before = null;
      let pendingSnapshot = null;
      try {
        request = parseInstallRequest(payload);
        const store = loadStore();
        before = (store.installed[request.targetId] && store.installed[request.targetId][request.itemId]) || null;

        /* Снимок текущего состояния — для истории и отката. Если скопировать
           не удалось, установку не останавливаем: просто эту операцию нельзя
           будет откатить из интерфейса. */
        const targets = detectTargets(store.prefs.targetPaths || {}).targets;
        const target = targets.find((entry) => entry.id === request.targetId) || null;
        if (target) {
          const captured = await captureForTarget(target, request.kind, before);
          if (captured && captured.ok) {
            pendingSnapshot = captured.snapshot;
          } else if (captured && !captured.ok) {
            console.warn('[Skillport] Не удалось сохранить снимок для отката:', captured.error);
          }
        }

        const sender = event.sender;
        const onProgress = (stage) => {
          if (!sender.isDestroyed()) {
            sender.send('catalog:progress', {
              itemId: request.itemId,
              targetId: request.targetId,
              stage,
            });
          }
        };

        const result = await installItem({
          kind: request.kind,
          targetId: request.targetId,
          spec: request.spec,
          values: request.values,
          onProgress,
        });

        const record = {
          itemId: request.itemId,
          kind: request.kind,
          targetId: request.targetId,
          name: request.name,
          version: request.version,
          installedAt: new Date().toISOString(),
          path: typeof result.path === 'string' ? result.path : null,
          slug: typeof result.slug === 'string' ? result.slug : null,
          sourceUrl: request.sourceUrl,
        };

        const stored = loadStore();
        stored.installed[request.targetId] = {
          ...(stored.installed[request.targetId] || {}),
          [request.itemId]: record,
        };

        let snapshot = pendingSnapshot;
        if (request.kind === 'skill' && typeof result.path === 'string' && result.path) {
          if (snapshot && snapshot.targetPath !== result.path) {
            /* Папка навыка после переустановки переехала: старый снимок к ней
               не относится, а сама старая папка осталась на диске нетронутой. */
            snapshot = null;
          }
          if (!snapshot) {
            snapshot = {
              id: createSnapshotId(),
              mode: 'skill',
              existed: false,
              targetPath: result.path,
            };
          }
        }

        pushHistoryEntry(stored, {
          action: request.mode === 'update' ? 'update' : before ? 'reinstall' : 'install',
          result: 'ok',
          targetId: request.targetId,
          itemId: request.itemId,
          kind: request.kind,
          name: request.name,
          version: request.version,
          snapshot,
          before,
        });
        pendingSnapshot = null;
        saveStore();
        return { ok: true, record };
      } catch (error) {
        console.error('[Skillport] Ошибка установки:', error && error.message);
        const message = (error && error.message) || 'Не удалось установить расширение';
        try {
          if (pendingSnapshot) removeSnapshot(getSnapshotsDir(), pendingSnapshot.id);
          if (request) {
            const stored = loadStore();
            pushHistoryEntry(stored, {
              action: request.mode === 'update' ? 'update' : before ? 'reinstall' : 'install',
              result: 'error',
              targetId: request.targetId,
              itemId: request.itemId,
              kind: request.kind,
              name: request.name,
              version: request.version,
              error: message,
              before,
            });
            saveStore();
          }
        } catch (historyError) {
          console.warn('[Skillport] Не удалось записать историю операции:', historyError && historyError.message);
        }
        return { ok: false, error: message };
      }
    }),
  );

  ipcMain.handle('catalog:uninstall', (event, payload) =>
    enqueueInstall(async () => {
      let info = null;
      let pendingSnapshot = null;
      try {
        if (!payload || typeof payload !== 'object') throw new Error('Некорректный запрос');
        const itemId =
          typeof payload.itemId === 'string' && ITEM_ID_RE.test(payload.itemId) ? payload.itemId : null;
        const targetId = TARGET_IDS.has(payload.targetId) ? payload.targetId : null;
        const kind = CATALOG_KINDS.has(payload.kind) ? payload.kind : null;
        if (!itemId || !targetId || !kind) throw new Error('Некорректный запрос удаления');

        const store = loadStore();
        const record = store.installed[targetId] ? store.installed[targetId][itemId] : null;
        const spec = sanitizeSpec(kind, payload.spec);
        info = {
          itemId,
          targetId,
          kind,
          name: (record && record.name) || itemId,
          version: (record && record.version) || null,
          before: record || null,
        };

        const targets = detectTargets(store.prefs.targetPaths || {}).targets;
        const target = targets.find((entry) => entry.id === targetId) || null;
        if (target) {
          let captured = null;
          if (kind === 'skill') {
            if (record && record.path && fs.existsSync(record.path)) {
              captured = await captureSkillSnapshot(getSnapshotsDir(), record.path);
            }
          } else {
            captured = await captureConfigSnapshot(getSnapshotsDir(), target.mcpConfigPath);
          }
          if (captured && captured.ok) {
            pendingSnapshot = captured.snapshot;
          } else if (captured && !captured.ok) {
            console.warn('[Skillport] Не удалось сохранить снимок для отката:', captured.error);
          }
        }

        await uninstallItem({ kind, targetId, spec, record });

        const stored = loadStore();
        if (stored.installed[targetId]) {
          delete stored.installed[targetId][itemId];
          if (Object.keys(stored.installed[targetId]).length === 0) delete stored.installed[targetId];
        }
        pushHistoryEntry(stored, {
          action: 'uninstall',
          result: 'ok',
          targetId,
          itemId,
          kind,
          name: info.name,
          version: info.version,
          snapshot: pendingSnapshot,
          before: info.before,
        });
        pendingSnapshot = null;
        saveStore();
        return { ok: true };
      } catch (error) {
        console.error('[Skillport] Ошибка удаления:', error && error.message);
        const message = (error && error.message) || 'Не удалось удалить расширение';
        try {
          if (pendingSnapshot) removeSnapshot(getSnapshotsDir(), pendingSnapshot.id);
          if (info) {
            const stored = loadStore();
            pushHistoryEntry(stored, {
              action: 'uninstall',
              result: 'error',
              targetId: info.targetId,
              itemId: info.itemId,
              kind: info.kind,
              name: info.name,
              version: info.version,
              error: message,
              before: info.before,
            });
            saveStore();
          }
        } catch (historyError) {
          console.warn('[Skillport] Не удалось записать историю операции:', historyError && historyError.message);
        }
        return { ok: false, error: message };
      }
    }),
  );

  ipcMain.handle('catalog:history', () => buildHistoryView(loadStore().history));

  ipcMain.handle('catalog:rollback', (_event, payload) =>
    enqueueInstall(async () => {
      try {
        const id =
          payload && typeof payload === 'object' && typeof payload.id === 'string' && HISTORY_ID_RE.test(payload.id)
            ? payload.id
            : null;
        if (!id) return { ok: false, error: 'Некорректный запрос отката' };

        const store = loadStore();
        const entry = store.history.find((candidate) => candidate.id === id) || null;
        if (!entry) return { ok: false, error: 'Операция не найдена в истории' };
        const view = buildHistoryView(store.history).find((candidate) => candidate.id === id);
        if (!view || !view.rollbackable || !entry.snapshot) {
          return { ok: false, error: (view && view.rollbackBlockedReason) || 'Откат этой операции недоступен' };
        }

        const snapshot = entry.snapshot;
        const snapshotsDir = getSnapshotsDir();

        /* Сначала сохраняем текущее состояние — сам откат тоже можно отменить. */
        const undoCapture =
          snapshot.mode === 'skill'
            ? await captureSkillSnapshot(snapshotsDir, snapshot.targetPath)
            : await captureConfigSnapshot(snapshotsDir, snapshot.targetPath);
        if (!undoCapture.ok) {
          return {
            ok: false,
            error: `Не удалось сохранить текущее состояние перед откатом: ${undoCapture.error || 'ошибка доступа'}`,
          };
        }

        const currentRecord =
          (store.installed[entry.targetId] && store.installed[entry.targetId][entry.itemId]) || null;
        try {
          await restoreSnapshot(snapshotsDir, snapshot);
        } catch (restoreError) {
          removeSnapshot(snapshotsDir, undoCapture.snapshot.id);
          return {
            ok: false,
            error: (restoreError && restoreError.message) || 'Не удалось восстановить файлы из резервной копии',
          };
        }

        if (entry.before) {
          store.installed[entry.targetId] = {
            ...(store.installed[entry.targetId] || {}),
            [entry.itemId]: { ...entry.before, itemId: entry.itemId, targetId: entry.targetId },
          };
        } else if (store.installed[entry.targetId]) {
          delete store.installed[entry.targetId][entry.itemId];
          if (Object.keys(store.installed[entry.targetId]).length === 0) delete store.installed[entry.targetId];
        }

        pushHistoryEntry(store, {
          action: 'rollback',
          result: 'ok',
          targetId: entry.targetId,
          itemId: entry.itemId,
          kind: entry.kind,
          name: entry.name,
          version: entry.before ? entry.before.version : null,
          snapshot: undoCapture.snapshot,
          before: currentRecord,
          rollbackOf: entry.id,
        });
        saveStore();

        const target =
          detectTargets(store.prefs.targetPaths || {}).targets.find((item) => item.id === entry.targetId) || null;
        const targetName = (target && target.name) || entry.targetId;
        return {
          ok: true,
          message: `Откат выполнен: «${entry.name}» в ${targetName}.`,
          installed: store.installed,
          history: buildHistoryView(store.history),
        };
      } catch (error) {
        console.error('[Skillport] Ошибка отката:', error && error.message);
        return { ok: false, error: (error && error.message) || 'Не удалось выполнить откат' };
      }
    }),
  );

  ipcMain.handle('catalog:diagnose', async () => {
    try {
      const store = loadStore();
      const { targets } = detectTargets(store.prefs.targetPaths || {});
      const diagnosis = await diagnoseInstalled(store.installed, targets);
      const backups = await scanBackups(targets);
      return {
        ok: true,
        checkedAt: new Date().toISOString(),
        entries: diagnosis.entries,
        summary: diagnosis.summary,
        backups,
      };
    } catch (error) {
      console.error('[Skillport] Ошибка диагностики:', error && error.message);
      return {
        ok: false,
        error: (error && error.message) || 'Не удалось выполнить диагностику',
        checkedAt: new Date().toISOString(),
        entries: [],
        summary: { total: 0, ok: 0, warning: 0, error: 0 },
        backups: [],
      };
    }
  });

  ipcMain.handle('catalog:preview-skill', async (_event, spec) => {
    try {
      return await fetchSkillPreview(spec);
    } catch (error) {
      return { ok: false, error: (error && error.message) || 'Не удалось загрузить SKILL.md' };
    }
  });

  ipcMain.handle('catalog:reveal', async (_event, payload) => {
    try {
      if (!payload || typeof payload !== 'object') return { ok: false, error: 'Некорректный запрос' };
      const itemId =
        typeof payload.itemId === 'string' && ITEM_ID_RE.test(payload.itemId) ? payload.itemId : null;
      const targetId = TARGET_IDS.has(payload.targetId) ? payload.targetId : null;
      if (!itemId || !targetId) return { ok: false, error: 'Некорректный запрос' };

      const record = loadStore().installed[targetId]?.[itemId] || null;
      const target = detectTargets().targets.find((entry) => entry.id === targetId) || null;
      const candidate = record?.path || target?.configDir || null;
      if (!candidate || !fs.existsSync(candidate)) {
        return { ok: false, error: 'Файл или папка ещё не созданы' };
      }
      shell.showItemInFolder(candidate);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message || 'Не удалось открыть папку' };
    }
  });

  ipcMain.handle('system:open-external', async (_event, url) => {
    if (typeof url !== 'string' || !/^https?:\/\//i.test(url) || url.length > 2048) return false;
    try {
      await shell.openExternal(url);
      return true;
    } catch {
      return false;
    }
  });

  ipcMain.handle('system:info', () => ({
    appVersion: app.getVersion(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    platform: process.platform,
    platformLabel:
      process.platform === 'win32' ? 'Windows' : process.platform === 'darwin' ? 'macOS' : 'Linux',
    isPackaged: app.isPackaged,
    userDataPath: app.getPath('userData'),
  }));

  ipcMain.handle('system:open-data-folder', async () => {
    const directory = app.getPath('userData');
    fs.mkdirSync(directory, { recursive: true });
    const error = await shell.openPath(directory);
    return { ok: !error, error: error || null };
  });

  ipcMain.handle('system:copy-text', (_event, text) => {
    if (typeof text !== 'string' || text.length > 8192) return false;
    clipboard.writeText(text);
    return true;
  });

  ipcMain.handle('window:minimize', (event) => {
    senderWindow(event)?.minimize();
  });

  ipcMain.handle('window:toggle-maximize', (event) => {
    const window = senderWindow(event);
    if (!window) return false;
    if (window.isMaximized()) window.unmaximize();
    else window.maximize();
    return window.isMaximized();
  });

  ipcMain.handle('window:close', (event) => {
    senderWindow(event)?.close();
  });

  ipcMain.handle('window:is-maximized', (event) => Boolean(senderWindow(event)?.isMaximized()));
}

/* -------------------------------------------------------------------------- */
/*  App lifecycle                                                             */
/* -------------------------------------------------------------------------- */

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);

    const prefs = loadStore().prefs;
    nativeTheme.themeSource = prefs.theme;

    session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
      callback(false);
    });

    if (!devServerUrl) {
      session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
        callback({
          responseHeaders: {
            ...details.responseHeaders,
            'Content-Security-Policy': [
              "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'",
            ],
          },
        });
      });
    }

    registerIpc();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
