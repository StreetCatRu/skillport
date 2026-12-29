import type { ruSettings } from '../ru/settings';

export const enSettings: Record<keyof typeof ruSettings, string> = {
  'settings.eyebrow': 'Preferences',
  'settings.description':
    'Appearance, language, start page, installation tools and details about the target AI agent’s environment. Everything is saved automatically.',
  'settings.autosave': 'Autosave',

  'settings.appearance.title': 'Appearance',
  'settings.appearance.subtitle': 'Interface theme and animations',
  'settings.theme.aria': 'Interface theme',
  'settings.theme.dark': 'Dark',
  'settings.theme.light': 'Light',
  'settings.theme.system': 'System',
  'settings.language.title': 'Interface language',
  'settings.language.subtitle': 'Language of menus, hints and the extension catalog',
  'settings.language.aria': 'Interface language',
  'settings.language.hint':
    'Applied immediately and saved with your preferences — no app restart needed.',
  'settings.animations.title': 'Interface animations',
  'settings.animations.desc': 'Smooth transitions, floating cards and highlights.',

  'settings.start.title': 'Startup',
  'settings.start.subtitle': 'What to open when Skillport starts',
  'settings.startPage.title': 'Start page',
  'settings.startPage.desc': 'Applied on the next app launch.',

  'settings.tools.title': 'Tools',
  'settings.tools.subtitle': 'Needed to download skills and run MCP servers',
  'settings.tools.found': 'found',
  'settings.tools.missing': 'not found',
  'settings.tools.checking': 'Checking…',
  'settings.tools.check': 'Check tools',
  'settings.tools.checkedAt': 'Checked at {time}',

  'settings.target.title': 'Target agent',
  'settings.target.subtitle': 'The environment Skillport will install extensions into',
  'settings.target.pending': 'Checking environment…',
  'settings.target.checkedAt': 'Checked at {time}',
  'settings.target.binaryWrapper': 'Executable · openhop wrapper',
  'settings.target.binaryManual': 'Executable · set manually',
  'settings.target.binary': 'Executable',
  'settings.target.wrapperHint':
    'This is the openhop wrapper, not the official opencode.exe. The real binary was not found in PATH — set its path manually below if needed.',
  'settings.target.wrapperPath': 'openhop wrapper in PATH (not used)',
  'settings.target.binaryNotInPath':
    'Not found in PATH — environment detected from configuration',
  'settings.target.skills': 'Skills',
  'settings.target.mcpConfig': 'MCP configuration',
  'settings.target.mcpNotCreated': 'File not created yet · {path}',
  'settings.target.notFound':
    '{name}: environment not found. Install the agent, choose another one, or set the executable path manually below, then click “Check again”.',
  'settings.target.manualMissing': 'Manually specified path not found: ',

  'settings.manual.title': 'Manual executable path',
  'settings.manual.used': 'In use',
  'settings.manual.hint':
    'If the agent is installed in a non-standard location or the PATH command points to a wrapper, enter the full path to the executable. The path is saved immediately and triggers a re-check of the environment.',
  'settings.manual.placeholderOther': 'Full path to the {target} executable',
  'settings.manual.aria': 'Executable path for {target}',
  'settings.manual.saving': 'Saving…',
  'settings.manual.set': 'Set path',
  'settings.manual.reset': 'Reset',
  'settings.manual.notFound': 'File not found: {path}. Check the path and try again.',

  'settings.callout.strong': 'Careful with your configuration.',
  'settings.callout.text':
    ' Before changing an existing file, Skillport saves a backup with the .skillport-backup suffix. Skills are copied only into the selected agent’s skills folder.',

  'settings.target.checking': 'Checking…',
  'settings.target.recheck': 'Check again',
  'settings.target.allAgents': 'All agents',

  'settings.catalog.title': 'Updatable catalog',
  'settings.catalog.subtitle': 'New extensions and bundles arrive without updating the app',
  'settings.catalog.source.bundled': 'Built-in catalog',
  'settings.catalog.source.remote': 'Updated {date}',
  'settings.catalog.items': 'Extensions',
  'settings.catalog.bundles': 'Bundles',
  'settings.catalog.check': 'Check for updates',
  'settings.catalog.checking': 'Checking…',
  'settings.catalog.reset': 'Restore built-in',
  'settings.catalog.disabled': 'Updates are disabled in this build',
  'settings.catalog.url': 'Source',
  'settings.catalog.checkedAt': 'Checked at {time}',
  'settings.catalog.note':
    'Skillport checks for catalog updates at startup and keeps the latest snapshot locally. If the network is unavailable, the built-in catalog or the last successful snapshot is used.',

  'settings.about.title': 'About',
  'settings.about.subtitle': 'Version, runtime and data',
  'settings.about.version': 'Version',
  'settings.about.installWorks': 'Installation works',
  'settings.about.env': 'Runtime',
  'settings.about.dataFolder': 'Data folder',
  'settings.about.copyDataAria': 'Copy the data folder path',
  'settings.about.copyPathTitle': 'Copy path',
  'settings.about.open': 'Open',
  'settings.about.resetArmed': 'Click again to reset',
  'settings.about.reset': 'Reset settings',
  'settings.about.folderError': 'Could not open the folder',
  'settings.about.autosaveNote': 'Changes are saved automatically',
};
