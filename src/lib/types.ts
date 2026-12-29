export type PageId = 'overview' | 'catalog' | 'bundles' | 'installed' | 'targets' | 'settings';

export type Locale = 'ru' | 'en' | 'zh';
export type ThemePreference = 'dark' | 'light' | 'system';
export type StartPage = 'overview' | 'catalog' | 'installed';

export type CatalogKind = 'skill' | 'mcp' | 'plugin';
export type CatalogFilter = 'all' | CatalogKind;
export type CatalogSort = 'default' | 'popular' | 'recent' | 'verified';

/** Требование к расширению: среда выполнения или другое расширение каталога. */
export interface CatalogDependency {
  label: string;
  kind: 'runtime' | 'extension';
  /** id расширения каталога для kind === 'extension'. */
  itemId?: string;
}

export type CatalogCategory =
  | 'design'
  | 'docs'
  | 'media'
  | 'dev'
  | 'web'
  | 'data'
  | 'search'
  | 'devops'
  | 'integrations'
  | 'productivity'
  | 'meta';

export interface CatalogSource {
  type: 'github' | 'url' | 'local';
  url: string;
}

/* --------------------------- Способ установки --------------------------- */

export interface SkillSourceSpec {
  type: 'github';
  owner: string;
  repo: string;
  ref: string;
  /** Путь к папке навыка внутри репозитория, например skills/frontend-design. */
  dir: string;
  /** Ссылка на папку навыка на GitHub. */
  url: string;
}

export interface SkillInstallSpec {
  kind: 'skill';
  source: SkillSourceSpec;
  /** Имя папки навыка — совпадает с name из SKILL.md. */
  slug: string;
}

export type McpRunner = 'npx' | 'uvx';

export interface McpFieldSpec {
  /** Имя переменной окружения (target: 'env') или ключ поля (target: 'args'). */
  key: string;
  label: string;
  target: 'env' | 'args';
  /** Префикс аргумента, например "--project-ref=". */
  flag?: string;
  required?: boolean;
  secret?: boolean;
  /** Значение по умолчанию; поддерживает {home}. */
  defaultValue?: string;
  placeholder?: string;
  help?: string;
}

export interface McpInstallSpec {
  kind: 'mcp';
  /** Ключ сервера в конфигурации агента. */
  slug: string;
  runner: McpRunner;
  package: string;
  args?: string[];
  fields?: McpFieldSpec[];
}

export interface PluginInstallSpec {
  kind: 'plugin';
  /** npm-пакет, который добавляется в массив plugins в opencode.json. */
  package: string;
}

export type InstallSpec = SkillInstallSpec | McpInstallSpec | PluginInstallSpec;

export type ToolId = 'npx' | 'uvx' | 'git' | 'bun';

export interface CatalogItem {
  id: string;
  kind: CatalogKind;
  category: CatalogCategory;
  name: string;
  tagline: string;
  description: string;
  /** Короткий список «что умеет» для карточки расширения. */
  whatYouGet: string[];
  author: string;
  version: string;
  tags: string[];
  source?: CatalogSource;
  homepage?: string;
  install: InstallSpec;
  /** Цели, в которых расширение работает; не задано — во всех. */
  compatibility?: TargetId[];
  /** Инструменты, которые нужны для запуска (для MCP-серверов). */
  requires?: ToolId[];
  /* Метаданные каталога — проставляются в catalogMeta.ts при сборке каталога. */
  /** Источник отмечен как официальный репозиторий автора. По умолчанию false. */
  verified?: boolean;
  /** Лицензия источника (кратко). */
  license?: string;
  /** Дата последнего обновления записи каталога, ISO. */
  updatedAt?: string;
  /** Условная популярность для сортировки и подбора. */
  popularity?: number;
  /** Что нужно для работы расширения. */
  dependencies?: CatalogDependency[];
}

export interface CatalogStats {
  skills: number;
  mcp: number;
  plugins: number;
  total: number;
  installed: number;
}

/* ------------------------- Наборы расширений ---------------------------- */

export type BundleTone = 'lime' | 'aqua' | 'iris' | 'amber';

export type BundleIcon =
  | 'rocket'
  | 'palette'
  | 'server'
  | 'shield'
  | 'sparkles'
  | 'terminal'
  | 'file'
  | 'search'
  | 'layers';

/** Тематический набор расширений каталога, устанавливаемый одной кнопкой. */
export interface Bundle {
  id: string;
  name: string;
  tagline: string;
  description: string;
  /** Идентификаторы расширений каталога, входящих в набор. */
  items: string[];
  tone: BundleTone;
  icon: BundleIcon;
  updatedAt?: string;
}

