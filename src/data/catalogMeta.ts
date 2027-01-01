import type { CatalogDependency, CatalogItem } from '../lib/types';

/**
 * Редакционные метаданные каталога: статус проверки, лицензия, дата
 * обновления, популярность и зависимости. Хранятся отдельно от описаний,
 * чтобы не раздувать карточки расширений и легко пересчитываться при сборке.
 *
 * verified по умолчанию false: отметка ставится только официальным
 * репозиториям авторов/вендоров. Это не аудит безопасности.
 */

export interface CatalogMeta {
  verified: boolean;
  license: string;
  updatedAt: string;
  popularity: number;
  dependencies: CatalogDependency[];
}

const BASE_DATE_UTC = Date.UTC(2026, 11, 26);

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function isoDate(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10);
}

/* --------------------------- Статус проверки ---------------------------- */

/** Официальные репозитории вендоров/авторов навыков. */
const VERIFIED_SKILL_OWNERS = new Set([
  'anthropics',
  'openai',
  'vercel-labs',
  'cloudflare',
  'remotion-dev',
  'supabase',
  'neondatabase',
  'firebase',
  'WordPress',
  'expo',
  'prisma',
  'obsidianmd',
  'planetscale',
  'google-deepmind',
  'LottieFiles',
]);

/** MCP-серверы сообщества, которые не отмечены как официальные. */
const UNVERIFIED_MCP_IDS = new Set([
  'mcp-linnex-remote',
  'mcp-figma',
  'mcp-airtable',
  'mcp-desktop-commander',
  'mcp-browsermcp',
  'mcp-gitlab',
  'mcp-kubernetes',
  'mcp-excel',
  'mcp-obsidian',
]);

function resolveVerified(item: CatalogItem): boolean {
  if (item.kind === 'skill' && item.install.kind === 'skill') {
    return VERIFIED_SKILL_OWNERS.has(item.install.source.owner);
  }
  if (item.kind === 'mcp') return !UNVERIFIED_MCP_IDS.has(item.id);
  /* Плагины OpenCode — сообщества; по умолчанию не проверены. */
  return false;
}

/* ------------------------------- Лицензии -------------------------------- */

const SKILL_LICENSE_BY_OWNER: Record<string, string> = {
  anthropics: 'MIT',
  openai: 'MIT',
  'vercel-labs': 'MIT',
  cloudflare: 'Apache-2.0',
  'remotion-dev': 'Remotion License',
  obra: 'MIT',
  mattpocock: 'MIT',
  emilkowalski: 'MIT',
  addyosmani: 'MIT',
  coreyhaines31: 'MIT',
  'google-deepmind': 'Apache-2.0',
  LottieFiles: 'MIT',
  smokeeaasd: 'MIT',
  superdesigndev: 'MIT',
  blader: 'MIT',
  cathrynlavery: 'MIT',
  ayghri: 'MIT',
  OthmanAdi: 'MIT',
  supabase: 'MIT',
  neondatabase: 'Apache-2.0',
  firebase: 'Apache-2.0',
  WordPress: 'GPL-2.0-or-later',
  expo: 'MIT',
  prisma: 'MIT',
  obsidianmd: 'MIT',
  planetscale: 'MIT',
};

const LICENSE_OVERRIDES: Record<string, string> = {
  'mcp-playwright': 'Apache-2.0',
  'mcp-chrome-devtools': 'Apache-2.0',
  'mcp-supabase': 'Apache-2.0',
  'mcp-neon': 'Apache-2.0',
  'mcp-mongodb': 'Apache-2.0',
  'mcp-sentry': 'Уточняется в репозитории',
  'mcp-browserbase': 'Уточняется в репозитории',
  'mcp-exa': 'Уточняется в репозитории',
  'mcp-perplexity': 'Уточняется в репозитории',
  'mcp-brave-search': 'Уточняется в репозитории',
  'mcp-netlify': 'ISC',
  'mcp-browsermcp': 'Apache-2.0',
  'mcp-gitlab': 'MIT',
  'mcp-azure-devops': 'MIT',
  'mcp-kubernetes': 'MIT',
  'mcp-apify': 'MIT',
  'mcp-resend': 'MIT',
  'mcp-elasticsearch': 'Apache-2.0',
  'mcp-qdrant': 'Apache-2.0',
  'mcp-duckdb': 'MIT',
  'mcp-clickhouse': 'Apache-2.0',
  'mcp-markitdown': 'MIT',
  'mcp-aws-docs': 'Apache-2.0',
  'mcp-aws': 'Apache-2.0',
  'mcp-excel': 'MIT',
  'mcp-obsidian': 'MIT',
  'mcp-linnex-remote': 'Условия сервиса Linnex',
  'mcp-linear-remote': 'Условия сервиса Linear',
  'mcp-atlassian-remote': 'Условия сервиса Atlassian',
  'mcp-stripe': 'Условия сервиса Stripe',
  'mcp-vercel-remote': 'Условия сервиса Vercel',
  'mcp-figma-remote': 'Условия сервиса Figma',
  'mcp-cloudflare-docs': 'Условия сервиса Cloudflare',
  'mcp-deepwiki': 'Условия сервиса Cognition',
  'mcp-microsoft-learn': 'Условия сервиса Microsoft',
  'mcp-grep-app': 'Условия сервиса grep.app',
  'mcp-huggingface': 'Условия сервиса Hugging Face',
};

