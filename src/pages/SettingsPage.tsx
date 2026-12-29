import {
  ArrowRight,
  Check,
  CircleAlert,
  CloudDownload,
  Copy,
  FolderOpen,
  Info,
  Languages,
  Monitor,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sun,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { PageHeader } from '../components/PageHeader';
import { bridge } from '../lib/bridge';
import { displayPath } from '../lib/format';
import { useI18n, type MessageKey } from '../lib/i18n';
import { LOCALE_NAMES, LOCALES } from '../lib/i18nCore';
import { toolHintKey, toolLabelKey } from '../lib/targetCopy';
import { getTargetState, TARGET_VISUALS } from '../lib/targetVisuals';
import { useNow } from '../lib/useNow';
import type {
  PageId,
  Preferences,
  PreferencesPatch,
  RemoteCatalogState,
  StartPage,
  SystemInfo,
  TargetId,
  TargetInfo,
  ThemePreference,
  ToolsInfo,
} from '../lib/types';

interface SettingsPageProps {
  prefs: Preferences;
  onUpdatePrefs: (patch: PreferencesPatch) => void;
  onResetPrefs: () => Promise<void> | void;
  onSaveTargetPath: (targetId: TargetId, path: string) => Promise<void>;
  targetId: TargetId;
  target: TargetInfo | null;
  homeDir: string | null;
  targetsChecking: boolean;
  targetsCheckedAt: string | null;
  onRefreshTargets: () => void;
  onNavigate: (page: PageId) => void;
  systemInfo: SystemInfo | null;
  tools: ToolsInfo | null;
  toolsChecking: boolean;
  onRefreshTools: () => void;
  remoteCatalog: RemoteCatalogState | null;
  remoteRefreshing: boolean;
  catalogCount: number;
  bundlesCount: number;
  onRefreshRemote: () => void;
  onResetRemote: () => void;
}

interface ThemeOption {
  value: ThemePreference;
  labelKey: MessageKey;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'dark', labelKey: 'settings.theme.dark', icon: Moon },
  { value: 'light', labelKey: 'settings.theme.light', icon: Sun },
  { value: 'system', labelKey: 'settings.theme.system', icon: Monitor },
];

const START_PAGES: Array<{ id: StartPage; labelKey: MessageKey }> = [
  { id: 'overview', labelKey: 'page.overview' },
  { id: 'catalog', labelKey: 'page.catalog' },
  { id: 'installed', labelKey: 'page.installed' },
];

interface PathFieldProps {
  label: string;
  value: string;
  copyValue?: string | null;
  copyable?: boolean;
  muted?: boolean;
  copied: boolean;
  onCopy: () => void;
}