export interface BundleLocalizedEntry {
  name: string;
  tagline: string;
  description: string;
}

/* -------------------------- Удалённый каталог --------------------------- */

/** Перевод карточки расширения (совпадает с enCatalog.json / zhCatalog.json). */
export interface LocalizedCatalogEntry {
  name: string;
  tagline: string;
  description: string;
  whatYouGet: string[];
  tags: string[];
  fields?: Record<string, { label: string; help: string }>;
  dependencies?: string[];
}

/** Снимок каталога, опубликованный отдельно от релиза приложения. */
export interface RemoteCatalogPayload {
  schema: number;
  generatedAt: string;
  items: CatalogItem[];
  locales: Partial<Record<'en' | 'zh', Record<string, LocalizedCatalogEntry>>>;
  bundles: Bundle[];
  bundleLocales: Partial<Record<'en' | 'zh', Record<string, BundleLocalizedEntry>>>;
}

export interface RemoteCatalogState {
  /** Не отключено ли обновление каталога окружением. */
  enabled: boolean;
  url: string;
  /** Последний сохранённый снимок либо null, если используется встроенный каталог. */
  catalog: RemoteCatalogPayload | null;
  fetchedAt: string | null;
  checkedAt: string | null;
}

export interface RemoteCatalogRefreshResult {
  ok: boolean;
  updated: boolean;
  error?: string;
  state: RemoteCatalogState;
}

/* ------------------------------ Цели ------------------------------------ */

export type TargetId =
  | 'opencode'
  | 'claude'
  | 'codex'
  | 'cursor'
  | 'copilot'
  | 'cline'
  | 'gemini'
  | 'qwen'
  | 'antigravity';

export type TargetKind = 'cli' | 'ide' | 'hybrid';
export type TargetDetection = 'binary' | 'config' | 'manual';

export interface TargetCapabilities {
  skills: boolean;
  mcp: boolean;
  plugins: boolean;
}

/** Сведения об ИИ-агенте: статические данные реестра и результат определения. */
export interface TargetInfo {
  id: TargetId;
  name: string;
  vendor: string;
  kind: TargetKind;
  description: string;
  docsUrl: string;
  capabilities: TargetCapabilities;
  installNote: string;
  installCommand: string | null;
  installed: boolean;
  detectedBy: TargetDetection | null;
  binaryPath: string | null;
  /** Путь к обёртке openhop, если она перехватывает команду opencode в PATH. */
  binaryWrapperPath: string | null;
  /** Путь, указанный пользователем вручную (может не существовать). */
  manualPath: string | null;
  /** true, если указанный вручную путь не найден на диске. */
  manualPathMissing: boolean;
  configDir: string;
  configDirExists: boolean;
  skillsDir: string;
  skillsDirExists: boolean;
  mcpConfigPath: string;
  mcpConfigExists: boolean;
  pluginsDir: string | null;
  pluginsDirExists: boolean;
}

export interface TargetsInfo {
  checkedAt: string;
  homeDir: string;
  targets: TargetInfo[];
}

/* ------------------------- Состояние установки --------------------------- */

export interface InstalledRecord {
  itemId: string;
  kind: CatalogKind;
  targetId: TargetId;
  name: string;
  version: string;
  installedAt: string;
  /** Папка навыка или файл конфигурации агента. */
  path: string | null;
  /** Имя папки навыка / ключ MCP-сервера / npm-пакет плагина. */
  slug: string | null;
  sourceUrl: string | null;
}

/** Записи об установленном для одной цели: itemId → запись. */
export type InstalledMap = Record<string, InstalledRecord>;

/** Всё установленное: targetId → itemId → запись. */
export type InstalledState = Partial<Record<TargetId, InstalledMap>>;

export interface InstallPayload {
  itemId: string;
  kind: CatalogKind;
  targetId: TargetId;
  name: string;
  version: string;
  sourceUrl: string | null;
  spec: InstallSpec;
  values?: Record<string, string>;
  /** `update` — плановое обновление до версии из каталога (попадает в историю). */
  mode?: 'update';
}

export interface UninstallPayload {
  itemId: string;
  kind: CatalogKind;
  targetId: TargetId;
  spec: InstallSpec;
}

export interface InstallResult {
  ok: boolean;
  error?: string;
  record?: InstalledRecord;
}

/** Результат установки в одного из выбранных агентов. */
export interface InstallTargetResult {
  targetId: TargetId;
  ok: boolean;
  error?: string;
  record?: InstalledRecord;
}

