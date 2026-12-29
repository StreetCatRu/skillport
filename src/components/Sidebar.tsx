import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  CircleArrowUp,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  PackageCheck,
  Search,
  Settings2,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../lib/i18n';
import { getTargetState, TARGET_VISUALS } from '../lib/targetVisuals';
import type { PageId, TargetId, TargetInfo } from '../lib/types';

interface SidebarProps {
  page: PageId;
  onNavigate: (page: PageId) => void;
  targetId: TargetId;
  target: TargetInfo | null;
  targets: TargetInfo[];
  targetsChecking: boolean;
  onSelectTarget: (target: TargetId) => void;
  catalogCount: number;
  bundlesCount: number;
  installedCount: number;
  /** Сколько установленных расширений можно обновить до версии из каталога. */
  updatesCount: number;
  appVersion: string;
}

interface NavButtonProps {
  active: boolean;
  label: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  count?: number;
  updates?: number;
  onClick: () => void;
}

function NavButton({ active, label, icon: Icon, count, updates = 0, onClick }: NavButtonProps) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={`nav-item${active ? ' is-active' : ''}`}
      aria-current={active ? 'page' : undefined}
      title={
        updates > 0 ? t('sidebar.nav.updatesTitle', { label, updates }) : undefined
      }
      onClick={onClick}
    >
      <Icon size={18} strokeWidth={1.9} />
      <span className="nav-item__label">{label}</span>
      {updates > 0 ? (
        <span
          className="nav-item__updates"
          aria-label={t('sidebar.nav.updatesAria', { updates })}
        >
          <CircleArrowUp size={11} strokeWidth={2.6} aria-hidden="true" />
          {updates}
        </span>
      ) : null}
      {typeof count === 'number' ? <span className="nav-item__count">{count}</span> : null}
    </button>
  );
}

interface SwitcherPosition {
  top: number;
  left: number;
  width: number;
}

interface TargetSwitcherProps {
  page: PageId;
  targetId: TargetId;
  target: TargetInfo | null;
  targets: TargetInfo[];
  checking: boolean;
  onSelectTarget: (target: TargetId) => void;
  onOpenAll: () => void;
}

