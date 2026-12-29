import type { ruApp } from '../ru/app';

export const zhApp: Record<keyof typeof ruApp, string> = {
  'toast.dismiss': '关闭通知',
  'toast.savePathError': '无法保存可执行文件路径。',
  'toast.uninstalled': '已从 {target} 移除“{name}”。',
  'toast.uninstallFailed': '无法移除“{name}”。',
  'toast.updateIncompatible': '“{name}”与 {target} 不兼容。',
  'toast.updateNeedsFields':
    '“{name}”包含 MCP 参数（密钥或变量）。请打开卡片，检查取值并点击“重新安装”。',
  'toast.updated': '“{name}”已在 {target} 中更新至 v{version}。',
  'toast.updateFailed': '无法更新“{name}”。',
  'toast.updateAllNothingParams':
    '没有可自动更新的项目：可用更新需要连接参数。请打开卡片并点击“重新安装”。',
  'toast.updateAllNothing': '暂无更新，已安装最新版本。',
  'toast.updateAll.updated': '已更新：{n}',
  'toast.updateAll.failedOneDetail': '“{name}”：{error}',
  'toast.updateAll.failed': '失败：{n}（{detail}）',
  'toast.updateAll.skipped': '已跳过：{n}（需要参数）',
  'toast.rollbackDone': '回滚完成。',
  'toast.catalogUpdated': '目录已更新：扩展 {n} 个，扩展包 {bundles} 个。',
  'toast.catalogUpToDate': '目录已是最新。',
  'toast.catalogUpdateFailed': '无法更新目录——正在使用已保存的版本。',
  'toast.catalogReset': '已恢复内置目录。',

  'hero.chip.skills': '技能',
  'hero.chip.servers': '服务器',
  'hero.chip.plugins': '插件',
};
