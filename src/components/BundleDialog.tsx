import {
  ArrowUpRight,
  Check,
  CircleAlert,
  CircleCheck,
  Download,
  FileText,
  Layers,
  Palette,
  RefreshCw,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { getCategoryLabel, getKindInfo } from '../data/catalog';
import { getBundleProgress, resolveBundleItems, type BundleItemView } from '../lib/bundleUtils';
import { KIND_VISUALS } from '../lib/catalogVisuals';
import { useI18n } from '../lib/i18n';
import { TARGET_VISUALS } from '../lib/targetVisuals';
import type {
  Bundle,
  BundleIcon,
  CatalogItem,
  InstalledMap,
  InstallManyResult,
  TargetId,
  TargetInfo,
} from '../lib/types';

/** Иконки наборов по ключу из данных каталога. */
export const BUNDLE_ICONS: Record<
  BundleIcon,
  ComponentType<{ size?: number; strokeWidth?: number }>
> = {
  rocket: Rocket,
  palette: Palette,
  server: Server,
  shield: ShieldCheck,
  sparkles: Sparkles,
  terminal: SquareTerminal,
  file: FileText,
  search: Search,
  layers: Layers,
};

interface BundleDialogProps {
  bundle: Bundle;
  itemsById: Map<string, CatalogItem>;
  installedForTarget: InstalledMap;
  target: TargetInfo | null;
  targetId: TargetId;
  onClose: () => void;
  onInstallItem: (item: CatalogItem) => Promise<InstallManyResult>;
  onOpenItem: (itemId: string) => void;
}

interface RunSummary {
  done: number;
  failed: number;
  total: number;
}

export function BundleDialog({
  bundle,
  itemsById,
  installedForTarget,
  target,
  targetId,
  onClose,
  onInstallItem,
  onOpenItem,
}: BundleDialogProps) {
  const { locale, t } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [runningAll, setRunningAll] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState<RunSummary | null>(null);

  const Icon = BUNDLE_ICONS[bundle.icon] ?? Layers;
  const targetName = target?.name ?? TARGET_VISUALS[targetId].name;

  const views = useMemo(
    () => resolveBundleItems(bundle, itemsById, installedForTarget, target, targetId, locale),
    [bundle, itemsById, installedForTarget, target, targetId, locale],
  );
  const progress = useMemo(() => getBundleProgress(views), [views]);
  const pendingViews = views.filter((view) => view.availability === 'ready' && view.item);
  const hasPlugins = views.some((view) => view.item?.kind === 'plugin');

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const runningRef = useRef(false);
  runningRef.current = runningAll || busyId !== null;

  /* Фокус, Escape и возврат фокуса после закрытия — как в карточке расширения. */
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (!runningRef.current) closeRef.current();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previous?.focus?.();
    };
  }, []);

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), [tabindex]:not([tabindex="-1"])',
    );
    if (!nodes || nodes.length === 0) return;
    const list = Array.from(nodes).filter((node) => node.offsetParent !== null);
    if (list.length === 0) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === dialogRef.current)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleBackdropMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !runningRef.current) onClose();
  };

  const installSingle = async (item: CatalogItem): Promise<boolean> => {
    setSummary(null);
    setBusyId(item.id);
    setErrors((current) => {
      if (!(item.id in current)) return current;
      const next = { ...current };
      delete next[item.id];
      return next;
    });
    try {
      const result = await onInstallItem(item);
      if (result.ok) return true;
      setErrors((current) => ({
        ...current,
        [item.id]: result.error ?? t('error.install'),
      }));
      return false;
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [item.id]: error instanceof Error ? error.message : t('error.install'),
      }));
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleInstallAll = async () => {
    if (runningRef.current) return;
    const pending = pendingViews
      .map((view) => view.item)
      .filter((item): item is CatalogItem => Boolean(item));
    if (pending.length === 0) return;
    setSummary(null);
    setRunningAll(true);
    let done = 0;
    let failed = 0;
    for (const item of pending) {
      const ok = await installSingle(item);
      if (ok) done += 1;
      else failed += 1;
    }
    setRunningAll(false);
    setSummary({ done, failed, total: pending.length });
  };

  const busyItem = busyId ? views.find((view) => view.id === busyId)?.item ?? null : null;
  const pendingCount = pendingViews.length;

  const renderStatus = (view: BundleItemView) => {
    const item = view.item;
    if (!item) {
      return (
        <span className="badge badge--phase">{t('bundle.item.missing')}</span>
      );
    }
    if (busyId === view.id) {
      return (
        <span className="bundle-item__busy" role="status">
          <RefreshCw size={13} strokeWidth={2.2} className="is-spinning" aria-hidden="true" />
          {t('bundle.installing')}
        </span>
      );
    }
    if (view.availability === 'installed') {
      return (
        <span className="badge badge--done">
          <Check size={12} strokeWidth={2.6} aria-hidden="true" />
          {t('bundle.item.done')}
        </span>
      );
    }
    if (view.availability === 'incompatible') {
      return (
        <span
          className="badge badge--phase"
          title={view.detail ?? t('bundle.item.incompatible', { target: targetName })}
        >
          {t('bundle.item.incompatible', { target: targetName })}
        </span>
      );
    }
    if (view.availability === 'needsParams') {
      return (
        <span className="badge badge--phase" title={t('bundle.item.needsParams')}>
          {t('bundle.item.needsParams')}
        </span>
      );
    }
    const failed = errors[view.id];
    return (
      <button
        type="button"
        className="btn btn--secondary btn--xs"
        disabled={runningAll || busyId !== null}
        onClick={() => void installSingle(item)}
      >
        {failed ? t('bundle.item.retry') : t('bundle.item.install')}
      </button>
    );
  };

  const summaryText = (run: RunSummary): string => {
    if (run.failed === 0) return t('bundle.summary.done', { done: run.done, total: run.total });
    if (run.done === 0) return t('bundle.summary.failed', { failed: run.failed, total: run.total });
    return t('bundle.summary.partial', {
      done: run.done,
      total: run.total,
      failed: run.failed,
    });
  };

  const content = (
    <div className="modal-backdrop" onMouseDown={handleBackdropMouseDown}>
      <div
        ref={dialogRef}
        className={`item-dialog bundle-dialog tone-${bundle.tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bundle-dialog-title"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
      >
        <header className="item-dialog__head">
          <span className="item-dialog__icon">
            <Icon size={19} strokeWidth={2} />
          </span>
          <div className="item-dialog__head-text">
            <span className="item-dialog__kind">{t('bundle.eyebrow')}</span>
            <span className="item-dialog__byline">
              {t('bundles.progress', { done: progress.installed, total: progress.available })}
            </span>
          </div>
          <button
            type="button"
            className="icon-btn item-dialog__close"
            onClick={onClose}
            disabled={runningAll}
            aria-label={t('common.close')}
            title={t('common.close')}
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </header>

        <div className="item-dialog__body bundle-dialog__body">
          <h2 className="item-dialog__title" id="bundle-dialog-title">
            {bundle.name}
          </h2>
          <p className="item-dialog__tagline">{bundle.tagline}</p>
          <p className="item-dialog__description">{bundle.description}</p>

          <section className="dialog-section" aria-label={t('bundle.itemsTitle')}>
            <h3 className="dialog-section__title">{t('bundle.itemsTitle')}</h3>
            <p className="dialog-section__note">
              {t('bundle.itemsNote', { target: targetName })}
            </p>
            <ul className="bundle-list">
              {views.map((view) => {
                const item = view.item;
                const visual = item ? KIND_VISUALS[item.kind] : null;
                const ItemIcon = visual?.icon ?? Layers;
                const error = errors[view.id];
                return (
                  <li
                    key={view.id}
                    className={`bundle-item${view.availability === 'installed' ? ' is-installed' : ''}${
                      view.availability === 'ready' ? '' : ' is-skipped'
                    }`}
                  >
                    <span
                      className={`bundle-item__icon tone-${visual?.tone ?? 'iris'}`}
                      aria-hidden="true"
                    >
                      <ItemIcon size={15} strokeWidth={2} />
                    </span>
                    <div className="bundle-item__body">
                      {item ? (
                        <button
                          type="button"
                          className="bundle-item__name"
                          title={item.tagline}
                          disabled={runningAll}
                          onClick={() => {
                            if (runningRef.current) return;
                            onClose();
                            onOpenItem(item.id);
                          }}
                        >
                          <span>{item.name}</span>
                          <ArrowUpRight size={12} strokeWidth={2.2} aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="bundle-item__name bundle-item__name--missing">
                          {view.id}
                        </span>
                      )}
                      {item ? (
                        <span className="bundle-item__meta">
                          {getKindInfo(item.kind, locale).singular}
                          <span aria-hidden="true">·</span>
                          {getCategoryLabel(item.category, locale)}
                          <span aria-hidden="true">·</span>
                          {item.author}
                        </span>
                      ) : null}
                      {error ? (
                        <span className="bundle-item__error" role="alert">
                          {error}
                        </span>
                      ) : null}
                    </div>
                    <div className="bundle-item__action">{renderStatus(view)}</div>
                  </li>
                );
              })}
            </ul>
            {hasPlugins ? (
              <p className="dialog-section__note bundle-dialog__compat">{t('bundle.compatNote')}</p>
            ) : null}
          </section>
        </div>

        {summary ? (
          <div className="item-dialog__feedback">
            <div
              className={`dialog-feedback dialog-feedback--${summary.failed > 0 ? 'error' : 'ok'}`}
              role={summary.failed > 0 ? 'alert' : 'status'}
            >
              {summary.failed > 0 ? (
                <CircleAlert size={16} strokeWidth={2.2} />
              ) : (
                <CircleCheck size={16} strokeWidth={2.2} />
              )}
              <span>{summaryText(summary)}</span>
            </div>
          </div>
        ) : null}

        <footer className="item-dialog__foot">
          <div className="item-dialog__foot-info" role="status" aria-live="polite">
            {runningAll || busyId ? (
              <span className="bundle-dialog__status">
                <RefreshCw size={13} strokeWidth={2.2} className="is-spinning" aria-hidden="true" />
                {busyItem
                  ? t('bundle.installingItem', { name: busyItem.name })
                  : t('bundle.installing')}
              </span>
            ) : pendingCount === 0 ? (
              t('bundle.nothingToInstall', { target: targetName })
            ) : null}
          </div>
          <div className="item-dialog__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onClose}
              disabled={runningAll}
            >
              {t('common.close')}
            </button>
            {pendingCount > 0 ? (
              <button
                type="button"
                className="btn btn--primary btn--sm bundle-dialog__install"
                onClick={() => void handleInstallAll()}
                disabled={runningAll || busyId !== null}
              >
                {runningAll ? (
                  <RefreshCw size={14} strokeWidth={2.2} className="is-spinning" aria-hidden="true" />
                ) : (
                  <Download size={14} strokeWidth={2.1} aria-hidden="true" />
                )}
                {progress.installed > 0
                  ? t('bundle.installRemaining', { count: pendingCount })
                  : t('bundle.installAllCount', { count: pendingCount })}
              </button>
            ) : null}
          </div>
        </footer>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
