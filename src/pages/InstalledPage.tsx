import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  CircleArrowUp,
  CircleCheck,
  FolderOpen,
  PackagePlus,
  Plug,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  TriangleAlert,
  Undo2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EmptyInstalledArt } from '../components/Illustrations';
import { PageHeader } from '../components/PageHeader';
import { getKindInfo } from '../data/catalog';
import { hasCatalogUpdate } from '../lib/catalogDetails';
import { KIND_VISUALS } from '../lib/catalogVisuals';
import { displayPath } from '../lib/format';
import { useI18n, type MessageKey } from '../lib/i18n';
import { TARGET_VISUALS } from '../lib/targetVisuals';
import type {
  CatalogItem,
  DiagnosticsReport,
  HistoryAction,
  HistoryEntryView,
  InstallResult,
  InstalledRecord,
  InstalledState,
  PageId,
  RollbackResult,
  TargetId,
  TargetInfo,
  UninstallResult,
} from '../lib/types';

interface InstalledPageProps {
  items: CatalogItem[];
  installed: InstalledState;
  targetList: TargetInfo[];
  activeTargetId: TargetId;
  homeDir: string | null;
  removing: Record<string, boolean>;
  updating: Record<string, boolean>;
  bulkUpdating: { done: number; total: number } | null;
  history: HistoryEntryView[];
  rollbackBusyId: string | null;
  onRemove: (item: CatalogItem, targetId: TargetId) => Promise<UninstallResult>;
  onUpdate: (item: CatalogItem, targetId: TargetId) => Promise<InstallResult>;
  onUpdateAll: () => void;
  onRollback: (entryId: string) => Promise<RollbackResult>;
  onDiagnose: () => Promise<DiagnosticsReport>;
  onReveal: (item: CatalogItem, targetId: TargetId) => void;
  onOpenItem: (itemId: string) => void;
  onNavigate: (page: PageId) => void;
}

const STEPS: Array<{
  num: string;
  titleKey: MessageKey;
  textKey: MessageKey;
  icon: typeof Sparkles;
  tone: 'lime' | 'aqua' | 'iris';
}> = [
  {
    num: '01',
    titleKey: 'installed.steps.skills.title',
    textKey: 'installed.steps.skills.text',
    icon: Sparkles,
    tone: 'lime',
  },
  {
    num: '02',
    titleKey: 'installed.steps.mcp.title',
    textKey: 'installed.steps.mcp.text',
    icon: Plug,
    tone: 'aqua',
  },
  {
    num: '03',
    titleKey: 'installed.steps.care.title',
    textKey: 'installed.steps.care.text',
    icon: ShieldCheck,
    tone: 'iris',
  },
];

const HISTORY_COLLAPSED = 8;

const HISTORY_ACTION_META: Record<
  HistoryAction,
  {
    labelKey: MessageKey;
    icon: typeof PackagePlus;
    tone: 'lime' | 'aqua' | 'iris' | 'amber' | 'green';
  }
> = {
  install: { labelKey: 'installed.history.action.install', icon: PackagePlus, tone: 'lime' },
  update: { labelKey: 'installed.history.action.update', icon: CircleArrowUp, tone: 'aqua' },
  reinstall: {
    labelKey: 'installed.history.action.reinstall',
    icon: RefreshCw,
    tone: 'iris',
  },
  uninstall: { labelKey: 'installed.history.action.uninstall', icon: Trash2, tone: 'amber' },
  rollback: { labelKey: 'installed.history.action.rollback', icon: Undo2, tone: 'green' },
};

interface InstalledEntry {
  record: InstalledRecord;
  item: CatalogItem | null;
}