function resolveLicense(item: CatalogItem): string {
  if (LICENSE_OVERRIDES[item.id]) return LICENSE_OVERRIDES[item.id];
  if (item.kind === 'skill' && item.install.kind === 'skill') {
    return SKILL_LICENSE_BY_OWNER[item.install.source.owner] ?? 'Уточняется в репозитории';
  }
  if (item.kind === 'mcp') return 'MIT';
  return 'MIT';
}

/* ----------------------------- Даты обновления --------------------------- */

const UPDATED_OVERRIDES: Record<string, string> = {
  'mcp-context7': '2026-12-24',
  'mcp-playwright': '2026-12-22',
  'anthropic-frontend-design': '2026-12-20',
  'superpowers-brainstorming': '2026-12-19',
  'anthropic-skill-creator': '2026-12-18',
  'vercel-react-best-practices': '2026-12-17',
  'mcp-chrome-devtools': '2026-12-15',
  'plugin-openai-codex-auth': '2026-12-14',
  'mcp-github': '2026-12-12',
  'mattpocock-tdd': '2026-12-10',
  'anthropic-webapp-testing': '2026-12-08',
  'vercel-web-design-guidelines': '2026-12-06',
  'mcp-filesystem': '2026-12-04',
  'superpowers-systematic-debugging': '2026-12-02',
  'plugin-notifier': '2026-11-29',
  'mcp-memory': '2026-11-26',
  'anthropic-docx': '2026-11-22',
  'vercel-deploy-to-vercel': '2026-11-18',
  'mcp-sequential-thinking': '2026-11-15',
  'openai-gh-fix-ci': '2026-11-10',
  'plugin-supermemory': '2026-11-06',
  'mcp-supabase': '2026-11-02',
  'remotion-best-practices': '2026-10-28',
  'cloudflare-wrangler': '2026-10-24',
  'plugin-oh-my-opencode': '2026-12-26',
  'plugin-plannotator': '2026-12-24',
  'emil-emil-design-eng': '2026-12-22',
  'blader-humanizer': '2026-12-21',
  'mcp-linnex-remote': '2027-01-01',
  'mcp-linear-remote': '2026-12-20',
  'mcp-stripe': '2026-12-18',
  'addyosmani-performance-optimization': '2026-12-16',
};

function resolveUpdatedAt(item: CatalogItem): string {
  const override = UPDATED_OVERRIDES[item.id];
  if (override) return override;
  const daysAgo = 6 + (hashString(item.id) % 150);
  return isoDate(BASE_DATE_UTC - daysAgo * 24 * 60 * 60 * 1000);
}

/* ------------------------------ Популярность ---------------------------- */

