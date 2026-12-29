import type { ruCatalog } from '../ru/catalog';

export const zhCatalog: Record<keyof typeof ruCatalog, string> = {
  'catalog.title': 'AI 智能体扩展',
  'catalog.description':
    '技能、MCP 服务器和插件，让你的智能体获得新能力。安装到所选智能体——{target}。',
  'catalog.installedOf': '{target} 中已安装 {count} 个',
  'catalog.installedInTitle': '{target} 中已安装：{count}',
  'catalog.installedChip.zero': '{target}：可安装',
  'catalog.installedChip.one': '{target}：已安装 {count} 个',
  'catalog.installedChip.few': '{target}：已安装 {count} 个',
  'catalog.installedChip.many': '{target}：已安装 {count} 个',
  'catalog.installedChip.other': '{target}：已安装 {count} 个',
  'catalog.propose': '推荐扩展',
  'catalog.proposeTitle': '添加到目录',
  'catalog.searchAria': '搜索目录',
  'catalog.searchPlaceholder': '搜索：名称、作者、标签、包…',
  'catalog.filterKindAria': '按扩展类型筛选',
  'catalog.filterCategoryAria': '按分类筛选',
  'catalog.found.one': '找到 {n} 个扩展',
  'catalog.found.few': '找到 {n} 个扩展',
  'catalog.found.many': '找到 {n} 个扩展',
  'catalog.found.other': '找到 {n} 个扩展',
  'catalog.total.one': '共 {n} 个扩展',
  'catalog.total.few': '共 {n} 个扩展',
  'catalog.total.many': '共 {n} 个扩展',
  'catalog.total.other': '共 {n} 个扩展',
  'catalog.reset': '重置',
  'catalog.emptyTitle': '目录为空',
  'catalog.emptyText': '扩展尚未加载。请尝试重启应用。',
  'catalog.emptyFilteredTitle': '未找到结果',
  'catalog.emptyFilteredQuery':
    '没有与“{query}”匹配的结果。请尝试其他关键词或重置筛选条件。',
  'catalog.emptyFilteredFilters':
    '当前筛选条件没有匹配结果。重置筛选即可查看完整目录。',
  'catalog.footnote':
    '当前显示 {target} 的扩展。可在左侧菜单或“智能体”页面切换智能体。MCP 服务器需要 npx 或 uvx——若缺少相应工具，Skillport 会发出提醒。MCP 服务器和插件会在你的电脑上执行代码——请核实来源。',

  'card.restrict.opencodeOnly': '仅限 OpenCode',
  'card.restrict.only': '仅限 {list}',
  'card.restrict.unavailable': '不可用',
  'card.installed': '已安装',
  'card.more': '详情',
};
