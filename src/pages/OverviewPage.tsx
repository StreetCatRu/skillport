import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  PackageCheck,
  Plug,
  RefreshCw,
  Search,
  SearchX,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  X,
} from 'lucide-react';
import { useMemo, type ComponentType } from 'react';
import { CatalogCard } from '../components/CatalogCard';
import { FilterSelect, type FilterSelectOption } from '../components/FilterSelect';
import { HeroPortArt } from '../components/Illustrations';
import {
  CATALOG_CATEGORIES,
  countByKind,
  getCategoryLabel,
  getFilterLabel,
  isCompatible,
  queryCatalogItems,
} from '../data/catalog';
import { displayPath } from '../lib/format';
import { useI18n, type MessageKey } from '../lib/i18n';
import { getTargetState, TARGET_VISUALS } from '../lib/targetVisuals';
import { useNow } from '../lib/useNow';
import type {
  CatalogCategory,
  CatalogFilter,
  CatalogItem,
  CatalogSort,
  CatalogStats,
  InstalledMap,
  PageId,
  TargetId,
  TargetInfo,
} from '../lib/types';

interface OverviewPageProps {
  stats: CatalogStats;
  targetId: TargetId;
  target: TargetInfo | null;
  targets: TargetInfo[];
  homeDir: string | null;
  targetsChecking: boolean;
  targetsCheckedAt: string | null;
  detectedCount: number;
  onRefreshTargets: () => void;
  onNavigate: (page: PageId) => void;
  onOpenCatalogKind: (filter: CatalogFilter) => void;
  items: CatalogItem[];
  installed: InstalledMap;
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
  onOpenItem: (itemId: string) => void;
  onShowAllInCatalog: () => void;
}