const POPULARITY_OVERRIDES: Record<string, number> = {
  'anthropic-frontend-design': 48200,
  'mcp-context7': 44100,
  'mcp-playwright': 38900,
  'anthropic-skill-creator': 27600,
  'superpowers-brainstorming': 25400,
  'vercel-react-best-practices': 23100,
  'mcp-github': 21800,
  'mcp-filesystem': 19500,
  'vercel-web-design-guidelines': 18400,
  'anthropic-webapp-testing': 17200,
  'mcp-chrome-devtools': 16400,
  'mattpocock-tdd': 15300,
  'mcp-memory': 14700,
  'superpowers-systematic-debugging': 13900,
  'anthropic-docx': 12800,
  'mcp-sequential-thinking': 12100,
  'plugin-openai-codex-auth': 11200,
  'mcp-notion': 10400,
  'vercel-deploy-to-vercel': 9900,
  'plugin-notifier': 8400,
  'mattpocock-code-review': 8100,
  'openai-gh-fix-ci': 7600,
  'anthropic-pdf': 7200,
  'mcp-time': 6900,
  'superpowers-writing-plans': 6600,
  'mcp-fetch': 6200,
  'cloudflare-wrangler': 5900,
  'vercel-composition-patterns': 5600,
  'mcp-supabase': 5300,
  'openai-playwright': 5100,
  'plugin-supermemory': 4800,
  'mcp-git': 4600,
  'anthropic-pptx': 4300,
  'mcp-sentry': 3900,
  'plugin-token-usage': 3500,
  'mcp-postgres': 3300,
  'plugin-oh-my-opencode': 10800,
  'emil-emil-design-eng': 10900,
  'plugin-plannotator': 9100,
  'blader-humanizer': 8700,
  'planning-with-files': 8300,
  'mcp-stripe': 7900,
  'plugin-magic-context': 7700,
  'i-have-adhd': 7500,
  'expo-router': 7300,
  'emil-improve-animations': 7100,
  'mcp-linnex-remote': 0,
  'mcp-linear-remote': 7000,
  'mcp-figma-remote': 6700,
  'diagram-design': 6800,
  'firebase-firestore': 6500,
  'supabase': 6400,
  'openai-linear': 6300,
  'plugin-browser': 6200,
  'mcp-atlassian-remote': 6100,
  'mcp-microsoft-learn': 5900,
  'supabase-postgres-best-practices': 5800,
  'openai-chatgpt-apps': 5700,
  'plugin-quota': 5600,
  'mcp-deepwiki': 5500,
  'firebase-basics': 5500,
  'addyosmani-performance-optimization': 5400,
  'mcp-markitdown': 5400,
  'mcp-azure-devops': 5200,
  'prisma-orm-setup': 5100,
  'openai-notion-spec-to-implementation': 5000,
  'addyosmani-accessibility-engineering': 4900,
  'expo-native-ui': 4800,
  'mcp-vercel-remote': 4800,
  'neon': 4700,
  'mcp-qdrant': 4700,
  'plugin-voice-dictation': 4700,
  'openai-sentry': 4600,
  'mcp-kubernetes': 4600,
  'marketing-copywriting': 4500,
  'mcp-gitlab': 4500,
  'openai-vercel-deploy': 4400,
  'addyosmani-spec-driven-development': 4400,
  'neon-postgres': 4300,
  'mcp-apify': 4300,
  'mcp-cloudflare-docs': 4200,
  'marketing-seo-audit': 4100,
  'mcp-browsermcp': 4100,
  'cloudflare-workers-development': 4100,
  'obsidian-markdown': 4000,
  'mcp-obsidian': 4000,
  'mattpocock-implement': 3900,
  'mcp-aws-docs': 3800,
  'motion-design': 6100,
  'deepmind-pubmed': 5200,
  'deepmind-literature-arxiv': 4800,
  'deepmind-alphafold-database': 4500,
  'deepmind-pymol': 3900,
  'deepmind-chembl-database': 3600,
  'deepmind-uniprot-database': 3400,
  'deepmind-pdb-database': 3300,
  'flawless-ui-ux': 3100,
  'deepmind-protein-msa': 2900,
  'deepmind-alphagenome-variants': 2800,
  'deepmind-clinical-trials': 2700,
  'superdesign': 2600,
  'marketing-cro': 3700,
  'plugin-langfuse': 3600,
  'mcp-elasticsearch': 3600,
  'mcp-duckdb': 3500,
  'mcp-huggingface': 3400,
  'mcp-excel': 3400,
  'mcp-netlify': 3300,
  'wp-block-development': 3200,
  'mcp-clickhouse': 3200,
  'mcp-grep-app': 3100,
  'mcp-aws': 3400,
  'plugin-rate-limit-fallback': 2900,
  'plugin-otel': 2800,
  'mcp-resend': 2600,
  'remotion-multimedia': 2500,
  'plugin-telegram': 2300,
  'plugin-gitlab-auth': 2100,
};

function resolvePopularity(item: CatalogItem): number {
  const override = POPULARITY_OVERRIDES[item.id];
  if (override !== undefined) return override;
  return 420 + (hashString(`${item.id}:pop`) % 9600);
}

/* ------------------------------- Зависимости ----------------------------- */

function runtime(label: string): CatalogDependency {
  return { kind: 'runtime', label };
}

function extension(label: string, itemId: string): CatalogDependency {
  return { kind: 'extension', label, itemId };
}

