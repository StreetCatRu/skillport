import type {
  CatalogItem,
  InstalledRecord,
  Locale,
  McpInstallSpec,
  TargetId,
  TargetInfo,
} from './types';
import { getKindInfo } from '../data/catalog';
import { displayPath, localeTag } from './format';
import { translate } from './i18nCore';
import { TARGET_VISUALS } from './targetVisuals';

/* ------------------------------ Совместимость ---------------------------- */

export interface CompatibilityResult {
  compatible: boolean;
  reason: string | null;
}

/** Главные агенты, которые показываются бейджами в матрице совместимости. */
export const PRIMARY_AGENTS: TargetId[] = ['opencode', 'claude', 'codex', 'cursor'];

export function getCompatibility(
  item: CatalogItem,
  target: TargetInfo,
  locale: Locale = 'ru',
): CompatibilityResult {
  if (item.kind === 'plugin' && target.id !== 'opencode') {
    return { compatible: false, reason: translate(locale, 'compat.pluginOpenCodeOnly') };
  }
  if (item.compatibility && !item.compatibility.includes(target.id)) {
    return {
      compatible: false,
      reason: translate(locale, 'compat.only', {
        list: item.compatibility.map((id) => TARGET_VISUALS[id]?.name ?? id).join(', '),
      }),
    };
  }
  if (item.kind === 'mcp' && !target.capabilities.mcp) {
    return { compatible: false, reason: translate(locale, 'compat.mcpUnsupported', { name: target.name }) };
  }
  if (item.kind === 'skill' && !target.capabilities.skills) {
    return {
      compatible: false,
      reason: translate(locale, 'compat.skillsUnsupported', { name: target.name }),
    };
  }
  return { compatible: true, reason: null };
}

/* --------------------------------- Источник ------------------------------- */

export interface CatalogOrigin {
  url: string | null;
  urlLabel: string;
  repoLabel: string;
  refLabel: string;
  commitLabel: string;
  isGithubSkill: boolean;
}

export function getCatalogOrigin(item: CatalogItem, locale: Locale = 'ru'): CatalogOrigin {
  if (item.kind === 'skill' && item.install.kind === 'skill') {
    const { owner, repo, ref, dir, url } = item.install.source;
    return {
      url,
      urlLabel: `${owner}/${repo}/${dir}`,
      repoLabel: `${owner}/${repo}`,
      refLabel: translate(locale, 'origin.branch', { ref }),
      commitLabel: translate(locale, 'origin.commit', { ref }),
      isGithubSkill: true,
    };
  }
  const rawUrl = item.homepage ?? item.source?.url ?? null;
  let urlLabel = rawUrl ?? '—';
  try {
    if (rawUrl) {
      const parsed = new URL(rawUrl);
      urlLabel = `${parsed.hostname.replace(/^www\./, '')}${parsed.pathname.replace(/\/$/, '')}`;
    }
  } catch {
    /* оставляем исходную строку */
  }
  const pkg =
    item.install.kind === 'mcp'
      ? item.install.package
      : item.install.kind === 'plugin'
        ? item.install.package
        : null;
  return {
    url: rawUrl,
    urlLabel,
    repoLabel: urlLabel,
    refLabel: pkg
      ? translate(locale, 'origin.package', { pkg })
      : translate(locale, 'origin.version', { version: item.version }),
    commitLabel: translate(locale, 'origin.npmPackage', { version: item.version }),
    isGithubSkill: false,
  };
}

/* -------------------------- Сниппеты конфигурации ------------------------- */

function expandHome(value: string, homeDir: string): string {
  return value.replaceAll('{home}', homeDir || '~');
}

function cleanValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export interface McpLaunchPreview {
  command: string;
  args: string[];
  env: Record<string, string>;
}

export function buildMcpLaunchPreview(
  install: McpInstallSpec,
  values: Record<string, string>,
  homeDir: string,
  platform?: string | null,
): McpLaunchPreview {
  const env: Record<string, string> = {};
  const fieldArgs: string[] = [];
  for (const field of install.fields ?? []) {
    let value = cleanValue(values[field.key] ?? '');
    if (!value && field.defaultValue) value = expandHome(field.defaultValue, homeDir);
    if (!value) {
      if (field.required) value = `<${field.key}>`;
      else continue;
    }
    if (field.target === 'env') {
      env[field.key] = value;
    } else if (field.flag) {
      fieldArgs.push(`${field.flag}${value}`);
    } else {
      fieldArgs.push(value);
    }
  }
  const home = homeDir || '~';
  const baseArgs = (install.args ?? []).map((arg) => arg.replaceAll('{home}', home));
  const packageArgs = [...baseArgs, ...fieldArgs];
  if (install.runner === 'uvx') {
    return { command: 'uvx', args: [install.package, ...packageArgs], env };
  }
  /* На Windows npx — это npx.cmd, поэтому установщик запускает его через
     «cmd /c npx»; сниппет должен совпадать с тем, что попадёт в конфиг. */
  if (platform === 'win32') {
    return { command: 'cmd', args: ['/c', 'npx', '-y', install.package, ...packageArgs], env };
  }
  return { command: 'npx', args: ['-y', install.package, ...packageArgs], env };
}

