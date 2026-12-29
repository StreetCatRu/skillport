import { Check, ClipboardCopy, FilePlus2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { CATALOG_CATEGORIES, getCategoryLabel, getKindInfo } from '../data/catalog';
import { bridge } from '../lib/bridge';
import { useI18n } from '../lib/i18n';
import type { CatalogCategory, CatalogKind } from '../lib/types';

interface ProposeDialogProps {
  onClose: () => void;
}

interface ProposalForm {
  kind: CatalogKind;
  name: string;
  source: string;
  author: string;
  category: CatalogCategory;
  tagline: string;
  description: string;
}

const INITIAL_FORM: ProposalForm = {
  kind: 'skill',
  name: '',
  source: '',
  author: '',
  category: 'dev',
  tagline: '',
  description: '',
};

const KINDS: CatalogKind[] = ['skill', 'mcp', 'plugin'];

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
  й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
  э: 'e', ю: 'yu', я: 'ya',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .split('')
    .map((char) => TRANSLIT[char] ?? char)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function getSourceSlug(source: string): string {
  const trimmed = source.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  const tail = trimmed.split(/[/@]/).filter(Boolean).pop() ?? '';
  return slugify(tail.replace(/\.git$/i, ''));
}

function getTargetFile(kind: CatalogKind): string {
  if (kind === 'skill') return 'src/data/skills/';
  if (kind === 'mcp') return 'src/data/mcp.ts';
  return 'src/data/plugins.ts';
}

/** Форма предложения расширения: собирает готовую заявку для PR в каталог. */
export function ProposeDialog({ onClose }: ProposeDialogProps) {
  const { locale, t } = useI18n();
  const [form, setForm] = useState<ProposalForm>(INITIAL_FORM);
  const [generated, setGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const targetFile = getTargetFile(form.kind);

  useEffect(() => {
    titleRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const update = <Key extends keyof ProposalForm>(key: Key, value: ProposalForm[Key]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setGenerated(false);
    setCopied(false);
    setError('');
  };

  const entry = useMemo(() => {
    const slug = getSourceSlug(form.source) || slugify(form.name) || 'extension';
    const id = `${form.kind}-${slug}`;
    return {
      id,
      kind: form.kind,
      category: form.category,
      name: form.name.trim(),
      author: form.author.trim() || t('propose.entry.authorUnset'),
      tagline: form.tagline.trim(),
      description: form.description.trim() || form.tagline.trim(),
      source: form.source.trim(),
      verified: false,
    };
  }, [form, t]);

  const application = useMemo(() => {
    const json = JSON.stringify(entry, null, 2);
    return [
      t('propose.pr.title'),
      '',
      t('propose.pr.type', { value: getKindInfo(form.kind, locale).singular }),
      t('propose.pr.name', { value: entry.name }),
      t('propose.pr.author', { value: entry.author }),
      t('propose.pr.category', { value: getCategoryLabel(form.category, locale) }),
      t('propose.pr.source', { value: entry.source }),
      t('propose.pr.status'),
      '',
      t('propose.pr.description'),
      entry.description,
      '',
      t('propose.pr.where'),
      t('propose.pr.file', { file: targetFile }),
      '',
      '```json',
      json,
      '```',
      '',
    ].join('\n');
  }, [entry, form.category, form.kind, locale, t, targetFile]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError(t('propose.error.name'));
      return;
    }
    if (!form.source.trim()) {
      setError(t('propose.error.source'));
      return;
    }
    if (!form.tagline.trim()) {
      setError(t('propose.error.tagline'));
      return;
    }
    setError('');
    setGenerated(true);
  };

  const handleCopy = async () => {
    const ok = await bridge.system.copyText(application);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      setError(t('propose.error.copy'));
    }
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="item-dialog propose-dialog tone-lime"
        role="dialog"
        aria-modal="true"
        aria-labelledby="propose-title"
      >
        <div className="item-dialog__head">
          <span className="item-dialog__icon">
            <FilePlus2 size={18} strokeWidth={2} />
          </span>
          <div className="item-dialog__head-text">
            <span className="item-dialog__kind">{t('catalog.propose')}</span>
            <span className="item-dialog__byline">{t('propose.byline')}</span>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon item-dialog__close"
            onClick={onClose}
            aria-label={t('propose.closeAria')}
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>

        <form className="item-dialog__form" onSubmit={handleSubmit}>
          <div className="item-dialog__body">
            <h2 className="item-dialog__title" id="propose-title" tabIndex={-1} ref={titleRef}>
              {generated ? t('propose.doneTitle') : t('propose.title')}
            </h2>

            {generated ? (
              <>
                <p className="item-dialog__description">
                  {t('propose.doneBefore')}
                  <code>{targetFile}</code>
                  {t('propose.doneAfter')}
                </p>
                <pre className="code-block propose-dialog__preview" tabIndex={0}>
                  <code>{application}</code>
                </pre>
                {error ? <p className="field__error">{error}</p> : null}
              </>
            ) : (
              <>
                <p className="item-dialog__description">{t('propose.intro')}</p>

                <div className="dialog-section">
                  <span className="dialog-section__title">{t('propose.kindTitle')}</span>
                  <div className="segmented" role="radiogroup" aria-label={t('propose.kindAria')}>
                    {KINDS.map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        role="radio"
                        aria-checked={form.kind === kind}
                        className={`segmented__item${form.kind === kind ? ' is-active' : ''}`}
                        onClick={() => update('kind', kind)}
                      >
                        {getKindInfo(kind, locale).singular}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="propose-grid">
                  <label className="field">
                    <span className="field__label">
                      {t('propose.field.name')}{' '}
                      <span className="field__required">*</span>
                    </span>
                    <input
                      className="field__input"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      placeholder={t('propose.field.namePlaceholder')}
                      autoComplete="off"
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">{t('propose.field.author')}</span>
                    <input
                      className="field__input"
                      value={form.author}
                      onChange={(event) => update('author', event.target.value)}
                      placeholder={t('propose.field.authorPlaceholder')}
                      autoComplete="off"
                    />
                  </label>
                  <label className="field propose-grid__wide">
                    <span className="field__label">
                      {t('propose.field.source')}{' '}
                      <span className="field__required">*</span>
                    </span>
                    <input
                      className="field__input"
                      value={form.source}
                      onChange={(event) => update('source', event.target.value)}
                      placeholder={t('propose.field.sourcePlaceholder')}
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">{t('propose.field.category')}</span>
                    <select
                      className="field__input field__select"
                      value={form.category}
                      onChange={(event) =>
                        update('category', event.target.value as CatalogCategory)
                      }
                    >
                      {CATALOG_CATEGORIES.map((category) => (
                        <option key={category.id} value={category.id}>
                          {getCategoryLabel(category.id, locale)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field propose-grid__wide">
                    <span className="field__label">
                      {t('propose.field.tagline')}{' '}
                      <span className="field__required">*</span>
                    </span>
                    <input
                      className="field__input"
                      value={form.tagline}
                      onChange={(event) => update('tagline', event.target.value)}
                      placeholder={t('propose.field.taglinePlaceholder')}
                      autoComplete="off"
                    />
                  </label>
                  <label className="field propose-grid__wide">
                    <span className="field__label">{t('propose.field.description')}</span>
                    <textarea
                      className="field__input field__textarea"
                      rows={3}
                      value={form.description}
                      onChange={(event) => update('description', event.target.value)}
                      placeholder={t('propose.field.descriptionPlaceholder')}
                    />
                  </label>
                </div>
                {error ? <p className="field__error">{error}</p> : null}
              </>
            )}
          </div>

          <div className="item-dialog__foot">
            {generated ? (
              <>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setGenerated(false);
                    setCopied(false);
                  }}
                >
                  {t('propose.back')}
                </button>
                <div className="item-dialog__actions">
                  <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
                    {t('common.close')}
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => void handleCopy()}
                  >
                    {copied ? (
                      <>
                        <Check size={15} strokeWidth={2.4} />
                        {t('common.copied')}
                      </>
                    ) : (
                      <>
                        <ClipboardCopy size={15} strokeWidth={2.1} />
                        {t('propose.copy')}
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="item-dialog__foot-info">{t('propose.footNote')}</span>
                <div className="item-dialog__actions">
                  <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
                    {t('common.cancel')}
                  </button>
                  <button type="submit" className="btn btn--primary btn--sm">
                    <FilePlus2 size={15} strokeWidth={2.1} />
                    {t('propose.submit')}
                  </button>
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
