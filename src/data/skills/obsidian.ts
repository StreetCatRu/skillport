import { defineSkills } from './builder';

/** Официальные навыки Obsidian (obsidianmd/obsidian-skills). */
export const obsidianSkills = defineSkills([
  {
    id: 'obsidian-markdown',
    name: 'Obsidian Flavored Markdown',
    category: 'docs',
    slug: 'obsidian-markdown',
    owner: 'obsidianmd',
    repo: 'obsidian-skills',
    dir: 'plugins/obsidian/skills/obsidian-markdown',
    author: 'Obsidian',
    tagline:
      'Создание и редактирование заметок в формате Obsidian: вики-ссылки, встраивания, колауты, свойства и другой синтаксис.',
    description:
      'Официальный навык Obsidian (obsidian-markdown). Учит агента писать и править Markdown-файлы хранилища с учётом возможностей Obsidian: вики-ссылки [[...]], встраивания, callout-блоки, properties (frontmatter) и специфичные расширения синтаксиса.',
    whatYouGet: [
      'Вики-ссылки, встраивания и колауты',
      'Свойства заметок и корректный frontmatter',
      'Синтаксис, который понимает Obsidian',
    ],
    tags: ['Obsidian', 'Markdown', 'заметки', 'wikilinks'],
  },
  {
    id: 'obsidian-bases',
    name: 'Obsidian Bases',
    category: 'productivity',
    slug: 'obsidian-bases',
    owner: 'obsidianmd',
    repo: 'obsidian-skills',
    dir: 'plugins/obsidian/skills/obsidian-bases',
    author: 'Obsidian',
    tagline:
      'Файлы .base: представления, фильтры, формулы и сводки для таблиц-баз данных внутри хранилища.',
    description:
      'Официальный навык Obsidian (obsidian-bases). Помогает создавать и редактировать Obsidian Bases (.base): настраивать представления, фильтры, формулы и итоговые сводки, превращая заметки хранилища в таблицы и списки без плагинов.',
    whatYouGet: [
      'Файлы .base с таблицами и списками',
      'Фильтры, формулы и сортировки',
      'Сводные значения по заметкам',
    ],
    tags: ['Obsidian', 'Bases', 'базы данных', 'заметки'],
  },
  {
    id: 'json-canvas',
    name: 'JSON Canvas',
    category: 'design',
    slug: 'json-canvas',
    owner: 'obsidianmd',
    repo: 'obsidian-skills',
    dir: 'plugins/obsidian/skills/json-canvas',
    author: 'Obsidian',
    tagline:
      'Визуальные доски .canvas: узлы, связи, группы и карточки в открытом формате JSON Canvas.',
    description:
      'Официальный навык Obsidian (json-canvas). Помогает создавать и редактировать файлы .canvas: текстовые и файловые узлы, карточки, группы, связи и расположение элементов на бесконечном холсте Obsidian.',
    whatYouGet: [
      'Создание досок .canvas в формате JSON Canvas',
      'Узлы, группы, связи и вложенные карточки',
      'Совместимость с Obsidian Canvas',
    ],
    tags: ['Obsidian', 'Canvas', 'JSON Canvas', 'доски'],
  },
  {
    id: 'obsidian-cli',
    name: 'Obsidian CLI',
    category: 'productivity',
    slug: 'obsidian-cli',
    owner: 'obsidianmd',
    repo: 'obsidian-skills',
    dir: 'plugins/obsidian/skills/obsidian-cli',
    author: 'Obsidian',
    tagline:
      'Управление хранилищем Obsidian из терминала: чтение, создание и поиск заметок, задачи, свойства и плагины.',
    description:
      'Официальный навык Obsidian (obsidian-cli). Помогает работать с хранилищами через Obsidian CLI: читать, создавать и искать заметки, управлять задачами, свойствами и плагинами, не открывая приложение вручную.',
    whatYouGet: [
      'Чтение, создание и поиск заметок из CLI',
      'Работа с задачами и свойствами',
      'Управление плагинами и настройками хранилища',
    ],
    tags: ['Obsidian', 'CLI', 'заметки', 'терминал'],
  },
  {
    id: 'defuddle',
    name: 'Defuddle: HTML в чистый Markdown',
    category: 'docs',
    slug: 'defuddle',
    owner: 'obsidianmd',
    repo: 'obsidian-skills',
    dir: 'plugins/obsidian/skills/defuddle',
    author: 'Obsidian',
    tagline: 'Извлекает чистый Markdown из веб-страниц через Defuddle CLI — без меню, рекламы и лишней разметки.',
    description:
      'Официальный навык Obsidian (defuddle). Учит агента вытаскивать основное содержимое веб-страниц и сохранять его в аккуратный Markdown с помощью Defuddle CLI — удобно для заметок, исследований и сохранения статей в хранилище.',
    whatYouGet: [
      'Чистый Markdown из любой статьи',
      'Без навигации, рекламы и мусорной разметки',
      'Удобное сохранение источников в заметки',
    ],
    tags: ['Obsidian', 'Defuddle', 'Markdown', 'веб-страницы'],
  },
]);