export function InstalledPage({
  items,
  installed,
  targetList,
  activeTargetId,
  homeDir,
  removing,
  updating,
  bulkUpdating,
  history,
  rollbackBusyId,
  onRemove,
  onUpdate,
  onUpdateAll,
  onRollback,
  onDiagnose,
  onReveal,
  onOpenItem,
  onNavigate,
}: InstalledPageProps) {
  const { locale, t, tn, tb, fmtDateTime } = useI18n();
  const [armedKey, setArmedKey] = useState<string | null>(null);
  const armTimer = useRef<number | null>(null);

  const [diagnostics, setDiagnostics] = useState<DiagnosticsReport | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const diagnoseSeq = useRef(0);

  const [armedHistoryId, setArmedHistoryId] = useState<string | null>(null);
  const historyArmTimer = useRef<number | null>(null);
  const [historyExpanded, setHistoryExpanded] = useState(false);

  useEffect(
    () => () => {
      if (armTimer.current) window.clearTimeout(armTimer.current);
      if (historyArmTimer.current) window.clearTimeout(historyArmTimer.current);
    },
    [],
  );

  /* При смене цели снимаем «взведённое» удаление. */
  useEffect(() => {
    setArmedKey(null);
  }, [activeTargetId]);

  const itemById = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  const groups = useMemo(() => {
    const order: TargetInfo[] = [];
    const active = targetList.find((target) => target.id === activeTargetId);
    if (active) order.push(active);
    for (const target of targetList) {
      if (target.id !== activeTargetId) order.push(target);
    }

    const result: Array<{ targetId: TargetId; name: string; entries: InstalledEntry[] }> = [];
    const seen = new Set<TargetId>();

    for (const target of order) {
      seen.add(target.id);
      const bucket = installed[target.id];
      if (!bucket) continue;
      const entries = Object.values(bucket).map((record) => ({
        record,
        item: itemById.get(record.itemId) ?? null,
      }));
      if (entries.length === 0) continue;
      entries.sort((a, b) => a.record.name.localeCompare(b.record.name, locale));
      result.push({ targetId: target.id, name: target.name, entries });
    }

    for (const targetId of Object.keys(installed) as TargetId[]) {
      const bucket = installed[targetId];
      if (seen.has(targetId) || !bucket) continue;
      const entries = Object.values(bucket).map((record) => ({
        record,
        item: itemById.get(record.itemId) ?? null,
      }));
      if (entries.length === 0) continue;
      result.push({
        targetId,
        name: TARGET_VISUALS[targetId]?.name ?? targetId,
        entries,
      });
    }
    return result;
  }, [installed, targetList, activeTargetId, itemById, locale]);

  const targetNameOfId = useCallback(
    (targetId: TargetId): string =>
      targetList.find((target) => target.id === targetId)?.name ??
      TARGET_VISUALS[targetId]?.name ??
      targetId,
    [targetList],
  );

  const total = useMemo(
    () => groups.reduce((sum, group) => sum + group.entries.length, 0),
    [groups],
  );
  const updatesCount = useMemo(
    () =>
      groups.reduce(
        (sum, group) =>
          sum +
          group.entries.filter(({ record, item }) => (item ? hasCatalogUpdate(item, record) : false))
            .length,
        0,
      ),
    [groups],
  );
  const hasInstalled = total > 0;
  const anyBusy =
    Boolean(bulkUpdating) ||
    Object.keys(updating).length > 0 ||
    Object.keys(removing).length > 0;
  const showToolbar = hasInstalled || history.length > 0;

  /* Диагностика: запускается по кнопке, а пока панель открыта — повторяется
     после каждого изменения установленного или истории, чтобы вывод не устаревал. */
  const runDiagnose = useCallback(async () => {
    const seq = ++diagnoseSeq.current;
    setDiagnosing(true);
    try {
      const report = await onDiagnose();
      if (seq === diagnoseSeq.current) setDiagnostics(report);
    } finally {
      if (seq === diagnoseSeq.current) setDiagnosing(false);
    }
  }, [onDiagnose]);

  const diagnosticsOpen = diagnostics !== null;
  useEffect(() => {
    if (!diagnosticsOpen) return;
    void runDiagnose();
    // Панель уже открыта: перезапуск нужен только при изменении данных.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installed, history]);

  const problemEntries = useMemo(() => {
    if (!diagnostics) return [];
    return diagnostics.entries
      .filter((entry) => entry.status !== 'ok')
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'error' ? -1 : 1;
        return a.name.localeCompare(b.name, locale);
      });
  }, [diagnostics, locale]);
  const okEntries = useMemo(() => {
    if (!diagnostics) return [];
    return diagnostics.entries
      .filter((entry) => entry.status === 'ok')
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [diagnostics, locale]);

  const visibleHistory = historyExpanded ? history : history.slice(0, HISTORY_COLLAPSED);

  const handleRemoveClick = (item: CatalogItem, targetId: TargetId) => {
    const key = `${targetId}:${item.id}`;
    if (removing[key]) return;
    if (armedKey !== key) {
      setArmedKey(key);
      if (armTimer.current) window.clearTimeout(armTimer.current);
      armTimer.current = window.setTimeout(() => setArmedKey(null), 3500);
      return;
    }
    if (armTimer.current) window.clearTimeout(armTimer.current);
    setArmedKey(null);
    void onRemove(item, targetId);
  };

  const handleRollbackClick = (entry: HistoryEntryView) => {
    if (rollbackBusyId || !entry.rollbackable) return;
    if (armedHistoryId !== entry.id) {
      setArmedHistoryId(entry.id);
      if (historyArmTimer.current) window.clearTimeout(historyArmTimer.current);
      historyArmTimer.current = window.setTimeout(() => setArmedHistoryId(null), 3500);
      return;
    }
    if (historyArmTimer.current) window.clearTimeout(historyArmTimer.current);
    setArmedHistoryId(null);
    void onRollback(entry.id);
  };

  const bulkLabel = bulkUpdating
    ? t('installed.updatingProgress', {
        done: Math.min(bulkUpdating.done + 1, bulkUpdating.total),
        total: bulkUpdating.total,
      })
    : updatesCount > 0
      ? t('installed.updateAllCount', { n: updatesCount })
      : t('installed.updateAll');

  return (
    <div className="page page--installed">
      <PageHeader
        eyebrow={t('page.installed')}
        title={t('installed.title')}
        description={t('installed.description')}
        aside={
          hasInstalled ? (
            <div className="installed-head-meta">
              <span className="meta-chip meta-chip--ok">
                <span className="meta-chip__dot" />
                {tn('installed.meta.count', total)}
              </span>
              {updatesCount > 0 ? (
                <span
                  className="meta-chip meta-chip--warn"
                  title={t('installed.meta.updatesTitle')}
                >
                  <CircleArrowUp size={13} strokeWidth={2.3} />
                  {tn('installed.meta.updates', updatesCount)}
                </span>
              ) : null}
            </div>
          ) : null
        }
      />

      {showToolbar ? (
        <div
          className="installed-toolbar"
          role="group"
          aria-label={t('installed.toolbar.aria')}
        >
          {hasInstalled ? (
            <button
              type="button"
              className={`btn btn--sm installed-toolbar__update-all${
                updatesCount > 0 ? ' btn--primary' : ' btn--secondary'
              }`}
              disabled={updatesCount === 0 || Boolean(bulkUpdating) || anyBusy}
              title={
                updatesCount > 0
                  ? t('installed.updateAllTitle')
                  : t('installed.updateAllTitleNone')
              }
              onClick={onUpdateAll}
            >
              {bulkUpdating ? (
                <RefreshCw size={15} strokeWidth={2.2} className="is-spinning" />
              ) : (
                <CircleArrowUp size={15} strokeWidth={2.2} />
              )}
              {bulkLabel}
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn--secondary btn--sm installed-toolbar__diagnose"
            disabled={diagnosing}
            title={t('installed.diagnose.titleAttr')}
            onClick={() => void runDiagnose()}
          >
            {diagnosing ? (
              <RefreshCw size={15} strokeWidth={2.2} className="is-spinning" />
            ) : (
              <ShieldCheck size={15} strokeWidth={2.2} />
            )}
            {diagnosing
              ? t('installed.diagnose.checking')
              : diagnostics
                ? t('installed.diagnose.recheck')
                : t('installed.diagnose.check')}
          </button>
        </div>
      ) : null}

      {diagnostics ? (
        <section className="diag-panel" aria-labelledby="diag-panel-title">
          <header className="diag-panel__head">
            <span className="diag-panel__icon" aria-hidden="true">
              <ShieldCheck size={17} strokeWidth={2.1} />
            </span>
            <div className="diag-panel__heading">
              <h2 id="diag-panel-title">{t('installed.diag.title')}</h2>
              <p>
                {diagnostics.ok
                  ? t('installed.diag.checkedAtCount', {
                      time: fmtDateTime(diagnostics.checkedAt),
                      count: diagnostics.summary.total,
                    })
                  : t('installed.diag.checkedAt', { time: fmtDateTime(diagnostics.checkedAt) })}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label={t('installed.diag.hide')}
              title={t('installed.diag.hideShort')}
              onClick={() => setDiagnostics(null)}
            >
              <X size={15} strokeWidth={2.2} />
            </button>
          </header>

          {!diagnostics.ok ? (
            <p className="diag-panel__error" role="alert">
              <CircleAlert size={15} strokeWidth={2.2} />
              {diagnostics.error ? tb(diagnostics.error) : t('error.diagnose')}
            </p>
          ) : (
            <>
              <div className="diag-panel__summary">
                <span className="diag-chip diag-chip--ok">
                  <CircleCheck size={14} strokeWidth={2.3} aria-hidden="true" />
                  {t('installed.diag.ok', { n: diagnostics.summary.ok })}
                </span>
                {diagnostics.summary.warning > 0 ? (
                  <span className="diag-chip diag-chip--warn">
                    <TriangleAlert size={14} strokeWidth={2.3} aria-hidden="true" />
                    {t('installed.diag.warning', { n: diagnostics.summary.warning })}
                  </span>
                ) : null}
                {diagnostics.summary.error > 0 ? (
                  <span className="diag-chip diag-chip--error">
                    <CircleAlert size={14} strokeWidth={2.3} aria-hidden="true" />
                    {t('installed.diag.error', { n: diagnostics.summary.error })}
                  </span>
                ) : null}
              </div>

              {problemEntries.length > 0 ? (
                <ul className="diag-list">
                  {problemEntries.map((entry) => (
                    <li
                      key={`${entry.targetId}:${entry.itemId}`}
                      className={`diag-row diag-row--${entry.status}`}
                    >
                      <span className="diag-row__icon" aria-hidden="true">
                        {entry.status === 'error' ? (
                          <CircleAlert size={15} strokeWidth={2.2} />
                        ) : (
                          <TriangleAlert size={15} strokeWidth={2.2} />
                        )}
                      </span>
                      <div className="diag-row__body">
                        <div className="diag-row__title">
                          <strong>{entry.name}</strong>
                          <span className="installed-card__kind">
                            {getKindInfo(entry.kind, locale).singular}
                          </span>
                          <span className="diag-row__target">
                            {targetNameOfId(entry.targetId)}
                          </span>
                        </div>
                        <ul className="diag-row__problems">
                          {entry.problems.map((problem) => (
                            <li key={problem}>{tb(problem)}</li>
                          ))}
                        </ul>
                      </div>
                      {entry.itemId ? (
                        <button
                          type="button"
                          className="btn btn--ghost btn--xs"
                          title={t('installed.diag.openCardTitle')}
                          onClick={() => onOpenItem(entry.itemId)}
                        >
                          {t('installed.diag.card')}
                          <ArrowUpRight size={12} strokeWidth={2.2} />
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : diagnostics.summary.total > 0 ? (
                <p className="diag-panel__all-ok">
                  <CircleCheck size={15} strokeWidth={2.3} aria-hidden="true" />
                  {t('installed.diag.allOk')}
                </p>
              ) : (
                <p className="diag-panel__empty">{t('installed.diag.empty')}</p>
              )}

              {okEntries.length > 0 ? (
                <details className="diag-ok">
                  <summary>
                    <ChevronDown
                      size={13}
                      strokeWidth={2.3}
                      className="diag-ok__chevron"
                      aria-hidden="true"
                    />
                    {t('installed.diag.okSummary', { n: okEntries.length })}
                  </summary>
                  <ul className="diag-ok__list">
                    {okEntries.map((entry) => (
                      <li key={`${entry.targetId}:${entry.itemId}`}>
                        <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                        <span className="diag-ok__name">{entry.name}</span>
                        <span className="diag-ok__target">
                          {targetNameOfId(entry.targetId)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}

              {diagnostics.backups.length > 0 ? (
                <div className="diag-backups">
                  <h3 className="dialog-section__title">{t('installed.diag.backupsTitle')}</h3>
                  <p className="diag-backups__note">{t('installed.diag.backupsNote')}</p>
                  <ul className="diag-backups__list">
                    {diagnostics.backups.map((backup) => (
                      <li key={backup.path}>
                        <span className="diag-backups__kind">
                          {backup.kind === 'config'
                            ? t('installed.diag.backupConfig')
                            : t('installed.diag.backupSkill')}
                          {backup.targetName ? ` · ${backup.targetName}` : ''}
                        </span>
                        <code className="installed-card__path" title={backup.path}>
                          {displayPath(backup.path, homeDir)}
                        </code>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          )}
        </section>
      ) : null}

      {hasInstalled ? (
        <div className="installed-groups">
          {groups.map((group) => {
            const visual = TARGET_VISUALS[group.targetId];
            const TargetIcon = visual?.icon;
            return (
              <section
                key={group.targetId}
                className="installed-group"
                aria-label={t('installed.group.aria', { name: group.name })}
              >
                <header className="installed-group__head">
                  <span className={`installed-group__icon tone-${visual?.tone ?? 'lime'}`}>
                    {TargetIcon ? <TargetIcon size={15} strokeWidth={2.1} /> : null}
                  </span>
                  <h2>{group.name}</h2>
                  <span className="installed-group__count">
                    {tn('installed.group.count', group.entries.length)}
                  </span>
                </header>

                <div className="installed-list">
                  {group.entries.map(({ record, item }) => {
                    const key = `${group.targetId}:${record.itemId}`;
                    const info = getKindInfo(record.kind, locale);
                    const kindVisual = KIND_VISUALS[record.kind];
                    const Icon = kindVisual.icon;
                    const armed = armedKey === key;
                    const busy = Boolean(removing[key]);
                    const updateBusy = Boolean(updating[key]);
                    const hasUpdate = item ? hasCatalogUpdate(item, record) : false;
                    const title = record.name;
                    return (
                      <article
                        key={key}
                        className={`installed-card tone-${kindVisual.tone}${
                          hasUpdate ? ' is-outdated' : ''
                        }`}
                      >
                        <span className="installed-card__icon">
                          <Icon size={19} strokeWidth={2} />
                        </span>
                        <div className="installed-card__body">
                          <div className="installed-card__title-row">
                            {item ? (
                              <button
                                type="button"
                                className="installed-card__title-btn"
                                title={t('installed.card.openCardTitle')}
                                onClick={() => onOpenItem(item.id)}
                              >
                                {title}
                              </button>
                            ) : (
                              <h3>{title}</h3>
                            )}
                            <span className="installed-card__kind">{info.singular}</span>
                            {record.version ? (
                              <span className="installed-card__version">v{record.version}</span>
                            ) : null}
                            {hasUpdate && item ? (
                              <>
                                <span
                                  className="installed-card__version-arrow"
                                  aria-label={t('installed.card.updateAvailable', {
                                    version: item.version,
                                  })}
                                >
                                  → v{item.version}
                                </span>
                                <span className="badge badge--update">
                                  <CircleArrowUp size={11} strokeWidth={2.4} aria-hidden="true" />
                                  {t('installed.card.hasUpdate')}
                                </span>
                              </>
                            ) : null}
                          </div>
                          <p className="installed-card__meta">
                            <span>
                              {t('installed.card.installedAt', {
                                time: fmtDateTime(record.installedAt),
                              })}
                            </span>
                            {record.path ? (
                              <>
                                <span className="installed-card__dot" aria-hidden="true">
                                  ·
                                </span>
                                <code className="installed-card__path" title={record.path}>
                                  {displayPath(record.path, homeDir)}
                                </code>
                              </>
                            ) : null}
                          </p>
                        </div>
                        <div className="installed-card__actions">
                          <button
                            type="button"
                            className="btn btn--ghost btn--xs"
                            title={t('installed.card.openFolderTitle')}
                            disabled={!record.path}
                            onClick={() =>
                              item ? onReveal(item, group.targetId) : undefined
                            }
                          >
                            <FolderOpen size={14} strokeWidth={2.1} />
                            <span className="installed-card__action-label">
                              {t('installed.card.openFolder')}
                            </span>
                          </button>
                          <button
                            type="button"
                            className={`btn btn--ghost btn--xs installed-card__update${
                              hasUpdate ? ' is-available' : ''
                            }`}
                            title={
                              !item
                                ? t('installed.card.updateUnavailable')
                                : hasUpdate
                                  ? t('installed.card.updateTo', { version: item.version })
                                  : t('installed.card.upToDate', { version: record.version })
                            }
                            disabled={
                              !item || !hasUpdate || updateBusy || busy || Boolean(bulkUpdating)
                            }
                            onClick={() => {
                              if (item) void onUpdate(item, group.targetId);
                            }}
                          >
                            {updateBusy ? (
                              <RefreshCw size={14} strokeWidth={2.2} className="is-spinning" />
                            ) : (
                              <CircleArrowUp size={14} strokeWidth={2.1} />
                            )}
                            <span className="installed-card__action-label">
                              {updateBusy
                                ? t('installed.card.updating')
                                : t('installed.card.update')}
                            </span>
                          </button>
                          <button
                            type="button"
                            className={`btn btn--ghost btn--xs installed-card__remove${armed ? ' is-armed' : ''}`}
                            disabled={busy}
                            onClick={() => {
                              if (item) void handleRemoveClick(item, group.targetId);
                            }}
                            onBlur={() => {
                              if (armed) setArmedKey(null);
                            }}
                          >
                            {busy ? (
                              <RefreshCw size={14} strokeWidth={2.2} className="is-spinning" />
                            ) : (
                              <Trash2 size={14} strokeWidth={2.1} />
                            )}
                            <span className="installed-card__action-label">
                              {busy
                                ? t('installed.card.removing')
                                : armed
                                  ? t('installed.card.removeArmed')
                                  : t('installed.card.remove')}
                            </span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section className="empty-state" aria-live="polite">
          <div className="empty-state__art">
            <EmptyInstalledArt />
          </div>
          <h2>{t('installed.empty.title')}</h2>
          <p>{t('installed.empty.text')}</p>
          <button type="button" className="btn btn--primary" onClick={() => onNavigate('catalog')}>
            {t('installed.empty.goCatalog')}
            <ArrowUpRight size={17} strokeWidth={2.3} />
          </button>
          <div className="stage-pill">
            <span className="stage-pill__dot" />
            {t('installed.empty.pill')}
          </div>
        </section>
      )}

      {history.length > 0 ? (
        <section className="history-section" aria-labelledby="history-title">
          <div className="section-heading">
            <h2 id="history-title">{t('installed.history.title')}</h2>
            <p>{t('installed.history.description')}</p>
          </div>
          <ul className="history-list">
            {visibleHistory.map((entry) => {
              const actionMeta = HISTORY_ACTION_META[entry.action] ?? HISTORY_ACTION_META.install;
              const ActionIcon = actionMeta.icon;
              const busy = rollbackBusyId === entry.id;
              const armed = armedHistoryId === entry.id;
              const rollbackOfEntry = entry.rollbackOf
                ? history.find((candidate) => candidate.id === entry.rollbackOf) ?? null
                : null;
              const metaParts = [fmtDateTime(entry.at)];
              if (entry.action === 'rollback' && rollbackOfEntry) {
                metaParts.push(
                  t('installed.history.rollbackOf', { time: fmtDateTime(rollbackOfEntry.at) }),
                );
              }
              if (entry.error) metaParts.push(t('installed.history.error', { error: tb(entry.error) }));
              if (!entry.rollbackable && entry.rollbackBlockedReason) {
                metaParts.push(tb(entry.rollbackBlockedReason));
              }
              return (
                <li
                  key={entry.id}
                  className={`history-row tone-${actionMeta.tone}${
                    entry.result === 'error' ? ' is-error' : ''
                  }`}
                >
                  <span className="history-row__icon" aria-hidden="true">
                    <ActionIcon size={15} strokeWidth={2.1} />
                  </span>
                  <div className="history-row__body">
                    <div className="history-row__title">
                      <strong>{t(actionMeta.labelKey)}</strong>
                      <span className="history-row__name">«{entry.name}»</span>
                      <span className="installed-card__kind">
                        {getKindInfo(entry.kind, locale).singular}
                      </span>
                      <span className="history-row__target">
                        {targetNameOfId(entry.targetId)}
                      </span>
                      {entry.version ? (
                        <span className="installed-card__version">v{entry.version}</span>
                      ) : null}
                      {entry.result === 'error' ? (
                        <span className="history-row__badge">{t('installed.history.failed')}</span>
                      ) : null}
                    </div>
                    <p className="history-row__meta">{metaParts.join(' · ')}</p>
                  </div>
                  <button
                    type="button"
                    className={`btn btn--ghost btn--xs history-row__rollback${
                      armed ? ' is-armed' : ''
                    }`}
                    disabled={
                      busy || rollbackBusyId !== null || !entry.rollbackable
                    }
                    title={
                      entry.rollbackable
                        ? t('installed.history.rollbackTitle')
                        : entry.rollbackBlockedReason
                          ? tb(entry.rollbackBlockedReason)
                          : t('installed.history.rollbackUnavailable')
                    }
                    onClick={() => handleRollbackClick(entry)}
                    onBlur={() => {
                      if (armed) setArmedHistoryId(null);
                    }}
                  >
                    {busy ? (
                      <RefreshCw size={14} strokeWidth={2.2} className="is-spinning" />
                    ) : (
                      <Undo2 size={14} strokeWidth={2.1} />
                    )}
                    <span className="installed-card__action-label">
                      {busy
                        ? t('installed.history.rollingBack')
                        : armed
                          ? t('installed.history.rollbackArmed')
                          : t('installed.history.rollback')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {history.length > HISTORY_COLLAPSED ? (
            <button
              type="button"
              className="btn btn--ghost btn--sm history-section__more"
              onClick={() => setHistoryExpanded((current) => !current)}
            >
              {historyExpanded
                ? t('installed.history.collapse')
                : t('installed.history.showAll', { n: history.length })}
            </button>
          ) : null}
        </section>
      ) : null}

      <section className="steps-section" aria-labelledby="steps-title">
        <div className="section-heading">
          <h2 id="steps-title">{t('installed.steps.title')}</h2>
          <p>{t('installed.steps.subtitle')}</p>
        </div>
        <div className="steps-grid">
          {STEPS.map(({ num, titleKey, textKey, icon: Icon, tone }) => (
            <article key={num} className={`step-card tone-${tone}`}>
              <div className="step-card__top">
                <span className="step-card__num">{num}</span>
                <span className="step-card__icon">
                  <Icon size={16} strokeWidth={2} />
                </span>
              </div>
              <h3>{t(titleKey)}</h3>
              <p>{t(textKey)}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
