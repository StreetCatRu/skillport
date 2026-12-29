import { ArrowUpRight, Check } from 'lucide-react';
import { getCategoryLabel, getKindInfo } from '../data/catalog';
import { KIND_VISUALS } from '../lib/catalogVisuals';
import { useI18n } from '../lib/i18n';
import { TARGET_VISUALS } from '../lib/targetVisuals';
import type { CatalogItem } from '../lib/types';
import { VerifiedBadge } from './VerifiedBadge';

interface CatalogCardProps {
  item: CatalogItem;
  installed: boolean;
  compatible: boolean;
  onOpen: (itemId: string) => void;
}

/** Карточка расширения — используется в каталоге и в блоке поиска на обзоре. */
export function CatalogCard({ item, installed, compatible, onOpen }: CatalogCardProps) {
  const { locale, t } = useI18n();
  const visual = KIND_VISUALS[item.kind];
  const Icon = visual.icon;
  const kindInfo = getKindInfo(item.kind, locale);
  const tags = item.tags.slice(0, 3);
  const restTags = item.tags.length - tags.length;
  const restrictionLabel =
    item.kind === 'plugin'
      ? t('card.restrict.opencodeOnly')
      : item.compatibility && item.compatibility.length > 0
        ? t('card.restrict.only', {
            list: item.compatibility.map((id) => TARGET_VISUALS[id]?.name ?? id).join(', '),
          })
        : t('card.restrict.unavailable');

  return (
    <button
      type="button"
      className={`catalog-card tone-${visual.tone}${installed ? ' is-installed' : ''}${
        !compatible ? ' is-restricted' : ''
      }`}
      onClick={() => onOpen(item.id)}
      aria-label={`${item.name} — ${kindInfo.singular}. ${item.tagline}`}
    >
      <span className="catalog-card__top">
        <span className="catalog-card__icon">
          <Icon size={16} strokeWidth={2} />
        </span>
        <span className="catalog-card__kind">
          {kindInfo.singular}
          <span className="catalog-card__kind-sep">·</span>
          {getCategoryLabel(item.category, locale)}
        </span>
        <span className="catalog-card__badges">
          <VerifiedBadge verified={item.verified} />
          {installed ? (
            <span className="badge badge--done">
              <Check size={12} strokeWidth={2.6} aria-hidden="true" />
              {t('card.installed')}
            </span>
          ) : !compatible ? (
            <span className="badge badge--phase">{restrictionLabel}</span>
          ) : null}
        </span>
      </span>

      <span className="catalog-card__name">{item.name}</span>
      <span className="catalog-card__tagline">{item.tagline}</span>

      <span className="catalog-card__tags">
        {tags.map((tag) => (
          <span className="tag" key={tag}>
            {tag}
          </span>
        ))}
        {restTags > 0 ? <span className="tag">+{restTags}</span> : null}
      </span>

      <span className="catalog-card__foot">
        <span className="catalog-card__author">
          {item.author}
          <span className="catalog-card__author-sep">·</span>
          <span className="catalog-card__version">v{item.version}</span>
        </span>
        <span className="catalog-card__cta">
          {t('card.more')}
          <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
