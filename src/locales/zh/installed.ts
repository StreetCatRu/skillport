import type { ruInstalled } from '../ru/installed';

export const zhInstalled: Record<keyof typeof ruInstalled, string> = {
  'installed.title': '已安装的扩展',
  'installed.description':
    'Skillport 已安装到你的智能体中的技能、MCP 服务器和插件。在这里可以将它们更新到目录中的版本、验证完整性、从历史记录中回滚操作、打开文件所在文件夹，或将其移除。',
  'installed.meta.count.one': '已安装：{n} 个扩展',
  'installed.meta.count.few': '已安装：{n} 个扩展',
  'installed.meta.count.many': '已安装：{n} 个扩展',
  'installed.meta.count.other': '已安装：{n} 个扩展',
  'installed.meta.updates.one': '{n} 个可用更新',
  'installed.meta.updates.few': '{n} 个可用更新',
  'installed.meta.updates.many': '{n} 个可用更新',
  'installed.meta.updates.other': '{n} 个可用更新',
  'installed.meta.updatesTitle':
    '目录中存在比已安装版本更新的扩展',

  'installed.toolbar.aria': '针对已安装扩展的操作',
  'installed.updateAll': '全部更新',
  'installed.updateAllCount': '全部更新（{n}）',
  'installed.updatingProgress': '正在更新… {done}/{total}',
  'installed.updateAllTitle':
    '更新目录中有新版本的所有扩展',
  'installed.updateAllTitleNone': '所有已安装的扩展均为最新版本',
  'installed.diagnose.titleAttr':
    '检查技能文件和智能体配置条目是否存在',
  'installed.diagnose.checking': '正在检查…',
  'installed.diagnose.check': '检查已安装项',
  'installed.diagnose.recheck': '重新检查',

  'installed.diag.title': '已安装扩展诊断',
  'installed.diag.checkedAt': '检查于 {time}',
  'installed.diag.checkedAtCount': '检查于 {time} · 扩展：{count}',
  'installed.diag.hide': '隐藏诊断',
  'installed.diag.hideShort': '隐藏',
  'installed.diag.ok': '正常：{n}',
  'installed.diag.warning': '警告：{n}',
  'installed.diag.error': '问题：{n}',
  'installed.diag.openCardTitle': '打开扩展卡片',
  'installed.diag.card': '卡片',
  'installed.diag.allOk':
    '所有已安装的扩展均正常：已找到技能文件夹和智能体配置条目。',
  'installed.diag.empty': '没有已安装的扩展，无需检查。',
  'installed.diag.okSummary': '已检查且无问题：{n}',
  'installed.diag.backupsTitle': '智能体文件旁的备份',
  'installed.diag.backupsNote':
    '由安装器在修改配置或技能文件夹之前保存。可在下方“历史记录与回滚”部分回滚操作本身。',
  'installed.diag.backupConfig': '配置',
  'installed.diag.backupSkill': '技能',

  'installed.group.aria': '已安装到 {name}',
  'installed.group.count.one': '{n} 个扩展',
  'installed.group.count.few': '{n} 个扩展',
  'installed.group.count.many': '{n} 个扩展',
  'installed.group.count.other': '{n} 个扩展',

  'installed.card.openCardTitle': '打开扩展卡片',
  'installed.card.updateAvailable': '有可用版本 {version}',
  'installed.card.hasUpdate': '有可用更新',
  'installed.card.installedAt': '安装于 {time}',
  'installed.card.openFolderTitle': '打开扩展文件所在文件夹',
  'installed.card.openFolder': '打开文件夹',
  'installed.card.updateUnavailable':
    '该扩展不在目录中，无法更新',
  'installed.card.updateTo': '更新到 v{version}',
  'installed.card.upToDate': '已安装最新版本 v{version}',
  'installed.card.updating': '正在更新…',
  'installed.card.update': '更新',
  'installed.card.removing': '正在移除…',
  'installed.card.removeArmed': '再次点击',
  'installed.card.remove': '移除',

  'installed.empty.title': '尚未安装任何内容',
  'installed.empty.text':
    '打开目录，选择一项技能、MCP 服务器或插件，并将其安装到所选智能体——已安装的项目会连同路径和移除按钮显示在这里。',
  'installed.empty.goCatalog': '前往目录',
  'installed.empty.pill': '一键安装即刻可用',

  'installed.history.title': '历史记录与回滚',
  'installed.history.description':
    '在安装、更新或移除之前，Skillport 会保存配置或技能文件夹的快照。回滚会将文件和列表条目恢复到操作之前的状态；你可以撤销对某个文件的最新更改。',
  'installed.history.action.install': '安装',
  'installed.history.action.update': '更新',
  'installed.history.action.reinstall': '重新安装',
  'installed.history.action.uninstall': '移除',
  'installed.history.action.rollback': '回滚',
  'installed.history.rollbackOf': '撤销 {time} 的操作',
  'installed.history.error': '错误：{error}',
  'installed.history.failed': '失败',
  'installed.history.rollbackTitle':
    '将文件和条目恢复到此次操作之前的状态',
  'installed.history.rollbackUnavailable': '无法回滚',
  'installed.history.rollingBack': '正在回滚…',
  'installed.history.rollbackArmed': '再次点击',
  'installed.history.rollback': '回滚',
  'installed.history.collapse': '收起历史记录',
  'installed.history.showAll': '显示全部操作（{n}）',

  'installed.steps.title': '工作原理',
  'installed.steps.subtitle': 'Skillport 只更改所选智能体所需的内容。',
  'installed.steps.skills.title': '技能',
  'installed.steps.skills.text':
    '复制到智能体的技能文件夹中，例如 ~/.config/opencode/skills/<name>/ 或 ~/.claude/skills/<name>/，包含 SKILL.md 及辅助文件。',
  'installed.steps.mcp.title': 'MCP 服务器',
  'installed.steps.mcp.text':
    '写入智能体配置：opencode.json、~/.claude.json、~/.codex/config.toml、~/.cursor/mcp.json 等，并通过 npx 或 uvx 运行。',
  'installed.steps.care.title': '谨慎更改',
  'installed.steps.care.text':
    '编辑现有配置文件之前，会在其旁边保存一份 .skillport-backup 副本；插件则会添加到 opencode.json → plugins。',
};
