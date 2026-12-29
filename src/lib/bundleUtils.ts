import { isCompatible } from '../data/catalog';
import { getCompatibility } from './catalogDetails';
import type {
  Bundle,
  CatalogItem,
  InstalledMap,
  Locale,
  TargetId,
  TargetInfo,
} from './types';

/** Состояние позиции набора для выбранного агента. */
export type BundleItemAvailability =
  | 'ready'
  | 'installed'
  | 'incompatible'
  | 'needsParams'
  | 'missing';

export interface BundleItemView {
  id: string;
  item: CatalogItem | null;
  availability: BundleItemAvailability;
  /** Локализованная причина недоступности (для подсказки). */
  detail?: string;
}

export interface BundleProgress {
  total: number;
  installed: number;
  ready: number;
  /** Сколько позиций доступно агенту (установленные + готовые к установке). */
  available: number;
}

/** Обязательные поля MCP нельзя заполнить автоматически — такие позиции пропускаем. */
export function mcpNeedsParams(item: CatalogItem): boolean {
  return (
    item.install.kind === 'mcp' &&
    (item.install.fields ?? []).some((field) => field.required === true)
  );
}

/** Разбирает состав набора с учётом каталога, установленного и возможностей агента. */
export function resolveBundleItems(
  bundle: Bundle,
  itemsById: Map<string, CatalogItem>,
  installedForTarget: InstalledMap,
  target: TargetInfo | null,
  targetId: TargetId,
  locale: Locale,
): BundleItemView[] {
  return bundle.items.map((id) => {
    const item = itemsById.get(id) ?? null;
    if (!item) return { id, item: null, availability: 'missing' };
    if (installedForTarget[id]) return { id, item, availability: 'installed' };

    const compat = target
      ? getCompatibility(item, target, locale)
      : {
          compatible:
            isCompatible(item, targetId) && !(item.kind === 'plugin' && targetId !== 'opencode'),
          reason: null,
        };
    if (!compat.compatible) {
      return { id, item, availability: 'incompatible', detail: compat.reason ?? undefined };
    }
    if (mcpNeedsParams(item)) return { id, item, availability: 'needsParams' };
    return { id, item, availability: 'ready' };
  });
}

export function getBundleProgress(views: BundleItemView[]): BundleProgress {
  let installed = 0;
  let ready = 0;
  for (const view of views) {
    if (view.availability === 'installed') installed += 1;
    else if (view.availability === 'ready') ready += 1;
  }
  return {
    total: views.length,
    installed,
    ready,
    available: installed + ready,
  };
}
