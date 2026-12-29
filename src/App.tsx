import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ItemDialog } from './components/ItemDialog';
import { Sidebar } from './components/Sidebar';
import { TitleBar } from './components/TitleBar';
import { getBundles } from './data/bundles';
import {
  applyRemoteCatalog,
  getCatalogItems,
  getCatalogRevision,
  getCatalogStats,
  isCompatible,
  subscribeCatalog,
} from './data/catalog';
import { bridge } from './lib/bridge';
import { getCompatibility, hasCatalogUpdate } from './lib/catalogDetails';
import { I18nProvider } from './lib/i18n';
import {
  localizeBackend,
  normalizeLocale,
  translate,
  type MessageKey,
  type MessageVars,
} from './lib/i18nCore';
import { DEFAULT_PREFERENCES } from './lib/navigation';
import { TARGET_VISUALS } from './lib/targetVisuals';
import type {
  Bundle,
  CatalogCategory,
  CatalogFilter,
  CatalogItem,
  CatalogSort,
  DiagnosticsReport,
  HistoryEntryView,
  InstallManyResult,
  InstallPayload,
  InstallResult,
  InstallStage,
  InstallTargetResult,
  InstalledRecord,
  InstalledState,
  Locale,
  PageId,
  Preferences,
  PreferencesPatch,
  RemoteCatalogRefreshResult,
  RemoteCatalogState,
  RevealResult,
  RollbackResult,
  SystemInfo,
  TargetId,
  TargetsInfo,
  ThemePreference,
  ToolsInfo,
  UninstallResult,
} from './lib/types';
import { BundlesPage } from './pages/BundlesPage';
import { CatalogPage } from './pages/CatalogPage';
import { InstalledPage } from './pages/InstalledPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { TargetsPage } from './pages/TargetsPage';

interface Toast {
  id: number;
  kind: 'ok' | 'error';
  text: string;
}

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement;
  if (theme === 'system') {
    root.dataset.theme = window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  } else {
    root.dataset.theme = theme;
  }
}

function targetNameOf(targets: TargetsInfo | null, targetId: TargetId): string {
  return targets?.targets.find((target) => target.id === targetId)?.name ?? TARGET_VISUALS[targetId].name;
}

