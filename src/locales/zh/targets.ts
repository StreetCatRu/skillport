import type { ruTargets } from '../ru/targets';

export const zhTargets: Record<keyof typeof ruTargets, string> = {
  'targets.eyebrow': '集成',
  'targets.description':
    '选择 Skillport 要将技能、MCP 服务器和插件安装到的 AI 智能体。每个智能体的环境都会自动检测。',
  'targets.found': '已找到 {found} 个，共 {total} 个',
  'targets.checkingEnvs': '正在检查环境…',
  'targets.checking': '正在检查…',
  'targets.refresh': '重新检查',
  'targets.capsAria': '支持的扩展',
  'targets.detected': '已检测到',
  'targets.missing': '未找到',
  'targets.program': '程序',
  'targets.programWrapper': '程序 · openhop 包装器',
  'targets.programManual': '程序 · 手动指定',
  'targets.programMissing': '在 PATH 中未找到',
  'targets.configDir': '配置目录',
  'targets.skills': '技能',
  'targets.mcp': 'MCP',
  'targets.wrapperPath': 'PATH 中的 openhop 包装器',
  'targets.plugins': '插件',
  'targets.command': '命令',
  'targets.more': '所有路径与检测方式',
  'targets.howInstall': '安装方法',
  'targets.current': '安装目标',
  'targets.select': '设为安装目标',
  'targets.docs': '文档',
  'targets.manualMissing': '找不到手动指定的路径：',
  'targets.setManual': '在设置中手动指定路径',
  'targets.detect.manual':
    '可执行文件路径已在设置中手动指定；若 MCP 文件尚未创建，则会以灰色显示。',
  'targets.detect.wrapperOnly':
    '在 PATH 中只找到 openhop 包装器，而非官方 opencode.exe。未找到真正的可执行文件——请在设置中手动指定其路径。',
  'targets.detect.binaryWithWrapper':
    '已通过真实的可执行文件检测到环境；PATH 中的 openhop 包装器已被忽略。若 MCP 文件尚未创建，则会以灰色显示。',
  'targets.detect.binary':
    '已通过 PATH 中的可执行文件检测到环境。若 MCP 文件尚未创建，则会以灰色显示。',
  'targets.detect.config':
    '在 PATH 中未找到可执行文件——已根据配置文件检测到环境。若 MCP 文件尚未创建，则会以灰色显示。',
  'targets.footnote':
    'Skillport 会将扩展安装到标记为“安装目标”的智能体。每个智能体的环境都会自动检测，路径可复制，以便手动打开相应目录。',
  'targets.loading': '正在检查已安装的环境…',
  'targets.loadError': '无法加载智能体列表。请点击“重新检查”。',
};
