import {
  Info,
  PackageCheck,
  PlusCircle,
  Search,
  SearchX,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CatalogCard } from '../components/CatalogCard';
import { FilterSelect, type FilterSelectOption } from '../components/FilterSelect';
import { EmptyCatalogArt } from '../components/Illustrations';
import { PageHeader } from '../components/PageHeader';
import { ProposeDialog } from '../components/ProposeDialog';
import {
  countByCategory,
  countByKind,
  getCategoryLabel,
  getFilterLabel,
  getKindInfo,
  isCompatible,
  queryCatalogItems,
} from '../data/catalog';
import { useI18n } from '../lib/i18n';
import { TARGET_VISUALS } from '../lib/targetVisuals';
import type {
  CatalogCategory,
  CatalogFilter,
  CatalogItem,
  CatalogSort,
  InstalledMap,
  TargetId,
  TargetInfo,
} from '../lib/types';

interface CatalogPageProps {
  items: CatalogItem[];
  installed: InstalledMap;
  targetId: TargetId;
  targetName: string;
  targets: TargetInfo[];
  query: string;
  onQueryChange: (value: string) => void;
  filter: CatalogFilter;
  onFilterChange: (filter: CatalogFilter) => void;
  category: CatalogCategory | 'all';
  onCategoryChange: (category: CatalogCategory | 'all') => void;
  agentFilter: TargetId | 'all';
  onAgentFilterChange: (agent: TargetId | 'all') => void;
  verifiedOnly: boolean;
  onVerifiedOnlyChange: (value: boolean) => void;
  sort: CatalogSort;
  onSortChange: (sort: CatalogSort) => void;
  focusTick: number;
  onOpenItem: (itemId: string) => void;
}

const FILTER_ORDER: CatalogFilter[] = ['all', 'skill', 'mcp', 'plugin'];

