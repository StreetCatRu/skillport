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
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(shotsDir, name), animations: 'disabled' });
    console.log('shot', name);
  };
  const scrollMain = async (top) => {
    await page.evaluate((value) => {
      const main = document.querySelector('.main');
      if (main) main.scrollTop = value;
    }, top);
    await page.waitForTimeout(250);
  };

  await shot('dbg-01-overview-dark.png');

  await page.getByRole('button', { name: 'Агенты', exact: false }).first().click();
  await page.waitForSelector('.page--targets');
  await shot('dbg-02-targets-dark.png');
  await scrollMain(600);
  await shot('dbg-03-targets-dark-mid.png');
  await scrollMain(99999);
  await shot('dbg-04-targets-dark-bottom.png');
  await scrollMain(0);

  // Раскроем подробности у OpenCode
  await page.locator('[data-testid="agent-card-opencode"] summary').click();
  await page.waitForTimeout(200);
  await shot('dbg-05-targets-dark-details.png');

  // Меню выбора цели в сайдбаре
  await page.locator('.target-card').click();
  await page.waitForSelector('.target-pop');
  await shot('dbg-06-popover-dark.png');

  await page.getByRole('menuitemradio', { name: /Codex/ }).click();
  await page.waitForTimeout(300);
  console.log('switcher name:', await page.locator('.target-card__name').textContent());
  await shot('dbg-07-after-select-codex.png');

  await page.getByRole('button', { name: 'Обзор', exact: false }).first().click();
  await page.waitForSelector('.page--overview');
  await shot('dbg-08-overview-codex.png');

  await page.getByRole('button', { name: 'Агенты', exact: false }).first().click();
  await page.waitForSelector('.page--targets');
  await page.locator('[data-testid="agent-card-claude"]').getByRole('button', { name: 'Выбрать целью' }).click();
  await page.waitForTimeout(300);
  console.log('switcher name after claude:', await page.locator('.target-card__name').textContent());
  await scrollMain(250);
  await shot('dbg-09-targets-claude-active.png');
  await scrollMain(0);

  await page.getByRole('button', { name: 'Настройки', exact: false }).first().click();
  await page.waitForSelector('.page--settings');
  await shot('dbg-10-settings-dark.png');
  await scrollMain(99999);
  await shot('dbg-11-settings-dark-bottom.png');

  await page.getByRole('radio', { name: 'Светлая' }).click();
  await page.waitForTimeout(400);
  await shot('dbg-12-settings-light.png');

  await page.getByRole('button', { name: 'Агенты', exact: false }).first().click();
  await page.waitForSelector('.page--targets');
  await shot('dbg-13-targets-light.png');
  await scrollMain(99999);
  await shot('dbg-14-targets-light-bottom.png');
  await scrollMain(0);

  await page.locator('.target-card').click();
  await page.waitForSelector('.target-pop');
  await shot('dbg-15-popover-light.png');

  await page.getByRole('menuitemradio', { name: /OpenCode/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Обзор', exact: false }).first().click();
  await page.waitForSelector('.page--overview');
  await shot('dbg-16-overview-light.png');

  await page.getByRole('button', { name: 'Установлено', exact: false }).first().click();
  await page.waitForSelector('.page--installed');
  await shot('dbg-17-installed-light.png');

  console.log('console issues:', consoleErrors.length ? consoleErrors.join('\n') : 'none');
  console.log('page errors:', pageErrors.length ? pageErrors.join('\n') : 'none');
  console.log('shots dir:', shotsDir);
} finally {
  await app.close().catch(() => undefined);
  rmSync(userDataDir, { recursive: true, force: true });
}
