import type { MessageKey } from './i18nCore';
import type { PageId, Preferences } from './types';

export interface PageMeta {
  labelKey: MessageKey;
  groupKey: MessageKey;
}

export const PAGE_META: Record<PageId, PageMeta> = {
  overview: { labelKey: 'page.overview', groupKey: 'nav.group.workspace' },
  catalog: { labelKey: 'page.catalog', groupKey: 'nav.group.workspace' },
  bundles: { labelKey: 'page.bundles', groupKey: 'nav.group.workspace' },
  installed: { labelKey: 'page.installed', groupKey: 'nav.group.workspace' },
  targets: { labelKey: 'page.targets', groupKey: 'nav.group.workspace' },
  settings: { labelKey: 'page.settings', groupKey: 'nav.group.app' },
};

export const DEFAULT_PREFERENCES: Preferences = {
  language: 'ru',
  theme: 'dark',
  startPage: 'overview',
  animations: true,
  target: 'opencode',
  targetPaths: {},
};
