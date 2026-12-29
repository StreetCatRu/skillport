'use strict';

/**
 * Снимки состояния для истории и отката операций Skillport.
 *
 * Перед установкой, обновлением или удалением расширения главный процесс
 * сохраняет копию затронутого файла конфигурации или папки навыка в
 * userData/snapshots/<id>/payload. Запись об операции хранится в skillport.json
 * (поле history), а этот модуль умеет снимок создать, восстановить и удалить.
 *
 * Модуль ничего не знает о каталоге и Electron: все пути передаются явно,
 * поэтому его можно проверить обычным Node-скриптом.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const SNAPSHOT_ID_RE = /^[a-z0-9][a-z0-9-]{5,47}$/;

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

function createSnapshotId() {
  return `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

function snapshotDir(snapshotsDir, id) {
  if (typeof id !== 'string' || !SNAPSHOT_ID_RE.test(id)) {
    throw new Error('Некорректный идентификатор резервной копии');
  }
  return path.join(snapshotsDir, id);
}

function payloadPath(snapshotsDir, id) {
  return path.join(snapshotDir(snapshotsDir, id), 'payload');
}

function errorText(error, fallback) {
  return error && error.message ? error.message : fallback;
}

/** Снимок файла конфигурации агента (может не существовать до установки). */
async function captureConfigSnapshot(snapshotsDir, filePath) {
  try {
    if (typeof filePath !== 'string' || !filePath) throw new Error('Не указан путь к конфигурации');
    const id = createSnapshotId();
    const dir = snapshotDir(snapshotsDir, id);
    const existed = isFile(filePath);
    await fsp.mkdir(dir, { recursive: true });
    if (existed) await fsp.copyFile(filePath, path.join(dir, 'payload'));
    return { ok: true, snapshot: { id, mode: 'config', existed, targetPath: filePath } };
  } catch (error) {
    return { ok: false, error: errorText(error, 'ошибка файловой системы') };
  }
}

/** Снимок папки навыка (может отсутствовать до установки). */
async function captureSkillSnapshot(snapshotsDir, folderPath) {
  try {
    if (typeof folderPath !== 'string' || !folderPath) throw new Error('Не указан путь к папке навыка');
    const id = createSnapshotId();
    const dir = snapshotDir(snapshotsDir, id);
    const existed = isDirectory(folderPath);
    await fsp.mkdir(dir, { recursive: true });
    if (existed) await fsp.cp(folderPath, path.join(dir, 'payload'), { recursive: true });
    return { ok: true, snapshot: { id, mode: 'skill', existed, targetPath: folderPath } };
  } catch (error) {
    return { ok: false, error: errorText(error, 'ошибка файловой системы') };
  }
}

/* Запись через временный файл, как в installer.cjs: на Windows переименование
   поверх открытого файла может не сработать — тогда пишем напрямую. */
async function writeFileSafely(filePath, data) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.skillport-restore-${process.pid}-${Date.now()}.tmp`;
  try {
    await fsp.writeFile(temporary, data);
    try {
      await fsp.rename(temporary, filePath);
    } catch (renameError) {
      try {
        await fsp.writeFile(filePath, data);
      } catch {
        throw renameError;
      } finally {
        await fsp.rm(temporary, { force: true }).catch(() => undefined);
      }
    }
  } catch (error) {
    await fsp.rm(temporary, { force: true }).catch(() => undefined);
    throw new Error(`Не удалось записать ${path.basename(filePath)}: ${errorText(error, 'ошибка доступа')}`);
  }
}

/** Возвращает файл или папку к состоянию, сохранённому в снимке. */
async function restoreSnapshot(snapshotsDir, snapshot) {
  if (!snapshot || typeof snapshot !== 'object') {
    throw new Error('Повреждённые данные резервной копии');
  }
  const { id, mode, existed, targetPath } = snapshot;
  if (typeof targetPath !== 'string' || !targetPath) {
    throw new Error('Повреждённые данные резервной копии');
  }
  const payload = payloadPath(snapshotsDir, id);

  if (mode === 'config') {
    if (existed) {
      if (!isFile(payload)) throw new Error('Резервная копия конфигурации не найдена');
      const data = await fsp.readFile(payload);
      await writeFileSafely(targetPath, data);
    } else {
      try {
        await fsp.rm(targetPath, { force: true });
      } catch (error) {
        throw new Error(`Не удалось удалить ${path.basename(targetPath)}: ${errorText(error, 'ошибка доступа')}`);
      }
    }
    return;
  }

  if (mode === 'skill') {
    if (isFile(targetPath)) {
      throw new Error('Путь папки навыка занят файлом — восстановление отменено');
    }
    if (existed) {
      if (!isDirectory(payload)) throw new Error('Резервная копия папки навыка не найдена');
      try {
        await fsp.rm(targetPath, { recursive: true, force: true });
      } catch (error) {
        throw new Error(`Не удалось очистить текущую папку навыка: ${errorText(error, 'ошибка доступа')}`);
      }
      await fsp.mkdir(path.dirname(targetPath), { recursive: true });
      await fsp.cp(payload, targetPath, { recursive: true });
    } else {
      try {
        await fsp.rm(targetPath, { recursive: true, force: true });
      } catch (error) {
        throw new Error(`Не удалось удалить папку навыка: ${errorText(error, 'ошибка доступа')}`);
      }
    }
    return;
  }

  throw new Error('Неизвестный тип резервной копии');
}

/** Удаляет снимок (например, если операция не удалась). */
function removeSnapshot(snapshotsDir, id) {
  try {
    if (typeof id === 'string' && SNAPSHOT_ID_RE.test(id)) {
      fs.rmSync(snapshotDir(snapshotsDir, id), { recursive: true, force: true });
    }
  } catch {
    /* очистка не должна ломать основную операцию */
  }
}

/** Удаляет снимки, на которые больше не ссылается история. */
function pruneSnapshots(snapshotsDir, history) {
  try {
    const keep = new Set();
    for (const entry of Array.isArray(history) ? history : []) {
      if (entry && entry.snapshot && typeof entry.snapshot.id === 'string') {
        keep.add(entry.snapshot.id);
      }
    }
    if (!fs.existsSync(snapshotsDir)) return;
    for (const name of fs.readdirSync(snapshotsDir)) {
      if (keep.has(name)) continue;
      fs.rmSync(path.join(snapshotsDir, name), { recursive: true, force: true });
    }
  } catch {
    /* очистка не должна ломать основную операцию */
  }
}

module.exports = {
  SNAPSHOT_ID_RE,
  createSnapshotId,
  captureConfigSnapshot,
  captureSkillSnapshot,
  restoreSnapshot,
  removeSnapshot,
  pruneSnapshots,
};
