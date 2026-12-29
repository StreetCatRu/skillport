import type { ruDialog } from '../ru/dialog';

export const zhDialog: Record<keyof typeof ruDialog, string> = {
  'dialog.stage.starting': '正在准备…',
  'dialog.stage.download': '正在从 GitHub 下载仓库…',
  'dialog.stage.unpack': '正在解压压缩包…',
  'dialog.stage.mcp': '正在更新配置…',
  'dialog.stage.plugin': '正在更新 opencode.json…',
  'dialog.stage.skill': '正在写入技能…',

  'dialog.placement.skill': '技能文件夹 → {slug}',
  'dialog.placement.skillFallback': '技能',

  'dialog.field.required': '请填写“{label}”字段',
  'dialog.feedback.requiredFields':
    '请填写必填字段——缺少这些字段，服务器将无法启动。',
  'dialog.feedback.installedOne': '“{name}”已安装到 {target}。',
  'dialog.feedback.installedMany.one': '“{name}”已安装到 {n} 个智能体：{list}。',
  'dialog.feedback.installedMany.few': '“{name}”已安装到 {n} 个智能体：{list}。',
  'dialog.feedback.installedMany.many': '“{name}”已安装到 {n} 个智能体：{list}。',
  'dialog.feedback.installedMany.other': '“{name}”已安装到 {n} 个智能体：{list}。',
  'dialog.feedback.partial': '“{name}”已安装到 {okList}。失败：{failedList}。',
  'dialog.feedback.failedEntry': '{target} — {error}',
  'dialog.feedback.uninstalled': '“{name}”已从 {target} 移除。',
  'dialog.feedback.noAgents': '请至少选择一个要安装到的智能体。',

  'dialog.foot.kindSkill': '该技能将复制到智能体的技能文件夹',
  'dialog.foot.kindMcp': '将在智能体配置中添加一条记录',
  'dialog.foot.kindPlugin': '该插件将添加到 opencode.json',
  'dialog.foot.noAgents': '请至少选择一个要安装到的智能体',
  'dialog.foot.installedIn': '已安装到 {name}',
  'dialog.foot.willInstallIn': '将安装到 {name}',
  'dialog.foot.willInstallInMany.one': '将安装到 {n} 个智能体：{list}',
  'dialog.foot.willInstallInMany.few': '将安装到 {n} 个智能体：{list}',
  'dialog.foot.willInstallInMany.many': '将安装到 {n} 个智能体：{list}',
  'dialog.foot.willInstallInMany.other': '将安装到 {n} 个智能体：{list}',

  'dialog.agents.count.one': '个智能体',
  'dialog.agents.count.few': '个智能体',
  'dialog.agents.count.many': '个智能体',
  'dialog.agents.count.other': '个智能体',
  'dialog.agents.selected.one': '已选择：{n} 个智能体',
  'dialog.agents.selected.few': '已选择：{n} 个智能体',
  'dialog.agents.selected.many': '已选择：{n} 个智能体',
  'dialog.agents.selected.other': '已选择：{n} 个智能体',

  'dialog.install.into': '安装到 {target}',
  'dialog.installing': '正在安装…',
  'dialog.selectAgent': '选择智能体',
  'dialog.reinstall': '重新安装',
  'dialog.reinstallInto': '重新安装到 {target}',
  'dialog.installIntoMany.one': '安装到 {n} 个智能体',
  'dialog.installIntoMany.few': '安装到 {n} 个智能体',
  'dialog.installIntoMany.many': '安装到 {n} 个智能体',
  'dialog.installIntoMany.other': '安装到 {n} 个智能体',
  'dialog.reinstallIntoMany.one': '重新安装到 {n} 个智能体',
  'dialog.reinstallIntoMany.few': '重新安装到 {n} 个智能体',
  'dialog.reinstallIntoMany.many': '重新安装到 {n} 个智能体',
  'dialog.reinstallIntoMany.other': '重新安装到 {n} 个智能体',

  'dialog.closeAria': '关闭扩展窗口',
  'dialog.installedInHeading': '已安装到 {target}',
  'dialog.reveal': '显示',
  'dialog.security.title': 'MCP 服务器和插件会在你的电脑上执行代码。',
  'dialog.security.verify': '请核实来源。',
  'dialog.security.official': '该来源已标记为作者的官方仓库。',
  'dialog.security.unofficial': '该来源未标记为官方。',
  'dialog.whatYouGet': '它能做什么',

  'dialog.incompatible.pluginTitle': '该插件仅支持 OpenCode。',
  'dialog.incompatible.onlyTitle': '仅支持 {list}。',
  'dialog.incompatible.pluginText':
    '插件会添加到 opencode.json 的 plugins 数组中，因此无法安装到 {target}。',
  'dialog.incompatible.text': '此扩展无法安装到 {target}。',
  'dialog.incompatible.switch': '切换到 {target}',

  'dialog.targetMissing.title': '此电脑上未检测到 {target}。',
  'dialog.targetMissing.before': 'Skillport 仍会在以下位置创建所需的文件夹和文件：',
  'dialog.targetMissing.after': '——安装后智能体会自动识别它们。',

  'dialog.missingTools.title.one': '在 PATH 中未找到 {tools}。',
  'dialog.missingTools.title.few': '在 PATH 中未找到 {tools}。',
  'dialog.missingTools.title.many': '在 PATH 中未找到 {tools}。',
  'dialog.missingTools.title.other': '在 PATH 中未找到 {tools}。',
  'dialog.missingTools.text':
    '配置仍可写入，但在系统中出现该工具之前，服务器不会启动。',

  'dialog.fields.title': '连接参数',
  'dialog.fields.uvxNote':
    '该服务器通过 uvx 运行，适用于任何智能体。以下值仅保存在智能体的配置中。',
  'dialog.fields.optional': '可选',
  'dialog.fields.hideValue': '隐藏值',
  'dialog.fields.showValue': '显示值',
  'dialog.fields.hide': '隐藏',
  'dialog.fields.show': '显示',

  'dialog.agents.title': '安装位置',
  'dialog.agents.none': '未选择',
  'dialog.agents.note':
    '选择一个或多个智能体——Skillport 会依次将扩展安装到每个智能体中。',
  'dialog.agents.groupAria': '要安装到的智能体',
  'dialog.agents.optionFound': '{name}：已找到环境',
  'dialog.agents.optionMissing': '{name}：未找到环境——仍会创建文件',
  'dialog.agents.optionUnsupported': '不支持',
  'dialog.agents.stateUnavailable': '不可用',
  'dialog.agents.stateInstalled': '已安装',
  'dialog.agents.envFound': '已找到环境',
  'dialog.agents.envMissing': '未找到环境',
  'dialog.agents.queueHint': '将依次安装到：{list}。',

  'dialog.where.title': '将有哪些变化',
  'dialog.where.target': '目标',
  'dialog.where.whereSkill': '位置',
  'dialog.where.whereAdd': '目标位置',
  'dialog.where.run': '运行命令',
  'dialog.where.compat': '兼容性',
  'dialog.where.check': '验证',
  'dialog.where.verifyOfficial': '作者官方仓库 · 非安全审计',
  'dialog.where.verifyUnofficial': '来源未标记为官方',
  'dialog.where.repo': '仓库',
  'dialog.where.commit': '提交',
  'dialog.where.package': '包',
  'dialog.where.updated': '更新时间',
  'dialog.where.license': '许可证',
  'dialog.where.popularity': '热度',
  'dialog.where.allAgents': '所有智能体',

  'dialog.note.mcp':
    '该服务器通过 {runner} 运行。部分智能体（Claude Code、Codex 等）在首次启动服务器时可能会要求你确认信任。',
  'dialog.note.plugin.before':
    'OpenCode 会在下次启动时安装该 npm 包。修改配置之前，Skillport 会保存一份备份：',
  'dialog.note.plugin.after': '。',
  'dialog.note.skill':
    '技能文件会复制到所选智能体的技能文件夹中。Skillport 不会更改该文件夹之外的任何内容。',

  'dialog.requirements.title': '所需组件',
  'dialog.requirements.extension': '扩展',
  'dialog.requirements.runtime': '运行时',
  'dialog.requirements.installed': '已安装',
  'dialog.requirements.notInstalled': '未安装',
  'dialog.requirements.open': '打开卡片',
  'dialog.requirements.install': '安装',
  'dialog.requirements.missingNote':
    '请先将 {list} 安装到当前智能体——没有它，扩展将无法运行。',

  'dialog.preview.title': '安装前预览',
  'dialog.preview.branch': 'SKILL.md · 分支 {ref}',
  'dialog.preview.copyConfig': '复制配置',
  'dialog.preview.loadingAria': '正在从 GitHub 加载 SKILL.md',
  'dialog.preview.fallbackWithError':
    '无法加载原始 SKILL.md（{error}）——当前显示的是根据目录描述生成的草稿。',
  'dialog.preview.fallback':
    '无法加载原始 SKILL.md——当前显示的是根据目录描述生成的草稿。',
  'dialog.preview.originalLink': 'GitHub 上的原始 SKILL.md',
  'dialog.preview.configNote':
    '{target} 的配置片段，已填入所输入的参数。安装时，Skillport 会将其添加到现有文件中，并保留其他设置。',

  'dialog.matrix.title': '智能体与安装',
  'dialog.matrix.note':
    '主要智能体一览——快速了解扩展是否可用。展开智能体即可查看其安装代码片段。',
  'dialog.matrix.badgesAria': '与主要智能体的兼容性',
  'dialog.matrix.works': '可用',
  'dialog.matrix.notSupported': '不支持',
  'dialog.matrix.worksTitle': '{name}：可用',
  'dialog.matrix.currentBadge': '目标',
  'dialog.matrix.makeCurrent': '设为安装目标',
  'dialog.matrix.currentHint': '当前目标的代码片段',
  'dialog.matrix.cannotInstall': '此扩展无法安装到 {name}。',

  'dialog.remove.removing': '正在移除…',
  'dialog.remove.armed': '再次点击即可移除',
  'dialog.remove.label': '移除',
};
