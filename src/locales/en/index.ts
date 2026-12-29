import type { ru } from '../ru';
import { enApp } from './app';
import { enBundles } from './bundles';
import { enCatalog } from './catalog';
import { enCore } from './core';
import { enDialog } from './dialog';
import { enInstalled } from './installed';
import { enOverview } from './overview';
import { enPropose } from './propose';
import { enSettings } from './settings';
import { enTargets } from './targets';

/** Английский словарь интерфейса Skillport. */
export const en: Record<keyof typeof ru, string> = {
  ...enCore,
  ...enOverview,
  ...enCatalog,
  ...enBundles,
  ...enTargets,
  ...enInstalled,
  ...enSettings,
  ...enDialog,
  ...enPropose,
  ...enApp,
};
