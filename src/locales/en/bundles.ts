export const enBundles = {
  'page.bundles': 'Bundles',

  'bundles.eyebrow': 'Curated sets',
  'bundles.title': 'Extension bundles',
  'bundles.description':
    'Ready-made kits of skills, MCP servers, and plugins for common tasks. Install everything you need into the selected agent with one click.',
  'bundles.progress': '{done} of {total} installed',
  'bundles.installedAll': 'Bundle installed',
  'bundles.openAria': 'Open bundle “{name}”',
  'bundles.moreItems': 'and {count} more',
  'bundles.registerAria': 'Extension bundles',
  'bundles.empty': 'No bundles yet — they will appear after the catalog updates.',

  'bundle.eyebrow': 'Extension bundle',
  'bundle.itemsTitle': 'What’s inside',
  'bundle.itemsNote':
    'Items incompatible with {target} or requiring mandatory parameters will be skipped.',
  'bundle.compatNote':
    'Plugins in this bundle install into OpenCode only — other agents receive the compatible part.',
  'bundle.installAll': 'Install bundle',
  'bundle.installAllCount': 'Install ({count})',
  'bundle.installRemaining': 'Install remaining ({count})',
  'bundle.installing': 'Installing…',
  'bundle.installingItem': 'Installing “{name}”…',
  'bundle.item.install': 'Install',
  'bundle.item.retry': 'Retry',
  'bundle.item.done': 'Installed',
  'bundle.item.incompatible': 'Not compatible with {target}',
  'bundle.item.needsParams': 'Needs parameters — open the card',
  'bundle.item.missing': 'Not in catalog',
  'bundle.nothingToInstall':
    'All bundle extensions are already installed or unavailable for {target}.',
  'bundle.summary.done': 'Done: {done} of {total} installed.',
  'bundle.summary.partial': 'Installed {done} of {total}, failed: {failed}.',
  'bundle.summary.failed': 'Failed to install: {failed} of {total}.',
} as const;
