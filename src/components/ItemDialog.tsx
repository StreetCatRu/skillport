import {
  ArrowUpRight,
  Blocks,
  Check,
  ChevronDown,
  CircleAlert,
  ClipboardCopy,
  Eye,
  EyeOff,
  FolderOpen,
  Info,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  getCategoryLabel,
  getKindInfo,
  isCompatible,
} from '../data/catalog';
import { bridge } from '../lib/bridge';
import {
  PRIMARY_AGENTS,
  buildInstallSnippet,
  buildSkillPreviewFallback,
  formatPopularity,
  getCatalogOrigin,
  getCompatibility,
  getPreviewFilename,
} from '../lib/catalogDetails';
import { KIND_VISUALS } from '../lib/catalogVisuals';
import { displayPath } from '../lib/format';
import { useI18n, type MessageKey } from '../lib/i18n';
import { toolHintKey, toolLabelKey } from '../lib/targetCopy';
import { TARGET_VISUALS } from '../lib/targetVisuals';
import type {
  CatalogItem,
  InstallManyResult,
  InstallTargetResult,
  InstallStage,
  InstalledMap,
  InstalledRecord,
  InstalledState,
  McpFieldSpec,
  RevealResult,
  TargetId,
  TargetInfo,
  ToolsInfo,
  UninstallResult,
} from '../lib/types';
import { VerifiedBadge } from './VerifiedBadge';

export type BusyStage = InstallStage | 'starting';

interface ItemDialogProps {
  item: CatalogItem;
  targetId: TargetId;
  target: TargetInfo | null;
  targets: TargetInfo[];
  homeDir: string | null;
  platform: string | null;
  record: InstalledRecord | null;
  /** Установленное в текущей цели (для зависимостей, матрицы и бейджа). */
  installed: InstalledMap;
  /** Установленное во всех целях: по нему видно, кому из агентов что уже установлено. */
  installedState: InstalledState;
  installingStage: BusyStage | null;
  /** Агент, в которого сейчас идёт установка (для подписи прогресса). */
  installingTargetId: TargetId | null;
  removing: boolean;
  tools: ToolsInfo | null;
  onClose: () => void;
  onInstall: (
    item: CatalogItem,
    values: Record<string, string>,
    targetIds?: TargetId[],
  ) => Promise<InstallManyResult>;
  onUninstall: (item: CatalogItem) => Promise<UninstallResult>;
  onReveal: (item: CatalogItem) => Promise<RevealResult>;
  onSelectTarget: (targetId: TargetId) => void;
  onOpenExternal: (url: string) => void;
  onOpenDependency: (itemId: string) => void;
}

interface SkillPreviewState {
  status: 'idle' | 'loading' | 'ready' | 'fallback';
  content: string;
  url?: string;
  error?: string;
}

/* Оригинальные SKILL.md кэшируются на время сессии: повторное открытие
   карточки не дёргает GitHub и не показывает скелетон. */
const skillPreviewCache = new Map<string, { content: string; url?: string }>();

function stageLabelKey(kind: CatalogItem['kind'], stage: BusyStage): MessageKey {
  if (stage === 'starting') return 'dialog.stage.starting';
  if (stage === 'download') return 'dialog.stage.download';
  if (stage === 'unpack') return 'dialog.stage.unpack';
  if (kind === 'mcp') return 'dialog.stage.mcp';
  if (kind === 'plugin') return 'dialog.stage.plugin';
  return 'dialog.stage.skill';
}

function describePlacement(
  item: CatalogItem,
  targetId: TargetId,
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  const install = item.install;
  if (install.kind === 'skill') {
    return t('dialog.placement.skill', {
      slug: install.slug || t('dialog.placement.skillFallback'),
    });
  }
  if (install.kind === 'mcp') {
    if (targetId === 'opencode') return `opencode.json → mcp.${install.slug}`;
    if (targetId === 'codex') return `config.toml → [mcp_servers.${install.slug}]`;
    return `mcpServers.${install.slug}`;
  }
  return 'opencode.json → plugins';
}

function describeTargetPath(
  item: CatalogItem,
  target: TargetInfo | null,
  record: InstalledRecord | null,
): string {
  if (!target) return '';
  const install = item.install;
  if (install.kind === 'skill') {
    const folder = record?.slug ?? install.slug;
    return `${target.skillsDir}/`.replace(/[\\/]+$/, '/') + folder;
  }
  return record?.path ?? target.mcpConfigPath;
}

function describeCommand(item: CatalogItem, homeDir: string | null): string {
  const install = item.install;
  if (install.kind !== 'mcp') return '';
  const args = [install.package, ...(install.args ?? [])]
    .map((part) => (homeDir ? part.replaceAll('{home}', homeDir) : part))
    .join(' ');
  return install.runner === 'uvx' ? `uvx ${args}` : `npx -y ${args}`;
}