function TargetSwitcher({
  page,
  targetId,
  target,
  targets,
  checking,
  onSelectTarget,
  onOpenAll,
}: TargetSwitcherProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<SwitcherPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const visual = TARGET_VISUALS[targetId];
  const Icon = visual.icon;
  const name = target?.name ?? visual.name;
  const state = getTargetState(target, checking);
  const targetLabel =
    state === 'pending'
      ? t('sidebar.target.statePending')
      : state === 'ok'
        ? t('sidebar.target.stateFound', { name })
        : t('sidebar.target.stateMissing', { name });

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const openPopover = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(Math.max(rect.width, 276), 320);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    const top = Math.min(rect.bottom + 8, Math.max(12, window.innerHeight - 420));
    setPosition({ top, left, width });
    setOpen(true);
  }, []);

  /* Закрываем меню при смене страницы. */
  useEffect(() => {
    setOpen(false);
  }, [page]);

  /* При открытии переводим фокус на текущую цель (или на первую доступную). */
  useEffect(() => {
    if (!open) return;
    const activeIndex = targets.findIndex((item) => item.id === targetId);
    const items = itemRefs.current.filter(
      (node): node is HTMLButtonElement => node !== null,
    );
    const targetNode = items[activeIndex >= 0 ? activeIndex : 0];
    (targetNode ?? popoverRef.current)?.focus();
    // Фокус переводится только в момент открытия, а не при каждом обновлении списка.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handlePopoverKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close(true);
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

  /* Закрытие по клику снаружи, Escape, прокрутке и изменению окна. */
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node) return;
      if (triggerRef.current?.contains(node) || popoverRef.current?.contains(node)) return;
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
    const sidebar = triggerRef.current?.closest('.sidebar');
    sidebar?.addEventListener('scroll', handleReflow, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReflow);
      window.removeEventListener('blur', handleReflow);
      sidebar?.removeEventListener('scroll', handleReflow);
    };
  }, [open, close]);

  const detectedCount = targets.filter((item) => item.installed).length;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`target-card tone-${visual.tone}`}
        onClick={() => (open ? close() : openPopover())}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('sidebar.target.aria', { name, state: targetLabel })}
        title={t('sidebar.target.title', { state: targetLabel })}
      >
        <span className="target-card__icon">
          <Icon size={17} strokeWidth={2} />
        </span>
        <span className="target-card__body">
          <span className="target-card__eyebrow">{t('sidebar.target.eyebrow')}</span>
          <span className="target-card__name">{name}</span>
        </span>
        <span className={`status-dot is-${state}`} aria-hidden="true" />
        <ChevronDown
          size={13}
          strokeWidth={2.3}
          className={`target-card__chevron${open ? ' is-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && position
        ? createPortal(
            <div
              ref={popoverRef}
              className="target-pop"
              style={{ top: position.top, left: position.left, width: position.width }}
              role="dialog"
              aria-label={t('sidebar.popover.aria')}
              tabIndex={-1}
              onKeyDown={handlePopoverKeyDown}
            >
              <div className="target-pop__head">
                <span className="target-pop__title">{t('sidebar.target.eyebrow')}</span>
                <span className="target-pop__meta">
                  {checking && targets.length === 0
                    ? t('sidebar.popover.checking')
                    : t('sidebar.popover.foundOf', {
                        found: detectedCount,
                        total: targets.length,
                      })}
                </span>
              </div>

              {targets.length === 0 ? (
                <div className="target-pop__empty">
                  {checking ? t('sidebar.popover.searching') : t('sidebar.popover.none')}
                </div>
              ) : (
                <ul className="target-pop__list" role="menu">
                  {targets.map((item, index) => {
                    const itemVisual = TARGET_VISUALS[item.id];
                    const ItemIcon = itemVisual.icon;
                    const active = item.id === targetId;
                    const itemState = item.installed ? 'ok' : 'off';
                    return (
                      <li key={item.id} role="none">
                        <button
                          ref={(node) => {
                            itemRefs.current[index] = node;
                          }}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          className={`target-pop__item tone-${itemVisual.tone}${active ? ' is-active' : ''}`}
                          title={
                            item.installed
                              ? t('sidebar.target.stateFound', { name: item.name })
                              : t('sidebar.target.stateMissing', { name: item.name })
                          }
                          onClick={() => {
                            onSelectTarget(item.id);
                            close(true);
                          }}
                        >
                          <span className="target-pop__icon">
                            <ItemIcon size={15} strokeWidth={2} />
                          </span>
                          <span className="target-pop__name">{item.name}</span>
                          <span className={`status-dot is-${itemState}`} aria-hidden="true" />
                          <span className="target-pop__check" aria-hidden="true">
                            {active ? <Check size={13} strokeWidth={2.8} /> : null}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="target-pop__foot">
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    close();
                    onOpenAll();
                  }}
                >
                  {t('sidebar.popover.allAgents')}
                  <ArrowRight size={14} strokeWidth={2.2} />
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export function Sidebar({
  page,
  onNavigate,
  targetId,
  target,
  targets,
  targetsChecking,
  onSelectTarget,
  catalogCount,
  bundlesCount,
  installedCount,
  updatesCount,
  appVersion,
}: SidebarProps) {
  const { t } = useI18n();
  return (
    <aside className="sidebar">
      <TargetSwitcher
        page={page}
        targetId={targetId}
        target={target}
        targets={targets}
        checking={targetsChecking}
        onSelectTarget={onSelectTarget}
        onOpenAll={() => onNavigate('targets')}
      />

      <nav className="sidebar-nav" aria-label={t('sidebar.nav.aria')}>
        <div className="nav-label">{t('nav.group.workspace')}</div>
        <NavButton
          active={page === 'overview'}
          label={t('page.overview')}
          icon={LayoutDashboard}
          onClick={() => onNavigate('overview')}
        />
        <NavButton
          active={page === 'catalog'}
          label={t('page.catalog')}
          icon={LayoutGrid}
          count={catalogCount}
          onClick={() => onNavigate('catalog')}
        />
        <NavButton
          active={page === 'bundles'}
          label={t('page.bundles')}
          icon={Layers}
          count={bundlesCount}
          onClick={() => onNavigate('bundles')}
        />
        <NavButton
          active={page === 'installed'}
          label={t('page.installed')}
          icon={PackageCheck}
          count={installedCount}
          updates={updatesCount}
          onClick={() => onNavigate('installed')}
        />
        <NavButton
          active={page === 'targets'}
          label={t('page.targets')}
          icon={Bot}
          onClick={() => onNavigate('targets')}
        />

        <div className="nav-label nav-label--second">{t('nav.group.app')}</div>
        <NavButton
          active={page === 'settings'}
          label={t('page.settings')}
          icon={Settings2}
          onClick={() => onNavigate('settings')}
        />
      </nav>

      <div className="sidebar__spacer" />

      <div className="sidebar-tip">
        <span className="sidebar-tip__icon">
          <Search size={15} strokeWidth={2} />
        </span>
        <div className="sidebar-tip__content">
          <p className="sidebar-tip__title">{t('sidebar.tip.title')}</p>
          <p className="sidebar-tip__text">
            <kbd>Ctrl</kbd>
            <kbd>K</kbd>
            <span>{t('sidebar.tip.text')}</span>
          </p>
        </div>
      </div>

      <div className="sidebar__footer">
        <span>Skillport {appVersion}</span>
        <span className="sidebar__footer-sep">·</span>
        <span>{t('sidebar.footer.stage')}</span>
      </div>
    </aside>
  );
}
