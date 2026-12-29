/**
 * Экспортирует каталог Skillport из TypeScript-исходников в JSON:
 *   - cli/catalog.json и dist/catalog.json — снимок для CLI и упакованного приложения;
 *   - dist/catalog-remote.json — снимок удалённого каталога (schema 1), который
 *     публикуется в ветку `catalog` и подхватывается приложением и CLI без релиза.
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
const { bundleItems, bundleLocales } = require(path.join(projectDir, 'src', 'data', 'bundles.ts'));

const generatedAt = new Date().toISOString();

/* --------------------- Снимок для CLI и упакованного приложения --------------------- */

const payload = {
  generatedAt,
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

/* ------------------------------ Удалённый каталог ------------------------------ */

const readJson = (relative) =>
  JSON.parse(fs.readFileSync(path.join(projectDir, relative), 'utf8'));

const remotePayload = {
  schema: 1,
  generatedAt,
  items: catalogItems.map((item) => ({
    id: item.id,
    kind: item.kind,
    category: item.category,
    name: item.name,
    tagline: item.tagline,
    description: item.description,
    whatYouGet: item.whatYouGet,
    author: item.author,
    version: item.version,
    tags: item.tags,
    compatibility: item.compatibility ?? undefined,
    homepage: item.homepage ?? undefined,
    source: item.source ?? undefined,
    install: item.install,
    requires: item.requires ?? [],
    verified: item.verified === true,
    license: item.license ?? undefined,
    updatedAt: item.updatedAt ?? undefined,
    popularity: item.popularity ?? 0,
    dependencies: item.dependencies ?? [],
  })),
  locales: {
    en: readJson('src/data/enCatalog.json'),
    zh: readJson('src/data/zhCatalog.json'),
  },
  bundles: bundleItems,
  bundleLocales,
};

const remoteTarget = path.join(projectDir, 'dist', 'catalog-remote.json');
fs.mkdirSync(path.dirname(remoteTarget), { recursive: true });
fs.writeFileSync(remoteTarget, `${JSON.stringify(remotePayload)}\n`, 'utf8');

console.log(
  `[catalog] экспортировано ${payload.count} расширений и ${bundleItems.length} наборов → ${[
    ...targets,
    remoteTarget,
  ]
    .map((target) => path.relative(projectDir, target).replace(/\\/g, '/'))
    .join(', ')}`,
);
