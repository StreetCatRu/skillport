import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { formatUpdatedAt } from '../data/catalog';
import {
  formatCheckedAgo,
  formatDateTime,
  formatRelative,
  formatShortDate,
  formatTime,
} from './format';
import {
  localizeBackend,
  normalizeLocale,
  translate,
  translatePlural,
  type Locale,
  type MessageKey,
  type MessageVars,
} from './i18nCore';

export type { Locale, MessageKey, MessageVars };

export interface I18nValue {
  locale: Locale;
  /** Перевод строки словаря с подстановкой `{name}`. */
  t: (key: MessageKey, vars?: MessageVars) => string;
  /** Множественное число: ключи `base.one` / `base.few` / `base.many` / `base.other`. */
  tn: (base: string, count: number, vars?: MessageVars) => string;
  /** Перевод строки, пришедшей из main-процесса (ошибки, подсказки, диагностика). */
  tb: (text: string | null | undefined) => string;
  fmtTime: (iso: string | undefined) => string;
  fmtDateTime: (iso: string | undefined) => string;
  fmtCheckedAgo: (iso: string | null | undefined, now?: number) => string;
  fmtShortDate: (iso: string | null | undefined) => string;
  fmtRelative: (iso: string | null | undefined, now?: number) => string;
  fmtUpdatedAt: (iso: string | undefined) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => {
    const safeLocale = normalizeLocale(locale);
    return {
      locale: safeLocale,
      t: (key, vars) => translate(safeLocale, key, vars),
      tn: (base, count, vars) => translatePlural(safeLocale, base, count, vars),
      tb: (text) => localizeBackend(safeLocale, text),
      fmtTime: (iso) => formatTime(iso, safeLocale),
      fmtDateTime: (iso) => formatDateTime(iso, safeLocale),
      fmtCheckedAgo: (iso, now) => formatCheckedAgo(iso, now, safeLocale),
      fmtShortDate: (iso) => formatShortDate(iso, safeLocale),
      fmtRelative: (iso, now) => formatRelative(iso, now, safeLocale),
      fmtUpdatedAt: (iso) => formatUpdatedAt(iso, safeLocale),
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}