interface StatCardConfig {
  key: keyof CatalogStats;
  labelKey: MessageKey;
  tone: 'lime' | 'aqua' | 'iris' | 'amber';
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

const STAT_CARDS: StatCardConfig[] = [
  {
    key: 'skills',
    labelKey: 'overview.stat.skills',
    tone: 'lime',
    icon: Sparkles,
  },
  {
    key: 'mcp',
    labelKey: 'overview.stat.mcp',
    tone: 'aqua',
    icon: Plug,
  },
  {
    key: 'plugins',
    labelKey: 'overview.stat.plugins',
    tone: 'iris',
    icon: Blocks,
  },
  {
    key: 'installed',
    labelKey: 'overview.stat.installed',
    tone: 'amber',
    icon: PackageCheck,
  },
];

const DASHBOARD_LIMIT = 6;
const KIND_FILTERS: CatalogFilter[] = ['all', 'skill', 'mcp', 'plugin'];

const STAT_TARGET_FILTER: Partial<Record<keyof CatalogStats, CatalogFilter>> = {
  skills: 'skill',
  mcp: 'mcp',
  plugins: 'plugin',
};

/** Ключ подписи возможностей среды для блока «Среда». */
function capabilitiesKey(caps: TargetInfo['capabilities']): MessageKey {
  const code = `${caps.skills ? 's' : ''}${caps.mcp ? 'm' : ''}${caps.plugins ? 'p' : ''}`;
  const map: Record<string, MessageKey> = {
    smp: 'overview.env.caps.smp',
    sm: 'overview.env.caps.sm',
    mp: 'overview.env.caps.mp',
    m: 'overview.env.caps.m',
    sp: 'overview.env.caps.sp',
    s: 'overview.env.caps.s',
    p: 'overview.env.caps.p',
  };
  return map[code] ?? 'overview.env.caps.s';
}

export function OverviewPage({
  stats,
  targetId,
  target,
  targets,
  homeDir,
  targetsChecking,
  targetsCheckedAt,
  detectedCount,
  onRefreshTargets,
  onNavigate,
  onOpenCatalogKind,
  items,
  installed,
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
  onOpenItem,
  onShowAllInCatalog,
}: OverviewPageProps) {
  const { locale, t, tn, fmtCheckedAgo, fmtDateTime } = useI18n();
  const visual = TARGET_VISUALS[targetId];
  const targetName = target?.name ?? visual.name;
  const envState = getTargetState(target, targetsChecking);
  const envLabel =
    envState === 'pending'
      ? t('overview.env.statePending')
      : envState === 'ok'
        ? t('overview.env.stateOk')
        : t('overview.env.stateOff');
  const now = useNow(30000);
  const checkedLabel = targetsCheckedAt ? fmtCheckedAgo(targetsCheckedAt, now) : '';
  const checkedTitle = targetsCheckedAt
    ? t('overview.env.checkedTitle', { time: fmtDateTime(targetsCheckedAt) })
    : undefined;

  const binaryIsWrapperOnly = Boolean(
    target?.binaryWrapperPath && target.binaryPath && target.binaryWrapperPath === target.binaryPath,
  );

  const kindCounts = useMemo(() => countByKind(items), [items]);
  const results = useMemo(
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
  const visibleItems = results.slice(0, DASHBOARD_LIMIT);

  const agentOptions = useMemo<FilterSelectOption[]>(() => {
    const list: FilterSelectOption[] = [{ value: 'all', label: t('filter.anyAgent') }];
    if (targets.length > 0) {
      for (const entry of targets) list.push({ value: entry.id, label: entry.name });
    } else {
      for (const [id, itemVisual] of Object.entries(TARGET_VISUALS)) {
        list.push({ value: id, label: itemVisual.name });
      }
    }
    return list;
  }, [targets, t]);

  const categoryOptions = useMemo<FilterSelectOption[]>(
    () => [
      { value: 'all', label: t('filter.allCategories') },
      ...CATALOG_CATEGORIES.map((entry) => ({
        value: entry.id,
        label: getCategoryLabel(entry.id, locale),
      })),
    ],
    [locale, t],
  );

  const sortOptions = useMemo<FilterSelectOption[]>(
    () => [
      { value: 'popular', label: t('sort.popular') },
      { value: 'recent', label: t('sort.recent') },
      { value: 'verified', label: t('sort.verified') },
    ],
    [t],
  );

  const hasDashboardFilter =
    query.trim().length > 0 ||
    filter !== 'all' ||
    category !== 'all' ||
    agentFilter !== 'all' ||
    verifiedOnly ||
    sort !== 'popular';

  const resetDashboardFilters = () => {
    onQueryChange('');
    onFilterChange('all');
    onCategoryChange('all');
    onAgentFilterChange('all');
    onVerifiedOnlyChange(false);
    onSortChange('popular');
  };

  return (
    <div className="page page--overview">
      <section className="hero" aria-labelledby="overview-title">
        <div className="hero__glow hero__glow--one" aria-hidden="true" />
        <div className="hero__glow hero__glow--two" aria-hidden="true" />

        <div className="hero__content">
          <div className="eyebrow hero__eyebrow">
            <span className="eyebrow__dot" />
            {t('overview.eyebrow')}
          </div>
          <h1 className="hero__title" id="overview-title">
            <span className="hero__title-line">{t('overview.title.lead')}</span>{' '}
            <span className="hero__title-accent">{t('overview.title.accent')}</span>
          </h1>
          <p className="hero__lead">{t('overview.lead')}</p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary" onClick={() => onNavigate('catalog')}>
              {t('overview.openCatalog')}
              <ArrowUpRight size={17} strokeWidth={2.3} />
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => onNavigate('targets')}>
              <Target size={16} strokeWidth={2} />
              {t('overview.chooseAgent')}
            </button>
          </div>
        </div>

        <div className="hero__art" aria-hidden="true">
          <HeroPortArt />
        </div>
      </section>

      <section className="stats-grid" aria-label={t('overview.stats.aria')}>
        {STAT_CARDS.map(({ key, labelKey, tone, icon: Icon }) => {
          const label = t(labelKey);
          const value = stats[key];
          const hint =
            value === 0
              ? t('overview.stat.zeroHint')
              : key === 'installed' && target
                ? t('overview.stat.inAgent', { name: target.name })
                : t('overview.stat.catalogHint');
          const kindFilter = STAT_TARGET_FILTER[key];
          const actionLabel = kindFilter
            ? t('overview.stat.openCatalogAria', { label: label.toLocaleLowerCase(locale) })
            : t('overview.stat.openInstalled');
          return (
            <button
              key={key}
              type="button"
              className={`stat-card tone-${tone}`}
              aria-label={`${label}: ${value}. ${actionLabel}`}
              title={actionLabel}
              onClick={() => {
                if (kindFilter) onOpenCatalogKind(kindFilter);
                else onNavigate('installed');
              }}
            >
              <span className="stat-card__top">
                <span className="stat-card__icon">
                  <Icon size={17} strokeWidth={2} />
                </span>
                <span className="stat-card__hint">
                  {hint}
                  <ArrowUpRight size={12} strokeWidth={2.3} aria-hidden="true" />
                </span>
              </span>
              <span className="stat-card__bottom">
                <span className="stat-card__value">{value}</span>
                <span className="stat-card__label">{label}</span>
              </span>
            </button>
          );
        })}
      </section>

      <div className="overview-grid">
        <section className="panel quickstart-panel" aria-labelledby="quickstart-title">
          <div className="panel__head">
            <div>
              <h2 className="panel__title" id="quickstart-title">
                {t('overview.qs.title')}
              </h2>
              <p className="panel__subtitle">{t('overview.qs.subtitle')}</p>
            </div>
            <span className="badge badge--done">{t('overview.qs.badge')}</span>
          </div>

          <ol className="quickstart">
            <li className="quickstart-step">
              <span className="quickstart-step__num">01</span>
              <div className="quickstart-step__body">
                <h3>{t('overview.qs.step1.title')}</h3>
                <p>
                  {t('overview.qs.step1.before')}
                  <strong>{targetName}</strong>
                  {t('overview.qs.step1.after')}
                </p>
              </div>
            </li>
            <li className="quickstart-step">
              <span className="quickstart-step__num">02</span>
              <div className="quickstart-step__body">
                <h3>{t('overview.qs.step2.title')}</h3>
                <p>{t('overview.qs.step2.text', { count: stats.total })}</p>
              </div>
            </li>
            <li className="quickstart-step">
              <span className="quickstart-step__num">03</span>
              <div className="quickstart-step__body">
                <h3>{t('overview.qs.step3.title')}</h3>
                <p>{t('overview.qs.step3.text')}</p>
                <div className="security-note" role="note">
                  <ShieldAlert size={15} strokeWidth={2.1} aria-hidden="true" />
                  <span>
                    <strong>{t('overview.qs.securityStrong')}</strong>
                    {t('overview.qs.securityText')}
                  </span>
                </div>
              </div>
            </li>
          </ol>

          <div className="quickstart-actions">
            <button type="button" className="text-link" onClick={() => onNavigate('catalog')}>
              {t('overview.qs.openCatalog')}
              <ArrowRight size={14} strokeWidth={2.2} />
            </button>
            <button type="button" className="text-link" onClick={() => onNavigate('installed')}>
              {stats.installed > 0
                ? t('overview.qs.installedCount', { count: stats.installed })
                : t('overview.qs.installedLink')}
              <ArrowRight size={14} strokeWidth={2.2} />
            </button>
          </div>
        </section>

        <section className="panel env-panel" aria-labelledby="env-title">
          <div className="panel__head">
            <div>
              <h2 className="panel__title" id="env-title">
                {t('overview.env.title', { name: targetName })}
              </h2>
              <p className="panel__subtitle">{t('overview.env.subtitle')}</p>
            </div>
            <span className={`env-state env-state--${envState}`}>
              <span className={`status-dot is-${envState}`} />
              {envLabel}
            </span>
          </div>

          {envState === 'pending' && !target ? (
            <div className="skeleton-group" aria-hidden="true">
              <div className="skeleton skeleton--label" />
              <div className="skeleton skeleton--field" />
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
            </div>
          ) : target?.installed ? (
            <>
              {target.binaryPath ? (
                <>
                  <div className="env-path">
                    <span className="env-path__label">
                      {binaryIsWrapperOnly
                        ? t('overview.env.programWrapper')
                        : target.detectedBy === 'manual'
                          ? t('overview.env.programManual')
                          : t('overview.env.program')}
                    </span>
                    <code title={target.binaryPath}>
                      {displayPath(target.binaryPath, homeDir)}
                    </code>
                    {binaryIsWrapperOnly ? (
                      <p className="env-path__hint">{t('overview.env.wrapperOnlyHint')}</p>
                    ) : null}
                  </div>
                  {target.binaryWrapperPath && target.binaryWrapperPath !== target.binaryPath ? (
                    <div className="env-path env-path--muted">
                      <span className="env-path__label">{t('overview.env.wrapperPath')}</span>
                      <code title={target.binaryWrapperPath}>
                        {displayPath(target.binaryWrapperPath, homeDir)}
                      </code>
                      <p className="env-path__hint">{t('overview.env.wrapperPathHint')}</p>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="env-path">
                  <span className="env-path__label">{t('overview.env.configDir')}</span>
                  <code title={target.configDir}>{displayPath(target.configDir, homeDir)}</code>
                </div>
              )}
              <div className="env-path">
                <span className="env-path__label">
                  {target.capabilities.skills ? t('overview.env.skills') : t('overview.env.mcpConfig')}
                </span>
                <code title={target.capabilities.skills ? target.skillsDir : target.mcpConfigPath}>
                  {displayPath(
                    target.capabilities.skills ? target.skillsDir : target.mcpConfigPath,
                    homeDir,
                  )}
                </code>
              </div>
              <p className="panel__note">
                {target.detectedBy === 'config' && target.binaryPath === null
                  ? `${t('overview.env.configOnlyNote', { name: target.name })} `
                  : ''}
                {t(capabilitiesKey(target.capabilities))}
              </p>
            </>
          ) : (
            <div className="env-note">
              <span className="env-note__icon">
                <Terminal size={16} strokeWidth={2} />
              </span>
              <div className="env-note__body">
                <p>{t('overview.env.notFound', { name: targetName })}</p>
                {target?.manualPathMissing && target.manualPath ? (
                  <p className="env-note__error">
                    {t('overview.env.manualMissing')}
                    <code>{target.manualPath}</code>
                  </p>
                ) : null}
                <button
                  type="button"
                  className="text-link env-note__action"
                  onClick={() => onNavigate('settings')}
                >
                  {t('overview.env.setManual')}
                  <ArrowRight size={14} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          )}

          <div className="env-actions">
            <div className="env-actions__left">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onRefreshTargets}
                disabled={targetsChecking}
              >
                <RefreshCw
                  size={14}
                  strokeWidth={2.2}
                  className={targetsChecking ? 'is-spinning' : undefined}
                />
                {t('overview.env.refresh')}
              </button>
              {checkedLabel ? (
                <span className="env-checked" title={checkedTitle}>
                  {checkedLabel}
                </span>
              ) : null}
            </div>
            <button type="button" className="text-link" onClick={() => onNavigate('targets')}>
              {detectedCount > 0
                ? t('overview.env.allAgentsCount', { count: detectedCount })
                : t('overview.env.allAgents')}
              <ArrowRight size={14} strokeWidth={2.2} />
            </button>
          </div>
        </section>
      </div>

      <section className="panel discover-panel" aria-labelledby="discover-title">
        <div className="panel__head discover-panel__head">
          <div>
            <h2 className="panel__title" id="discover-title">
              {t('overview.discover.title')}
            </h2>
            <p className="panel__subtitle">{t('overview.discover.subtitle')}</p>
          </div>
          <span className="meta-chip" aria-live="polite">
            {t('overview.discover.ofTotal', { shown: results.length, total: items.length })}
          </span>
        </div>

        <div className="discover-controls">
          <div className="search-field search-field--plain">
            <Search size={17} strokeWidth={2} className="search-field__icon" aria-hidden="true" />
            <label className="sr-only" htmlFor="overview-search">
              {t('overview.discover.searchAria')}
            </label>
            <input
              id="overview-search"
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
              placeholder={t('overview.discover.searchPlaceholder')}
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button
                type="button"
                className="search-field__clear"
                aria-label={t('overview.discover.clearAria')}
                title={t('common.clear')}
                onClick={() => onQueryChange('')}
              >
                <X size={15} strokeWidth={2.2} />
              </button>
            ) : null}
          </div>

          <div className="discover-row">
            <div className="filter-chips" role="group" aria-label={t('overview.discover.kindAria')}>
              {KIND_FILTERS.map((kind) => (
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

            <div className="discover-selects">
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
              </button>
              <FilterSelect
                label={t('filter.agent')}
                value={agentFilter}
                options={agentOptions}
                onChange={(value) => onAgentFilterChange(value as TargetId | 'all')}
              />
              <FilterSelect
                label={t('filter.category')}
                value={category}
                options={categoryOptions}
                onChange={(value) => onCategoryChange(value as CatalogCategory | 'all')}
              />
              <FilterSelect
                label={t('filter.sort')}
                value={sort}
                options={sortOptions}
                onChange={(value) => onSortChange(value as CatalogSort)}
              />
            </div>
          </div>
        </div>

        {visibleItems.length > 0 ? (
          <>
            <div className="catalog-grid discover-grid">
              {visibleItems.map((item) => (
                <CatalogCard
                  key={item.id}
                  item={item}
                  installed={Boolean(installed[item.id])}
                  compatible={isCompatible(item, targetId)}
                  onOpen={onOpenItem}
                />
              ))}
            </div>
            <div className="discover-foot">
              <span className="discover-foot__summary">
                {results.length > DASHBOARD_LIMIT
                  ? t('overview.discover.shownFirst', {
                      shown: visibleItems.length,
                      total: results.length,
                    })
                  : tn('overview.discover.foundOpen', results.length)}
              </span>
              <div className="discover-foot__actions">
                {hasDashboardFilter ? (
                  <button
                    type="button"
                    className="text-link"
                    onClick={resetDashboardFilters}
                  >
                    <X size={13} strokeWidth={2.3} />
                    {t('overview.discover.reset')}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={onShowAllInCatalog}
                >
                  {t('overview.discover.showAll')}
                  <ArrowRight size={14} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <section className="empty-state empty-state--compact discover-empty" aria-live="polite">
            <span className="empty-state__glyph" aria-hidden="true">
              <SearchX size={26} strokeWidth={1.8} />
            </span>
            <h2>{t('overview.discover.emptyTitle')}</h2>
            <p>
              {query.trim()
                ? t('overview.discover.emptyQuery', { query: query.trim() })
                : t('overview.discover.emptyFilters')}
            </p>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={resetDashboardFilters}
            >
              <X size={14} strokeWidth={2.3} />
              {t('overview.discover.reset')}
            </button>
          </section>
        )}
      </section>
    </div>
  );
}