export function buildMcpEntryPreview(
  targetId: TargetId,
  launch: McpLaunchPreview,
  openCodeV2 = false,
): Record<string, unknown> {
  const hasEnv = Object.keys(launch.env).length > 0;
  const envPart: Record<string, unknown> = hasEnv ? { env: launch.env } : {};

  if (targetId === 'opencode') {
    return {
      type: 'local',
      command: [launch.command, ...launch.args],
      ...(openCodeV2 ? {} : { enabled: true }),
      ...(hasEnv ? { environment: launch.env } : {}),
    };
  }
  if (targetId === 'copilot') {
    return {
      type: 'local',
      command: launch.command,
      args: launch.args,
      ...envPart,
      tools: ['*'],
    };
  }
  if (targetId === 'cline') {
    return {
      command: launch.command,
      args: launch.args,
      ...envPart,
      disabled: false,
      autoApprove: [],
    };
  }
  if (targetId === 'gemini' || targetId === 'qwen') {
    return {
      command: launch.command,
      args: launch.args,
      ...envPart,
      timeout: 30000,
    };
  }
  return {
    command: launch.command,
    args: launch.args,
    ...envPart,
  };
}

function tomlString(value: string): string {
  return JSON.stringify(value);
}

function buildCodexToml(slug: string, launch: McpLaunchPreview): string {
  const lines = [`[mcp_servers.${slug}]`, `command = ${tomlString(launch.command)}`];
  lines.push(`args = [${launch.args.map(tomlString).join(', ')}]`);
  const envKeys = Object.keys(launch.env);
  if (envKeys.length > 0) {
    const pairs = envKeys.map((key) => `${tomlString(key)} = ${tomlString(launch.env[key])}`);
    lines.push(`env = { ${pairs.join(', ')} }`);
  }
  return `${lines.join('\n')}\n`;
}

export interface SnippetOptions {
  values?: Record<string, string>;
  homeDir?: string | null;
  platform?: string | null;
  target: TargetInfo;
  locale?: Locale;
}

/**
 * Готовый install-сниппет под конкретного агента: JSON/TOML конфигурации для
 * MCP и плагинов, путь и источник для навыка. Совпадает с тем, что запишет
 * установщик, включая значения полей из формы.
 */
export function buildInstallSnippet(item: CatalogItem, options: SnippetOptions): string {
  const { target } = options;
  const homeDir = options.homeDir ?? '~';

  if (item.install.kind === 'mcp') {
    const launch = buildMcpLaunchPreview(item.install, options.values ?? {}, homeDir, options.platform);
    if (target.id === 'codex') return buildCodexToml(item.install.slug, launch);
    const entry = buildMcpEntryPreview(target.id, launch);
    const container = target.id === 'opencode' ? 'mcp' : 'mcpServers';
    return `${JSON.stringify({ [container]: { [item.install.slug]: entry } }, null, 2)}\n`;
  }

  if (item.install.kind === 'plugin') {
    return `${JSON.stringify({ plugins: [item.install.package] }, null, 2)}\n`;
  }

  const source = item.install.source;
  const destination = `${displayPath(target.skillsDir, homeDir)}/${item.install.slug}/`;
  const locale = options.locale ?? 'ru';
  return [
    `# ${getKindInfo(item.kind, locale).singular} · ${target.name}`,
    `# ${translate(locale, 'snippet.folder')}: ${destination}SKILL.md`,
    `# ${translate(locale, 'snippet.source')}: https://github.com/${source.owner}/${source.repo}/tree/${source.ref}/${source.dir}`,
    '',
  ].join('\n');
}

export function getPreviewFilename(item: CatalogItem, targetId: TargetId): string {
  if (item.kind === 'skill') return 'SKILL.md';
  if (item.kind === 'plugin') return 'opencode.json';
  return targetId === 'codex' ? 'config.toml' : 'mcp.json';
}

/** Запасной предпросмотр навыка, если оригинал SKILL.md не загрузился. */
export function buildSkillPreviewFallback(item: CatalogItem, locale: Locale = 'ru'): string {
  const slug = item.install.kind === 'skill' ? item.install.slug : item.id;
  const bulletLines = item.whatYouGet.map((line) => `- ${line}`).join('\n');
  return [
    '---',
    `name: ${slug}`,
    `description: ${item.tagline}`,
    '---',
    '',
    `# ${item.name}`,
    '',
    item.description,
    '',
    `## ${translate(locale, 'snippet.whatItDoes')}`,
    bulletLines,
    '',
  ].join('\n');
}

/* ------------------------------ Обновления ------------------------------- */

function versionParts(version: string): number[] {
  return version
    .split('.')
    .map((part) => Number.parseInt(part.replace(/^[^\d]*/, ''), 10))
    .map((value) => (Number.isFinite(value) ? value : 0));
}

export function compareVersions(a: string, b: string): number {
  const left = versionParts(a);
  const right = versionParts(b);
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

export function hasCatalogUpdate(item: CatalogItem, record: InstalledRecord): boolean {
  if (!record.version) return false;
  return compareVersions(item.version, record.version) > 0;
}

export function formatPopularity(value: number | undefined, locale: Locale = 'ru'): string {
  if (!value) return '—';
  const formatted = new Intl.NumberFormat(localeTag(locale)).format(value);
  return translate(locale, 'origin.popularity', { value: formatted });
}
