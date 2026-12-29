import type { Locale } from './types';

/** BCP 47-тег для Intl API по выбранному языку интерфейса. */
export function localeTag(locale: Locale): string {
  if (locale === 'en') return 'en-US';
  if (locale === 'zh') return 'zh-CN';
  return 'ru-RU';
}

export function formatTime(iso: string | undefined, locale: Locale = 'ru'): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(localeTag(locale), { hour: '2-digit', minute: '2-digit' }).format(
    date,
  );
}

export function formatDateTime(iso: string | undefined, locale: Locale = 'ru'): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(iso: string | undefined | null, locale: Locale = 'ru'): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(localeTag(locale), { day: 'numeric', month: 'short' }).format(date);
}

/** Короткое относительное время: «только что», «5 мин назад» / "just now", "5 min ago" / “刚刚”, “5 分钟前”. */
export function formatRelative(
  iso: string | undefined | null,
  now: number = Date.now(),
  locale: Locale = 'ru',
): string {
  if (!iso) return '';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diffMs = Math.max(0, now - time);
  const minutes = Math.floor(diffMs / 60000);
  if (locale === 'en') {
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.floor(hours / 24);
    return `${days} d ago`;
  }
  if (locale === 'zh') {
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes} 分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} 小时前`;
    const days = Math.floor(hours / 24);
    return `${days} 天前`;
  }
  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.floor(hours / 24);
  return `${days} дн назад`;
}

/** Подпись рядом с кнопкой проверки среды: «проверено 5 мин назад» / "checked 5 min ago" / “检查于 5 分钟前”. */
export function formatCheckedAgo(
  iso: string | undefined | null,
  now: number = Date.now(),
  locale: Locale = 'ru',
): string {
  if (!iso) return '';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diffMs = Math.max(0, now - time);
  const minutes = Math.floor(diffMs / 60000);
  const relative = formatRelative(iso, now, locale);
  if (locale === 'en') {
    if (minutes < 1) return 'checked just now';
    return `checked ${relative}`;
  }
  if (locale === 'zh') {
    if (minutes < 1) return '刚刚检查';
    return `检查于 ${relative}`;
  }
  if (minutes < 1) return 'проверено только что';
  return `проверено ${relative}`;
}

/** Сокращает домашний каталог пользователя до `~` для компактного показа путей. */
export function displayPath(value: string, homeDir?: string | null): string {
  if (!value || !homeDir) return value;
  const home = homeDir.replace(/[\\/]+$/, '');
  if (!home) return value;
  if (value === home) return '~';
  if (value.startsWith(`${home}\\`) || value.startsWith(`${home}/`)) {
    return `~${value.slice(home.length)}`;
  }
  return value;
}
