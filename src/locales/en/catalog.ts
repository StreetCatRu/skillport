import type { ruCatalog } from '../ru/catalog';

export const enCatalog: Record<keyof typeof ruCatalog, string> = {
  'catalog.title': 'Extensions for AI agents',
  'catalog.description':
    'Skills, MCP servers and plugins that give your agent new abilities. Installation goes to the selected agent — {target}.',
  'catalog.installedOf': '{count} installed in {target}',
  'catalog.installedInTitle': 'Installed in {target}: {count}',
  'catalog.installedChip.zero': '{target}: ready to install',
  'catalog.installedChip.one': '{target}: {count} installed',
  'catalog.installedChip.few': '{target}: {count} installed',
  'catalog.installedChip.many': '{target}: {count} installed',
  'catalog.installedChip.other': '{target}: {count} installed',
  'catalog.propose': 'Suggest an extension',
  'catalog.proposeTitle': 'Add to the catalog',
  'catalog.searchAria': 'Search the catalog',
  'catalog.searchPlaceholder': 'Search: name, author, tag, package…',
  'catalog.filterKindAria': 'Filter by extension type',
  'catalog.filterCategoryAria': 'Filter by category',
  'catalog.found.one': '{n} extension found',
  'catalog.found.few': '{n} extensions found',
  'catalog.found.many': '{n} extensions found',
  'catalog.found.other': '{n} extensions found',
  'catalog.total.one': '{n} extension in total',
  'catalog.total.few': '{n} extensions in total',
  'catalog.total.many': '{n} extensions in total',
  'catalog.total.other': '{n} extensions in total',
  'catalog.reset': 'Reset',
  'catalog.emptyTitle': 'The catalog is empty',
  'catalog.emptyText': 'Extensions have not been loaded yet. Try restarting the app.',
  'catalog.emptyFilteredTitle': 'Nothing found',
  'catalog.emptyFilteredQuery':
    'Nothing matches “{query}”. Try different wording or reset the filters.',
  'catalog.emptyFilteredFilters':
    'Nothing matches this selection. Reset the filters to see the whole catalog.',
  'catalog.footnote':
    'Showing extensions for {target}. You can change the agent in the left menu or on the Agents page. MCP servers require npx or uvx — Skillport warns you if a tool is missing. MCP servers and plugins execute code on your PC — verify the source.',

  'card.restrict.opencodeOnly': 'OpenCode only',
  'card.restrict.only': '{list} only',
  'card.restrict.unavailable': 'Unavailable',
  'card.installed': 'Installed',
  'card.more': 'Details',
};
