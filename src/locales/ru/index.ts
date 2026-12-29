import { ruApp } from './app';
import { ruBundles } from './bundles';
import { ruCatalog } from './catalog';
import { ruCore } from './core';
import { ruDialog } from './dialog';
import { ruInstalled } from './installed';
import { ruOverview } from './overview';
import { ruPropose } from './propose';
import { ruSettings } from './settings';
import { ruTargets } from './targets';

/** Русский словарь интерфейса Skillport. Он же — источник ключей для типов. */
export const ru = {
  ...ruCore,
  ...ruOverview,
  ...ruCatalog,
  ...ruBundles,
  ...ruTargets,
  ...ruInstalled,
  ...ruSettings,
  ...ruDialog,
  ...ruPropose,
  ...ruApp,
};
