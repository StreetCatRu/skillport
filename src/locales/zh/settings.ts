import type { ruSettings } from '../ru/settings';

export const zhSettings: Record<keyof typeof ruSettings, string> = {
  'settings.eyebrow': '偏好设置',
  'settings.description':
    '外观、语言、启动页、安装工具，以及目标 AI 智能体环境详情。所有内容都会自动保存。',
  'settings.autosave': '自动保存',

  'settings.appearance.title': '外观',
  'settings.appearance.subtitle': '界面主题与动画',
  'settings.theme.aria': '界面主题',
  'settings.theme.dark': '深色',
  'settings.theme.light': '浅色',
  'settings.theme.system': '跟随系统',
  'settings.language.title': '界面语言',
  'settings.language.subtitle': '菜单、提示和扩展目录所使用的语言',
  'settings.language.aria': '界面语言',
  'settings.language.hint':
    '立即生效并随偏好设置一并保存，无需重启应用。',
  'settings.animations.title': '界面动画',
  'settings.animations.desc': '平滑过渡、悬浮卡片与高亮效果。',

  'settings.start.title': '启动',
  'settings.start.subtitle': 'Skillport 启动时打开的内容',
  'settings.startPage.title': '启动页',
  'settings.startPage.desc': '将在下次启动应用时生效。',

  'settings.tools.title': '工具',
  'settings.tools.subtitle': '下载技能和运行 MCP 服务器所需',
  'settings.tools.found': '已找到',
  'settings.tools.missing': '未找到',
  'settings.tools.checking': '正在检查…',
  'settings.tools.check': '检查工具',
  'settings.tools.checkedAt': '检查时间：{time}',

  'settings.target.title': '目标智能体',
  'settings.target.subtitle': 'Skillport 将扩展安装到的环境',
  'settings.target.pending': '正在检查环境…',
  'settings.target.checkedAt': '检查时间：{time}',
  'settings.target.binaryWrapper': '可执行文件 · openhop 包装器',
  'settings.target.binaryManual': '可执行文件 · 手动指定',
  'settings.target.binary': '可执行文件',
  'settings.target.wrapperHint':
    '这是 openhop 包装器，并非官方 opencode.exe。在 PATH 中未找到真正的可执行文件——如有需要，请在下方手动指定其路径。',
  'settings.target.wrapperPath': 'PATH 中的 openhop 包装器（未使用）',
  'settings.target.binaryNotInPath':
    '在 PATH 中未找到——已根据配置检测到环境',
  'settings.target.skills': '技能',
  'settings.target.mcpConfig': 'MCP 配置',
  'settings.target.mcpNotCreated': '文件尚未创建 · {path}',
  'settings.target.notFound':
    '{name}：未找到环境。请安装该智能体、选择其他智能体，或在下方手动指定可执行文件路径，然后点击“重新检查”。',
  'settings.target.manualMissing': '找不到手动指定的路径：',

  'settings.manual.title': '手动指定可执行文件路径',
  'settings.manual.used': '正在使用',
  'settings.manual.hint':
    '如果智能体安装在非标准位置，或 PATH 中的命令指向包装器，请输入可执行文件的完整路径。路径会立即保存，并触发重新检查环境。',
  'settings.manual.placeholderOther': '{target} 可执行文件的完整路径',
  'settings.manual.aria': '{target} 的可执行文件路径',
  'settings.manual.saving': '正在保存…',
  'settings.manual.set': '设置路径',
  'settings.manual.reset': '重置',
  'settings.manual.notFound': '未找到文件：{path}。请检查路径后重试。',

  'settings.callout.strong': '请谨慎对待你的配置。',
  'settings.callout.text':
    ' 在修改现有文件之前，Skillport 会保存一份带有 .skillport-backup 后缀的备份。技能只会复制到所选智能体的技能文件夹中。',

  'settings.target.checking': '正在检查…',
  'settings.target.recheck': '重新检查',
  'settings.target.allAgents': '所有智能体',

  'settings.catalog.title': '可更新目录',
  'settings.catalog.subtitle': '无需更新应用即可获取新扩展和扩展包',
  'settings.catalog.source.bundled': '内置目录',
  'settings.catalog.source.remote': '已更新于 {date}',
  'settings.catalog.items': '扩展',
  'settings.catalog.bundles': '扩展包',
  'settings.catalog.check': '检查更新',
  'settings.catalog.checking': '检查中…',
  'settings.catalog.reset': '恢复内置目录',
  'settings.catalog.disabled': '此版本已禁用目录更新',
  'settings.catalog.url': '来源',
  'settings.catalog.checkedAt': '检查于 {time}',
  'settings.catalog.note':
    'Skillport 在启动时检查目录更新，并在本地保存最新快照。如果网络不可用，将使用内置目录或上次成功保存的快照。',

  'settings.about.title': '关于',
  'settings.about.subtitle': '版本、运行时与数据',
  'settings.about.version': '版本',
  'settings.about.installWorks': '安装功能正常',
  'settings.about.env': '运行时',
  'settings.about.dataFolder': '数据文件夹',
  'settings.about.copyDataAria': '复制数据文件夹路径',
  'settings.about.copyPathTitle': '复制路径',
  'settings.about.open': '打开',
  'settings.about.resetArmed': '再次点击以重置',
  'settings.about.reset': '重置设置',
  'settings.about.folderError': '无法打开文件夹',
  'settings.about.autosaveNote': '更改会自动保存',
};
