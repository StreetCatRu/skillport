import type { ruApp } from '../ru/app';

export const enApp: Record<keyof typeof ruApp, string> = {
  'toast.dismiss': 'Dismiss notification',
  'toast.savePathError': 'Could not save the executable path.',
  'toast.uninstalled': '“{name}” was removed from {target}.',
  'toast.uninstallFailed': 'Could not remove “{name}”.',
  'toast.updateIncompatible': '“{name}” is incompatible with {target}.',
  'toast.updateNeedsFields':
    '“{name}” has MCP parameters (keys or variables). Open the card, check the values and click “Reinstall”.',
  'toast.updated': '“{name}” was updated to v{version} in {target}.',
  'toast.updateFailed': 'Could not update “{name}”.',
  'toast.updateAllNothingParams':
    'Nothing to update automatically: the available updates require connection parameters. Open the card and click “Reinstall”.',
  'toast.updateAllNothing': 'No updates — the latest versions are installed.',
  'toast.updateAll.updated': 'Updated: {n}',
  'toast.updateAll.failedOneDetail': '“{name}”: {error}',
  'toast.updateAll.failed': 'failed: {n} ({detail})',
  'toast.updateAll.skipped': 'skipped: {n} — parameters required',
  'toast.rollbackDone': 'Rollback completed.',
  'toast.catalogUpdated': 'Catalog updated: {n} extensions, {bundles} bundles.',
  'toast.catalogUpToDate': 'The catalog is already up to date.',
  'toast.catalogUpdateFailed':
    'Could not update the catalog — the saved version is still in use.',
  'toast.catalogReset': 'Built-in catalog restored.',

  'hero.chip.skills': 'skills',
  'hero.chip.servers': 'servers',
  'hero.chip.plugins': 'plugins',
};
