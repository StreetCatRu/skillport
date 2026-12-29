import { en } from '../locales/en';
import { ru } from '../locales/ru';
import { zh } from '../locales/zh';
import { BACKEND_EN } from '../locales/backend';
import { BACKEND_ZH } from '../locales/backendZh';
import type { Locale } from './types';

export type { Locale };
export type MessageKey = keyof typeof ru;
export type MessageVars = Record<string, string | number>;
export type PluralCategory = 'one' | 'few' | 'many' | 'other';

export const LOCALES: Locale[] = ['ru', 'en', 'zh'];
export const DEFAULT_LOCALE: Locale = 'ru';

/** Названия языков всегда написаны на самом языке, чтобы их было легко узнать. */
export const LOCALE_NAMES: Record<Locale, string> = {
  ru: 'Русский',
  en: 'English',
  zh: '简体中文',
};

const DICTIONARIES: Record<Locale, Record<MessageKey, string>> = { ru, en, zh };
const PLURAL_RULES: Record<Locale, Intl.PluralRules> = {
  ru: new Intl.PluralRules('ru'),
  en: new Intl.PluralRules('en'),
  zh: new Intl.PluralRules('zh'),
};

/** Таблицы перевода строк из main-процесса (ключ — русский оригинал). */
const BACKEND_TABLES: Partial<Record<Locale, Record<string, string>>> = {
  en: BACKEND_EN,
  zh: BACKEND_ZH,
};

export function normalizeLocale(value: unknown): Locale {
  return value === 'en' || value === 'zh' ? value : DEFAULT_LOCALE;
}

function interpolate(template: string, vars?: MessageVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/** Перевод строки по ключу с подстановкой `{name}`. */
export function translate(locale: Locale, key: MessageKey, vars?: MessageVars): string {
  const dict = DICTIONARIES[locale] ?? DICTIONARIES.ru;
  const template = dict[key] ?? en[key] ?? DICTIONARIES.ru[key];
  if (template === undefined) return String(key);
  return interpolate(template, vars);
}

/**
 * Перевод формы множественного числа: ключи `base.one`, `base.few`, `base.many`,
 * `base.other`; категория выбирается по правилам Intl для текущего языка.
 */
export function translatePlural(
  locale: Locale,
  base: string,
  count: number,
  vars?: MessageVars,
): string {
  const dict = DICTIONARIES[locale] ?? DICTIONARIES.ru;
  const table = dict as unknown as Record<string, string>;
  const category = PLURAL_RULES[locale].select(count);
  const candidates = [`${base}.${category}`, `${base}.other`, `${base}.many`, base];
  for (const key of candidates) {
    const template =
      table[key] ??
      (en as unknown as Record<string, string>)[key] ??
      (DICTIONARIES.ru as unknown as Record<string, string>)[key];
    if (template !== undefined) return interpolate(template, { ...vars, n: count });
  }
  return String(base);
}

/** Упорядоченные пары «русский оригинал → перевод» для выбранного языка. */
function backendEntries(locale: Locale): Array<[string, string]> | null {
  if (locale === 'ru') return null;
  const table = BACKEND_TABLES[locale];
  if (!table) return null;
  if (locale === 'en') return Object.entries(BACKEND_EN);
  // Для не-английских локалей сохраняем порядок ключей английской таблицы,
  // а отсутствующие переводы берём из английского варианта.
  return Object.keys(BACKEND_EN).map((pattern) => [
    pattern,
    table[pattern] ?? BACKEND_EN[pattern],
  ]);
}

/** Перевод строки, пришедшей из main-процесса (ошибки, подсказки, диагностика). */
export function localizeBackend(
  locale: Locale,
  text: string | null | undefined,
  depth = 0,
): string {
  if (!text) return '';
  const entries = backendEntries(locale);
  if (!entries) return text;
  for (const [pattern, replacement] of entries) {
    if (pattern === text) return replacement;
  }
  if (depth > 2) return text;
  for (const [pattern, replacement] of entries) {
    if (!pattern.includes('{')) continue;
    const names: string[] = [];
    const source = pattern
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\\\{(\w+)\\\}/g, (_match, name: string) => {
        names.push(name);
        return '(.+?)';
      });
    const regex = new RegExp(`^${source}$`);
    const match = regex.exec(text);
    if (!match) continue;
    return replacement.replace(/\{(\w+)\}/g, (m, name: string) => {
      const index = names.indexOf(name);
      return index >= 0 ? localizeBackend(locale, match[index + 1], depth + 1) : m;
    });
  }
  return text;
}

/** Локализованная форма для строк из main-процесса с запасным вариантом из словаря. */
export function localizeBackendOr(
  locale: Locale,
  text: string | null | undefined,
  fallback: () => string,
): string {
  if (!text) return fallback();
  return localizeBackend(locale, text);
}
