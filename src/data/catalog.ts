import { LOCALES, translate, type MessageKey } from '../lib/i18nCore';
import { localeTag } from '../lib/format';
import type {
  CatalogCategory,
  CatalogFilter,
  CatalogItem,
  CatalogKind,
  CatalogSort,
  CatalogStats,
  InstalledMap,
  Locale,
  LocalizedCatalogEntry,
  RemoteCatalogPayload,
  TargetId,
} from '../lib/types';
import { setRemoteBundles } from './bundles';
import { getCatalogMeta } from './catalogMeta';
import enCatalogJson from './enCatalog.json';
import zhCatalogJson from './zhCatalog.json';
import { mcpItems } from './mcp';
import { pluginItems } from './plugins';
import { skillItems } from './skills';

export interface KindInfo {
  kind: CatalogKind;
  singular: string;
  plural: string;
  description: string;
}

const KIND_IDS: CatalogKind[] = ['skill', 'mcp', 'plugin'];

const CATEGORY_IDS: CatalogCategory[] = [
  'design',
  'docs',
  'media',
  'dev',
  'web',
  'data',
  'search',
  'devops',
  'integrations',
  'productivity',
  'meta',
];

function kindKey(kind: CatalogKind, field: 'singular' | 'plural' | 'desc'): MessageKey {
  return `kind.${kind}.${field}` as MessageKey;
}

function categoryKey(category: CatalogCategory): MessageKey {
  return `cat.${category}` as MessageKey;
}

export function getCatalogKinds(locale: Locale = 'ru'): KindInfo[] {
  return KIND_IDS.map((kind) => ({
    kind,
    singular: translate(locale, kindKey(kind, 'singular')),
    plural: translate(locale, kindKey(kind, 'plural')),
    description: translate(locale, kindKey(kind, 'desc')),
  }));
}

/** Статический список типов на русском (для экспорта каталога и совместимости). */
export const catalogKinds: KindInfo[] = getCatalogKinds('ru');

export function getCatalogCategories(locale: Locale = 'ru'): Array<{ id: CatalogCategory; label: string }> {
  return CATEGORY_IDS.map((id) => ({ id, label: translate(locale, categoryKey(id)) }));
}

/** Русские подписи категорий (для экспорта каталога). */
export const CATALOG_CATEGORIES: Array<{ id: CatalogCategory; label: string }> =
  getCatalogCategories('ru');

const KIND_INFO: Record<CatalogKind, KindInfo> = Object.fromEntries(
  catalogKinds.map((entry) => [entry.kind, entry]),
) as Record<CatalogKind, KindInfo>;

/** Базовый (русский) встроенный каталог Skillport: навыки, MCP-серверы и плагины OpenCode. */
const BUILTIN_CATALOG_ITEMS: CatalogItem[] = [...skillItems, ...mcpItems, ...pluginItems].map(
  (item) => ({ ...item, ...getCatalogMeta(item) }),
);

/** Встроенный каталог без учёта удалённого снимка (для экспорта и сборки). */
export const catalogItems: CatalogItem[] = BUILTIN_CATALOG_ITEMS;

/* --------------------- Локализованный контент каталога --------------------- */

type LocalizedLocale = Exclude<Locale, 'ru'>;

const BUILTIN_LOCALIZED: Record<LocalizedLocale, Record<string, LocalizedCatalogEntry>> = {
  en: enCatalogJson as unknown as Record<string, LocalizedCatalogEntry>,
  zh: zhCatalogJson as unknown as Record<string, LocalizedCatalogEntry>,
};

/* ---------------------- Удалённый каталог без релиза ----------------------- */

let remoteCatalog: RemoteCatalogPayload | null = null;
let activeBaseItems: CatalogItem[] = BUILTIN_CATALOG_ITEMS;
let baseById = new Map(activeBaseItems.map((item) => [item.id, item]));
let localizedCache: Partial<Record<LocalizedLocale, CatalogItem[]>> = {};
let catalogRevision = 0;
const catalogListeners = new Set<() => void>();

/** Подписка React на смену удалённого каталога (useSyncExternalStore). */
export function subscribeCatalog(listener: () => void): () => void {
  catalogListeners.add(listener);
  return () => {
    catalogListeners.delete(listener);
  };
}

export function getCatalogRevision(): number {
  return catalogRevision;
}

export function hasRemoteCatalog(): boolean {
  return remoteCatalog !== null;
}

/**
 * Применяет проверенный снимок удалённого каталога: расширения и переводы
 * заменяют встроенные, наборы — список из снимка. null возвращает встроенный
 * каталог. Подписчики (App) получают уведомление и перерисовываются.
 */