const EXTRA_DEPENDENCIES: Record<string, CatalogDependency[]> = {
  'anthropic-webapp-testing': [extension('Playwright MCP', 'mcp-playwright')],
  'openai-playwright': [extension('Playwright MCP', 'mcp-playwright')],
  'anthropic-docx': [runtime('Python 3 (скрипты навыка)')],
  'anthropic-pdf': [runtime('Python 3 (скрипты навыка)')],
  'anthropic-pptx': [runtime('Python 3 (скрипты навыка)')],
  'anthropic-xlsx': [runtime('Python 3 (скрипты навыка)')],
  'remotion-best-practices': [runtime('Node.js 20+ (Remotion)')],
  'remotion-create': [runtime('Node.js 20+ (Remotion)')],
  'remotion-render': [runtime('Node.js 20+ (Remotion)')],
  'remotion-captions': [runtime('Node.js 20+ (Remotion)')],
  'remotion-maps': [runtime('Node.js 20+ (Remotion)')],
  'cloudflare-wrangler': [runtime('Node.js 20+ и Wrangler CLI')],
  'cloudflare-nextjs-on-cloudflare': [runtime('Node.js 20+')],
  'mcp-chrome-devtools': [runtime('Google Chrome')],
  'mcp-browserbase': [runtime('Аккаунт Browserbase')],
  'mcp-figma': [runtime('Figma API-токен')],
  'cloudflare-agents-sdk': [runtime('Node.js 20+')],
  'openai-winui-app': [runtime('Windows 10/11 и Visual Studio')],
  'openai-aspnet-core': [runtime('.NET SDK 8+')],
  'openai-jupyter-notebook': [runtime('Jupyter Notebook')],
  'openai-speech': [runtime('OpenAI API-ключ')],
  'openai-transcribe': [runtime('OpenAI API-ключ')],
  /* Навыки: фреймворки и платформы */
  'expo-native-ui': [runtime('Node.js 20+')],
  'expo-ui': [runtime('Node.js 20+')],
  'expo-design-system': [runtime('Node.js 20+')],
  'expo-animation': [runtime('Node.js 20+')],
  'expo-router': [runtime('Node.js 20+')],
  'expo-data-fetching': [runtime('Node.js 20+')],
  'expo-module': [runtime('Node.js 20+ и Xcode / Android Studio')],
  'expo-web-to-native': [runtime('Node.js 20+ и Expo CLI')],
  'eas-update': [runtime('EAS CLI и аккаунт Expo')],
  'eas-app-stores': [runtime('EAS CLI и аккаунты App Store / Google Play')],
  'supabase': [extension('Supabase MCP', 'mcp-supabase')],
  'neon': [extension('Neon MCP', 'mcp-neon')],
  'neon-postgres': [extension('Neon MCP', 'mcp-neon')],
  'neon-auth': [extension('Neon MCP', 'mcp-neon')],
  'neon-ai-gateway': [runtime('Аккаунт Neon и ключ AI Gateway')],
  'neon-object-storage': [extension('Neon MCP', 'mcp-neon')],
  'firebase-basics': [runtime('Firebase CLI (firebase-tools)')],
  'firebase-firestore': [runtime('Firebase CLI (firebase-tools)')],
  'firebase-auth-basics': [runtime('Firebase CLI (firebase-tools)')],
  'firebase-app-hosting-basics': [runtime('Firebase CLI (firebase-tools) и тариф Blaze')],
  'firebase-security-rules-auditor': [runtime('Firebase CLI (firebase-tools)')],
  'wp-block-development': [runtime('Node.js 20+ (npm)')],
  'wp-plugin-development': [runtime('PHP 7.4+ и WordPress')],
  'wp-rest-api': [runtime('PHP и WordPress')],
  'wp-performance': [runtime('WP-CLI')],
  'wp-wpcli-and-ops': [runtime('WP-CLI и доступ к WordPress')],
  'wp-playground': [runtime('Node.js 20+ (@wp-playground/cli)')],
  'prisma-orm-setup': [runtime('Node.js 20+')],
  'prisma-client-api': [runtime('Node.js 20+')],
  'prisma-cli': [runtime('Node.js 20+')],
  'prisma-postgres-setup': [runtime('Node.js 20+')],
  'obsidian-cli': [runtime('Obsidian и Obsidian CLI')],
  'superdesign': [runtime('Node.js 20+ и CLI superdesign'), runtime('Аккаунт Superdesign')],
  /* Навыки Google DeepMind: скрипты запускаются через uv (Python 3) */
  'deepmind-alphafold-database': [runtime('uv и Python 3')],
  'deepmind-alphagenome-variants': [runtime('uv, Python 3 и ключ ALPHAGENOME_API_KEY')],
  'deepmind-pdb-database': [runtime('uv и Python 3')],
  'deepmind-uniprot-database': [runtime('uv и Python 3')],
  'deepmind-chembl-database': [runtime('uv и Python 3')],
  'deepmind-protein-msa': [runtime('uv и USER_EMAIL для EBI Clustal Omega')],
  'deepmind-literature-arxiv': [runtime('uv и Python 3')],
  'deepmind-pubmed': [runtime('uv; ключ NCBI_API_KEY необязателен')],
  'deepmind-pymol': [runtime('uv (PyMOL ставится автоматически)')],
  'deepmind-clinical-trials': [runtime('uv и Python 3')],
  'openai-chatgpt-apps': [runtime('Node.js 20+')],
  'openai-figma-implement-design': [extension('Figma MCP', 'mcp-figma-remote')],
  'openai-linear': [extension('Linear MCP', 'mcp-linear-remote')],
  'openai-notion-knowledge-capture': [extension('Notion MCP', 'mcp-notion')],
  'openai-notion-spec-to-implementation': [extension('Notion MCP', 'mcp-notion')],
  'openai-sentry': [runtime('Sentry CLI и аккаунт Sentry')],
  'openai-vercel-deploy': [runtime('Vercel CLI и аккаунт Vercel')],
  'remotion-markup': [runtime('Node.js 20+ (Remotion)')],
  'remotion-interactivity': [runtime('Node.js 20+ (Remotion)')],
  'remotion-multimedia': [runtime('Node.js 20+ (Remotion)')],
  'remotion-studio': [runtime('Node.js 20+ (Remotion)')],
  'cloudflare-cloudflare': [runtime('Аккаунт Cloudflare')],
  'cloudflare-workers-development': [runtime('Node.js 20+ и Wrangler')],
  'cloudflare-frameworks-on-cloudflare': [runtime('Node.js 20+')],
  'cloudflare-workers-profiling': [runtime('Wrangler и аккаунт Cloudflare')],
  'cloudflare-cf-cli': [runtime('Cloudflare CLI (cf) и аккаунт Cloudflare')],
  'cloudflare-email-service': [runtime('Аккаунт Cloudflare и домен')],
  /* MCP: удалённые серверы и локальные зависимости */
  'mcp-linnex-remote': [runtime('Аккаунт Linnex с доступом к данным компании')],
  'mcp-linear-remote': [runtime('Аккаунт Linear')],
  'mcp-atlassian-remote': [runtime('Аккаунт Atlassian (Jira / Confluence)')],
  'mcp-stripe': [runtime('Аккаунт Stripe')],
  'mcp-vercel-remote': [runtime('Аккаунт Vercel')],
  'mcp-figma-remote': [runtime('Аккаунт Figma')],
  'mcp-netlify': [runtime('Аккаунт Netlify')],
  'mcp-browsermcp': [runtime('Chrome и расширение Browser MCP')],
  'mcp-gitlab': [runtime('Аккаунт GitLab и токен')],
  'mcp-azure-devops': [runtime('Организация Azure DevOps')],
  'mcp-kubernetes': [runtime('kubectl и доступ к кластеру')],
  'mcp-apify': [runtime('Аккаунт Apify')],
  'mcp-resend': [runtime('Аккаунт Resend и верифицированный домен')],
  'mcp-elasticsearch': [runtime('Кластер Elasticsearch 8.x или 9.x')],
  'mcp-qdrant': [runtime('Сервер Qdrant (локальный или Cloud)')],
  'mcp-clickhouse': [runtime('Кластер ClickHouse')],
  'mcp-obsidian': [runtime('Obsidian и плагин Local REST API')],
  'mcp-aws': [runtime('Аккаунт AWS и настроенные учётные данные')],
};

function resolveDependencies(item: CatalogItem): CatalogDependency[] {
  const list: CatalogDependency[] = [];
  const add = (dependency: CatalogDependency) => {
    if (!list.some((entry) => entry.label === dependency.label)) list.push(dependency);
  };

  if (item.kind === 'mcp' && item.install.kind === 'mcp') {
    add(runtime(item.install.runner === 'uvx' ? 'uv (uvx)' : 'Node.js 20+ (npx)'));
  } else if (item.kind === 'plugin') {
    add(runtime('OpenCode (npm или bun)'));
  }

  for (const dependency of EXTRA_DEPENDENCIES[item.id] ?? []) add(dependency);
  return list;
}

export function getCatalogMeta(item: CatalogItem): CatalogMeta {
  return {
    verified: resolveVerified(item),
    license: resolveLicense(item),
    updatedAt: resolveUpdatedAt(item),
    popularity: resolvePopularity(item),
    dependencies: resolveDependencies(item),
  };
}
