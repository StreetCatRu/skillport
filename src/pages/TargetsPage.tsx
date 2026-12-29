import {
  ArrowUpRight,
  Blocks,
  Check,
  CircleAlert,
  Copy,
  Info,
  Plug,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { PageHeader } from '../components/PageHeader';
import { bridge } from '../lib/bridge';
import { displayPath } from '../lib/format';
import { useI18n, type MessageKey } from '../lib/i18n';
import { TARGET_VISUALS } from '../lib/targetVisuals';
import { useNow } from '../lib/useNow';
import type { TargetId, TargetInfo } from '../lib/types';

interface TargetsPageProps {
  targets: TargetInfo[];
  homeDir: string | null;
  activeTargetId: TargetId;
  checking: boolean;
  checkedAt: string | null;
  onSelectTarget: (id: TargetId) => void;
  onRefresh: () => void;
  onOpenSettings: () => void;
}

interface AgentPathProps {
  label: string;
  /** То, что видит пользователь (обычно с сокращённым `~`). */
  display: string;
  /** Абсолютный путь или команда, которая копируется в буфер. */
  copyValue: string;
  copyKey: string;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => void;
  muted?: boolean;
}

function AgentPath({
  label,
  display,
  copyValue,
  copyKey,
  copiedKey,
  onCopy,
  muted = false,
}: AgentPathProps) {
  const { t } = useI18n();
  const copied = copiedKey === copyKey;
  return (
    <div className={`agent-path${muted ? ' is-muted' : ''}`}>
      <span className="agent-path__label">{label}</span>
      <code title={copyValue}>{display}</code>
      <button
        type="button"
        className={`icon-btn${copied ? ' is-copied' : ''}`}
        aria-label={copied ? t('common.copied') : t('common.copyAria', { label })}
        title={copied ? t('common.copied') : t('common.copy')}
        onClick={() => onCopy(copyKey, copyValue)}
      >
        {copied ? <Check size={13} strokeWidth={2.6} /> : <Copy size={13} strokeWidth={2} />}
      </button>
    </div>
  );
}

interface AgentCardProps {
  target: TargetInfo;
  homeDir: string | null;
  active: boolean;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => void;
  onSelectTarget: (id: TargetId) => void;
  onOpenSettings: () => void;
}

interface CapabilityConfig {
  key: 'skills' | 'mcp' | 'plugins';
  labelKey: MessageKey;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

const CAPABILITIES: CapabilityConfig[] = [
  { key: 'skills', labelKey: 'targets.skills', icon: Sparkles },
  { key: 'mcp', labelKey: 'targets.mcp', icon: Plug },
  { key: 'plugins', labelKey: 'targets.plugins', icon: Blocks },
];

/** Локализованное описание агента из словаря (с запасным вариантом из main-процесса). */
function targetDescription(target: TargetInfo, t: (key: MessageKey) => string): string {
  const key = `targets.desc.${target.id}` as MessageKey;
  const text = t(key);
  return text === key ? target.description : text;
}

function targetInstallNote(target: TargetInfo, t: (key: MessageKey) => string): string {
  const key = `targets.note.${target.id}` as MessageKey;
  const text = t(key);
  return text === key ? target.installNote : text;
}

function detectNoteKey(target: TargetInfo, binaryIsWrapperOnly: boolean): MessageKey {
  if (target.detectedBy === 'manual') return 'targets.detect.manual';
  if (target.detectedBy === 'binary') {
    if (binaryIsWrapperOnly) return 'targets.detect.wrapperOnly';
    return target.binaryWrapperPath
      ? 'targets.detect.binaryWithWrapper'
      : 'targets.detect.binary';
  }
  return 'targets.detect.config';
}

function AgentCard({
  target,
  homeDir,
  active,
  copiedKey,
  onCopy,
  onSelectTarget,
  onOpenSettings,
}: AgentCardProps) {
  const { t } = useI18n();
  const visual = TARGET_VISUALS[target.id];
  const Icon = visual.icon;
  const state = target.installed ? 'ok' : 'off';
  const capabilities = CAPABILITIES.filter((entry) => target.capabilities[entry.key]);
  const binaryIsWrapperOnly = Boolean(
    target.binaryWrapperPath && target.binaryPath && target.binaryWrapperPath === target.binaryPath,
  );
  const kindKey = `targetKind.${target.kind}` as MessageKey;

  const copyProps = (key: string) => ({
    copyKey: `${target.id}-${key}`,
    copiedKey,
    onCopy,
  });

  return (
    <article
      className={`agent-card tone-${visual.tone}${target.installed ? '' : ' is-missing'}${active ? ' is-active' : ''}`}
      data-testid={`agent-card-${target.id}`}
    >
      <div className="agent-card__head">
        <span className="agent-card__icon">
          <Icon size={19} strokeWidth={2} />
        </span>
        <div className="agent-card__heading">
          <h2>{target.name}</h2>
          <p>
            {target.vendor} · {t(kindKey)}
          </p>
        </div>
        <span className={`env-state env-state--${state}`}>
          <span className={`status-dot is-${state}`} />
          {target.installed ? t('targets.detected') : t('targets.missing')}
        </span>
      </div>

      <p className="agent-card__desc">{targetDescription(target, t)}</p>

      {capabilities.length > 0 ? (
        <div className="agent-card__caps" aria-label={t('targets.capsAria')}>
          {capabilities.map(({ key, labelKey, icon: CapIcon }) => (
            <span key={key} className="cap-chip">
              <CapIcon size={12} strokeWidth={2.1} />
              {t(labelKey)}
            </span>
          ))}
        </div>
      ) : null}

      {target.installed ? (
        <>
          <div className="agent-card__paths">
            {target.binaryPath ? (
              <AgentPath
                label={
                  binaryIsWrapperOnly
                    ? t('targets.programWrapper')
                    : target.detectedBy === 'manual'
                      ? t('targets.programManual')
                      : t('targets.program')
                }
                display={displayPath(target.binaryPath, homeDir)}
                copyValue={target.binaryPath}
                {...copyProps('binary')}
              />
            ) : null}
            <AgentPath
              label={t('targets.configDir')}
              display={displayPath(target.configDir, homeDir)}
              copyValue={target.configDir}
              {...copyProps('config')}
            />
            <AgentPath
              label={t('targets.skills')}
              display={displayPath(target.skillsDir, homeDir)}
              copyValue={target.skillsDir}
              {...copyProps('skills')}
            />
          </div>

          <details className="agent-card__more">
            <summary>
              <span>{t('targets.more')}</span>
            </summary>
            <div className="agent-card__more-body">
              <AgentPath
                label={t('targets.mcp')}
                display={displayPath(target.mcpConfigPath, homeDir)}
                copyValue={target.mcpConfigPath}
                muted={!target.mcpConfigExists}
                {...copyProps('mcp')}
              />
              {target.binaryWrapperPath && target.binaryWrapperPath !== target.binaryPath ? (
                <AgentPath
                  label={t('targets.wrapperPath')}
                  display={displayPath(target.binaryWrapperPath, homeDir)}
                  copyValue={target.binaryWrapperPath}
                  muted
                  {...copyProps('wrapper')}
                />
              ) : null}
              {target.pluginsDir ? (
                <AgentPath
                  label={t('targets.plugins')}
                  display={displayPath(target.pluginsDir, homeDir)}
                  copyValue={target.pluginsDir}
                  {...copyProps('plugins')}
                />
              ) : null}
              <p className="agent-card__detect-note">
                {t(detectNoteKey(target, binaryIsWrapperOnly))}
              </p>
            </div>
          </details>
        </>
      ) : (
        <div className="agent-install">
          <span className="agent-install__label">{t('targets.howInstall')}</span>
          <p className="agent-install__note">{targetInstallNote(target, t)}</p>
          {target.installCommand ? (
            <AgentPath
              label={t('targets.command')}
              display={target.installCommand}
              copyValue={target.installCommand}
              {...copyProps('install')}
            />
          ) : null}
          {target.manualPathMissing && target.manualPath ? (
            <p className="agent-install__missing">
              {t('targets.manualMissing')}
              <code>{target.manualPath}</code>
            </p>
          ) : null}
          <button type="button" className="text-link agent-install__manual" onClick={onOpenSettings}>
            {t('targets.setManual')}
            <ArrowUpRight size={13} strokeWidth={2.2} />
          </button>
        </div>
      )}

      <div className="agent-card__foot">
        {active ? (
          <span className="agent-card__current">
            <Check size={14} strokeWidth={2.8} />
            {t('targets.current')}
          </span>
        ) : (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onSelectTarget(target.id)}
          >
            <Target size={14} strokeWidth={2} />
            {t('targets.select')}
          </button>
        )}
        <a
          className="text-link agent-card__docs"
          href={target.docsUrl}
          target="_blank"
          rel="noreferrer"
        >
          {t('targets.docs')}
          <ArrowUpRight size={14} strokeWidth={2.2} />
        </a>
      </div>
    </article>
  );
}

export function TargetsPage({
  targets,
  homeDir,
  activeTargetId,
  checking,
  checkedAt,
  onSelectTarget,
  onRefresh,
  onOpenSettings,
}: TargetsPageProps) {
  const { t, fmtCheckedAgo, fmtTime } = useI18n();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimer = useRef<number | null>(null);
  const now = useNow(30000);
  const checkedAgo = fmtCheckedAgo(checkedAt, now);
  const checkedTitle = checkedAt
    ? t('overview.env.checkedTitle', { time: fmtTime(checkedAt) ?? '' })
    : undefined;

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleCopy = async (key: string, value: string) => {
    if (!value) return;
    try {
      const ok = await bridge.system.copyText(value);
      if (!ok) return;
      setCopiedKey(key);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Буфер обмена — не критичная функция, ошибку просто игнорируем.
    }
  };

  const detectedCount = targets.filter((target) => target.installed).length;
  const loaded = targets.length > 0;

  return (
    <div className="page page--targets">
      <PageHeader
        eyebrow={t('targets.eyebrow')}
        title={t('page.targets')}
        description={t('targets.description')}
        aside={
          <div className="targets-actions">
            <span className={`meta-chip${loaded && detectedCount > 0 ? ' meta-chip--ok' : ''}`}>
              {checking && !loaded ? (
                <span className="boot__spinner targets-actions__spinner" aria-hidden="true" />
              ) : (
                <span className="meta-chip__dot" />
              )}
              {loaded
                ? t('targets.found', { found: detectedCount, total: targets.length })
                : t('targets.checkingEnvs')}
            </span>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={onRefresh}
              disabled={checking}
            >
              <RefreshCw
                size={14}
                strokeWidth={2.2}
                className={checking ? 'is-spinning' : undefined}
              />
              {checking ? t('targets.checking') : t('targets.refresh')}
            </button>
            {checkedAgo ? (
              <span className="env-checked" title={checkedTitle}>
                {checkedAgo}
              </span>
            ) : null}
          </div>
        }
      />

      {loaded ? (
        <>
          <div className="agents-grid">
            {targets.map((target) => (
              <AgentCard
                key={target.id}
                target={target}
                homeDir={homeDir}
                active={target.id === activeTargetId}
                copiedKey={copiedKey}
                onCopy={(key, value) => void handleCopy(key, value)}
                onSelectTarget={onSelectTarget}
                onOpenSettings={onOpenSettings}
              />
            ))}
          </div>
          <p className="agents-footnote">
            <Info size={14} strokeWidth={2} />
            <span>{t('targets.footnote')}</span>
          </p>
        </>
      ) : (
        <div className="env-empty-note" role="status">
          <CircleAlert size={16} strokeWidth={2.1} />
          <p>{checking ? t('targets.loading') : t('targets.loadError')}</p>
        </div>
      )}
    </div>
  );
}