export function applyRemoteCatalog(remote: RemoteCatalogPayload | null): void {
  const next = remote && Array.isArray(remote.items) && remote.items.length > 0 ? remote : null;
  if (!next && !remoteCatalog) return;
  remoteCatalog = next;
  activeBaseItems = next ? next.items : BUILTIN_CATALOG_ITEMS;
  baseById = new Map(activeBaseItems.map((item) => [item.id, item]));
  localizedCache = {};
  setRemoteBundles(next ? next.bundles ?? [] : null, next ? next.bundleLocales ?? null : null);
  catalogRevision += 1;
  for (const listener of catalogListeners) listener();
}

function localizedContentFor(locale: LocalizedLocale): Record<string, LocalizedCatalogEntry> {
  const remote = remoteCatalog?.locales?.[locale];
  if (!remote) return BUILTIN_LOCALIZED[locale];
  return { ...BUILTIN_LOCALIZED[locale], ...remote };
}

/** Названия записей на языке локали — нужны для подписей зависимостей-расширений. */
function buildLocalizedNames(content: Record<string, LocalizedCatalogEntry>): Map<string, string> {
  const names = new Map<string, string>();
  for (const item of activeBaseItems) {
    const entry = content[item.id];
    if (entry) names.set(item.id, entry.name);
  }
  return names;
}

function localizeItem(
  item: CatalogItem,
  content: Record<string, LocalizedCatalogEntry>,
  names: Map<string, string>,
): CatalogItem {
  const entry = content[item.id];
  if (!entry) return item;

  let runtimeIndex = 0;
  const dependencies = item.dependencies?.map((dependency) => {
    if (dependency.kind === 'runtime') {
      const label = entry.dependencies?.[runtimeIndex];
      runtimeIndex += 1;
      return label ? { ...dependency, label } : dependency;
    }
    if (dependency.itemId && names.has(dependency.itemId)) {
      return { ...dependency, label: names.get(dependency.itemId) as string };
    }
    return dependency;
  });

  let install = item.install;
  if (install.kind === 'mcp' && entry.fields && install.fields) {
    install = {
      ...install,
      fields: install.fields.map((field) => {
        const translated = entry.fields?.[field.key];
        return translated
          ? { ...field, label: translated.label, help: translated.help || undefined }
          : field;
      }),
    };
  }

  return {
    ...item,
    name: entry.name,
    tagline: entry.tagline,
    description: entry.description,
    whatYouGet: entry.whatYouGet,
    tags: entry.tags,
    dependencies,
    install,
  };
}

/** Каталог на выбранном языке (с учётом удалённого снимка, если он применён). */
export function getCatalogItems(locale: Locale = 'ru'): CatalogItem[] {
  if (locale === 'ru') return activeBaseItems;
  const content = localizedContentFor(locale);
  if (!localizedCache[locale]) {
    const names = buildLocalizedNames(content);
    localizedCache[locale] = activeBaseItems.map((item) => localizeItem(item, content, names));
  }
  return localizedCache[locale] as CatalogItem[];
}

export function getKindInfo(kind: CatalogKind, locale: Locale = 'ru'): KindInfo {
  if (locale === 'ru') return KIND_INFO[kind];
  return {
    kind,
    singular: translate(locale, kindKey(kind, 'singular')),
    plural: translate(locale, kindKey(kind, 'plural')),
    description: translate(locale, kindKey(kind, 'desc')),
  };
}

export function getKindLabel(kind: CatalogFilter, locale: Locale = 'ru'): string {
  if (kind === 'all') return translate(locale, 'kind.all.lower');
  return getKindInfo(kind, locale).plural;
}

export function getFilterLabel(filter: CatalogFilter, locale: Locale = 'ru'): string {
  return filter === 'all' ? translate(locale, 'kind.all.plural') : getKindInfo(filter, locale).plural;
}

export function getCategoryLabel(category: CatalogCategory, locale: Locale = 'ru'): string {
  if (locale === 'ru') {
    return CATALOG_CATEGORIES.find((entry) => entry.id === category)?.label ?? category;
  }
  return translate(locale, categoryKey(category));
}

export function isCompatible(item: CatalogItem, targetId: TargetId): boolean {
  return !item.compatibility || item.compatibility.includes(targetId);
}

export function getCatalogStats(
  items: CatalogItem[],
  installedForTarget?: InstalledMap,
): CatalogStats {
  const stats: CatalogStats = { skills: 0, mcp: 0, plugins: 0, total: items.length, installed: 0 };
  for (const item of items) {
    if (item.kind === 'skill') stats.skills += 1;
    else if (item.kind === 'mcp') stats.mcp += 1;
    else stats.plugins += 1;
    if (installedForTarget && installedForTarget[item.id]) stats.installed += 1;
  }
  return stats;
}

