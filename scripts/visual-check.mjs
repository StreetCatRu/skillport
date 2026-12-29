import { _electron as electron } from 'playwright-core';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const projectDir = path.resolve(import.meta.dirname, '..');
const shotsDir = path.join(tmpdir(), 'skillport-shots');
const userDataDir = mkdtempSync(path.join(tmpdir(), 'skillport-visual-'));
mkdirSync(shotsDir, { recursive: true });

const consoleErrors = [];
const pageErrors = [];

const app = await electron.launch({
  args: ['.'],
  cwd: projectDir,
  env: { ...process.env, SKILLPORT_USER_DATA_DIR: userDataDir },
});

try {
  const page = await app.firstWindow();
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleErrors.push(`[${msg.type()}] ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.waitForSelector('.page--overview', { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);

  const size = await page.evaluate(() => ({
    w: window.innerWidth,
    h: window.innerHeight,
    dpr: window.devicePixelRatio,
    title: document.title,
  }));
  console.log('viewport', JSON.stringify(size));

  const shot = async (name) => {
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(shotsDir, name), animations: 'disabled' });
    console.log('shot', name);
  };

  await shot('01-overview-dark.png');

  await page.getByRole('button', { name: 'Каталог', exact: false }).first().click();
  await page.waitForSelector('.page--catalog');
  await shot('02-catalog-dark.png');

  await page.getByRole('button', { name: 'Установлено', exact: false }).first().click();
  await page.waitForSelector('.page--installed');
  await shot('03-installed-dark.png');

  await page.getByRole('button', { name: 'Настройки', exact: false }).first().click();
  await page.waitForSelector('.page--settings');
  await shot('04-settings-dark.png');

  await page.getByRole('radio', { name: 'Светлая' }).click();
  await page.waitForTimeout(400);
  await shot('05-settings-light.png');

  await page.getByRole('button', { name: 'Обзор', exact: false }).first().click();
  await page.waitForSelector('.page--overview');
  await shot('06-overview-light.png');

  await page.getByRole('button', { name: 'Каталог', exact: false }).first().click();
  await page.waitForSelector('.page--catalog');
  await shot('07-catalog-light.png');

  console.log('console issues:', consoleErrors.length ? consoleErrors.join('\n') : 'none');
  console.log('page errors:', pageErrors.length ? pageErrors.join('\n') : 'none');
  console.log('shots dir:', shotsDir);
} finally {
  await app.close().catch(() => undefined);
  rmSync(userDataDir, { recursive: true, force: true });
}
