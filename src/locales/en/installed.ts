import type { ruInstalled } from '../ru/installed';

export const enInstalled: Record<keyof typeof ruInstalled, string> = {
  'installed.title': 'Installed extensions',
  'installed.description':
    'Skills, MCP servers and plugins that Skillport has installed into your agents. Here you can update them to the catalog version, verify integrity, roll back an operation from history, open the folder with files, or remove them.',
  'installed.meta.count.one': 'Installed: {n} extension',
  'installed.meta.count.few': 'Installed: {n} extensions',
  'installed.meta.count.many': 'Installed: {n} extensions',
  'installed.meta.count.other': 'Installed: {n} extensions',
  'installed.meta.updates.one': '{n} update available',
  'installed.meta.updates.few': '{n} updates available',
  'installed.meta.updates.many': '{n} updates available',
  'installed.meta.updates.other': '{n} updates available',
  'installed.meta.updatesTitle':
    'Extensions that have a newer version in the catalog than the installed one',

  'installed.toolbar.aria': 'Actions with installed extensions',
  'installed.updateAll': 'Update all',
  'installed.updateAllCount': 'Update all ({n})',
  'installed.updatingProgress': 'Updating… {done} of {total}',
  'installed.updateAllTitle':
    'Update all extensions that have a newer version in the catalog',
  'installed.updateAllTitleNone': 'All installed extensions are up to date',
  'installed.diagnose.titleAttr':
    'Verify that skill files and agent configuration entries are in place',
  'installed.diagnose.checking': 'Checking…',
  'installed.diagnose.check': 'Check installed',
  'installed.diagnose.recheck': 'Check again',

  'installed.diag.title': 'Installed extensions diagnostics',
  'installed.diag.checkedAt': 'Checked {time}',
  'installed.diag.checkedAtCount': 'Checked {time} · extensions: {count}',
  'installed.diag.hide': 'Hide diagnostics',
  'installed.diag.hideShort': 'Hide',
  'installed.diag.ok': 'OK: {n}',
  'installed.diag.warning': 'Warnings: {n}',
  'installed.diag.error': 'Problems: {n}',
  'installed.diag.openCardTitle': 'Open extension card',
  'installed.diag.card': 'Card',
  'installed.diag.allOk':
    'All installed extensions are in place: skill folders and agent configuration entries were found.',
  'installed.diag.empty': 'No installed extensions — nothing to check.',
  'installed.diag.okSummary': 'Checked with no issues: {n}',
  'installed.diag.backupsTitle': 'Backups next to agent files',
  'installed.diag.backupsNote':
    'Saved by the installer before changing a configuration or a skill folder. You can roll back the operations themselves in the “History & rollback” section below.',
  'installed.diag.backupConfig': 'Configuration',
  'installed.diag.backupSkill': 'Skill',

  'installed.group.aria': 'Installed in {name}',
  'installed.group.count.one': '{n} extension',
  'installed.group.count.few': '{n} extensions',
  'installed.group.count.many': '{n} extensions',
  'installed.group.count.other': '{n} extensions',

  'installed.card.openCardTitle': 'Open extension card',
  'installed.card.updateAvailable': 'Version {version} is available',
  'installed.card.hasUpdate': 'Update available',
  'installed.card.installedAt': 'Installed {time}',
  'installed.card.openFolderTitle': 'Open the folder with extension files',
  'installed.card.openFolder': 'Open folder',
  'installed.card.updateUnavailable':
    'The extension is not in the catalog — update unavailable',
  'installed.card.updateTo': 'Update to v{version}',
  'installed.card.upToDate': 'The latest version v{version} is installed',
  'installed.card.updating': 'Updating…',
  'installed.card.update': 'Update',
  'installed.card.removing': 'Removing…',
  'installed.card.removeArmed': 'Click again',
  'installed.card.remove': 'Remove',

  'installed.empty.title': 'Nothing installed yet',
  'installed.empty.text':
    'Open the catalog, pick a skill, MCP server or plugin and install it into the selected agent — installed items will appear here with paths and remove buttons.',
  'installed.empty.goCatalog': 'Go to the catalog',
  'installed.empty.pill': 'One-click installation works',

  'installed.history.title': 'History & rollback',
  'installed.history.description':
    'Before installing, updating or removing, Skillport saves a snapshot of the configuration or skill folder. Rollback restores the file and the list entry to their state before the operation; you can undo the latest change to a specific file.',
  'installed.history.action.install': 'Install',
  'installed.history.action.update': 'Update',
  'installed.history.action.reinstall': 'Reinstall',
  'installed.history.action.uninstall': 'Removal',
  'installed.history.action.rollback': 'Rollback',
  'installed.history.rollbackOf': 'undoes the operation from {time}',
  'installed.history.error': 'error: {error}',
  'installed.history.failed': 'failed',
  'installed.history.rollbackTitle':
    'Restore the file and entry to their state before this operation',
  'installed.history.rollbackUnavailable': 'Rollback unavailable',
  'installed.history.rollingBack': 'Rolling back…',
  'installed.history.rollbackArmed': 'Click again',
  'installed.history.rollback': 'Roll back',
  'installed.history.collapse': 'Collapse history',
  'installed.history.showAll': 'Show all operations ({n})',

  'installed.steps.title': 'How it works',
  'installed.steps.subtitle': 'Skillport changes only what the selected agent needs.',
  'installed.steps.skills.title': 'Skills',
  'installed.steps.skills.text':
    'Copied into the agent’s skills folder — for example, ~/.config/opencode/skills/<name>/ or ~/.claude/skills/<name>/ together with SKILL.md and supporting files.',
  'installed.steps.mcp.title': 'MCP servers',
  'installed.steps.mcp.text':
    'Written into the agent’s configuration: opencode.json, ~/.claude.json, ~/.codex/config.toml, ~/.cursor/mcp.json and others — and run via npx or uvx.',
  'installed.steps.care.title': 'Careful changes',
  'installed.steps.care.text':
    'Before editing an existing configuration file, a .skillport-backup copy is saved next to it, and plugins are added to opencode.json → plugins.',
};