export function ItemDialog({
  item,
  targetId,
  target,
  targets,
  homeDir,
  platform,
  record,
  installed,
  installedState,
  installingStage,
  installingTargetId,
  removing,
  tools,
  onClose,
  onInstall,
  onUninstall,
  onReveal,
  onSelectTarget,
  onOpenExternal,
  onOpenDependency,
}: ItemDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showSecret, setShowSecret] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [removeArmed, setRemoveArmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [skillPreview, setSkillPreview] = useState<SkillPreviewState>({
    status: 'idle',
    content: '',
  });
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);
  const [expandedAgents, setExpandedAgents] = useState<Set<TargetId>>(
    () => new Set<TargetId>([targetId]),
  );
  const armTimer = useRef<number | null>(null);
  const copyTimer = useRef<number | null>(null);
  const { locale, t, tn, tb, fmtDateTime, fmtUpdatedAt } = useI18n();

  const kindInfo = getKindInfo(item.kind, locale);
  const visual = KIND_VISUALS[item.kind];
  const Icon = visual.icon;
  const targetVisual = TARGET_VISUALS[targetId];
  const targetName = target?.name ?? targetVisual.name;
  const compatible = isCompatible(item, targetId);
  const compatibleTargets = item.compatibility ?? [];
  const fields: McpFieldSpec[] = useMemo(
    () => (item.install.kind === 'mcp' ? item.install.fields ?? [] : []),
    [item.install],
  );
  const busy = installingStage !== null || removing || submitting;
  const isInstalled = Boolean(record);
  const origin = useMemo(() => getCatalogOrigin(item, locale), [item, locale]);
  const targetInfoById = useMemo(
    () => new Map(targets.map((entry) => [entry.id, entry])),
    [targets],
  );

  const targetNameById = (id: TargetId): string =>
    targetInfoById.get(id)?.name ?? TARGET_VISUALS[id]?.name ?? id;

  /* Агенты, в которых можно отметить установку. Если список целей ещё не
     загрузился, показываем хотя бы текущую цель. */
  const agentOptions = useMemo(() => {
    if (targets.length > 0) {
      return targets.map((entry) => {
        const entryVisual = TARGET_VISUALS[entry.id];
        return {
          id: entry.id,
          name: entry.name || entryVisual.name,
          icon: entryVisual.icon,
          tone: entryVisual.tone,
          detected: Boolean(entry.installed),
          compatibility: getCompatibility(item, entry, locale),
        };
      });
    }
    return [
      {
        id: targetId,
        name: targetName,
        icon: targetVisual.icon,
        tone: targetVisual.tone,
        detected: Boolean(target?.installed),
        compatibility: { compatible, reason: null as string | null },
      },
    ];
  }, [item, targets, targetId, targetName, targetVisual, target, compatible, locale]);

  /* По умолчанию расширение ставится в текущего агента. Если оно с ним
     несовместимо (например, плагин при цели Cursor), отмечаем первого
     подходящего агента, чтобы установка оставалась в один клик. */
  const [selectedTargets, setSelectedTargets] = useState<Set<TargetId>>(() => {
    const selectable = agentOptions.filter((option) => option.compatibility.compatible);
    if (selectable.some((option) => option.id === targetId)) return new Set<TargetId>([targetId]);
    return new Set<TargetId>(selectable.length > 0 ? [selectable[0].id] : []);
  });

  const selectedOptions = useMemo(
    () =>
      agentOptions.filter(
        (option) => option.compatibility.compatible && selectedTargets.has(option.id),
      ),
    [agentOptions, selectedTargets],
  );
  const selectedTargetIds = useMemo(
    () => selectedOptions.map((option) => option.id),
    [selectedOptions],
  );
  const selectedCount = selectedTargetIds.length;
  const selectedNames = selectedOptions.map((option) => option.name);
  const singleSelectedId = selectedCount === 1 ? selectedTargetIds[0] : null;
  const singleSelectedName = singleSelectedId ? targetNameById(singleSelectedId) : '';
  const singleSelectedInstalled = singleSelectedId
    ? Boolean(installedState[singleSelectedId]?.[item.id])
    : false;
  const allSelectedInstalled =
    selectedCount > 0 &&
    selectedTargetIds.every((id) => Boolean(installedState[id]?.[item.id]));

  const toggleTarget = (id: TargetId) => {
    if (busy) return;
    setFeedback(null);
    setSelectedTargets((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const dependencies = item.dependencies ?? [];
  const missingDependencies = dependencies.filter(
    (dependency) =>
      dependency.kind === 'extension' &&
      dependency.itemId &&
      !installed[dependency.itemId],
  );

  const requiredTools = item.requires ?? [];
  const missingTools = useMemo(() => {
    if (!tools) return [];
    return requiredTools.filter((id) => {
      const tool = tools.tools.find((entry) => entry.id === id);
      return tool ? !tool.available : false;
    });
  }, [requiredTools, tools]);

  /* Сбрасываем локальное состояние при смене расширения или цели. */
  useEffect(() => {
    setValues({});
    setFieldErrors({});
    setShowSecret({});
    setFeedback(null);
    setRemoveArmed(false);
    setSubmitting(false);
  }, [item.id, targetId]);

  /* Предпросмотр навыка: тянем настоящий SKILL.md с GitHub, а если сеть или
     репозиторий недоступны — показываем честный черновик из описания. */
  useEffect(() => {
    if (item.install.kind !== 'skill') {
      setSkillPreview({ status: 'idle', content: '' });
      return;
    }
    const install = item.install;
    const cacheKey = `${install.source.owner}/${install.source.repo}/${install.source.dir}`;
    const cached = skillPreviewCache.get(cacheKey);
    if (cached) {
      setSkillPreview({ status: 'ready', content: cached.content, url: cached.url });
      return;
    }
    let cancelled = false;
    setSkillPreview({ status: 'loading', content: '' });
    bridge.catalog
      .previewSkill(install)
      .then((result) => {
        if (cancelled) return;
        if (result.ok && result.content) {
          skillPreviewCache.set(cacheKey, { content: result.content, url: result.url });
          setSkillPreview({ status: 'ready', content: result.content, url: result.url });
        } else {
          setSkillPreview({
            status: 'fallback',
            content: buildSkillPreviewFallback(item, locale),
            error: result.error,
          });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setSkillPreview({
          status: 'fallback',
          content: buildSkillPreviewFallback(item, locale),
          error: error instanceof Error ? error.message : t('error.githubUnreachable'),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [item, locale, t]);

  /* Фокус, Escape и возврат фокуса после закрытия. */
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previous?.focus?.();
    };
  }, [onClose]);

  useEffect(
    () => () => {
      if (armTimer.current) window.clearTimeout(armTimer.current);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!nodes || nodes.length === 0) return;
    const list = Array.from(nodes).filter((node) => node.offsetParent !== null);
    if (list.length === 0) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleBackdropMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const installPath = describeTargetPath(item, target, record);
  const displayInstallPath = installPath ? displayPath(installPath, homeDir) : '';
  const placement = describePlacement(item, targetId, t);
  const commandPreview = describeCommand(item, homeDir);
  const compatibleLabel =
    compatibleTargets.length > 0
      ? compatibleTargets.map((id) => TARGET_VISUALS[id]?.name ?? id).join(', ')
      : t('dialog.where.allAgents');
  const firstCompatible = compatibleTargets[0] ?? null;

  /* Название инструмента без пометки «необязательно» — для сообщения о нехватке. */
  const toolDisplayName = (id: string): string => {
    const key = toolLabelKey(id as Parameters<typeof toolLabelKey>[0]);
    return key ? t(key).split(' · ')[0] : id;
  };
  const toolHintText = (id: string): string | null => {
    const key = toolHintKey(id as Parameters<typeof toolHintKey>[0]);
    return key ? t(key) : null;
  };

  /* Install-сниппет для текущей цели: JSON/TOML с учётом введённых значений
     или путь и источник для навыка. */
  const targetSnippet = useMemo(
    () =>
      target ? buildInstallSnippet(item, { target, values, homeDir, platform, locale }) : '',
    [item, target, values, homeDir, platform, locale],
  );
  const previewText =
    item.kind === 'skill'
      ? skillPreview.status === 'ready' || skillPreview.status === 'fallback'
        ? skillPreview.content
        : ''
      : targetSnippet;
  const previewFilename = getPreviewFilename(item, targetId);
  const previewLoading = item.kind === 'skill' && skillPreview.status === 'loading';
  const primaryAgents = useMemo(
    () =>
      PRIMARY_AGENTS.map((id) => ({
        id,
        target: targetInfoById.get(id) ?? null,
        visual: TARGET_VISUALS[id],
      })),
    [targetInfoById],
  );

  const handleCopySnippet = async (key: string, text: string) => {
    if (!text) return;
    try {
      const ok = await bridge.system.copyText(text);
      if (!ok) return;
      setCopiedTarget(key);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        setCopiedTarget((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Буфер обмена — не критичная функция.
    }
  };

  const handleFieldChange = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }
    if (feedback) setFeedback(null);
  };

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    if (selectedTargetIds.length === 0) {
      setFeedback({ kind: 'error', text: t('dialog.feedback.noAgents') });
      return;
    }

    if (item.install.kind === 'mcp') {
      const errors: Record<string, string> = {};
      for (const field of fields) {
        if (field.required && !(values[field.key] ?? '').trim()) {
          errors[field.key] = t('dialog.field.required', { label: field.label });
        }
      }
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        setFeedback({ kind: 'error', text: t('dialog.feedback.requiredFields') });
        const firstKey = Object.keys(errors)[0];
        const input = dialogRef.current?.querySelector<HTMLInputElement>(`[data-field="${firstKey}"]`);
        input?.focus();
        return;
      }
    }

    const requestedTargets = selectedTargetIds;
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await onInstall(item, values, requestedTargets);
      const okResults: InstallTargetResult[] = result.results.filter((entry) => entry.ok);
      const failedResults: InstallTargetResult[] = result.results.filter((entry) => !entry.ok);
      if (okResults.length === requestedTargets.length) {
        setFeedback({
          kind: 'ok',
          text:
            requestedTargets.length === 1
              ? t('dialog.feedback.installedOne', {
                  name: item.name,
                  target: targetNameById(requestedTargets[0]),
                })
              : tn('dialog.feedback.installedMany', requestedTargets.length, {
                  name: item.name,
                  n: requestedTargets.length,
                  list: okResults.map((entry) => targetNameById(entry.targetId)).join(', '),
                }),
        });
      } else if (okResults.length > 0) {
        setFeedback({
          kind: 'error',
          text: t('dialog.feedback.partial', {
            name: item.name,
            okList: okResults.map((entry) => targetNameById(entry.targetId)).join(', '),
            failedList: failedResults
              .map((entry) =>
                t('dialog.feedback.failedEntry', {
                  target: targetNameById(entry.targetId),
                  error: entry.error ? tb(entry.error) : t('error.unknown'),
                }),
              )
              .join('; '),
          }),
        });
      } else {
        const failure = result.error ?? failedResults[0]?.error;
        setFeedback({
          kind: 'error',
          text: failure ? tb(failure) : t('error.install'),
        });
      }
    } catch (error) {
      setFeedback({
        kind: 'error',
        text: error instanceof Error ? tb(error.message) : t('error.install'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealClick = async () => {
    try {
      const result = await onReveal(item);
      if (!result.ok) {
        setFeedback({
          kind: 'error',
          text: result.error ? tb(result.error) : t('error.reveal'),
        });
      }
    } catch (error) {
      setFeedback({
        kind: 'error',
        text: error instanceof Error ? tb(error.message) : t('error.reveal'),
      });
    }
  };

  const handleRemove = async () => {
    if (busy) return;
    if (!removeArmed) {
      setRemoveArmed(true);
      if (armTimer.current) window.clearTimeout(armTimer.current);
      armTimer.current = window.setTimeout(() => setRemoveArmed(false), 3500);
      return;
    }
    if (armTimer.current) window.clearTimeout(armTimer.current);
    setRemoveArmed(false);
    setFeedback(null);
    try {
      const result = await onUninstall(item);
      if (result.ok) {
        setFeedback({
          kind: 'ok',
          text: t('dialog.feedback.uninstalled', { name: item.name, target: targetName }),
        });
      } else {
        setFeedback({
          kind: 'error',
          text: result.error ? tb(result.error) : t('error.uninstall'),
        });
      }
    } catch (error) {
      setFeedback({
        kind: 'error',
        text: error instanceof Error ? tb(error.message) : t('error.uninstall'),
      });
    }
  };

  const kindFootInfo =
    item.kind === 'skill'
      ? t('dialog.foot.kindSkill')
      : item.kind === 'mcp'
        ? t('dialog.foot.kindMcp')
        : t('dialog.foot.kindPlugin');

  let footInfo: string;
  if (selectedCount === 0) {
    footInfo = t('dialog.foot.noAgents');
  } else if (singleSelectedId) {
    if (singleSelectedInstalled) footInfo = t('dialog.foot.installedIn', { name: singleSelectedName });
    else if (singleSelectedId === targetId) footInfo = kindFootInfo;
    else footInfo = t('dialog.foot.willInstallIn', { name: singleSelectedName });
  } else {
    footInfo = tn('dialog.foot.willInstallInMany', selectedCount, {
      n: selectedCount,
      list: selectedNames.join(', '),
    });
  }

  let primaryLabel: ReactNode = t('dialog.install.into', { target: targetName });
  if (installingStage) {
    const namedStage = selectedCount > 1 && installingTargetId ? targetNameById(installingTargetId) : '';
    primaryLabel = (
      <>
        <RefreshCw size={15} strokeWidth={2.3} className="is-spinning" />
        {t(stageLabelKey(item.kind, installingStage))}
        {namedStage ? ` · ${namedStage}` : null}
      </>
    );
  } else if (submitting) {
    primaryLabel = (
      <>
        <RefreshCw size={15} strokeWidth={2.3} className="is-spinning" />
        {t('dialog.installing')}
      </>
    );
  } else if (selectedCount === 0) {
    primaryLabel = (
      <>
        <RefreshCw size={15} strokeWidth={2.2} />
        {t('dialog.selectAgent')}
      </>
    );
  } else if (singleSelectedId) {
    if (singleSelectedId === targetId) {
      primaryLabel = singleSelectedInstalled ? (
        <>
          <RefreshCw size={15} strokeWidth={2.2} />
          {t('dialog.reinstall')}
        </>
      ) : (
        t('dialog.install.into', { target: targetName })
      );
    } else {
      primaryLabel = singleSelectedInstalled ? (
        <>
          <RefreshCw size={15} strokeWidth={2.2} />
          {t('dialog.reinstallInto', { target: singleSelectedName })}
        </>
      ) : (
        t('dialog.install.into', { target: singleSelectedName })
      );
    }
  } else {
    const actionLabel = allSelectedInstalled
      ? tn('dialog.reinstallIntoMany', selectedCount, { n: selectedCount })
      : tn('dialog.installIntoMany', selectedCount, { n: selectedCount });
    primaryLabel = allSelectedInstalled ? (
      <>
        <RefreshCw size={15} strokeWidth={2.2} />
        {actionLabel}
      </>
    ) : (
      actionLabel
    );
  }

  const content = (
    <div className="modal-backdrop" onMouseDown={handleBackdropMouseDown}>
      <div
        ref={dialogRef}
        className={`item-dialog tone-${visual.tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-dialog-title"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
      >
        <header className="item-dialog__head">
          <span className="item-dialog__icon">
            <Icon size={19} strokeWidth={2} />
          </span>
          <div className="item-dialog__head-text">
            <span className="item-dialog__kind">
              {kindInfo.singular} · {getCategoryLabel(item.category, locale)}
            </span>
            <span className="item-dialog__byline">
              {item.author} · v{item.version}
            </span>
          </div>
          <VerifiedBadge verified={item.verified} className="item-dialog__verified" />
          <button
            type="button"
            className="icon-btn item-dialog__close"
            aria-label={t('dialog.closeAria')}
            title={t('common.close')}
            onClick={onClose}
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </header>

        <form className="item-dialog__form" onSubmit={(event) => void handleSubmit(event)} noValidate>
          <div className="item-dialog__body">
            <h2 className="item-dialog__title" id="item-dialog-title">
              {item.name}
            </h2>
            <p className="item-dialog__tagline">{item.tagline}</p>

            {isInstalled && record ? (
              <div className="dialog-installed">
                <span className="dialog-installed__icon">
                  <ShieldCheck size={17} strokeWidth={2.1} />
                </span>
                <div className="dialog-installed__text">
                  <strong>
                    {t('dialog.installedInHeading', {
                      target: TARGET_VISUALS[record.targetId]?.name ?? targetName,
                    })}
                  </strong>
                  <span>
                    {fmtDateTime(record.installedAt)}
                    {record.path ? ` · ${displayPath(record.path, homeDir)}` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--xs"
                  onClick={() => void handleRevealClick()}
                >
                  <FolderOpen size={13} strokeWidth={2.1} />
                  {t('dialog.reveal')}
                </button>
              </div>
            ) : null}

            <p className="item-dialog__description">{item.description}</p>

            {item.kind !== 'skill' ? (
              <div className="dialog-callout dialog-callout--warning dialog-security" role="note">
                <ShieldAlert size={17} strokeWidth={2} className="dialog-callout__icon" />
                <p>
                  <strong>{t('dialog.security.title')}</strong> {t('dialog.security.verify')}{' '}
                  {item.verified
                    ? t('dialog.security.official')
                    : t('dialog.security.unofficial')}
                </p>
              </div>
            ) : null}

            {item.whatYouGet.length > 0 ? (
              <section className="dialog-section" aria-label={t('dialog.whatYouGet')}>
                <h3 className="dialog-section__title">{t('dialog.whatYouGet')}</h3>
                <ul className="dialog-list">
                  {item.whatYouGet.map((line) => (
                    <li key={line}>
                      <span className="dialog-list__check">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {!compatible ? (
              <div className="dialog-callout dialog-callout--warning" role="note">
                <ShieldAlert size={17} strokeWidth={2} className="dialog-callout__icon" />
                <div>
                  <p>
                    <strong>
                      {item.kind === 'plugin'
                        ? t('dialog.incompatible.pluginTitle')
                        : t('dialog.incompatible.onlyTitle', { list: compatibleLabel })}
                    </strong>{' '}
                    {item.kind === 'plugin'
                      ? t('dialog.incompatible.pluginText', { target: targetName })
                      : t('dialog.incompatible.text', { target: targetName })}
                  </p>
                  {firstCompatible ? (
                    <button
                      type="button"
                      className="btn btn--secondary btn--xs dialog-callout__action"
                      onClick={() => onSelectTarget(firstCompatible)}
                    >
                      {t('dialog.incompatible.switch', {
                        target: TARGET_VISUALS[firstCompatible]?.name ?? firstCompatible,
                      })}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {compatible && target && !target.installed ? (
              <div className="dialog-callout dialog-callout--warning" role="note">
                <Info size={17} strokeWidth={2} className="dialog-callout__icon" />
                <p>
                  <strong>{t('dialog.targetMissing.title', { target: targetName })}</strong>{' '}
                  {t('dialog.targetMissing.before')}
                  <code>{displayPath(target.configDir, homeDir)}</code>
                  {t('dialog.targetMissing.after')}
                </p>
              </div>
            ) : null}

            {compatible && missingTools.length > 0 ? (
              <div className="dialog-callout dialog-callout--danger" role="alert">
                <CircleAlert size={17} strokeWidth={2} className="dialog-callout__icon" />
                <div>
                  <p>
                    <strong>
                      {tn('dialog.missingTools.title', missingTools.length, {
                        tools: missingTools.map((id) => toolDisplayName(id)).join(', '),
                      })}
                    </strong>{' '}
                    {t('dialog.missingTools.text')}
                  </p>
                  {missingTools.map((id) => {
                    const hint = toolHintText(id);
                    return hint ? (
                      <p key={id} className="dialog-callout__hint">
                        {hint}
                      </p>
                    ) : null;
                  })}
                </div>
              </div>
            ) : null}

            {compatible && fields.length > 0 ? (
              <section className="dialog-section" aria-labelledby="dialog-fields-title">
                <h3 className="dialog-section__title" id="dialog-fields-title">
                  {t('dialog.fields.title')}
                </h3>
                {item.install.kind === 'mcp' && item.install.runner === 'uvx' && (
                  <p className="dialog-section__note">{t('dialog.fields.uvxNote')}</p>
                )}
                <div className="field-list">
                  {fields.map((field) => {
                    const error = fieldErrors[field.key];
                    const secretVisible = Boolean(showSecret[field.key]);
                    const placeholder =
                      field.placeholder ??
                      (field.defaultValue ? field.defaultValue.replace('{home}', '~') : '');
                    return (
                      <div key={field.key} className={`field${error ? ' has-error' : ''}`}>
                        <label className="field__label" htmlFor={`field-${field.key}`}>
                          {field.label}
                          {field.required ? (
                            <span className="field__required" aria-hidden="true">
                              *
                            </span>
                          ) : (
                            <span className="field__optional">{t('dialog.fields.optional')}</span>
                          )}
                        </label>
                        <div className="field__control">
                          <input
                            id={`field-${field.key}`}
                            data-field={field.key}
                            className="field__input"
                            type={field.secret && !secretVisible ? 'password' : 'text'}
                            autoComplete="off"
                            spellCheck={false}
                            value={values[field.key] ?? ''}
                            placeholder={placeholder}
                            aria-invalid={Boolean(error)}
                            aria-describedby={
                              [error ? `field-error-${field.key}` : '', field.help ? `field-help-${field.key}` : '']
                                .filter(Boolean)
                                .join(' ') || undefined
                            }
                            onChange={(event) => handleFieldChange(field.key, event.target.value)}
                          />
                          {field.secret ? (
                            <button
                              type="button"
                              className="icon-btn field__toggle"
                              aria-label={
                                secretVisible
                                  ? t('dialog.fields.hideValue')
                                  : t('dialog.fields.showValue')
                              }
                              title={
                                secretVisible ? t('dialog.fields.hide') : t('dialog.fields.show')
                              }
                              onClick={() =>
                                setShowSecret((current) => ({
                                  ...current,
                                  [field.key]: !current[field.key],
                                }))
                              }
                            >
                              {secretVisible ? (
                                <EyeOff size={15} strokeWidth={2} />
                              ) : (
                                <Eye size={15} strokeWidth={2} />
                              )}
                            </button>
                          ) : null}
                        </div>
                        {field.help ? (
                          <p className="field__help" id={`field-help-${field.key}`}>
                            {field.help}
                          </p>
                        ) : null}
                        {error ? (
                          <p className="field__error" id={`field-error-${field.key}`} role="alert">
                            {error}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <section className="dialog-section dialog-agents" aria-labelledby="dialog-agents-title">
              <div className="dialog-agents__head">
                <h3 className="dialog-section__title" id="dialog-agents-title">
                  {t('dialog.agents.title')}
                </h3>
                <span className="dialog-agents__count" aria-live="polite">
                  {selectedCount > 0
                    ? tn('dialog.agents.selected', selectedCount, { n: selectedCount })
                    : t('dialog.agents.none')}
                </span>
              </div>
              <p className="dialog-section__note">{t('dialog.agents.note')}</p>
              <div className="agent-picker" role="group" aria-label={t('dialog.agents.groupAria')}>
                {agentOptions.map((option) => {
                  const OptionIcon = option.icon;
                  const allowed = option.compatibility.compatible;
                  const checked = allowed && selectedTargets.has(option.id);
                  const already = Boolean(installedState[option.id]?.[item.id]);
                  const inputId = `agent-pick-${option.id}`;
                  return (
                    <label
                      key={option.id}
                      htmlFor={inputId}
                      className={`agent-check tone-${option.tone}${checked ? ' is-checked' : ''}${
                        allowed ? '' : ' is-disabled'
                      }`}
                      title={
                        allowed
                          ? option.detected
                            ? t('dialog.agents.optionFound', { name: option.name })
                            : t('dialog.agents.optionMissing', { name: option.name })
                          : option.compatibility.reason ?? t('dialog.agents.optionUnsupported')
                      }
                    >
                      <input
                        id={inputId}
                        type="checkbox"
                        className="agent-check__input"
                        checked={checked}
                        disabled={!allowed || busy}
                        onChange={() => toggleTarget(option.id)}
                      />
                      <span className="agent-check__box" aria-hidden="true">
                        {checked ? <Check size={11} strokeWidth={3.2} /> : null}
                      </span>
                      <span className="agent-check__icon" aria-hidden="true">
                        <OptionIcon size={14} strokeWidth={2.1} />
                      </span>
                      <span className="agent-check__name">{option.name}</span>
                      {!allowed ? (
                        <span className="agent-check__state agent-check__state--off">
                          {t('dialog.agents.stateUnavailable')}
                        </span>
                      ) : already ? (
                        <span className="agent-check__state agent-check__state--done">
                          <Check size={11} strokeWidth={2.8} aria-hidden="true" />
                          {t('dialog.agents.stateInstalled')}
                        </span>
                      ) : (
                        <span
                          className={`status-dot agent-check__dot is-${option.detected ? 'ok' : 'off'}`}
                          role="img"
                          aria-label={
                            option.detected
                              ? t('dialog.agents.envFound')
                              : t('dialog.agents.envMissing')
                          }
                          title={
                            option.detected
                              ? t('dialog.agents.envFound')
                              : t('dialog.agents.envMissing')
                          }
                        />
                      )}
                    </label>
                  );
                })}
              </div>
              {selectedCount > 1 ? (
                <p className="dialog-section__note dialog-agents__hint">
                  {t('dialog.agents.queueHint', { list: selectedNames.join(', ') })}
                </p>
              ) : null}
            </section>

            <section className="dialog-section" aria-labelledby="dialog-where-title">
              <h3 className="dialog-section__title" id="dialog-where-title">
                {t('dialog.where.title')}
              </h3>
              <dl className="dialog-facts">
                <div className="dialog-facts__row">
                  <dt>{t('dialog.where.target')}</dt>
                  <dd>
                    <span className={`dialog-target tone-${targetVisual.tone}`}>
                      {(() => {
                        const TargetIcon = targetVisual.icon;
                        return <TargetIcon size={14} strokeWidth={2.1} />;
                      })()}
                      {targetName}
                    </span>
                  </dd>
                </div>
                <div className="dialog-facts__row">
                  <dt>{item.kind === 'skill' ? t('dialog.where.whereSkill') : t('dialog.where.whereAdd')}</dt>
                  <dd>
                    <code className="dialog-path">{placement}</code>
                    {displayInstallPath ? (
                      <span className="dialog-path-sub" title={installPath}>
                        {displayInstallPath}
                      </span>
                    ) : null}
                  </dd>
                </div>
                {item.kind === 'mcp' && commandPreview ? (
                  <div className="dialog-facts__row">
                    <dt>{t('dialog.where.run')}</dt>
                    <dd>
                      <code className="dialog-command" title={commandPreview}>
                        {commandPreview}
                      </code>
                    </dd>
                  </div>
                ) : null}
                <div className="dialog-facts__row">
                  <dt>{t('dialog.where.compat')}</dt>
                  <dd>{compatibleLabel}</dd>
                </div>
                <div className="dialog-facts__row">
                  <dt>{t('dialog.where.check')}</dt>
                  <dd className="dialog-verify">
                    <VerifiedBadge verified={item.verified} />
                    <span className="dialog-verify__hint">
                      {item.verified
                        ? t('dialog.where.verifyOfficial')
                        : t('dialog.where.verifyUnofficial')}
                    </span>
                  </dd>
                </div>
                {origin.url ? (
                  <div className="dialog-facts__row">
                    <dt>{t('dialog.where.repo')}</dt>
                    <dd>
                      <button
                        type="button"
                        className="dialog-link"
                        onClick={() => onOpenExternal(origin.url as string)}
                        title={origin.url}
                      >
                        {origin.urlLabel}
                        <ArrowUpRight size={13} strokeWidth={2.2} />
                      </button>
                      <span className="dialog-path-sub">{origin.refLabel}</span>
                    </dd>
                  </div>
                ) : null}
                <div className="dialog-facts__row">
                  <dt>{origin.isGithubSkill ? t('dialog.where.commit') : t('dialog.where.package')}</dt>
                  <dd>
                    <code className="dialog-command" title={origin.commitLabel}>
                      {origin.commitLabel}
                    </code>
                  </dd>
                </div>
                <div className="dialog-facts__row">
                  <dt>{t('dialog.where.updated')}</dt>
                  <dd>
                    <span className="dialog-meta-value">
                      {fmtUpdatedAt(item.updatedAt) || '—'}
                    </span>
                  </dd>
                </div>
                <div className="dialog-facts__row">
                  <dt>{t('dialog.where.license')}</dt>
                  <dd>
                    <span className="dialog-meta-value">{item.license ?? '—'}</span>
                  </dd>
                </div>
                <div className="dialog-facts__row">
                  <dt>{t('dialog.where.popularity')}</dt>
                  <dd>
                    <span className="dialog-meta-value">
                      {formatPopularity(item.popularity, locale)}
                    </span>
                  </dd>
                </div>
              </dl>
              {item.tags.length > 0 ? (
                <div className="catalog-card__tags dialog-tags">
                  {item.tags.map((tag) => (
                    <span className="tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
              {item.kind === 'mcp' ? (
                <p className="dialog-section__note">
                  {t('dialog.note.mcp', {
                    runner:
                      item.install.kind === 'mcp' && item.install.runner === 'uvx' ? 'uvx' : 'npx',
                  })}
                </p>
              ) : null}
              {item.kind === 'plugin' ? (
                <p className="dialog-section__note">
                  {t('dialog.note.plugin.before')}
                  <code>opencode.json.skillport-backup</code>
                  {t('dialog.note.plugin.after')}
                </p>
              ) : null}
              {item.kind === 'skill' ? (
                <p className="dialog-section__note">{t('dialog.note.skill')}</p>
              ) : null}
            </section>

            {dependencies.length > 0 ? (
              <section
                className="dialog-section dialog-requirements"
                aria-label={t('dialog.requirements.title')}
              >
                <h3 className="dialog-section__title">{t('dialog.requirements.title')}</h3>
                <ul className="requirement-list">
                  {dependencies.map((dependency) => {
                    const linkedId = dependency.itemId;
                    const linkedInstalled = linkedId ? Boolean(installed[linkedId]) : false;
                    return (
                      <li
                        key={dependency.label}
                        className={`requirement requirement--${dependency.kind}`}
                      >
                        <span className="requirement__icon" aria-hidden="true">
                          {dependency.kind === 'runtime' ? (
                            <Terminal size={14} strokeWidth={2.1} />
                          ) : (
                            <Blocks size={14} strokeWidth={2.1} />
                          )}
                        </span>
                        <span className="requirement__label">
                          <span className="requirement__kind">
                            {dependency.kind === 'extension'
                              ? t('dialog.requirements.extension')
                              : t('dialog.requirements.runtime')}
                          </span>
                          {dependency.label}
                        </span>
                        {dependency.kind === 'extension' && linkedId ? (
                          <>
                            <span
                              className={`requirement__status ${
                                linkedInstalled ? 'is-ok' : 'is-missing'
                              }`}
                            >
                              {linkedInstalled
                                ? t('dialog.requirements.installed')
                                : t('dialog.requirements.notInstalled')}
                            </span>
                            <button
                              type="button"
                              className="text-link requirement__link"
                              onClick={() => onOpenDependency(linkedId)}
                            >
                              {linkedInstalled
                                ? t('dialog.requirements.open')
                                : t('dialog.requirements.install')}
                              <ArrowUpRight size={12} strokeWidth={2.2} />
                            </button>
                          </>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {missingDependencies.length > 0 ? (
                  <p className="dialog-section__note">
                    {t('dialog.requirements.missingNote', {
                      list: missingDependencies
                        .map((dependency) => `«${dependency.label}»`)
                        .join(', '),
                    })}
                  </p>
                ) : null}
              </section>
            ) : null}

            <section className="dialog-section dialog-preview" aria-labelledby="dialog-preview-title">
              <div className="dialog-preview__head">
                <div className="dialog-preview__heading">
                  <h3 className="dialog-section__title" id="dialog-preview-title">
                    {t('dialog.preview.title')}
                  </h3>
                  <span className="dialog-preview__file">
                    {item.kind === 'skill' && item.install.kind === 'skill'
                      ? t('dialog.preview.branch', { ref: item.install.source.ref })
                      : `${previewFilename} · ${targetName}`}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--xs dialog-preview__copy"
                  onClick={() => void handleCopySnippet('preview', previewText)}
                  disabled={!previewText}
                >
                  {copiedTarget === 'preview' ? (
                    <Check size={13} strokeWidth={2.5} />
                  ) : (
                    <ClipboardCopy size={13} strokeWidth={2.1} />
                  )}
                  {copiedTarget === 'preview' ? t('common.copied') : t('dialog.preview.copyConfig')}
                </button>
              </div>
              {previewLoading ? (
                <div className="preview-skeleton" aria-label={t('dialog.preview.loadingAria')}>
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line skeleton--short" />
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line skeleton--short" />
                </div>
              ) : (
                <>
                  {item.kind === 'skill' && skillPreview.status === 'fallback' ? (
                    <p className="preview-note preview-note--warn" role="status">
                      {skillPreview.error
                        ? t('dialog.preview.fallbackWithError', { error: tb(skillPreview.error) })
                        : t('dialog.preview.fallback')}
                    </p>
                  ) : null}
                  <pre className="code-block dialog-preview__code" tabIndex={0}>
                    <code>{previewText}</code>
                  </pre>
                  {item.kind === 'skill' && skillPreview.status === 'ready' && skillPreview.url ? (
                    <button
                      type="button"
                      className="text-link dialog-preview__source"
                      onClick={() => onOpenExternal(skillPreview.url as string)}
                    >
                      {t('dialog.preview.originalLink')}
                      <ArrowUpRight size={13} strokeWidth={2.2} />
                    </button>
                  ) : null}
                  {item.kind !== 'skill' && target ? (
                    <p className="dialog-section__note">
                      {t('dialog.preview.configNote', { target: targetName })}
                    </p>
                  ) : null}
                </>
              )}
            </section>

            <section className="dialog-section dialog-matrix" aria-labelledby="dialog-matrix-title">
              <h3 className="dialog-section__title" id="dialog-matrix-title">
                {t('dialog.matrix.title')}
              </h3>
              <p className="dialog-section__note">{t('dialog.matrix.note')}</p>
              <div
                className="agent-matrix__badges"
                role="list"
                aria-label={t('dialog.matrix.badgesAria')}
              >
                {primaryAgents.map(({ id, target: agentTarget, visual: agentVisual }) => {
                  const AgentIcon = agentVisual.icon;
                  const compat = agentTarget
                    ? getCompatibility(item, agentTarget, locale)
                    : { compatible: isCompatible(item, id), reason: null };
                  return (
                    <span
                      key={id}
                      role="listitem"
                      className={`agent-matrix__badge tone-${agentVisual.tone}${
                        compat.compatible ? ' is-ok' : ' is-no'
                      }`}
                      title={
                        compat.reason ?? t('dialog.matrix.worksTitle', { name: agentVisual.name })
                      }
                    >
                      <AgentIcon size={13} strokeWidth={2.1} aria-hidden="true" />
                      <span>{agentVisual.name}</span>
                      {compat.compatible ? (
                        <Check size={13} strokeWidth={2.6} aria-label={t('dialog.matrix.works')} />
                      ) : (
                        <X
                          size={13}
                          strokeWidth={2.6}
                          aria-label={t('dialog.matrix.notSupported')}
                        />
                      )}
                    </span>
                  );
                })}
              </div>
              <div className="agent-matrix__list">
                {targets.map((entry) => {
                  const entryVisual = TARGET_VISUALS[entry.id];
                  const EntryIcon = entryVisual.icon;
                  const compat = getCompatibility(item, entry, locale);
                  const snippet = compat.compatible
                    ? buildInstallSnippet(item, {
                        target: entry,
                        values,
                        homeDir,
                        platform,
                        locale,
                      })
                    : '';
                  const isCurrent = entry.id === targetId;
                  return (
                    <details
                      key={entry.id}
                      className={`agent-matrix__row${isCurrent ? ' is-current' : ''}${
                        compat.compatible ? '' : ' is-unsupported'
                      }`}
                      open={expandedAgents.has(entry.id)}
                      onToggle={(event) => {
                        const openNow = event.currentTarget.open;
                        setExpandedAgents((previous) => {
                          if (previous.has(entry.id) === openNow) return previous;
                          const next = new Set(previous);
                          if (openNow) next.add(entry.id);
                          else next.delete(entry.id);
                          return next;
                        });
                      }}
                    >
                      <summary>
                        <span className={`agent-matrix__icon tone-${entryVisual.tone}`}>
                          <EntryIcon size={14} strokeWidth={2.1} aria-hidden="true" />
                        </span>
                        <span className="agent-matrix__name">
                          {entry.name}
                          {isCurrent ? (
                            <span className="agent-matrix__current">
                              {t('dialog.matrix.currentBadge')}
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={`agent-matrix__state${
                            compat.compatible ? ' is-ok' : ' is-no'
                          }`}
                        >
                          {compat.compatible ? (
                            <>
                              <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                              {t('dialog.matrix.works')}
                            </>
                          ) : (
                            <>
                              <X size={12} strokeWidth={2.6} aria-hidden="true" />
                              {compat.reason ?? t('dialog.matrix.notSupported')}
                            </>
                          )}
                        </span>
                        <ChevronDown
                          size={14}
                          strokeWidth={2.2}
                          className="agent-matrix__chevron"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="agent-matrix__body">
                        {compat.compatible && snippet ? (
                          <>
                            <pre className="code-block agent-matrix__code" tabIndex={0}>
                              <code>{snippet}</code>
                            </pre>
                            <div className="agent-matrix__actions">
                              <button
                                type="button"
                                className="btn btn--ghost btn--xs"
                                onClick={() => void handleCopySnippet(entry.id, snippet)}
                              >
                                {copiedTarget === entry.id ? (
                                  <Check size={13} strokeWidth={2.5} />
                                ) : (
                                  <ClipboardCopy size={13} strokeWidth={2.1} />
                                )}
                                {copiedTarget === entry.id
                                  ? t('common.copied')
                                  : t('common.copy')}
                              </button>
                              {!isCurrent ? (
                                <button
                                  type="button"
                                  className="btn btn--ghost btn--xs"
                                  onClick={() => onSelectTarget(entry.id)}
                                >
                                  {t('dialog.matrix.makeCurrent')}
                                </button>
                              ) : (
                                <span className="agent-matrix__hint">
                                  {t('dialog.matrix.currentHint')}
                                </span>
                              )}
                            </div>
                          </>
                        ) : (
                          <p className="agent-matrix__unsupported">
                            {compat.reason ?? t('dialog.matrix.cannotInstall', { name: entry.name })}
                          </p>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>

          </div>

          {/* Плашка результата закреплена над футером: её видно сразу, даже
              если тело диалога прокручено вниз. */}
          {feedback ? (
            <div className="item-dialog__feedback">
              <div
                className={`dialog-feedback dialog-feedback--${feedback.kind}`}
                role={feedback.kind === 'error' ? 'alert' : 'status'}
              >
                {feedback.kind === 'ok' ? (
                  <ShieldCheck size={16} strokeWidth={2.2} />
                ) : (
                  <CircleAlert size={16} strokeWidth={2.2} />
                )}
                <span>{feedback.text}</span>
              </div>
            </div>
          ) : null}

          <footer className="item-dialog__foot">
            <div className="item-dialog__foot-info">{footInfo}</div>
            <div className="item-dialog__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
                {isInstalled ? t('common.close') : t('common.cancel')}
              </button>
              {isInstalled ? (
                <button
                  type="button"
                  className={`btn btn--ghost btn--sm dialog-remove-btn${removeArmed ? ' is-armed' : ''}`}
                  onClick={() => void handleRemove()}
                  onBlur={() => {
                    if (removeArmed) setRemoveArmed(false);
                  }}
                  disabled={busy}
                >
                  {removing ? (
                    <RefreshCw size={14} strokeWidth={2.2} className="is-spinning" />
                  ) : (
                    <Trash2 size={14} strokeWidth={2.1} />
                  )}
                  {removing
                    ? t('dialog.remove.removing')
                    : removeArmed
                      ? t('dialog.remove.armed')
                      : t('dialog.remove.label')}
                </button>
              ) : null}
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={busy || selectedCount === 0}
              >
                {primaryLabel}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
