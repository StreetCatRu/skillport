/**
 * Экспортирует каталог Skillport из TypeScript-исходников в JSON для CLI
 * (cli/catalog.json) и для упакованного приложения (dist/catalog.json).
 *
 * Запускается автоматически после `npm run build`; вручную:
 *   node scripts/export-catalog.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

/* Node не умеет напрямую подключать TS-модули с импортами без расширений,
   поэтому компилируем их на лету в CommonJS через TypeScript API. */
require.extensions['.ts'] = function loadTypeScript(module, filename) {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(output, filename);
};

const catalogModule = require(path.join(projectDir, 'src', 'data', 'catalog.ts'));
const { catalogItems, CATALOG_CATEGORIES, catalogKinds } = catalogModule;

const payload = {
  generatedAt: new Date().toISOString(),
  categories: CATALOG_CATEGORIES,
  kinds: catalogKinds.map(({ kind, singular, plural, description }) => ({
    kind,
    singular,
    plural,
    description,
  })),
  count: catalogItems.length,
  items: catalogItems.map((item) => ({
    id: item.id,
    kind: item.kind,
    category: item.category,
    name: item.name,
    tagline: item.tagline,
    description: item.description,
    author: item.author,
    version: item.version,
    tags: item.tags,
    compatibility: item.compatibility ?? null,
    homepage: item.homepage ?? null,
    source: item.source ?? null,
    install: item.install,
    requires: item.requires ?? [],
    verified: item.verified === true,
    license: item.license ?? null,
    updatedAt: item.updatedAt ?? null,
    popularity: item.popularity ?? 0,
    dependencies: item.dependencies ?? [],
  })),
};

const json = `${JSON.stringify(payload, null, 2)}\n`;
const targets = [
  path.join(projectDir, 'cli', 'catalog.json'),
  path.join(projectDir, 'dist', 'catalog.json'),
];

for (const target of targets) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, json, 'utf8');
}

console.log(
  `[catalog] экспортировано ${payload.count} расширений → ${targets
    .map((target) => path.relative(projectDir, target).replace(/\\/g, '/'))
    .join(', ')}`,
);
