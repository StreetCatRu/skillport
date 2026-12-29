'use strict';

/**
 * Реестр поддерживаемых ИИ-агентов и определение их окружения (только чтение).
 *
 * Для каждого агента описано, где лежат его исполняемый файл, каталог
 * конфигурации, навыки, MCP-конфигурация и плагины. Определение ничего не
 * создаёт и не изменяет на диске — только проверяет существование путей.
 *
 * Чтобы добавить нового агента, достаточно одной записи в TARGET_DEFINITIONS
 * и иконки в src/lib/targetVisuals.ts.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

/* -------------------------------------------------------------------------- */
/*  Файловые помощники                                                        */
/* -------------------------------------------------------------------------- */

function isFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isDir(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

function findAllOnPath(command) {
  const pathValue = process.env.PATH || process.env.Path || '';
  const directories = pathValue
    .split(path.delimiter)
    .map((entry) => entry.trim().replace(/^"|"$/g, ''))
    .filter(Boolean);

  const extensions =
    process.platform === 'win32'
      ? (process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM')
          .split(';')
          .map((ext) => ext.trim().toLowerCase())
          .filter(Boolean)
      : [''];

  const found = [];
  for (const directory of directories) {
    for (const extension of extensions) {
      const candidate = path.join(directory, `${command}${extension}`);
      if (isFile(candidate)) found.push(candidate);
    }
  }
  return found;
}

function findOnPath(command) {
  return findAllOnPath(command)[0] || null;
}

/* Обёртка openhop кладёт свой opencode.cmd раньше настоящего opencode.exe
   в PATH и запускает сторонний exe. Для пользователя это выглядит непонятно,
   поэтому такие обёртки помечаем отдельно и показываем реальный бинарник. */
function isOpenhopWrapper(filePath) {
  const normalized = filePath.replace(/\\/g, '/').toLowerCase();
  const base = path.posix.basename(normalized);
  return normalized.includes('/openhop/') || base.includes('openhop');
}

function dedupePaths(list) {
  const seen = new Set();
  const result = [];
  const caseInsensitive = process.platform === 'win32';
  for (const item of list) {
    if (!item) continue;
    const key = caseInsensitive ? item.toLowerCase() : item;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

function selectBinary(candidates) {
  const unique = dedupePaths(candidates.filter(isFile));
  const wrappers = unique.filter(isOpenhopWrapper);
  const real = unique.find((candidate) => !isOpenhopWrapper(candidate)) || null;
  const wrapper = wrappers[0] || null;
  return {
    binaryPath: real || wrapper || null,
    wrapperPath: wrapper,
  };
}

function collectBinaryCandidates(definition, ctx) {
  const list = [];
  for (const name of definition.binaryNames) {
    list.push(...findAllOnPath(name));
  }
  if (definition.extraBinaries) list.push(...definition.extraBinaries(ctx));
  return list;
}

function cleanEnvDir(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? path.resolve(trimmed) : null;
}

function getContext() {
  const home = os.homedir();
  const win = process.platform === 'win32';
  return {
    home,
    win,
    localAppData: process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'),
    roamingAppData: process.env.APPDATA || path.join(home, 'AppData', 'Roaming'),
    xdgConfigHome: cleanEnvDir(process.env.XDG_CONFIG_HOME) || path.join(home, '.config'),
  };
}

function npmBin(ctx, command) {
  return ctx.win
    ? path.join(ctx.roamingAppData, 'npm', `${command}.cmd`)
    : path.join(ctx.home, '.local', 'bin', command);
}

/* -------------------------------------------------------------------------- */
/*  Определения агентов                                                       */
/* -------------------------------------------------------------------------- */

const TARGET_DEFINITIONS = [
  {
    id: 'opencode',
    name: 'OpenCode',
    vendor: 'opencode.ai',
    kind: 'cli',
    description: 'Открытый ИИ-агент для терминала, редакторов и десктопа.',
    docsUrl: 'https://opencode.ai/docs/',
    capabilities: { skills: true, mcp: true, plugins: true },
    installNote: 'Через npm или установочным скриптом с opencode.ai.',
    installCommand: 'npm install -g opencode-ai',
    paths(ctx) {
      const configDir = path.join(ctx.xdgConfigHome, 'opencode');
      const existing = [
        path.join(configDir, 'opencode.json'),
        path.join(configDir, 'opencode.jsonc'),
      ].find(isFile);
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: existing || path.join(configDir, 'opencode.json'),
        pluginsDir: path.join(configDir, 'plugins'),
      };
    },
    binaryNames: ['opencode'],
    extraBinaries(ctx) {
      return ctx.win
        ? [
            path.join(ctx.localAppData, 'Microsoft', 'WinGet', 'Links', 'opencode.exe'),
            path.join(ctx.roamingAppData, 'npm', 'opencode.cmd'),
            path.join(ctx.localAppData, 'Programs', 'opencode', 'opencode.exe'),
            path.join(ctx.localAppData, 'opencode', 'bin', 'opencode.exe'),
          ]
        : [
            path.join(ctx.home, '.opencode', 'bin', 'opencode'),
            path.join(ctx.home, '.local', 'bin', 'opencode'),
            '/usr/local/bin/opencode',
            '/opt/homebrew/bin/opencode',
          ];
    },
    evidence(paths) {
      return isDir(paths.configDir) || isFile(paths.mcpConfigPath);
    },
  },

  {
    id: 'claude',
    name: 'Claude Code',
    vendor: 'Anthropic',
    kind: 'cli',
    description: 'Агент Anthropic, который пишет код в терминале и редакторах.',
    docsUrl: 'https://docs.claude.com/en/docs/claude-code/overview',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Официальный установщик Claude Code:',
    installCommand: (ctx) =>
      ctx.win ? 'irm https://claude.ai/install.ps1 | iex' : 'curl -fsSL https://claude.ai/install.sh | bash',
    paths(ctx) {
      const configDir = path.join(ctx.home, '.claude');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(ctx.home, '.claude.json'),
        pluginsDir: path.join(configDir, 'plugins'),
      };
    },
    binaryNames: ['claude'],
    extraBinaries(ctx) {
      const list = [
        path.join(ctx.home, '.local', 'bin', 'claude'),
        path.join(ctx.home, '.local', 'bin', 'claude.exe'),
        path.join(ctx.home, '.claude', 'local', 'claude'),
        path.join(ctx.home, '.claude', 'local', 'claude.exe'),
      ];
      if (ctx.win) {
        list.unshift(
          path.join(ctx.roamingAppData, 'npm', 'claude.cmd'),
          path.join(ctx.localAppData, 'Programs', 'claude', 'claude.exe'),
        );
      } else {
        list.push('/usr/local/bin/claude', '/opt/homebrew/bin/claude');
      }
      return list;
    },
    evidence(paths) {
      return isDir(paths.configDir) || isFile(paths.mcpConfigPath);
    },
  },

  {
    id: 'codex',
    name: 'Codex',
    vendor: 'OpenAI',
    kind: 'cli',
    description: 'Агент OpenAI для терминала и IDE.',
    docsUrl: 'https://developers.openai.com/codex/',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Через npm:',
    installCommand: 'npm install -g @openai/codex',
    paths(ctx) {
      const configDir = cleanEnvDir(process.env.CODEX_HOME) || path.join(ctx.home, '.codex');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(configDir, 'config.toml'),
        pluginsDir: path.join(configDir, 'plugins'),
      };
    },
    binaryNames: ['codex'],
    extraBinaries(ctx) {
      return ctx.win
        ? [
            path.join(ctx.roamingAppData, 'npm', 'codex.cmd'),
            path.join(ctx.localAppData, 'Microsoft', 'WinGet', 'Links', 'codex.exe'),
            path.join(ctx.localAppData, 'Microsoft', 'WindowsApps', 'codex.exe'),
            path.join(ctx.localAppData, 'Programs', 'codex', 'codex.exe'),
          ]
        : [
            path.join(ctx.home, '.local', 'bin', 'codex'),
            '/usr/local/bin/codex',
            '/opt/homebrew/bin/codex',
          ];
    },
    evidence(paths) {
      return isDir(paths.configDir);
    },
  },

  {
    id: 'cursor',
    name: 'Cursor',
    vendor: 'Anysphere',
    kind: 'ide',
    description: 'ИИ-редактор кода на базе VS Code со встроенным агентом.',
    docsUrl: 'https://cursor.com/docs',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Скачайте редактор с cursor.com — установщик добавит команду cursor в PATH.',
    installCommand: null,
    paths(ctx) {
      const configDir = path.join(ctx.home, '.cursor');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(configDir, 'mcp.json'),
        pluginsDir: path.join(configDir, 'plugins'),
      };
    },
    binaryNames: ['cursor', 'cursor-agent'],
    extraBinaries(ctx) {
      const programFiles = process.env.ProgramFiles || path.join(ctx.home, 'AppData', 'Local', 'Programs');
      return ctx.win
        ? [
            path.join(ctx.localAppData, 'Programs', 'cursor', 'resources', 'app', 'bin', 'cursor.cmd'),
            path.join(ctx.localAppData, 'Programs', 'Cursor', 'resources', 'app', 'bin', 'cursor.cmd'),
            path.join(ctx.localAppData, 'Programs', 'cursor', 'Cursor.exe'),
            path.join(ctx.localAppData, 'Programs', 'Cursor', 'Cursor.exe'),
            path.join(programFiles, 'Cursor', 'Cursor.exe'),
            path.join(ctx.home, '.local', 'bin', 'cursor-agent.exe'),
          ]
        : [
            path.join(ctx.home, '.local', 'bin', 'cursor-agent'),
            '/usr/local/bin/cursor-agent',
            '/Applications/Cursor.app/Contents/Resources/app/bin/cursor',
          ];
    },
    evidence(paths) {
      return isDir(paths.configDir);
    },
  },

  {
    id: 'copilot',
    name: 'GitHub Copilot CLI',
    vendor: 'GitHub',
    kind: 'cli',
    description: 'Терминальный агент GitHub Copilot.',
    docsUrl: 'https://docs.github.com/en/copilot/how-tos/copilot-cli',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Через npm:',
    installCommand: 'npm install -g @github/copilot',
    paths(ctx) {
      const configDir = cleanEnvDir(process.env.COPILOT_HOME) || path.join(ctx.home, '.copilot');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(configDir, 'mcp-config.json'),
        pluginsDir: path.join(configDir, 'installed-plugins'),
      };
    },
    binaryNames: ['copilot'],
    extraBinaries(ctx) {
      return ctx.win
        ? [
            path.join(ctx.roamingAppData, 'npm', 'copilot.cmd'),
            path.join(ctx.localAppData, 'Programs', 'GitHub Copilot', 'copilot.exe'),
            path.join(ctx.localAppData, 'Programs', 'copilot', 'copilot.exe'),
          ]
        : [
            path.join(ctx.home, '.local', 'bin', 'copilot'),
            '/usr/local/bin/copilot',
            '/opt/homebrew/bin/copilot',
          ];
    },
    evidence(paths) {
      return isDir(paths.configDir);
    },
  },

  {
    id: 'cline',
    name: 'Cline',
    vendor: 'Cline',
    kind: 'hybrid',
    description: 'Автономный агент для VS Code, JetBrains, десктопа и терминала.',
    docsUrl: 'https://docs.cline.bot/',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'CLI ставится через npm, расширение — из маркетплейса редактора.',
    installCommand: 'npm install -g cline',
    paths(ctx) {
      const configDir = cleanEnvDir(process.env.CLINE_DIR) || path.join(ctx.home, '.cline');
      const mcpOverride = cleanEnvDir(process.env.CLINE_MCP_SETTINGS_PATH);
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath:
          mcpOverride || path.join(configDir, 'data', 'settings', 'cline_mcp_settings.json'),
        pluginsDir: path.join(configDir, 'plugins'),
      };
    },
    binaryNames: ['cline'],
    extraBinaries(ctx) {
      return ctx.win
        ? [
            path.join(ctx.roamingAppData, 'npm', 'cline.cmd'),
            path.join(ctx.localAppData, 'Programs', 'cline', 'cline.exe'),
            path.join(ctx.home, '.local', 'bin', 'cline.exe'),
          ]
        : [
            path.join(ctx.home, '.local', 'bin', 'cline'),
            '/usr/local/bin/cline',
            '/opt/homebrew/bin/cline',
          ];
    },
    evidence(paths) {
      return isDir(paths.configDir);
    },
  },

  {
    id: 'gemini',
    name: 'Gemini CLI',
    vendor: 'Google',
    kind: 'cli',
    description: 'Открытый терминальный агент Google на базе моделей Gemini.',
    docsUrl: 'https://github.com/google-gemini/gemini-cli',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Через npm:',
    installCommand: 'npm install -g @google/gemini-cli',
    paths(ctx) {
      const configDir = path.join(ctx.home, '.gemini');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(configDir, 'settings.json'),
        pluginsDir: path.join(configDir, 'extensions'),
      };
    },
    binaryNames: ['gemini'],
    extraBinaries(ctx) {
      return ctx.win
        ? [npmBin(ctx, 'gemini'), path.join(ctx.home, '.local', 'bin', 'gemini.exe')]
        : [
            path.join(ctx.home, '.local', 'bin', 'gemini'),
            '/usr/local/bin/gemini',
            '/opt/homebrew/bin/gemini',
          ];
    },
    evidence(paths) {
      // Каталог ~/.gemini общий с Antigravity, поэтому смотрим только
      // на собственные файлы Gemini CLI.
      return isFile(paths.mcpConfigPath) || isDir(paths.pluginsDir);
    },
  },

  {
    id: 'qwen',
    name: 'Qwen Code',
    vendor: 'Alibaba',
    kind: 'cli',
    description: 'Открытый терминальный агент на базе моделей Qwen.',
    docsUrl: 'https://qwenlm.github.io/qwen-code-docs/en/users/overview/',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Через npm:',
    installCommand: 'npm install -g @qwen-code/qwen-code@latest',
    paths(ctx) {
      const configDir = path.join(ctx.home, '.qwen');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(configDir, 'settings.json'),
        pluginsDir: path.join(configDir, 'extensions'),
      };
    },
    binaryNames: ['qwen'],
    extraBinaries(ctx) {
      return ctx.win
        ? [npmBin(ctx, 'qwen'), path.join(ctx.home, '.local', 'bin', 'qwen.exe')]
        : [
            path.join(ctx.home, '.local', 'bin', 'qwen'),
            '/usr/local/bin/qwen',
            '/opt/homebrew/bin/qwen',
          ];
    },
    evidence(paths) {
      return isDir(paths.configDir);
    },
  },

  {
    id: 'antigravity',
    name: 'Antigravity',
    vendor: 'Google',
    kind: 'hybrid',
    description: 'Агентная среда разработки Google: приложение, IDE и CLI.',
    docsUrl: 'https://antigravity.google/docs',
    capabilities: { skills: true, mcp: true, plugins: false },
    installNote: 'Скачайте приложение, IDE или CLI с antigravity.google.',
    installCommand: null,
    paths(ctx) {
      const geminiRoot = path.join(ctx.home, '.gemini');
      const configDir = path.join(geminiRoot, 'config');
      return {
        configDir,
        skillsDir: path.join(configDir, 'skills'),
        mcpConfigPath: path.join(configDir, 'mcp_config.json'),
        pluginsDir: path.join(configDir, 'plugins'),
        legacyRoot: path.join(geminiRoot, 'antigravity'),
        ideRoot: path.join(geminiRoot, 'antigravity-ide'),
      };
    },
    binaryNames: ['antigravity', 'agy', 'antigravity-ide'],
    extraBinaries(ctx) {
      return ctx.win
        ? [
            path.join(ctx.localAppData, 'Programs', 'Antigravity', 'bin', 'antigravity.cmd'),
            path.join(ctx.localAppData, 'Programs', 'Antigravity IDE', 'bin', 'antigravity-ide.cmd'),
          ]
        : [path.join(ctx.home, '.local', 'bin', 'agy')];
    },
    evidence(paths) {
      return (
        isDir(paths.legacyRoot) ||
        isDir(paths.ideRoot) ||
        isFile(paths.mcpConfigPath) ||
        isDir(paths.skillsDir) ||
        isDir(paths.pluginsDir)
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  Определение                                                               */
/* -------------------------------------------------------------------------- */

function detectTargets(manualPaths = {}) {
  const ctx = getContext();
  const overrides = manualPaths && typeof manualPaths === 'object' ? manualPaths : {};

  const targets = TARGET_DEFINITIONS.map((definition) => {
    const paths = definition.paths(ctx);
    const selected = selectBinary(collectBinaryCandidates(definition, ctx));
    const manualPath = cleanEnvDir(overrides[definition.id]);
    const manualFile = manualPath && isFile(manualPath) ? manualPath : null;
    const manualPathMissing = Boolean(manualPath) && !manualFile;

    const binaryPath = manualFile || selected.binaryPath;
    const binaryWrapperPath = selected.wrapperPath || null;
    const hasConfigEvidence = definition.evidence(paths);
    const detectedBy = manualFile
      ? 'manual'
      : binaryPath
        ? 'binary'
        : hasConfigEvidence
          ? 'config'
          : null;

    return {
      id: definition.id,
      name: definition.name,
      vendor: definition.vendor,
      kind: definition.kind,
      description: definition.description,
      docsUrl: definition.docsUrl,
      capabilities: { ...definition.capabilities },
      installNote: definition.installNote,
      installCommand:
        typeof definition.installCommand === 'function'
          ? definition.installCommand(ctx)
          : definition.installCommand || null,
      installed: Boolean(detectedBy),
      detectedBy,
      binaryPath,
      binaryWrapperPath,
      manualPath,
      manualPathMissing,
      configDir: paths.configDir,
      configDirExists: isDir(paths.configDir),
      skillsDir: paths.skillsDir,
      skillsDirExists: isDir(paths.skillsDir),
      mcpConfigPath: paths.mcpConfigPath,
      mcpConfigExists: isFile(paths.mcpConfigPath),
      pluginsDir: paths.pluginsDir || null,
      pluginsDirExists: Boolean(paths.pluginsDir) && isDir(paths.pluginsDir),
    };
  });

  return {
    checkedAt: new Date().toISOString(),
    homeDir: ctx.home,
    targets,
  };
}

const TARGET_IDS = new Set(TARGET_DEFINITIONS.map((definition) => definition.id));

module.exports = { detectTargets, TARGET_IDS, findOnPath, isFile };
