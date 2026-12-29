import type { ru } from '../ru';
import { zhApp } from './app';
import { zhBundles } from './bundles';
import { zhCatalog } from './catalog';
import { zhCore } from './core';
import { zhDialog } from './dialog';
import { zhInstalled } from './installed';
import { zhOverview } from './overview';
import { zhPropose } from './propose';
import { zhSettings } from './settings';
import { zhTargets } from './targets';

/** Китайский (упрощённый) словарь интерфейса Skillport. */
export const zh: Record<keyof typeof ru, string> = {
  ...zhCore,
  ...zhOverview,
  ...zhCatalog,
  ...zhBundles,
  ...zhTargets,
  ...zhInstalled,
  ...zhSettings,
  ...zhDialog,
  ...zhPropose,
  ...zhApp,
};