/** Итог установки сразу в нескольких агентов (по очереди). */
export interface InstallManyResult {
  ok: boolean;
  error?: string;
  results: InstallTargetResult[];
}

export interface UninstallResult {
  ok: boolean;
  error?: string;
}

export type InstallStage = 'download' | 'unpack' | 'write';

export interface InstallProgress {
  itemId: string;
  targetId?: TargetId;
  stage: InstallStage;
}

export interface RevealResult {
  ok: boolean;
  error?: string;
}

/* --------------------- История операций и откат -------------------------- */

export type HistoryAction = 'install' | 'update' | 'reinstall' | 'uninstall' | 'rollback';

export interface HistoryEntryView {
  id: string;
  at: string;
  action: HistoryAction;
  result: 'ok' | 'error';
  targetId: TargetId;
  itemId: string;
  kind: CatalogKind;
  name: string;
  version: string | null;
  error: string | null;
  rollbackable: boolean;
  rollbackBlockedReason: string | null;
  rollbackOf: string | null;
}

export interface RollbackResult {
  ok: boolean;
  error?: string;
  message?: string;
  installed?: InstalledState;
  history?: HistoryEntryView[];
}

/* ------------------------- Диагностика установки ------------------------- */

export interface DiagnosticsEntry {
  itemId: string;
  targetId: TargetId;
  kind: CatalogKind;
  name: string;
  status: 'ok' | 'warning' | 'error';
  problems: string[];
}

export interface DiagnosticsBackup {
  kind: 'config' | 'skill';
  targetId: TargetId;
  targetName: string;
  path: string;
  modifiedAt: string | null;
  size: number;
}

export interface DiagnosticsReport {
  ok: boolean;
  error?: string;
  checkedAt: string;
  entries: DiagnosticsEntry[];
  summary: { total: number; ok: number; warning: number; error: number };
  backups: DiagnosticsBackup[];
}

export interface ToolStatus {
  id: ToolId;
  label: string;
  hint: string;
  available: boolean;
  path: string | null;
}

export interface ToolsInfo {
  checkedAt: string;
  tools: ToolStatus[];
}

/* ------------------------------ Настройки ------------------------------- */

export interface Preferences {
  /** Язык интерфейса и каталога: русский или английский. */
  language: Locale;
  theme: ThemePreference;
  startPage: StartPage;
  animations: boolean;
  target: TargetId;
  /** Пути к исполняемым файлам агентов, указанные вручную. */
  targetPaths: Partial<Record<TargetId, string>>;
}

export interface SkillPreviewResult {
  ok: boolean;
  content?: string;
  url?: string;
  error?: string;
}

export type PreferencesPatch = Partial<Preferences>;

export interface SystemInfo {
  appVersion: string;
  electron: string;
  chrome: string;
  platform: string;
  platformLabel: string;
  isPackaged: boolean;
  userDataPath: string;
}

export interface SkillportBridge {
  settings: {
    get(): Promise<Preferences>;
    update(patch: PreferencesPatch): Promise<Preferences>;
    reset(): Promise<Preferences>;
  };
  window: {
    minimize(): Promise<void>;
    toggleMaximize(): Promise<boolean>;
    close(): Promise<void>;
    isMaximized(): Promise<boolean>;
    onMaximizedChange(callback: (maximized: boolean) => void): () => void;
  };
  targets: {
    detect(): Promise<TargetsInfo>;
  };
  catalog: {
    state(): Promise<InstalledState>;
    checkTools(): Promise<ToolsInfo>;
    install(payload: InstallPayload): Promise<InstallResult>;
    uninstall(payload: UninstallPayload): Promise<UninstallResult>;
    reveal(payload: { itemId: string; targetId: TargetId }): Promise<RevealResult>;
    history(): Promise<HistoryEntryView[]>;
    rollback(payload: { id: string }): Promise<RollbackResult>;
    diagnose(): Promise<DiagnosticsReport>;
    previewSkill(spec: SkillInstallSpec): Promise<SkillPreviewResult>;
    remoteState(): Promise<RemoteCatalogState>;
    refreshRemote(): Promise<RemoteCatalogRefreshResult>;
    resetRemote(): Promise<RemoteCatalogState>;
    onProgress(callback: (progress: InstallProgress) => void): () => void;
  };
  system: {
    info(): Promise<SystemInfo>;
    openDataFolder(): Promise<{ ok: boolean; error: string | null }>;
    copyText(text: string): Promise<boolean>;
    openExternal(url: string): Promise<boolean>;
  };
}
