import type { ruDialog } from '../ru/dialog';

export const enDialog: Record<keyof typeof ruDialog, string> = {
  'dialog.stage.starting': 'Preparing…',
  'dialog.stage.download': 'Downloading repository from GitHub…',
  'dialog.stage.unpack': 'Unpacking archive…',
  'dialog.stage.mcp': 'Updating configuration…',
  'dialog.stage.plugin': 'Updating opencode.json…',
  'dialog.stage.skill': 'Writing skill…',

  'dialog.placement.skill': 'Skills folder → {slug}',
  'dialog.placement.skillFallback': 'skill',

  'dialog.field.required': 'Fill in the “{label}” field',
  'dialog.feedback.requiredFields':
    'Fill in the required fields — the server will not start without them.',
  'dialog.feedback.installedOne': '“{name}” was installed into {target}.',
  'dialog.feedback.installedMany.one': '“{name}” was installed into {n} agent: {list}.',
  'dialog.feedback.installedMany.few': '“{name}” was installed into {n} agents: {list}.',
  'dialog.feedback.installedMany.many': '“{name}” was installed into {n} agents: {list}.',
  'dialog.feedback.installedMany.other': '“{name}” was installed into {n} agents: {list}.',
  'dialog.feedback.partial': '“{name}” was installed into {okList}. Failed: {failedList}.',
  'dialog.feedback.failedEntry': '{target} — {error}',
  'dialog.feedback.uninstalled': '“{name}” was removed from {target}.',
  'dialog.feedback.noAgents': 'Select at least one agent to install into.',

  'dialog.foot.kindSkill': 'The skill will be copied into the agent’s skills folder',
  'dialog.foot.kindMcp': 'An entry will be added to the agent’s configuration',
  'dialog.foot.kindPlugin': 'The plugin will be added to opencode.json',
  'dialog.foot.noAgents': 'Select at least one agent to install into',
  'dialog.foot.installedIn': 'Installed in {name}',
  'dialog.foot.willInstallIn': 'Will be installed in {name}',
  'dialog.foot.willInstallInMany.one': 'Will be installed in {n} agent: {list}',
  'dialog.foot.willInstallInMany.few': 'Will be installed in {n} agents: {list}',
  'dialog.foot.willInstallInMany.many': 'Will be installed in {n} agents: {list}',
  'dialog.foot.willInstallInMany.other': 'Will be installed in {n} agents: {list}',

  'dialog.agents.count.one': 'agent',
  'dialog.agents.count.few': 'agents',
  'dialog.agents.count.many': 'agents',
  'dialog.agents.count.other': 'agents',
  'dialog.agents.selected.one': 'Selected: {n} agent',
  'dialog.agents.selected.few': 'Selected: {n} agents',
  'dialog.agents.selected.many': 'Selected: {n} agents',
  'dialog.agents.selected.other': 'Selected: {n} agents',

  'dialog.install.into': 'Install in {target}',
  'dialog.installing': 'Installing…',
  'dialog.selectAgent': 'Select an agent',
  'dialog.reinstall': 'Reinstall',
  'dialog.reinstallInto': 'Reinstall in {target}',
  'dialog.installIntoMany.one': 'Install in {n} agent',
  'dialog.installIntoMany.few': 'Install in {n} agents',
  'dialog.installIntoMany.many': 'Install in {n} agents',
  'dialog.installIntoMany.other': 'Install in {n} agents',
  'dialog.reinstallIntoMany.one': 'Reinstall in {n} agent',
  'dialog.reinstallIntoMany.few': 'Reinstall in {n} agents',
  'dialog.reinstallIntoMany.many': 'Reinstall in {n} agents',
  'dialog.reinstallIntoMany.other': 'Reinstall in {n} agents',

  'dialog.closeAria': 'Close extension window',
  'dialog.installedInHeading': 'Installed in {target}',
  'dialog.reveal': 'Show',
  'dialog.security.title': 'MCP servers and plugins execute code on your PC.',
  'dialog.security.verify': 'Verify the source.',
  'dialog.security.official': 'The source is marked as the author’s official repository.',
  'dialog.security.unofficial': 'The source is not marked as official.',
  'dialog.whatYouGet': 'What it can do',

  'dialog.incompatible.pluginTitle': 'The plugin works only with OpenCode.',
  'dialog.incompatible.onlyTitle': 'Works only with {list}.',
  'dialog.incompatible.pluginText':
    'Plugins are added to the plugins array in opencode.json, so it cannot be installed in {target}.',
  'dialog.incompatible.text': 'This extension cannot be installed in {target}.',
  'dialog.incompatible.switch': 'Switch to {target}',

  'dialog.targetMissing.title': '{target} was not detected on this computer.',
  'dialog.targetMissing.before': 'Skillport will still create the required folders and files in ',
  'dialog.targetMissing.after': ' — the agent will pick them up after installation.',

  'dialog.missingTools.title.one': '{tools} not found in PATH.',
  'dialog.missingTools.title.few': '{tools} not found in PATH.',
  'dialog.missingTools.title.many': '{tools} not found in PATH.',
  'dialog.missingTools.title.other': '{tools} not found in PATH.',
  'dialog.missingTools.text':
    'The configuration can still be written, but the server will not start until the tool appears on the system.',

  'dialog.fields.title': 'Connection parameters',
  'dialog.fields.uvxNote':
    'The server runs via uvx and works with any agent. The values below are stored only in the agent’s configuration.',
  'dialog.fields.optional': 'optional',
  'dialog.fields.hideValue': 'Hide value',
  'dialog.fields.showValue': 'Show value',
  'dialog.fields.hide': 'Hide',
  'dialog.fields.show': 'Show',

  'dialog.agents.title': 'Where to install',
  'dialog.agents.none': 'None selected',
  'dialog.agents.note':
    'Select one or more agents — Skillport will install the extension into each of them in turn.',
  'dialog.agents.groupAria': 'Agents to install into',
  'dialog.agents.optionFound': '{name}: environment found',
  'dialog.agents.optionMissing': '{name}: environment not found — files will be created anyway',
  'dialog.agents.optionUnsupported': 'Not supported',
  'dialog.agents.stateUnavailable': 'unavailable',
  'dialog.agents.stateInstalled': 'installed',
  'dialog.agents.envFound': 'Environment found',
  'dialog.agents.envMissing': 'Environment not found',
  'dialog.agents.queueHint': 'Installing in turn: {list}.',

  'dialog.where.title': 'What will change',
  'dialog.where.target': 'Target',
  'dialog.where.whereSkill': 'Location',
  'dialog.where.whereAdd': 'Destination',
  'dialog.where.run': 'Run command',
  'dialog.where.compat': 'Compatibility',
  'dialog.where.check': 'Verification',
  'dialog.where.verifyOfficial': 'Author’s official repository · not a security audit',
  'dialog.where.verifyUnofficial': 'Source is not marked as official',
  'dialog.where.repo': 'Repository',
  'dialog.where.commit': 'Commit',
  'dialog.where.package': 'Package',
  'dialog.where.updated': 'Updated',
  'dialog.where.license': 'License',
  'dialog.where.popularity': 'Popularity',
  'dialog.where.allAgents': 'All agents',

  'dialog.note.mcp':
    'The server runs via {runner}. Some agents (Claude Code, Codex, etc.) may ask you to confirm trust the first time they start the server.',
  'dialog.note.plugin.before':
    'OpenCode will install the npm package on next launch. Before editing the configuration, Skillport saves a backup copy ',
  'dialog.note.plugin.after': '.',
  'dialog.note.skill':
    'The skill files are copied into the selected agent’s skills folder. Skillport does not change anything outside that folder.',

  'dialog.requirements.title': 'Requirements',
  'dialog.requirements.extension': 'Extension',
  'dialog.requirements.runtime': 'Runtime',
  'dialog.requirements.installed': 'installed',
  'dialog.requirements.notInstalled': 'not installed',
  'dialog.requirements.open': 'Open card',
  'dialog.requirements.install': 'Install',
  'dialog.requirements.missingNote':
    'First install {list} into the current agent — the extension will not work without it.',

  'dialog.preview.title': 'Preview before installing',
  'dialog.preview.branch': 'SKILL.md · branch {ref}',
  'dialog.preview.copyConfig': 'Copy config',
  'dialog.preview.loadingAria': 'Loading SKILL.md from GitHub',
  'dialog.preview.fallbackWithError':
    'Could not load the original SKILL.md ({error}) — showing a draft generated from the catalog description.',
  'dialog.preview.fallback':
    'Could not load the original SKILL.md — showing a draft generated from the catalog description.',
  'dialog.preview.originalLink': 'Original SKILL.md on GitHub',
  'dialog.preview.configNote':
    'Configuration snippet for {target} with the entered parameters. On install, Skillport adds it to the existing file while keeping the other settings.',

  'dialog.matrix.title': 'Agents and installation',
  'dialog.matrix.note':
    'Key agents at a glance — see whether the extension works. Expand an agent to view its install snippet.',
  'dialog.matrix.badgesAria': 'Compatibility with key agents',
  'dialog.matrix.works': 'works',
  'dialog.matrix.notSupported': 'not supported',
  'dialog.matrix.worksTitle': '{name}: works',
  'dialog.matrix.currentBadge': 'target',
  'dialog.matrix.makeCurrent': 'Make the install target',
  'dialog.matrix.currentHint': 'Snippet for the current target',
  'dialog.matrix.cannotInstall': 'This extension cannot be installed in {name}.',

  'dialog.remove.removing': 'Removing…',
  'dialog.remove.armed': 'Click again to remove',
  'dialog.remove.label': 'Remove',
};
