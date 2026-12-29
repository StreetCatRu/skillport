import { Check, ChevronDown, Globe } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useI18n } from '../lib/i18n';
import { LOCALE_NAMES, LOCALES, type Locale } from '../lib/i18nCore';

interface LanguageMenuProps {
  onSelect: (locale: Locale) => void;
}

/**
 * Быстрый переключатель языка в заголовке окна. Язык применяется сразу и
 * сохраняется в настройках; подробный выбор с подсказкой остаётся на странице
 * «Настройки».
 */
export function LanguageMenu({ onSelect }: LanguageMenuProps) {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const currentName = LOCALE_NAMES[locale];

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  /* При открытии переводим фокус на текущий язык (или на первый в списке). */
  useEffect(() => {
    if (!open) return;
    const activeIndex = LOCALES.indexOf(locale);
    const items = itemRefs.current.filter(
      (node): node is HTMLButtonElement => node !== null,
    );
    (items[activeIndex >= 0 ? activeIndex : 0] ?? menuRef.current)?.focus();
    // Фокус переводится только в момент открытия, а не при смене языка.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* Закрытие по клику снаружи, Escape, потере фокуса окна и изменению размера. */
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node) return;
      if (rootRef.current?.contains(node)) return;
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close(true);
      }
    };
    const handleReflow = () => close();

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReflow);
    window.addEventListener('blur', handleReflow);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReflow);
      window.removeEventListener('blur', handleReflow);
    };
  }, [open, close]);

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close(true);
      return;
    }
    if (event.key === 'Tab') {
      close();
      return;
    }

    const items = itemRefs.current.filter(
      (node): node is HTMLButtonElement => node !== null,
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex = -1;
    if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % items.length;
    else if (event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;

    if (nextIndex >= 0) {
      event.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  return (
    <div className="lang-menu" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="lang-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('titlebar.language.aria', { language: currentName })}
        title={t('titlebar.language.title')}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <Globe size={14} strokeWidth={2} aria-hidden="true" />
        <span className="lang-menu__current">{currentName}</span>
        <ChevronDown
          size={12}
          strokeWidth={2.3}
          className="lang-menu__chevron"
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          ref={menuRef}
          className="lang-menu__pop"
          role="menu"
          aria-label={t('titlebar.language.menuAria')}
          tabIndex={-1}
          onKeyDown={handleMenuKeyDown}
        >
          {LOCALES.map((code, index) => {
            const active = code === locale;
            return (
              <button
                key={code}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                lang={code}
                className={`lang-menu__item${active ? ' is-active' : ''}`}
                onClick={() => {
                  onSelect(code);
                  close(true);
                }}
              >
                <span className="lang-menu__name">{LOCALE_NAMES[code]}</span>
                <span className="lang-menu__check" aria-hidden="true">
                  {active ? <Check size={13} strokeWidth={2.8} /> : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
