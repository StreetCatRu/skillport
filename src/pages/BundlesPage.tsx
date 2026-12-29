import { ArrowUpRight, Check, Layers } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BUNDLE_ICONS, BundleDialog } from '../components/BundleDialog';
import { PageHeader } from '../components/PageHeader';
import { getKindInfo } from '../data/catalog';
import { getBundleProgress, resolveBundleItems } from '../lib/bundleUtils';
import { KIND_VISUALS } from '../lib/catalogVisuals';
import { useI18n } from '../lib/i18n';
import type {
  Bundle,
  CatalogItem,
  CatalogKind,
  InstalledMap,
  InstallManyResult,
  TargetId,
  TargetInfo,
} from '../lib/types';

interface BundlesPageProps {
  bundles: Bundle[];
  items: CatalogItem[];
  installedForTarget: InstalledMap;
  targetId: TargetId;
  target: TargetInfo | null;
  onInstallItem: (item: CatalogItem) => Promise<InstallManyResult>;
  onOpenItem: (itemId: string) => void;
  onOpenCatalog: () => void;
}

const KIND_ORDER: CatalogKind[] = ['skill', 'mcp', 'plugin'];

/** Страница «Наборы»: готовые комплекты расширений под типовые задачи. */
export function BundlesPage({
  bundles,
  items,
  installedForTarget,
  targetId,
  target,
  onInstallItem,
  onOpenItem,
  onOpenCatalog,
}: BundlesPageProps) {
  const { locale, t } = useI18n();
  const [activeId, setActiveId] = useState<string | null>(null);

  const itemsById = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  const cards = useMemo(
    () =>
      bundles.map((bundle) => {
        const views = resolveBundleItems(
          bundle,
          itemsById,
          installedForTarget,
          target,
          targetId,
          locale,
        );
        const progress = getBundleProgress(views);
        const complete = progress.available > 0 && progress.ready === 0;
        const counts = KIND_ORDER.map((kind) => ({
          kind,
          count: views.filter((view) => view.item?.kind === kind).length,
        })).filter((entry) => entry.count > 0);
        return { bundle, views, progress, complete, counts };
      }),
    [bundles, itemsById, installedForTarget, target, targetId, locale],
  );

  const activeBundle = activeId ? bundles.find((bundle) => bundle.id === activeId) ?? null : null;

  return (
    <div className="page page--bundles">
      <PageHeader
        eyebrow={t('bundles.eyebrow')}
        title={t('bundles.title')}
        description={t('bundles.description')}
        aside={<span className="meta-chip">{bundles.length}</span>}
      />

      {cards.length === 0 ? (
        <section className="empty-state empty-state--compact" aria-live="polite">
          <span className="empty-state__glyph" aria-hidden="true">
            <Layers size={26} strokeWidth={1.8} />
          </span>
          <p>{t('bundles.empty')}</p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenCatalog}>
            {t('page.catalog')}
            <ArrowUpRight size={14} strokeWidth={2.2} />
          </button>
        </section>
      ) : (
        <div className="bundles-grid" role="list" aria-label={t('bundles.registerAria')}>
          {cards.map(({ bundle, views, progress, complete, counts }) => {
            const Icon = BUNDLE_ICONS[bundle.icon] ?? Layers;
            const pct =
              progress.available > 0
                ? Math.round((progress.installed / progress.available) * 100)
                : 0;
            const preview = views.slice(0, 4);
            const rest = views.length - preview.length;
            return (
              <div key={bundle.id} role="listitem">
                <button
                  type="button"
                  className={`bundle-card tone-${bundle.tone}${complete ? ' is-complete' : ''}`}
                  aria-label={t('bundles.openAria', { name: bundle.name })}
                  onClick={() => setActiveId(bundle.id)}
                >
                  <span className="bundle-card__top">
                    <span className="bundle-card__icon">
                      <Icon size={19} strokeWidth={2} />
                    </span>
                    <span className="bundle-card__kinds">
                      {counts.map(({ kind, count }) => {
                        const KindIcon = KIND_VISUALS[kind].icon;
                        return (
                          <span className="bundle-card__kind" key={kind}>
                            <KindIcon size={12} strokeWidth={2.1} aria-hidden="true" />
                            {getKindInfo(kind, locale).plural}
                            <strong>{count}</strong>
                          </span>
                        );
                      })}
                    </span>
                    {complete ? (
                      <span className="badge badge--done">
                        <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                        {t('bundles.installedAll')}
                      </span>
                    ) : null}
                  </span>

                  <span className="bundle-card__name">{bundle.name}</span>
                  <span className="bundle-card__tagline">{bundle.tagline}</span>

                  <span className="bundle-card__items">
                    {preview.map((view) => (
                      <span className="bundle-card__item" key={view.id}>
                        <span
                          className={`bundle-card__dot tone-${
                            view.item ? KIND_VISUALS[view.item.kind].tone : 'iris'
                          }`}
                          aria-hidden="true"
                        />
                        {view.item?.name ?? view.id}
                      </span>
                    ))}
                    {rest > 0 ? (
                      <span className="bundle-card__more">
                        {t('bundles.moreItems', { count: rest })}
                      </span>
                    ) : null}
                  </span>

                  <span className="bundle-card__foot">
                    <span className="bundle-card__progress">
                      <span className="bundle-card__bar" aria-hidden="true">
                        <span style={{ width: `${pct}%` }} />
                      </span>
                      <span className="bundle-card__progress-label">
                        {t('bundles.progress', {
                          done: progress.installed,
                          total: progress.available,
                        })}
                      </span>
                    </span>
                    <span className="bundle-card__cta" aria-hidden="true">
                      <ArrowUpRight size={15} strokeWidth={2.3} />
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeBundle ? (
        <BundleDialog
          key={`${activeBundle.id}:${targetId}`}
          bundle={activeBundle}
          itemsById={itemsById}
          installedForTarget={installedForTarget}
          target={target}
          targetId={targetId}
          onClose={() => setActiveId(null)}
          onInstallItem={onInstallItem}
          onOpenItem={(itemId) => {
            setActiveId(null);
            onOpenItem(itemId);
          }}
        />
      ) : null}
    </div>
  );
}
