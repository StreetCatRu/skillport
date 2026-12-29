import type { ruTargets } from '../ru/targets';

export const enTargets: Record<keyof typeof ruTargets, string> = {
  'targets.eyebrow': 'Integrations',
  'targets.description':
    'Choose the AI agent Skillport will install skills, MCP servers and plugins into. Each agent’s environment is detected automatically.',
  'targets.found': '{found} of {total} found',
  'targets.checkingEnvs': 'Checking environments…',
  'targets.checking': 'Checking…',
  'targets.refresh': 'Check again',
  'targets.capsAria': 'Supported extensions',
  'targets.detected': 'Detected',
  'targets.missing': 'Not found',
  'targets.program': 'Program',
  'targets.programWrapper': 'Program · openhop wrapper',
  'targets.programManual': 'Program · set manually',
  'targets.programMissing': 'Not found in PATH',
  'targets.configDir': 'Directory',
  'targets.skills': 'Skills',
  'targets.mcp': 'MCP',
  'targets.wrapperPath': 'openhop wrapper in PATH',
  'targets.plugins': 'Plugins',
  'targets.command': 'Command',
  'targets.more': 'All paths and detection method',
  'targets.howInstall': 'How to install',
  'targets.current': 'Install target',
  'targets.select': 'Make install target',
  'targets.docs': 'Documentation',
  'targets.manualMissing': 'Manually specified path not found: ',
  'targets.setManual': 'Set the path manually in Settings',
  'targets.detect.manual':
    'The executable path was set manually in Settings; the MCP file is dimmed if it has not been created yet.',
  'targets.detect.wrapperOnly':
    'Only the openhop wrapper was found in PATH, not the official opencode.exe. The real binary was not found — set its path manually in Settings.',
  'targets.detect.binaryWithWrapper':
    'Environment found by the real executable; the openhop wrapper in PATH is ignored. The MCP file is dimmed if it has not been created yet.',
  'targets.detect.binary':
    'Environment found by the executable in PATH. The MCP file is dimmed if it has not been created yet.',
  'targets.detect.config':
    'Executable not found in PATH — environment detected from configuration files. The MCP file is dimmed if it has not been created yet.',
  'targets.footnote':
    'Skillport installs extensions into the agent marked “Install target”. Each agent’s environment is detected automatically, and paths can be copied to open the directories manually.',
  'targets.loading': 'Checking installed environments…',
  'targets.loadError': 'Could not load the agent list. Click “Check again”.',
};