export function App() {
  const [page, setPage] = useState<PageId>('overview');
  const [pageReady, setPageReady] = useState(false);
  const [prefs, setPrefs] = useState<Preferences>({ ...DEFAULT_PREFERENCES });
  const [maximized, setMaximized] = useState(false);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [targets, setTargets] = useState<TargetsInfo | null>(null);
  const [targetsChecking, setTargetsChecking] = useState(true);
  const locale = normalizeLocale(prefs.language);
  const t = useCallback(
    (key: MessageKey, vars?: MessageVars) => translate(locale, key, vars),
    [locale],
  );
  const tb = useCallback(
    (text: string | null | undefined) => localizeBackend(locale, text),
    [locale],
  );
  /* Удалённый каталог: ревизия меняется при применении снимка, поэтому
     items и bundles пересчитываются без перезагрузки страницы. */
  const catalogRevision = useSyncExternalStore(subscribeCatalog, getCatalogRevision);
  const items = useMemo<CatalogItem[]>(
    () => getCatalogItems(locale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale, catalogRevision],
  );
  const bundles = useMemo<Bundle[]>(
    () => getBundles(locale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale, catalogRevision],
  );
  const [remoteCatalog, setRemoteCatalog] = useState<RemoteCatalogState | null>(null);
  const [remoteRefreshing, setRemoteRefreshing] = useState(false);
  const [installed, setInstalled] = useState<InstalledState>({});
  const [tools, setTools] = useState<ToolsInfo | null>(null);
  const [toolsChecking, setToolsChecking] = useState(false);
  /* Фильтры каталога общие для обзора и страницы «Каталог»: так «Показать все
     в каталоге» открывает ту же выборку, а сортировки можно менять независимо. */
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [category, setCategory] = useState<CatalogCategory | 'all'>('all');
  const [agentFilter, setAgentFilter] = useState<TargetId | 'all'>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [catalogSort, setCatalogSort] = useState<CatalogSort>('default');
  const [dashboardSort, setDashboardSort] = useState<CatalogSort>('popular');
  const [searchFocusTick, setSearchFocusTick] = useState(0);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [installing, setInstalling] = useState<
    Record<string, { stage: InstallStage | 'starting'; targetId: TargetId }>
  >({});
  const [updating, setUpdating] = useState<Record<string, boolean>>({});
  const [bulkUpdating, setBulkUpdating] = useState<{ done: number; total: number } | null>(null);
  const [removing, setRemoving] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<HistoryEntryView[]>([]);
  const [rollbackBusyId, setRollbackBusyId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const mainRef = useRef<HTMLElement>(null);
  const prefsSeq = useRef(0);
  const toastSeq = useRef(0);
  const remoteCheckedRef = useRef(false);
  const targetsRef = useRef<TargetsInfo | null>(null);
  const prefsRef = useRef(prefs);
  targetsRef.current = targets;
  prefsRef.current = prefs;

  /* Первичная загрузка: настройки, среды ИИ-агентов, установленное, инструменты
     и сохранённый снимок удалённого каталога (сеть при этом не трогаем). */
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [
        prefsResult,
        targetsResult,
        infoResult,
        maxResult,
        installedResult,
        historyResult,
        remoteResult,
      ] = await Promise.allSettled([
        bridge.settings.get(),
        bridge.targets.detect(),
        bridge.system.info(),
        bridge.window.isMaximized(),
        bridge.catalog.state(),
        bridge.catalog.history(),
        bridge.catalog.remoteState(),
      ]);
      if (cancelled) return;

      if (remoteResult.status === 'fulfilled' && remoteResult.value) {
        applyRemoteCatalog(remoteResult.value.catalog);
        setRemoteCatalog(remoteResult.value);
      }

      const initialPrefs: Preferences =
        prefsResult.status === 'fulfilled'
          ? prefsResult.value
          : { ...DEFAULT_PREFERENCES, targetPaths: {} };
      setPrefs(initialPrefs);
      applyTheme(initialPrefs.theme);

      if (targetsResult.status === 'fulfilled') setTargets(targetsResult.value);
      setTargetsChecking(false);

      if (infoResult.status === 'fulfilled') setSystemInfo(infoResult.value);
      if (maxResult.status === 'fulfilled') setMaximized(maxResult.value);
      if (installedResult.status === 'fulfilled' && installedResult.value) {
        setInstalled(installedResult.value);
      }
      if (historyResult.status === 'fulfilled' && Array.isArray(historyResult.value)) {
        setHistory(historyResult.value);
      }

      setPage(initialPrefs.startPage);
      setPageReady(true);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Прогресс установки: приходит из главного процесса по мере скачивания и записи. */
  useEffect(
    () =>
      bridge.catalog.onProgress((progress) => {
        setInstalling((current) => {
          const active = current[progress.itemId];
          if (!active) return current;
          return {
            ...current,
            [progress.itemId]: {
              stage: progress.stage,
              targetId: progress.targetId ?? active.targetId,
            },
          };
        });
      }),
    [],
  );

  /* Тема: применяем выбор пользователя и следим за системной темой. */
  useEffect(() => {
    if (!pageReady) return;
    applyTheme(prefs.theme);
  }, [prefs.theme, pageReady]);

  useEffect(() => {
    if (!pageReady || prefs.theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = () => applyTheme('system');
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [prefs.theme, pageReady]);

  useEffect(() => {
    document.documentElement.dataset.animations = prefs.animations ? 'on' : 'off';
  }, [prefs.animations]);

  /* Язык документа нужен для переносов, озвучки и поиска по странице. */
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  /* Состояние окна (развёрнуто / восстановлено). */
  useEffect(() => bridge.window.onMaximizedChange(setMaximized), []);

  /* Горячая клавиша Ctrl+K — перейти в каталог и сфокусировать поиск. */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        if (activeItemId) return;
        event.preventDefault();
        setPage('catalog');
        setSearchFocusTick((tick) => tick + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItemId]);

  /* При смене страницы возвращаем прокрутку наверх. */
  useEffect(() => {
    if (pageReady) mainRef.current?.scrollTo({ top: 0 });
  }, [page, pageReady]);

  const pushToast = useCallback((kind: Toast['kind'], text: string) => {
    const id = ++toastSeq.current;
    setToasts((current) => [...current.slice(-2), { id, kind, text }]);
    window.setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.id !== id)),
      kind === 'error' ? 6500 : 4200,
    );
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  /* Проверка обновлений каталога: тихо в фоне после первого кадра, с тостом —
     по кнопке в настройках. При ошибке сети остаётся текущий снимок. */
  const refreshRemote = useCallback(
    async (options?: { silent?: boolean }): Promise<RemoteCatalogRefreshResult | null> => {
      setRemoteRefreshing(true);
      try {
        const result = await bridge.catalog.refreshRemote();
        if (result && result.state) {
          applyRemoteCatalog(result.state.catalog);
          setRemoteCatalog(result.state);
          if (!options?.silent) {
            if (result.ok) {
              if (result.updated && result.state.catalog) {
                pushToast(
                  'ok',
                  t('toast.catalogUpdated', {
                    n: result.state.catalog.items.length,
                    bundles: result.state.catalog.bundles.length,
                  }),
                );
              } else {
                pushToast('ok', t('toast.catalogUpToDate'));
              }
            } else {
              pushToast('error', t('toast.catalogUpdateFailed'));
            }
          }
        }
        return result ?? null;
      } catch (error) {
        console.error('Не удалось обновить каталог:', error);
        if (!options?.silent) pushToast('error', t('toast.catalogUpdateFailed'));
        return null;
      } finally {
        setRemoteRefreshing(false);
      }
    },
    [pushToast, t],
  );

  useEffect(() => {
    if (!pageReady || remoteCheckedRef.current) return;
    remoteCheckedRef.current = true;
    void refreshRemote({ silent: true });
  }, [pageReady, refreshRemote]);

  const handleResetRemote = useCallback(async () => {
    try {
      const state = await bridge.catalog.resetRemote();
      applyRemoteCatalog(null);
      if (state) setRemoteCatalog(state);
      pushToast('ok', t('toast.catalogReset'));
    } catch (error) {
      console.error('Не удалось вернуть встроенный каталог:', error);
    }
  }, [pushToast, t]);

  const refreshTargets = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) setTargetsChecking(true);
    try {
      const info = await bridge.targets.detect();
      setTargets(info);
    } catch (error) {
      console.error('Не удалось определить среды ИИ-агентов:', error);
    } finally {
      if (!options?.silent) setTargetsChecking(false);
    }
  }, []);

  const refreshTools = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) setToolsChecking(true);
    try {
      const info = await bridge.catalog.checkTools();
      setTools(info);
    } catch (error) {
      console.error('Не удалось проверить инструменты:', error);
    } finally {
      if (!options?.silent) setToolsChecking(false);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const entries = await bridge.catalog.history();
      if (Array.isArray(entries)) setHistory(entries);
    } catch (error) {
      console.error('Не удалось прочитать историю операций:', error);
    }
  }, []);

  useEffect(() => {
    void refreshTools();
  }, [refreshTools]);

  /* Автообновление статуса среды и инструментов раз в 3 минуты, пока окно
     открыто. После возврата к окну проверка догоняет пропущенное время. */
  useEffect(() => {
    if (!pageReady) return;
    const AUTO_REFRESH_MS = 3 * 60 * 1000;
    let lastCheck = Date.now();
    const runAutoRefresh = () => {
      if (document.visibilityState === 'hidden') return;
      lastCheck = Date.now();
      void refreshTargets({ silent: true });
      void refreshTools({ silent: true });
    };
    const timer = window.setInterval(runAutoRefresh, AUTO_REFRESH_MS);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastCheck >= AUTO_REFRESH_MS) {
        runAutoRefresh();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [pageReady, refreshTargets, refreshTools]);

  const handleUpdatePrefs = useCallback((patch: PreferencesPatch) => {
    setPrefs((current) => ({ ...current, ...patch }));
    const seq = ++prefsSeq.current;
    bridge.settings
      .update(patch)
      .then((saved) => {
        if (seq === prefsSeq.current) setPrefs(saved);
      })
      .catch((error) => console.error('Не удалось сохранить настройки:', error));
  }, []);

  const handleResetPrefs = useCallback(async () => {
    const seq = ++prefsSeq.current;
    try {
      const saved = await bridge.settings.reset();
      if (seq === prefsSeq.current) setPrefs(saved);
      await refreshTargets();
    } catch (error) {
      console.error('Не удалось сбросить настройки:', error);
    }
  }, [refreshTargets]);

  /* Ручной путь к исполняемому файлу агента: сохраняем в prefs и сразу
     перепроверяем среды, чтобы не ждать ручного «Проверить снова». */
  const handleSaveTargetPath = useCallback(
    async (targetId: TargetId, value: string) => {
      const current = prefsRef.current;
      const nextPaths: Partial<Record<TargetId, string>> = { ...(current.targetPaths ?? {}) };
      const trimmed = value.trim();
      if (trimmed) nextPaths[targetId] = trimmed;
      else delete nextPaths[targetId];
      const seq = ++prefsSeq.current;
      try {
        const saved = await bridge.settings.update({ targetPaths: nextPaths });
        if (seq === prefsSeq.current) setPrefs(saved);
        await refreshTargets();
      } catch (error) {
        console.error('Не удалось сохранить путь к агенту:', error);
        pushToast('error', t('toast.savePathError'));
      }
    },
    [pushToast, refreshTargets, t],
  );

  const handleSelectTarget = useCallback(
    (target: TargetId) => {
      handleUpdatePrefs({ target });
    },
    [handleUpdatePrefs],
  );

  /* Язык из заголовка окна меняется так же, как в настройках: сразу и с сохранением. */
  const handleLocaleChange = useCallback(
    (language: Locale) => {
      handleUpdatePrefs({ language });
    },
    [handleUpdatePrefs],
  );

  const navigate = useCallback((next: PageId) => {
    setActiveItemId(null);
    setPage(next);
  }, []);

  /* Клик по карточке статистики открывает каталог с нужным типом и без
     посторонних фильтров, чтобы счётчик совпадал с числом карточек. */
  const openCatalogWithFilter = useCallback(
    (nextFilter: CatalogFilter) => {
      setQuery('');
      setFilter(nextFilter);
      setCategory('all');
      setAgentFilter('all');
      setVerifiedOnly(false);
      setCatalogSort('default');
      navigate('catalog');
    },
    [navigate],
  );

  /* «Показать все в каталоге» переносит текущую выборку и сортировку обзора. */
  const showAllInCatalog = useCallback(() => {
    setCatalogSort(dashboardSort);
    navigate('catalog');
  }, [dashboardSort, navigate]);

  const openItem = useCallback(
    (itemId: string) => {
      /* Тост с прошлого экрана не должен возникать поверх открытого диалога
         после его закрытия — просто гасим его при открытии карточки. */
      setToasts([]);
      setActiveItemId(itemId);
      void refreshTools();
    },
    [refreshTools],
  );

  const closeItem = useCallback(() => setActiveItemId(null), []);

  /* Установка идёт только из диалога: результат и ошибки показываются
     внутри карточки, поэтому глобальный тост здесь не нужен. В диалоге можно
     выбрать нескольких агентов — устанавливаем в них строго по очереди. */
  const handleInstall = useCallback(
    async (
      item: CatalogItem,
      values: Record<string, string>,
      targetIds?: TargetId[],
    ): Promise<InstallManyResult> => {
      const targetsToInstall = targetIds && targetIds.length > 0 ? targetIds : [prefs.target];
      const results: InstallTargetResult[] = [];
      const firstTarget = targetsToInstall[0];
      setInstalling((current) => ({
        ...current,
        [item.id]: { stage: 'starting', targetId: firstTarget },
      }));
      try {
        for (const targetId of targetsToInstall) {
          setInstalling((current) =>
            current[item.id]
              ? { ...current, [item.id]: { stage: 'starting', targetId } }
              : current,
          );
          try {
            const payload: InstallPayload = {
              itemId: item.id,
              kind: item.kind,
              targetId,
              name: item.name,
              version: item.version,
              sourceUrl: item.source?.url ?? null,
              spec: item.install,
              values,
            };
            const result = await bridge.catalog.install(payload);
            if (result.ok && result.record) {
              const record = result.record;
              setInstalled((current) => ({
                ...current,
                [targetId]: { ...(current[targetId] ?? {}), [item.id]: record },
              }));
              results.push({ targetId, ok: true, record });
            } else {
              results.push({
                targetId,
                ok: false,
                error: result.error ? tb(result.error) : t('error.install'),
              });
            }
          } catch (error) {
            results.push({
              targetId,
              ok: false,
              error: error instanceof Error ? tb(error.message) : t('error.install'),
            });
          }
        }
        const failed = results.filter((entry) => !entry.ok);
        if (failed.length === 0) return { ok: true, results };
        return {
          ok: false,
          results,
          error:
            targetsToInstall.length === 1
              ? failed[0].error
              : failed
                  .map(
                    (entry) =>
                      `${targetNameOf(targetsRef.current, entry.targetId)}: ${entry.error}`,
                  )
                  .join('; '),
        };
      } finally {
        setInstalling((current) => {
          const next = { ...current };
          delete next[item.id];
          return next;
        });
        void refreshTargets({ silent: true });
        void refreshHistory();
      }
    },
    [prefs.target, refreshHistory, refreshTargets, t, tb],
  );

  const uninstallItem = useCallback(
    async (item: CatalogItem, targetId: TargetId): Promise<UninstallResult> => {
      const key = `${targetId}:${item.id}`;
      setRemoving((current) => ({ ...current, [key]: true }));
      try {
        const result = await bridge.catalog.uninstall({
          itemId: item.id,
          kind: item.kind,
          targetId,
          spec: item.install,
        });
        if (result.ok) {
          setInstalled((current) => {
            const bucket = current[targetId];
            if (!bucket || !(item.id in bucket)) return current;
            const nextBucket = { ...bucket };
            delete nextBucket[item.id];
            const next = { ...current };
            if (Object.keys(nextBucket).length === 0) delete next[targetId];
            else next[targetId] = nextBucket;
            return next;
          });
          void refreshTargets();
        }
        return result;
      } catch (error) {
        const message =
          error instanceof Error ? tb(error.message) : t('error.uninstall');
        return { ok: false, error: message };
      } finally {
        setRemoving((current) => {
          const next = { ...current };
          delete next[key];
          return next;
        });
        void refreshHistory();
      }
    },
    [refreshHistory, refreshTargets, t, tb],
  );

  /* Удаление со страницы «Установлено» подтверждаем тостом. */
  const handleUninstall = useCallback(
    async (item: CatalogItem, targetId: TargetId): Promise<UninstallResult> => {
      const targetName = targetNameOf(targetsRef.current, targetId);
      const result = await uninstallItem(item, targetId);
      if (result.ok) {
        pushToast('ok', t('toast.uninstalled', { name: item.name, target: targetName }));
      } else {
        pushToast(
          'error',
          result.error ? tb(result.error) : t('toast.uninstallFailed', { name: item.name }),
        );
      }
      return result;
    },
    [pushToast, t, tb, uninstallItem],
  );

  /* В диалоге подтверждение показывает сам диалог — без тоста поверх кнопок. */
  const handleDialogUninstall = useCallback(
    (item: CatalogItem) => uninstallItem(item, prefs.target),
    [uninstallItem, prefs.target],
  );

  /* Все установленные расширения (по всем агентам), для которых в каталоге
     есть версия новее. Используется для счётчика в сайдбаре и «Обновить всё». */
  const updateCandidates = useMemo(() => {
    const byId = new Map(items.map((item) => [item.id, item]));
    const list: Array<{ item: CatalogItem; record: InstalledRecord; targetId: TargetId }> = [];
    for (const [targetId, bucket] of Object.entries(installed) as Array<
      [TargetId, Record<string, InstalledRecord> | undefined]
    >) {
      if (!bucket) continue;
      for (const record of Object.values(bucket)) {
        const item = byId.get(record.itemId);
        if (item && hasCatalogUpdate(item, record)) {
          list.push({ item, record, targetId });
        }
      }
    }
    list.sort(
      (a, b) =>
        a.item.name.localeCompare(b.item.name, locale) ||
        a.targetId.localeCompare(b.targetId),
    );
    return list;
  }, [installed, items, locale]);

  /* Можно ли обновить расширение одной кнопкой, без ввода параметров. */
  const autoUpdateCheck = useCallback(
    (item: CatalogItem, targetId: TargetId) => {
      if (item.install.kind === 'mcp' && (item.install.fields?.length ?? 0) > 0) {
        return { ok: false, reason: 'fields' as const };
      }
      const info = targetsRef.current?.targets.find((target) => target.id === targetId) ?? null;
      const compatible = info
        ? getCompatibility(item, info, locale).compatible
        : isCompatible(item, targetId);
      if (!compatible) return { ok: false, reason: 'incompatible' as const };
      return { ok: true, reason: null };
    },
    [locale],
  );

  const performUpdate = useCallback(
    async (item: CatalogItem, targetId: TargetId): Promise<InstallResult> => {
      const payload: InstallPayload = {
        itemId: item.id,
        kind: item.kind,
        targetId,
        name: item.name,
        version: item.version,
        sourceUrl: item.source?.url ?? null,
        spec: item.install,
        values: {},
        mode: 'update',
      };
      const result = await bridge.catalog.install(payload);
      if (result.ok && result.record) {
        const record = result.record;
        setInstalled((current) => ({
          ...current,
          [targetId]: { ...(current[targetId] ?? {}), [item.id]: record },
        }));
      }
      return result;
    },
    [],
  );

  /* Обновление установленного расширения до версии из каталога: тот же
     установщик, что и при первой установке, но без ввода параметров. */
  const handleUpdate = useCallback(
    async (item: CatalogItem, targetId: TargetId): Promise<InstallResult> => {
      const key = `${targetId}:${item.id}`;
      const targetName = targetNameOf(targetsRef.current, targetId);
      const check = autoUpdateCheck(item, targetId);
      if (!check.ok) {
        const message =
          check.reason === 'incompatible'
            ? t('toast.updateIncompatible', { name: item.name, target: targetName })
            : t('toast.updateNeedsFields', { name: item.name });
        pushToast('error', message);
        return { ok: false, error: message };
      }
      setUpdating((current) => ({ ...current, [key]: true }));
      try {
        const result = await performUpdate(item, targetId);
        if (result.ok) {
          pushToast(
            'ok',
            t('toast.updated', { name: item.name, version: item.version, target: targetName }),
          );
          void refreshTargets({ silent: true });
        } else {
          pushToast(
            'error',
            result.error ? tb(result.error) : t('toast.updateFailed', { name: item.name }),
          );
        }
        return result;
      } catch (error) {
        const message = error instanceof Error ? tb(error.message) : t('error.update');
        pushToast('error', message);
        return { ok: false, error: message };
      } finally {
        setUpdating((current) => {
          const next = { ...current };
          delete next[key];
          return next;
        });
        void refreshHistory();
      }
    },
    [autoUpdateCheck, performUpdate, pushToast, refreshHistory, refreshTargets, t, tb],
  );

  /* «Обновить всё»: последовательно обновляем все доступные обновления.
     Расширения с обязательными параметрами и несовместимые с агентом
     пропускаем и сообщаем об этом в итоговом тосте. */
  const handleUpdateAll = useCallback(async () => {
    if (bulkUpdating) return;
    const candidates = updateCandidates;
    const runnable: Array<{ item: CatalogItem; targetId: TargetId }> = [];
    const skipped: Array<{ name: string; reason: 'fields' | 'incompatible' | null }> = [];
    for (const { item, targetId } of candidates) {
      const check = autoUpdateCheck(item, targetId);
      if (check.ok) runnable.push({ item, targetId });
      else skipped.push({ name: item.name, reason: check.reason });
    }
    if (runnable.length === 0) {
      pushToast(
        'error',
        skipped.length > 0
          ? t('toast.updateAllNothingParams')
          : t('toast.updateAllNothing'),
      );
      return;
    }

    setBulkUpdating({ done: 0, total: runnable.length });
    let updated = 0;
    const failed: Array<{ name: string; error: string }> = [];
    for (let index = 0; index < runnable.length; index += 1) {
      const { item, targetId } = runnable[index];
      const key = `${targetId}:${item.id}`;
      setUpdating((current) => ({ ...current, [key]: true }));
      try {
        const result = await performUpdate(item, targetId);
        if (result.ok) updated += 1;
        else
          failed.push({
            name: item.name,
            error: result.error ? tb(result.error) : t('error.unknown'),
          });
      } catch (error) {
        failed.push({
          name: item.name,
          error: error instanceof Error ? tb(error.message) : t('error.unknown'),
        });
      } finally {
        setUpdating((current) => {
          const next = { ...current };
          delete next[key];
          return next;
        });
        setBulkUpdating({ done: index + 1, total: runnable.length });
      }
    }
    setBulkUpdating(null);
    void refreshTargets({ silent: true });
    void refreshHistory();

    const parts: string[] = [];
    if (updated > 0) parts.push(t('toast.updateAll.updated', { n: updated }));
    if (failed.length > 0) {
      const detail =
        failed.length === 1
          ? t('toast.updateAll.failedOneDetail', {
              name: failed[0].name,
              error: failed[0].error,
            })
          : failed.map((entry) => `«${entry.name}»`).join(', ');
      parts.push(t('toast.updateAll.failed', { n: failed.length, detail }));
    }
    if (skipped.length > 0) {
      parts.push(t('toast.updateAll.skipped', { n: skipped.length }));
    }
    pushToast(failed.length > 0 ? 'error' : 'ok', `${parts.join(' · ')}.`);
  }, [
    autoUpdateCheck,
    bulkUpdating,
    performUpdate,
    pushToast,
    refreshHistory,
    refreshTargets,
    t,
    tb,
    updateCandidates,
  ]);

  /* Откат операции из истории: главный процесс восстанавливает файл или
     папку из снимка и возвращает запись об установке. */
  const handleRollback = useCallback(
    async (entryId: string): Promise<RollbackResult> => {
      setRollbackBusyId(entryId);
      try {
        const result = await bridge.catalog.rollback({ id: entryId });
        if (result.ok) {
          if (result.installed) setInstalled(result.installed);
          if (Array.isArray(result.history)) setHistory(result.history);
          else void refreshHistory();
          pushToast('ok', result.message ? tb(result.message) : t('toast.rollbackDone'));
          void refreshTargets({ silent: true });
        } else {
          pushToast('error', result.error ? tb(result.error) : t('error.rollback'));
        }
        return result;
      } catch (error) {
        const message = error instanceof Error ? tb(error.message) : t('error.rollback');
        pushToast('error', message);
        return { ok: false, error: message };
      } finally {
        setRollbackBusyId(null);
      }
    },
    [pushToast, refreshHistory, refreshTargets, t, tb],
  );

  const handleDiagnose = useCallback(async (): Promise<DiagnosticsReport> => {
    try {
      return await bridge.catalog.diagnose();
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : t('error.diagnose'),
        checkedAt: new Date().toISOString(),
        entries: [],
        summary: { total: 0, ok: 0, warning: 0, error: 0 },
        backups: [],
      };
    }
  }, [t]);

  const revealItem = useCallback(
    async (item: CatalogItem, targetId: TargetId): Promise<RevealResult> => {
      try {
        const result = await bridge.catalog.reveal({ itemId: item.id, targetId });
        if (result.ok) return { ok: true };
        return { ok: false, error: result.error ? tb(result.error) : t('error.reveal') };
      } catch {
        return { ok: false, error: t('error.reveal') };
      }
    },
    [t, tb],
  );

  /* Со страницы «Установлено» ошибку показать негде, кроме тоста. */
  const handleReveal = useCallback(
    async (item: CatalogItem, targetId: TargetId) => {
      const result = await revealItem(item, targetId);
      if (!result.ok) pushToast('error', result.error ?? t('error.reveal'));
    },
    [pushToast, revealItem, t],
  );

  /* Диалог показывает ошибку открытия папки в своей плашке. */
  const handleDialogReveal = useCallback(
    (item: CatalogItem) => revealItem(item, prefs.target),
    [revealItem, prefs.target],
  );

  const handleOpenExternal = useCallback((url: string) => {
    void bridge.system.openExternal(url);
  }, []);

  const handleMinimize = useCallback(() => {
    void bridge.window.minimize();
  }, []);

  const handleToggleMaximize = useCallback(() => {
    bridge.window
      .toggleMaximize()
      .then(setMaximized)
      .catch(() => undefined);
  }, []);

  const handleClose = useCallback(() => {
    void bridge.window.close();
  }, []);

  const installedForTarget = useMemo(() => installed[prefs.target] ?? {}, [installed, prefs.target]);

  const stats = useMemo(
    () => getCatalogStats(items, installedForTarget),
    [items, installedForTarget],
  );

  const activeItem = useMemo(
    () => (activeItemId ? items.find((item) => item.id === activeItemId) ?? null : null),
    [items, activeItemId],
  );

  const targetList = useMemo(() => targets?.targets ?? [], [targets]);
  const homeDir = targets?.homeDir ?? null;
  const activeTarget = useMemo(
    () => targetList.find((target) => target.id === prefs.target) ?? null,
    [targetList, prefs.target],
  );
  const activeTargetName = activeTarget?.name ?? TARGET_VISUALS[prefs.target].name;
  const detectedCount = useMemo(
    () => targetList.filter((target) => target.installed).length,
    [targetList],
  );

  const version = systemInfo?.appVersion ?? '1.0.0';

  return (
    <I18nProvider locale={locale}>
    <div className="app" aria-busy={!pageReady}>
      <TitleBar
        page={page}
        maximized={maximized}
        appVersion={version}
        onLocaleChange={handleLocaleChange}
        onMinimize={handleMinimize}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleClose}
      />

      <div className="app-body">
        <Sidebar
          page={page}
          onNavigate={navigate}
          targetId={prefs.target}
          target={activeTarget}
          targets={targetList}
          targetsChecking={targetsChecking}
          onSelectTarget={handleSelectTarget}
          catalogCount={stats.total}
          bundlesCount={bundles.length}
          installedCount={stats.installed}
          updatesCount={updateCandidates.length}
          appVersion={version}
        />

        <main className="main" ref={mainRef} tabIndex={-1}>
          <div className={`main__inner${pageReady ? ' is-ready' : ''}`}>
            {!pageReady ? (
              <div className="boot" role="status" aria-live="polite">
                <span className="boot__spinner" aria-hidden="true" />
                <span>{t('boot.loading')}</span>
              </div>
            ) : page === 'overview' ? (
              <OverviewPage
                stats={stats}
                targetId={prefs.target}
                target={activeTarget}
                targets={targetList}
                homeDir={homeDir}
                targetsChecking={targetsChecking}
                targetsCheckedAt={targets?.checkedAt ?? null}
                detectedCount={detectedCount}
                onRefreshTargets={() => void refreshTargets()}
                onNavigate={navigate}
                onOpenCatalogKind={openCatalogWithFilter}
                items={items}
                installed={installedForTarget}
                query={query}
                onQueryChange={setQuery}
                filter={filter}
                onFilterChange={setFilter}
                category={category}
                onCategoryChange={setCategory}
                agentFilter={agentFilter}
                onAgentFilterChange={setAgentFilter}
                verifiedOnly={verifiedOnly}
                onVerifiedOnlyChange={setVerifiedOnly}
                sort={dashboardSort}
                onSortChange={setDashboardSort}
                onOpenItem={openItem}
                onShowAllInCatalog={showAllInCatalog}
              />
            ) : page === 'catalog' ? (
              <CatalogPage
                items={items}
                installed={installedForTarget}
                targetId={prefs.target}
                targetName={activeTargetName}
                targets={targetList}
                query={query}
                onQueryChange={setQuery}
                filter={filter}
                onFilterChange={setFilter}
                category={category}
                onCategoryChange={setCategory}
                agentFilter={agentFilter}
                onAgentFilterChange={setAgentFilter}
                verifiedOnly={verifiedOnly}
                onVerifiedOnlyChange={setVerifiedOnly}
                sort={catalogSort}
                onSortChange={setCatalogSort}
                focusTick={searchFocusTick}
                onOpenItem={openItem}
              />
            ) : page === 'bundles' ? (
              <BundlesPage
                bundles={bundles}
                items={items}
                installedForTarget={installedForTarget}
                targetId={prefs.target}
                target={activeTarget}
                onInstallItem={(item) => handleInstall(item, {})}
                onOpenItem={openItem}
                onOpenCatalog={() => navigate('catalog')}
              />
            ) : page === 'installed' ? (
              <InstalledPage
                items={items}
                installed={installed}
                targetList={targetList}
                activeTargetId={prefs.target}
                homeDir={homeDir}
                removing={removing}
                updating={updating}
                bulkUpdating={bulkUpdating}
                history={history}
                rollbackBusyId={rollbackBusyId}
                onRemove={handleUninstall}
                onUpdate={handleUpdate}
                onUpdateAll={() => void handleUpdateAll()}
                onRollback={handleRollback}
                onDiagnose={handleDiagnose}
                onReveal={handleReveal}
                onOpenItem={openItem}
                onNavigate={navigate}
              />
            ) : page === 'targets' ? (
              <TargetsPage
                targets={targetList}
                homeDir={homeDir}
                activeTargetId={prefs.target}
                checking={targetsChecking}
                checkedAt={targets?.checkedAt ?? null}
                onSelectTarget={handleSelectTarget}
                onRefresh={() => void refreshTargets()}
                onOpenSettings={() => navigate('settings')}
              />
            ) : (
              <SettingsPage
                prefs={prefs}
                onUpdatePrefs={handleUpdatePrefs}
                onResetPrefs={handleResetPrefs}
                onSaveTargetPath={handleSaveTargetPath}
                targetId={prefs.target}
                target={activeTarget}
                homeDir={homeDir}
                targetsChecking={targetsChecking}
                targetsCheckedAt={targets?.checkedAt ?? null}
                onRefreshTargets={() => void refreshTargets()}
                onNavigate={navigate}
                systemInfo={systemInfo}
                tools={tools}
                toolsChecking={toolsChecking}
                onRefreshTools={() => void refreshTools()}
                remoteCatalog={remoteCatalog}
                remoteRefreshing={remoteRefreshing}
                catalogCount={stats.total}
                bundlesCount={bundles.length}
                onRefreshRemote={() => void refreshRemote()}
                onResetRemote={() => void handleResetRemote()}
              />
            )}
          </div>
        </main>
      </div>

      {activeItem ? (
        <ItemDialog
          key={`${activeItem.id}:${prefs.target}`}
          item={activeItem}
          targetId={prefs.target}
          target={activeTarget}
          targets={targetList}
          homeDir={homeDir}
          platform={systemInfo?.platform ?? null}
          record={installedForTarget[activeItem.id] ?? null}
          installed={installedForTarget}
          installedState={installed}
          installingStage={installing[activeItem.id]?.stage ?? null}
          installingTargetId={installing[activeItem.id]?.targetId ?? null}
          removing={Boolean(removing[`${prefs.target}:${activeItem.id}`])}
          tools={tools}
          onClose={closeItem}
          onInstall={handleInstall}
          onUninstall={handleDialogUninstall}
          onReveal={handleDialogReveal}
          onSelectTarget={handleSelectTarget}
          onOpenExternal={handleOpenExternal}
          onOpenDependency={openItem}
        />
      ) : null}

      {/* Тост фиксирован в правом нижнем углу и на узком окне перекрыл бы
          кнопки диалога. Пока карточка открыта, уведомления не показываем:
          всё важное диалог сообщает своими плашками. */}
      {toasts.length > 0 && !activeItem ? (
        <div className="toast-stack" aria-live="polite" aria-atomic="false">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast toast--${toast.kind}`} role="status">
              {toast.kind === 'ok' ? (
                <CircleCheck size={17} strokeWidth={2.2} className="toast__icon" />
              ) : (
                <CircleAlert size={17} strokeWidth={2.2} className="toast__icon" />
              )}
              <span className="toast__text">{toast.text}</span>
              <button
                type="button"
                className="toast__close"
                aria-label={t('toast.dismiss')}
                onClick={() => dismissToast(toast.id)}
              >
                <X size={13} strokeWidth={2.4} />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
    </I18nProvider>
  );
}