function PathField({
  label,
  value,
  copyValue,
  copyable = true,
  muted = false,
  copied,
  onCopy,
}: PathFieldProps) {
  const { t } = useI18n();
  return (
    <div className="path-group">
      <div className="path-label">{label}</div>
      <div className={`path-field${muted ? ' is-muted' : ''}`}>
        <code title={copyValue ?? value}>{value}</code>
        {copyable ? (
          <button
            type="button"
            className={`icon-btn${copied ? ' is-copied' : ''}`}
            aria-label={copied ? t('common.copied') : t('common.copyAria', { label })}
            title={copied ? t('common.copied') : t('common.copy')}
            onClick={onCopy}
          >
            {copied ? (
              <Check size={14} strokeWidth={2.6} />
            ) : (
              <Copy size={14} strokeWidth={2} />
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function SettingsPage({
  prefs,
  onUpdatePrefs,
  onResetPrefs,
  onSaveTargetPath,
  targetId,
  target,
  homeDir,
  targetsChecking,
  targetsCheckedAt,
  onRefreshTargets,
  onNavigate,
  systemInfo,
  tools,
  toolsChecking,
  onRefreshTools,
  remoteCatalog,
  remoteRefreshing,
  catalogCount,
  bundlesCount,
  onRefreshRemote,
  onResetRemote,
}: SettingsPageProps) {
  const { t, fmtCheckedAgo, fmtTime, fmtUpdatedAt } = useI18n();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [resetArmed, setResetArmed] = useState(false);
  const [folderError, setFolderError] = useState(false);
  const [manualPathDraft, setManualPathDraft] = useState('');
  const [manualPathSaving, setManualPathSaving] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);
  const now = useNow(30000);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const savedManualPath = prefs.targetPaths?.[targetId] ?? '';
  useEffect(() => {
    setManualPathDraft(savedManualPath);
  }, [targetId, savedManualPath]);

  const handleSaveManualPath = async (value: string) => {
    setManualPathSaving(true);
    try {
      await onSaveTargetPath(targetId, value);
    } finally {
      setManualPathSaving(false);
    }
  };

  const handleCopy = async (field: string, value: string | null | undefined) => {
    if (!value) return;
    try {
      const ok = await bridge.system.copyText(value);
      if (!ok) return;
      setCopiedField(field);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 1800);
    } catch {
      // Буфер обмена — не критичная функция, ошибку просто игнорируем.
    }
  };

  const handleOpenFolder = async () => {
    setFolderError(false);
    try {
      const result = await bridge.system.openDataFolder();
      if (!result.ok) setFolderError(true);
    } catch {
      setFolderError(true);
    }
  };

  const handleReset = async () => {
    if (!resetArmed) {
      setResetArmed(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setResetArmed(false), 3500);
      return;
    }
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    setResetArmed(false);
    await onResetPrefs();
  };

  const activeVisual = TARGET_VISUALS[targetId];
  const TargetIcon = activeVisual.icon;
  const targetName = target?.name ?? activeVisual.name;
  const envState = getTargetState(target, targetsChecking);
  const envTitle =
    envState === 'pending'
      ? t('settings.target.pending')
      : envState === 'ok'
        ? t('sidebar.target.stateFound', { name: targetName })
        : t('sidebar.target.stateMissing', { name: targetName });
  const checkedTime = fmtTime(targetsCheckedAt ?? undefined);
  const checkedAgo = fmtCheckedAgo(targetsCheckedAt, now);
  const version = systemInfo?.appVersion ?? '1.0.0';
  const mcpPathLabel = target ? displayPath(target.mcpConfigPath, homeDir) : '';
  const binaryIsWrapperOnly = Boolean(
    target?.binaryWrapperPath && target.binaryPath && target.binaryWrapperPath === target.binaryPath,
  );
  const manualPlaceholder =
    targetId === 'opencode'
      ? 'C:\\Users\\имя\\AppData\\Local\\Microsoft\\WinGet\\Links\\opencode.exe'
      : t('settings.manual.placeholderOther', { target: targetName });

  return (
    <div className="page page--settings">
      <PageHeader
        eyebrow={t('settings.eyebrow')}
        title={t('page.settings')}
        description={t('settings.description')}
        aside={
          <span className="meta-chip meta-chip--ok">
            <Check size={13} strokeWidth={2.6} />
            {t('settings.autosave')}
          </span>
        }
      />

      <div className="settings-grid">
        <div className="settings-col">
          <section className="panel settings-card" aria-labelledby="settings-theme-title">
            <div className="card-heading">
              <span className="card-heading__icon tone-lime">
                <Sun size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-theme-title">{t('settings.appearance.title')}</h2>
                <p>{t('settings.appearance.subtitle')}</p>
              </div>
            </div>

            <div className="theme-options" role="radiogroup" aria-label={t('settings.theme.aria')}>
              {THEME_OPTIONS.map(({ value, labelKey, icon: Icon }) => {
                const active = prefs.theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`theme-option${active ? ' is-active' : ''}`}
                    onClick={() => onUpdatePrefs({ theme: value })}
                  >
                    <span className={`theme-preview theme-preview--${value}`} aria-hidden="true">
                      <span className="tp-side">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="tp-main">
                        <i className="tp-hero" />
                        <span className="tp-chips">
                          <i />
                          <i />
                        </span>
                        <i className="tp-line" />
                      </span>
                    </span>
                    <span className="theme-option__label">
                      <Icon size={14} strokeWidth={2} />
                      {t(labelKey)}
                      <span className="theme-option__check">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="setting-row">
              <div className="setting-row__text">
                <div className="setting-row__title">{t('settings.animations.title')}</div>
                <div className="setting-row__desc">{t('settings.animations.desc')}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.animations}
                aria-label={t('settings.animations.title')}
                className="switch"
                onClick={() => onUpdatePrefs({ animations: !prefs.animations })}
              >
                <span className="switch__knob" />
              </button>
            </div>
          </section>

          <section className="panel settings-card" aria-labelledby="settings-language-title">
            <div className="card-heading">
              <span className="card-heading__icon tone-iris">
                <Languages size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-language-title">{t('settings.language.title')}</h2>
                <p>{t('settings.language.subtitle')}</p>
              </div>
            </div>

            <div className="setting-row setting-row--first">
              <div className="setting-row__text">
                <div className="setting-row__desc">{t('settings.language.hint')}</div>
              </div>
              <div
                className="segmented"
                role="radiogroup"
                aria-label={t('settings.language.aria')}
              >
                {LOCALES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={prefs.language === code}
                    className={`segmented__item${prefs.language === code ? ' is-active' : ''}`}
                    onClick={() => onUpdatePrefs({ language: code })}
                  >
                    {LOCALE_NAMES[code]}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="panel settings-card" aria-labelledby="settings-start-title">
            <div className="card-heading">
              <span className="card-heading__icon tone-aqua">
                <Terminal size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-start-title">{t('settings.start.title')}</h2>
                <p>{t('settings.start.subtitle')}</p>
              </div>
            </div>

            <div className="setting-row setting-row--first">
              <div className="setting-row__text">
                <div className="setting-row__title">{t('settings.startPage.title')}</div>
                <div className="setting-row__desc">{t('settings.startPage.desc')}</div>
              </div>
              <div
                className="segmented"
                role="radiogroup"
                aria-label={t('settings.startPage.title')}
              >
                {START_PAGES.map(({ id, labelKey }) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={prefs.startPage === id}
                    className={`segmented__item${prefs.startPage === id ? ' is-active' : ''}`}
                    onClick={() => onUpdatePrefs({ startPage: id })}
                  >
                    {t(labelKey)}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="panel settings-card" aria-labelledby="settings-tools-title">
            <div className="card-heading">
              <span className="card-heading__icon tone-iris">
                <Wrench size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-tools-title">{t('settings.tools.title')}</h2>
                <p>{t('settings.tools.subtitle')}</p>
              </div>
            </div>

            {tools ? (
              <div className="tool-list">
                {tools.tools.map((tool) => {
                  const labelKey = toolLabelKey(tool.id);
                  const hintKey = toolHintKey(tool.id);
                  return (
                    <div
                      key={tool.id}
                      className={`tool-row${tool.available ? '' : ' is-missing'}`}
                    >
                      <span className={`tool-row__dot is-${tool.available ? 'ok' : 'missing'}`} />
                      <div className="tool-row__body">
                        <div className="tool-row__title">
                          <span>{labelKey ? t(labelKey) : tool.label}</span>
                          {tool.available ? (
                            <span className="tool-row__state">{t('settings.tools.found')}</span>
                          ) : (
                            <span className="tool-row__state tool-row__state--missing">
                              {t('settings.tools.missing')}
                            </span>
                          )}
                        </div>
                        {tool.available && tool.path ? (
                          <code className="tool-row__path" title={tool.path}>
                            {displayPath(tool.path, homeDir)}
                          </code>
                        ) : (
                          <p className="tool-row__hint">
                            {hintKey ? t(hintKey) : tool.hint}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="skeleton-group" aria-hidden="true">
                <div className="skeleton skeleton--label" />
                <div className="skeleton skeleton--field" />
                <div className="skeleton skeleton--line" />
              </div>
            )}

            <div className="settings-card__actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onRefreshTools}
                disabled={toolsChecking}
              >
                <RefreshCw
                  size={14}
                  strokeWidth={2.2}
                  className={toolsChecking ? 'is-spinning' : undefined}
                />
                {toolsChecking ? t('settings.tools.checking') : t('settings.tools.check')}
              </button>
              {tools ? (
                <span className="settings-card__note">
                  {t('settings.tools.checkedAt', { time: fmtTime(tools.checkedAt) })}
                </span>
              ) : null}
            </div>
          </section>

          <section className="panel settings-card" aria-labelledby="settings-catalog-title">
            <div className="card-heading">
              <span className="card-heading__icon tone-aqua">
                <CloudDownload size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-catalog-title">{t('settings.catalog.title')}</h2>
                <p>{t('settings.catalog.subtitle')}</p>
              </div>
            </div>

            <div className="settings-catalog__state">
              <span
                className={`status-dot ${
                  remoteCatalog?.catalog
                    ? 'is-ok'
                    : remoteCatalog?.enabled === false
                      ? 'is-off'
                      : 'is-pending'
                }`}
              />
              <span className="settings-catalog__title">
                {remoteCatalog?.catalog
                  ? t('settings.catalog.source.remote', {
                      date: fmtUpdatedAt(remoteCatalog.fetchedAt ?? undefined),
                    })
                  : t('settings.catalog.source.bundled')}
              </span>
              {remoteCatalog?.checkedAt ? (
                <span className="settings-catalog__time">
                  {t('settings.catalog.checkedAt', { time: fmtTime(remoteCatalog.checkedAt) })}
                </span>
              ) : null}
            </div>

            <dl className="about-list">
              <div className="about-row">
                <dt>{t('settings.catalog.items')}</dt>
                <dd>{catalogCount}</dd>
              </div>
              <div className="about-row">
                <dt>{t('settings.catalog.bundles')}</dt>
                <dd>{bundlesCount}</dd>
              </div>
              {remoteCatalog?.url ? (
                <div className="about-row">
                  <dt>{t('settings.catalog.url')}</dt>
                  <dd>
                    <code className="settings-catalog__url" title={remoteCatalog.url}>
                      {remoteCatalog.url}
                    </code>
                  </dd>
                </div>
              ) : null}
            </dl>

            {remoteCatalog?.enabled === false ? (
              <p className="settings-card__note settings-catalog__note">
                {t('settings.catalog.disabled')}
              </p>
            ) : (
              <p className="settings-card__note settings-catalog__note">
                {t('settings.catalog.note')}
              </p>
            )}

            <div className="settings-card__actions">
              <div className="settings-card__actions-main">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={onRefreshRemote}
                  disabled={remoteRefreshing || remoteCatalog?.enabled === false}
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={2.2}
                    className={remoteRefreshing ? 'is-spinning' : undefined}
                  />
                  {remoteRefreshing
                    ? t('settings.catalog.checking')
                    : t('settings.catalog.check')}
                </button>
                {remoteCatalog?.catalog ? (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={onResetRemote}
                    disabled={remoteRefreshing}
                  >
                    <RotateCcw size={14} strokeWidth={2.2} />
                    {t('settings.catalog.reset')}
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <div className="settings-col">
          <section className="panel settings-card" aria-labelledby="settings-target-title">
            <div className="card-heading">
              <span className={`card-heading__icon tone-${activeVisual.tone}`}>
                <TargetIcon size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-target-title">{t('settings.target.title')}</h2>
                <p>{t('settings.target.subtitle')}</p>
              </div>
            </div>

            <div className="env-summary">
              <span className="env-summary__left">
                <span className={`status-dot is-${envState}`} />
                <span className="env-summary__title">{envTitle}</span>
              </span>
              {checkedTime ? (
                <span className="env-summary__time">
                  {t('settings.target.checkedAt', { time: checkedTime })}
                </span>
              ) : null}
            </div>

            {envState === 'pending' && !target ? (
              <div className="skeleton-group" aria-hidden="true">
                <div className="skeleton skeleton--label" />
                <div className="skeleton skeleton--field" />
                <div className="skeleton skeleton--label" />
                <div className="skeleton skeleton--field" />
              </div>
            ) : target?.installed ? (
              <div className="path-list">
                {target.binaryPath ? (
                  <>
                    <PathField
                      label={
                        binaryIsWrapperOnly
                          ? t('settings.target.binaryWrapper')
                          : target.detectedBy === 'manual'
                            ? t('settings.target.binaryManual')
                            : t('settings.target.binary')
                      }
                      value={displayPath(target.binaryPath, homeDir)}
                      copyValue={target.binaryPath}
                      copied={copiedField === 'binary'}
                      onCopy={() => void handleCopy('binary', target.binaryPath)}
                    />
                    {binaryIsWrapperOnly ? (
                      <p className="path-hint">{t('settings.target.wrapperHint')}</p>
                    ) : null}
                    {target.binaryWrapperPath && target.binaryWrapperPath !== target.binaryPath ? (
                      <PathField
                        label={t('settings.target.wrapperPath')}
                        value={displayPath(target.binaryWrapperPath, homeDir)}
                        copyValue={target.binaryWrapperPath}
                        muted
                        copied={copiedField === 'wrapper'}
                        onCopy={() => void handleCopy('wrapper', target.binaryWrapperPath)}
                      />
                    ) : null}
                  </>
                ) : (
                  <PathField
                    label={t('settings.target.binary')}
                    value={t('settings.target.binaryNotInPath')}
                    copyable={false}
                    muted
                    copied={false}
                    onCopy={() => undefined}
                  />
                )}
                <PathField
                  label={t('settings.target.skills')}
                  value={displayPath(target.skillsDir, homeDir)}
                  copyValue={target.skillsDir}
                  copied={copiedField === 'skills'}
                  onCopy={() => void handleCopy('skills', target.skillsDir)}
                />
                <PathField
                  label={t('settings.target.mcpConfig')}
                  value={
                    target.mcpConfigExists
                      ? mcpPathLabel
                      : t('settings.target.mcpNotCreated', { path: mcpPathLabel })
                  }
                  copyValue={target.mcpConfigPath}
                  copyable={target.mcpConfigExists}
                  muted={!target.mcpConfigExists}
                  copied={copiedField === 'mcp'}
                  onCopy={() => void handleCopy('mcp', target.mcpConfigPath)}
                />
              </div>
            ) : (
              <div className="env-empty-note">
                <CircleAlert size={16} strokeWidth={2.1} />
                <div>
                  <p>{t('settings.target.notFound', { name: targetName })}</p>
                  {target?.manualPathMissing && target.manualPath ? (
                    <p className="env-empty-note__error">
                      {t('settings.target.manualMissing')}
                      <code>{target.manualPath}</code>
                    </p>
                  ) : null}
                </div>
              </div>
            )}

            <div className="manual-path">
              <div className="manual-path__head">
                <span className="manual-path__title">{t('settings.manual.title')}</span>
                {target?.detectedBy === 'manual' ? (
                  <span className="badge badge--done">
                    <Check size={11} strokeWidth={2.8} aria-hidden="true" />
                    {t('settings.manual.used')}
                  </span>
                ) : null}
              </div>
              <p className="manual-path__hint">{t('settings.manual.hint')}</p>
              <form
                className="manual-path__form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!manualPathDraft.trim() || manualPathSaving) return;
                  if (manualPathDraft.trim() === savedManualPath) return;
                  void handleSaveManualPath(manualPathDraft.trim());
                }}
              >
                <label className="sr-only" htmlFor={`manual-path-${targetId}`}>
                  {t('settings.manual.aria', { target: targetName })}
                </label>
                <input
                  id={`manual-path-${targetId}`}
                  className="field__input manual-path__input"
                  type="text"
                  value={manualPathDraft}
                  onChange={(event) => setManualPathDraft(event.target.value)}
                  placeholder={manualPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                />
                <div className="manual-path__buttons">
                  <button
                    type="submit"
                    className="btn btn--secondary btn--sm"
                    disabled={
                      manualPathSaving ||
                      !manualPathDraft.trim() ||
                      manualPathDraft.trim() === savedManualPath
                    }
                  >
                    {manualPathSaving ? (
                      <RefreshCw size={14} strokeWidth={2.2} className="is-spinning" />
                    ) : (
                      <Check size={14} strokeWidth={2.4} />
                    )}
                    {manualPathSaving
                      ? t('settings.manual.saving')
                      : t('settings.manual.set')}
                  </button>
                  {savedManualPath ? (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      disabled={manualPathSaving}
                      onClick={() => void handleSaveManualPath('')}
                    >
                      <X size={14} strokeWidth={2.3} />
                      {t('settings.manual.reset')}
                    </button>
                  ) : null}
                </div>
              </form>
              {target?.manualPathMissing && target.manualPath ? (
                <p className="field__error" role="alert">
                  {t('settings.manual.notFound', { path: target.manualPath })}
                </p>
              ) : null}
            </div>

            <div className="callout">
              <ShieldCheck size={17} strokeWidth={2} className="callout__icon" />
              <p>
                <strong>{t('settings.callout.strong')}</strong>
                {t('settings.callout.text')}
              </p>
            </div>

            <div className="settings-card__actions">
              <div className="settings-card__actions-main">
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
                  {targetsChecking
                    ? t('settings.target.checking')
                    : t('settings.target.recheck')}
                </button>
                {checkedAgo ? (
                  <span
                    className="env-checked"
                    title={
                      targetsCheckedAt
                        ? t('overview.env.checkedTitle', { time: checkedTime ?? '' })
                        : undefined
                    }
                  >
                    {checkedAgo}
                  </span>
                ) : null}
              </div>
              <button type="button" className="text-link" onClick={() => onNavigate('targets')}>
                {t('settings.target.allAgents')}
                <ArrowRight size={14} strokeWidth={2.2} />
              </button>
            </div>
          </section>

          <section className="panel settings-card" aria-labelledby="settings-about-title">
            <div className="card-heading">
              <span className="card-heading__icon tone-amber">
                <Info size={17} strokeWidth={2} />
              </span>
              <div className="card-heading__text">
                <h2 id="settings-about-title">{t('settings.about.title')}</h2>
                <p>{t('settings.about.subtitle')}</p>
              </div>
            </div>

            <dl className="about-list">
              <div className="about-row">
                <dt>{t('settings.about.version')}</dt>
                <dd>
                  <span className="about-version">{version}</span>
                  <span className="badge badge--done">{t('settings.about.installWorks')}</span>
                </dd>
              </div>
              <div className="about-row">
                <dt>{t('settings.about.env')}</dt>
                <dd>
                  {systemInfo
                    ? `${systemInfo.platformLabel} · Electron ${systemInfo.electron}`
                    : t('common.loading')}
                </dd>
              </div>
            </dl>

            <div className="path-group">
              <div className="path-label">{t('settings.about.dataFolder')}</div>
              <div className="path-field">
                <code title={systemInfo?.userDataPath ?? ''}>
                  {systemInfo?.userDataPath ?? '…'}
                </code>
                <button
                  type="button"
                  className={`icon-btn${copiedField === 'data' ? ' is-copied' : ''}`}
                  aria-label={
                    copiedField === 'data'
                      ? t('common.copied')
                      : t('settings.about.copyDataAria')
                  }
                  title={
                    copiedField === 'data'
                      ? t('common.copied')
                      : t('settings.about.copyPathTitle')
                  }
                  onClick={() => void handleCopy('data', systemInfo?.userDataPath)}
                >
                  {copiedField === 'data' ? (
                    <Check size={14} strokeWidth={2.6} />
                  ) : (
                    <Copy size={14} strokeWidth={2} />
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--xs path-field__open"
                  onClick={() => void handleOpenFolder()}
                >
                  <FolderOpen size={13} strokeWidth={2.1} />
                  {t('settings.about.open')}
                </button>
              </div>
            </div>

            <div className="about-footer">
              <button
                type="button"
                className={`btn btn--ghost btn--sm reset-btn${resetArmed ? ' is-armed' : ''}`}
                onClick={() => void handleReset()}
              >
                <RotateCcw size={14} strokeWidth={2.2} />
                {resetArmed ? t('settings.about.resetArmed') : t('settings.about.reset')}
              </button>
              <span className={`about-footer__note${folderError ? ' is-error' : ''}`}>
                {folderError ? t('settings.about.folderError') : t('settings.about.autosaveNote')}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