export function countByKind(items: CatalogItem[]): Record<CatalogFilter, number> {
  const counts: Record<CatalogFilter, number> = { all: items.length, skill: 0, mcp: 0, plugin: 0 };
  for (const item of items) counts[item.kind] += 1;
  return counts;
}

export function countByCategory(
  items: CatalogItem[],
  kind: CatalogFilter,
  locale: Locale = 'ru',
): Array<{ id: CatalogCategory; label: string; count: number }> {
  const scope = kind === 'all' ? items : items.filter((item) => item.kind === kind);
  const counts = new Map<CatalogCategory, number>();
  for (const item of scope) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  return getCatalogCategories(locale)
    .filter((entry) => (counts.get(entry.id) ?? 0) > 0)
    .map((entry) => ({
      ...entry,
      count: counts.get(entry.id) ?? 0,
    }));
}

function buildSearchText(item: CatalogItem): string {
  const base = baseById.get(item.id) ?? item;
  const parts: string[] = [
    item.name,
    base.name,
    item.id,
    item.tagline,
    base.tagline,
    item.description,
    base.description,
    item.author,
    ...item.tags,
    ...base.tags,
  ];
  const install = item.install;
  if (install.kind === 'skill') {
    parts.push(install.source.owner, install.source.repo, install.slug, install.source.dir);
  } else if (install.kind === 'mcp') {
    parts.push(install.slug, install.package);
  } else {
    parts.push(install.package);
  }
  // Тип и категория ищутся на всех языках, в какой бы локали ни был интерфейс.
  for (const locale of LOCALES) {
    parts.push(
      getKindInfo(item.kind, locale).singular,
      getKindInfo(item.kind, locale).plural,
      getCategoryLabel(item.category, locale),
    );
  }
  return parts.join(' ').toLowerCase();
}

const searchIndex = new WeakMap<CatalogItem, string>();

function getSearchText(item: CatalogItem): string {
  let text = searchIndex.get(item);
  if (!text) {
    text = buildSearchText(item);
    searchIndex.set(item, text);
  }
  return text;
}

export interface CatalogQuery {
  query: string;
  kind: CatalogFilter;
  category: CatalogCategory | 'all';
  /** Фильтр по совместимости с агентом; 'all' — без ограничения. */
  agent?: TargetId | 'all';
  /** Только отмеченные как проверенные. */
  verifiedOnly?: boolean;
}

export function filterCatalogItems(items: CatalogItem[], options: CatalogQuery): CatalogItem[] {
  const tokens = options.query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

  return items.filter((item) => {
    if (options.kind !== 'all' && item.kind !== options.kind) return false;
    if (options.category !== 'all' && item.category !== options.category) return false;
    if (options.verifiedOnly && !item.verified) return false;
    if (options.agent && options.agent !== 'all' && !isCompatible(item, options.agent)) {
      return false;
    }
    if (tokens.length === 0) return true;
    const haystack = getSearchText(item);
    return tokens.every((token) => haystack.includes(token));
  });
}

/** Сортировка результатов каталога. Исходный массив не изменяется. */
export function sortCatalogItems(
  items: CatalogItem[],
  sort: CatalogSort = 'default',
  locale: Locale = 'ru',
): CatalogItem[] {
  if (sort === 'default') return items;
  const collator = localeTag(locale);
  const byPopularity = (a: CatalogItem, b: CatalogItem) =>
    (b.popularity ?? 0) - (a.popularity ?? 0) || a.name.localeCompare(b.name, collator);
  const copy = [...items];
  if (sort === 'recent') {
    return copy.sort(
      (a, b) =>
        (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') || byPopularity(a, b),
    );
  }
  if (sort === 'verified') {
    return copy.sort(
      (a, b) => Number(Boolean(b.verified)) - Number(Boolean(a.verified)) || byPopularity(a, b),
    );
  }
  return copy.sort(byPopularity);
}

export interface CatalogQueryOptions extends CatalogQuery {
  sort?: CatalogSort;
  locale?: Locale;
}

/** Фильтрация + сортировка — единая точка для обзора и каталога. */
export function queryCatalogItems(items: CatalogItem[], options: CatalogQueryOptions): CatalogItem[] {
  return sortCatalogItems(
    filterCatalogItems(items, options),
    options.sort ?? 'default',
    options.locale ?? 'ru',
  );
}

/** Форматированная дата обновления записи каталога. */
export function formatUpdatedAt(value: string | undefined, locale: Locale = 'ru'): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