export function CatalogPage({
  items,
  installed,
  targetId,
  targetName,
  targets,
  query,
  onQueryChange,
  filter,
  onFilterChange,
  category,
  onCategoryChange,
  agentFilter,
  onAgentFilterChange,
  verifiedOnly,
  onVerifiedOnlyChange,
  sort,
  onSortChange,
  focusTick,
  onOpenItem,
}: CatalogPageProps) {
  const { locale, t, tn } = useI18n();
  const [proposeOpen, setProposeOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);
  const TargetIcon = TARGET_VISUALS[targetId].icon;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    searchRef.current?.focus();
    searchRef.current?.select();
  }, [focusTick]);

  const kindCounts = useMemo(() => countByKind(items), [items]);
  const categories = useMemo(() => countByCategory(items, filter), [items, filter]);

  useEffect(() => {
    if (category !== 'all' && !categories.some((entry) => entry.id === category)) {
      onCategoryChange('all');
    }
  }, [categories, category, onCategoryChange]);

  const filtered = useMemo(
    () =>
      queryCatalogItems(items, {
        query,
        kind: filter,
        category,
        agent: agentFilter,
        verifiedOnly,
        sort,
      }),
    [items, query, filter, category, agentFilter, verifiedOnly, sort],
  );

  const hasActiveFilter =
    query.trim().length > 0 ||
    filter !== 'all' ||
    category !== 'all' ||
    agentFilter !== 'all' ||
    verifiedOnly;
  const hasCustomSort = sort !== 'default';
  const installedCount = useMemo(
    () => items.filter((item) => Boolean(installed[item.id])).length,
    [items, installed],
  );
  const verifiedCount = useMemo(
    () =>
      items.filter((item) => item.verified && (filter === 'all' || item.kind === filter)).length,
    [items, filter],
  );

  const agentOptions = useMemo<FilterSelectOption[]>(() => {
    const list: FilterSelectOption[] = [{ value: 'all', label: t('filter.anyAgent') }];
    if (targets.length > 0) {
      for (const target of targets) list.push({ value: target.id, label: target.name });
    } else {
      for (const [id, visual] of Object.entries(TARGET_VISUALS)) {
        list.push({ value: id, label: visual.name });
      }
    }
    return list;
  }, [targets, t]);

  const sortOptions = useMemo<FilterSelectOption[]>(
    () => [
      { value: 'default', label: t('sort.default') },
      { value: 'popular', label: t('sort.popular') },
      { value: 'recent', label: t('sort.recent') },
      { value: 'verified', label: t('sort.verified') },
    ],
    [t],
  );

  const resetFilters = () => {
    onQueryChange('');
    onFilterChange('all');
    onCategoryChange('all');
    onAgentFilterChange('all');
    onVerifiedOnlyChange(false);
    onSortChange('default');
    searchRef.current?.focus();
  };

  const resultLabel = hasActiveFilter
    ? tn('catalog.found', filtered.length)
    : tn('catalog.total', items.length);

  return (
    <div className="page page--catalog">
      <PageHeader
        eyebrow={t('page.catalog')}
        title={t('catalog.title')}
        description={t('catalog.description', { target: targetName })}
        aside={
          <div className="page-header__aside-group">
            <span
              className="meta-chip meta-chip--ok"
              title={t('catalog.installedInTitle', { target: targetName, count: installedCount })}
            >
              <PackageCheck size={13} strokeWidth={2.3} />
              {installedCount > 0
                ? tn('catalog.installedChip', installedCount, {
                    target: targetName,
                    count: installedCount,
                  })
                : t('catalog.installedChip.zero', { target: targetName })}
            </span>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setProposeOpen(true)}
              title={t('catalog.proposeTitle')}
            >
              <PlusCircle size={15} strokeWidth={2.1} />
              {t('catalog.propose')}
            </button>
          </div>
        }
      />

      <div className="catalog-toolbar">
        <div className="search-field">
          <Search size={18} strokeWidth={2} className="search-field__icon" aria-hidden="true" />
          <label className="sr-only" htmlFor="catalog-search">
            {t('catalog.searchAria')}
          </label>
          <input
            id="catalog-search"
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                if (query) onQueryChange('');
                else event.currentTarget.blur();
              }
            }}
            placeholder={t('catalog.searchPlaceholder')}
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              className="search-field__clear"
              aria-label={t('overview.discover.clearAria')}
              title={t('common.clear')}
              onClick={() => {
                onQueryChange('');
                searchRef.current?.focus();
              }}
            >
              <X size={15} strokeWidth={2.2} />
            </button>
          ) : (
            <span className="search-kbd" aria-hidden="true">
              <kbd>Ctrl</kbd>
              <kbd>K</kbd>
            </span>
          )}
        </div>

        <div className="filter-row">
          <div className="filter-chips" role="group" aria-label={t('catalog.filterKindAria')}>
            {FILTER_ORDER.map((kind) => (
              <button
                key={kind}
                type="button"
                className={`filter-chip${filter === kind ? ' is-active' : ''}`}
                aria-pressed={filter === kind}
                onClick={() => onFilterChange(kind)}
              >
                {getFilterLabel(kind, locale)}
                <span className="filter-chip__count">{kindCounts[kind]}</span>
              </button>
            ))}
          </div>
          <span className="filter-result" aria-live="polite">
            {resultLabel}
          </span>
        </div>

        <div
          className="filter-chips filter-chips--categories"
          role="group"
          aria-label={t('catalog.filterCategoryAria')}
        >
          <button
            type="button"
            className={`filter-chip filter-chip--sm${category === 'all' ? ' is-active' : ''}`}
            aria-pressed={category === 'all'}
            onClick={() => onCategoryChange('all')}
          >
            {t('filter.allCategories')}
          </button>
          {categories.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`filter-chip filter-chip--sm${category === entry.id ? ' is-active' : ''}`}
              aria-pressed={category === entry.id}
              onClick={() => onCategoryChange(entry.id)}
            >
              {getCategoryLabel(entry.id, locale)}
              <span className="filter-chip__count">{entry.count}</span>
            </button>
          ))}
        </div>

        <div className="catalog-extras">
          <button
            type="button"
            className={`filter-chip filter-chip--sm filter-chip--verified${
              verifiedOnly ? ' is-active' : ''
            }`}
            aria-pressed={verifiedOnly}
            onClick={() => onVerifiedOnlyChange(!verifiedOnly)}
          >
            <ShieldCheck size={13} strokeWidth={2.2} aria-hidden="true" />
            {t('overview.discover.verifiedOnly')}
            <span className="filter-chip__count">{verifiedCount}</span>
          </button>
          <FilterSelect
            label={t('filter.agent')}
            value={agentFilter}
            options={agentOptions}
            onChange={(value) => onAgentFilterChange(value as TargetId | 'all')}
          />
          <FilterSelect
            label={t('filter.sort')}
            value={sort}
            options={sortOptions}
            onChange={(value) => onSortChange(value as CatalogSort)}
          />
          {hasActiveFilter || hasCustomSort ? (
            <button type="button" className="text-link catalog-extras__reset" onClick={resetFilters}>
              <X size={13} strokeWidth={2.3} />
              {t('catalog.reset')}
            </button>
          ) : null}
        </div>

        {filter !== 'all' ? (
          <p className="catalog-scope-note">
            <Info size={14} strokeWidth={2} />
            <span>{getKindInfo(filter, locale).description}</span>
          </p>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="catalog-grid">
          {filtered.map((item) => (
            <CatalogCard
              key={item.id}
              item={item}
              installed={Boolean(installed[item.id])}
              compatible={isCompatible(item, targetId)}
              onOpen={onOpenItem}
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <section className="empty-state" aria-live="polite">
          <div className="empty-state__art">
            <EmptyCatalogArt />
          </div>
          <h2>{t('catalog.emptyTitle')}</h2>
          <p>{t('catalog.emptyText')}</p>
        </section>
      ) : (
        <section className="empty-state empty-state--compact" aria-live="polite">
          <span className="empty-state__glyph" aria-hidden="true">
            <SearchX size={26} strokeWidth={1.8} />
          </span>
          <h2>{t('catalog.emptyFilteredTitle')}</h2>
          <p>
            {query.trim()
              ? t('catalog.emptyFilteredQuery', { query: query.trim() })
              : t('catalog.emptyFilteredFilters')}
          </p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={resetFilters}>
            <X size={14} strokeWidth={2.3} />
            {t('overview.discover.reset')}
          </button>
        </section>
      )}

      {filtered.length > 0 ? (
        <p className="catalog-footnote">
          <TargetIcon size={13} strokeWidth={2} />
          <span>{t('catalog.footnote', { target: targetName })}</span>
        </p>
      ) : null}

      {proposeOpen ? <ProposeDialog onClose={() => setProposeOpen(false)} /> : null}
    </div>
  );
}
