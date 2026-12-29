import type { CatalogCategory, CatalogItem, SkillSourceSpec } from '../../lib/types';

/** Допустимое имя папки навыка (совпадает с проверкой установщика). */
const SKILL_SLUG_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;

export interface SkillSeed {
  id: string;
  name: string;
  category: CatalogCategory;
  /** Английское имя навыка (для поиска и тегов). */
  slug: string;
  tagline: string;
  description: string;
  whatYouGet: string[];
  author: string;
  version?: string;
  tags: string[];
  owner: string;
  repo: string;
  /** Путь к папке навыка в репозитории. */
  dir: string;
  ref?: string;
  /** Своя ссылка на документацию (по умолчанию — папка навыка на GitHub). */
  homepage?: string;
}

/**
 * Собирает элемент каталога-навыка: источник на GitHub, ссылку и способ
 * установки. Имя папки назначения берётся из name в SKILL.md (у части навыков
 * Vercel оно отличается от имени папки в репозитории).
 */
export function defineSkills(seeds: SkillSeed[]): CatalogItem[] {
  return seeds.map((seed) => {
    const ref = seed.ref ?? 'main';
    const url = `https://github.com/${seed.owner}/${seed.repo}/tree/${ref}/${seed.dir}`;
    const source: SkillSourceSpec = {
      type: 'github',
      owner: seed.owner,
      repo: seed.repo,
      ref,
      dir: seed.dir,
      url,
    };
    /* Последний сегмент пути годится как имя папки, только если это валидный
       slug. У части репозиториев (например, Google DeepMind) папки названы
       через подчёркивания — тогда запасным именем становится seed.slug. */
    const dirTail = seed.dir.split('/').filter(Boolean).pop() ?? '';
    const folder = SKILL_SLUG_RE.test(dirTail) ? dirTail : seed.slug;

    return {
      id: seed.id,
      kind: 'skill',
      category: seed.category,
      name: seed.name,
      tagline: seed.tagline,
      description: seed.description,
      whatYouGet: seed.whatYouGet,
      author: seed.author,
      version: seed.version ?? '1.0.0',
      tags: [seed.slug, ...seed.tags.filter((tag) => tag !== seed.slug)],
      source: { type: 'github', url },
      homepage: seed.homepage ?? url,
      install: { kind: 'skill', source, slug: folder },
    };
  });
}
