import { ChevronRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { PAGE_META } from '../lib/navigation';
import type { Locale, PageId } from '../lib/types';
import { LanguageMenu } from './LanguageMenu';
import { LogoMark } from './Logo';

interface TitleBarProps {
  page: PageId;
  maximized: boolean;
  appVersion: string;
  onLocaleChange: (locale: Locale) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

function MinimizeGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M0.5 5.2h9" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

function MaximizeGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <rect x="0.6" y="0.6" width="8.8" height="8.8" rx="1.3" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function RestoreGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <rect x="2.7" y="0.6" width="6.7" height="6.7" rx="1.1" stroke="currentColor" strokeWidth="1" />
      <path
        d="M7.4 4.4V8a1.2 1.2 0 0 1-1.2 1.2H1.8A1.2 1.2 0 0 1 .6 8V3.6a1.2 1.2 0 0 1 1.2-1.2h1.3"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path
        d="M0.8 0.8l8.4 8.4M9.2 0.8L0.8 9.2"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TitleBar({
  page,
  maximized,
  appVersion,
  onLocaleChange,
  onMinimize,
  onToggleMaximize,
  onClose,
}: TitleBarProps) {
  const { t } = useI18n();
  const meta = PAGE_META[page];

  return (
    <header className="titlebar" data-testid="titlebar">
      <div className="titlebar__brand">
        <LogoMark size={23} />
        <span className="titlebar__name">SKILLPORT</span>
        <span className="titlebar__version">{appVersion.split('.').slice(0, 2).join('.')}</span>
      </div>

      <div className="titlebar__crumb" aria-hidden="true">
        <span>{t(meta.groupKey)}</span>
        <ChevronRight size={12} strokeWidth={2.2} />
        <strong>{t(meta.labelKey)}</strong>
      </div>

      <LanguageMenu onSelect={onLocaleChange} />

      <div className="window-controls">
        <button
          type="button"
          className="window-btn"
          aria-label={t('titlebar.minimizeAria')}
          title={t('titlebar.minimize')}
          onClick={onMinimize}
        >
          <MinimizeGlyph />
        </button>
        <button
          type="button"
          className="window-btn"
          aria-label={maximized ? t('titlebar.restoreAria') : t('titlebar.maximizeAria')}
          title={maximized ? t('titlebar.restore') : t('titlebar.maximize')}
          onClick={onToggleMaximize}
        >
          {maximized ? <RestoreGlyph /> : <MaximizeGlyph />}
        </button>
        <button
          type="button"
          className="window-btn window-btn--close"
          aria-label={t('titlebar.closeAria')}
          title={t('titlebar.close')}
          onClick={onClose}
        >
          <CloseGlyph />
        </button>
      </div>
    </header>
  );
}
