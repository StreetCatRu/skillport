import { defineSkills } from './builder';

/**
 * Научные навыки Google DeepMind (google-deepmind/science-skills).
 * Репозиторий компактный (около 2 МБ), поэтому навыки ставятся через Skillport
 * без превышения лимита на размер архива.
 */
export const deepmindSkills = defineSkills([
  {
    id: 'deepmind-alphafold-database',
    name: 'Структуры AlphaFold',
    category: 'data',
    slug: 'alphafold-database-fetch-and-analyze',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/alphafold_database_fetch_and_analyze',
    author: 'Google DeepMind',
    tagline:
      'Загрузка и разбор предсказанных структур белков из AlphaFold DB: pLDDT, домены и области неупорядоченности.',
    description:
      'Навык Google DeepMind (alphafold-database-fetch-and-analyze). По UniProt-идентификатору скачивает предсказанную структуру (mmCIF) и матрицу PAE из AlphaFold Database, затем оценивает уверенность модели по pLDDT, находит внутренне неупорядоченные участки и границы жёстких доменов.',
    whatYouGet: [
      'Загрузка структур и PAE из AlphaFold DB',
      'Оценка уверенности по pLDDT',
      'Поиск неупорядоченных областей и границ доменов',
    ],
    tags: ['наука', 'белки', 'AlphaFold', 'структурная биология'],
  },
  {
    id: 'deepmind-alphagenome-variants',
    name: 'Варианты в AlphaGenome',
    category: 'data',
    slug: 'alphagenome-single-variant-analysis',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/alphagenome_single_variant_analysis',
    author: 'Google DeepMind',
    tagline:
      'Оценка эффектов генетических вариантов на экспрессию, хроматин, гистоновые метки и сплайсинг через AlphaGenome API.',
    description:
      'Навык Google DeepMind (alphagenome-single-variant-analysis). Анализирует одиночные варианты в формате chr:pos:ref>alt с помощью AlphaGenome API: предсказывает влияние на экспрессию (RNA-seq), доступность хроматина (DNase), гистоновые метки (ChIP) и транскрипционные факторы, помогает с терминами UBERON/CL и требует ключ ALPHAGENOME_API_KEY.',
    whatYouGet: [
      'Анализ нонкодинговых и регуляторных вариантов',
      'Эффекты на экспрессию, хроматин и сплайсинг',
      'Работа с онтологиями тканей и клеточных типов',
    ],
    tags: ['наука', 'геномика', 'варианты', 'AlphaGenome'],
  },
  {
    id: 'deepmind-pdb-database',
    name: 'База структур PDB',
    category: 'data',
    slug: 'pdb-database',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/pdb_database',
    author: 'Google DeepMind',
    tagline:
      'Поиск и загрузка экспериментальных 3D-структур белков, нуклеиновых кислот и лигандов из RCSB Protein Data Bank.',
    description:
      'Навык Google DeepMind (pdb-database). Ищет экспериментальные структуры биомолекул в RCSB PDB по сходству последовательностей и структур, химическим и другим атрибутам, а также получает метаданные экспериментов и скачивает координаты.',
    whatYouGet: [
      'Поиск структур по сходству и атрибутам',
      'Метаданные экспериментов PDB',
      'Загрузка координат биомолекул',
    ],
    tags: ['наука', 'PDB', 'структуры', 'биоинформатика'],
  },
  {
    id: 'deepmind-uniprot-database',
    name: 'База UniProt',
    category: 'data',
    slug: 'uniprot-database',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/uniprot_database',
    author: 'Google DeepMind',
    tagline:
      'Поиск белков, функциональных аннотаций, таксономии и последовательностей в UniProtKB, UniParc и UniRef.',
    description:
      'Навык Google DeepMind (uniprot-database). Даёт агенту доступ к UniProt Knowledgebase, архиву последовательностей UniParc и кластерам UniRef: поиск белков, сопоставление идентификаторов, получение аннотаций функций, таксономии, публикаций и последовательностей.',
    whatYouGet: [
      'Поиск и сопоставление белков',
      'Функциональные аннотации и таксономия',
      'Последовательности из UniProtKB, UniParc и UniRef',
    ],
    tags: ['наука', 'UniProt', 'белки', 'биоинформатика'],
  },
  {
    id: 'deepmind-chembl-database',
    name: 'База ChEMBL',
    category: 'data',
    slug: 'chembl-database',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/chembl_database',
    author: 'Google DeepMind',
    tagline:
      'Биоактивные молекулы, лекарства, мишени и данные о биоактивности (IC50/Ki) из ChEMBL.',
    description:
      'Навык Google DeepMind (chembl-database). Запрашивает ChEMBL для поиска биоактивных молекул, лекарственных мишеней, одобренных препаратов и химических структур, а также данных о биоактивности и механизмах действия.',
    whatYouGet: [
      'Поиск молекул и лекарств',
      'Данные о биоактивности и мишенях',
      'Механизмы действия и структуры соединений',
    ],
    tags: ['наука', 'химия', 'ChEMBL', 'лекарства'],
  },
  {
    id: 'deepmind-protein-msa',
    name: 'Множественное выравнивание белков',
    category: 'data',
    slug: 'protein-sequence-msa',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/protein_sequence_msa',
    author: 'Google DeepMind',
    tagline:
      'Выравнивание последовательностей белков через Clustal Omega (EBI): консервативные домены и ключевые остатки.',
    description:
      'Навык Google DeepMind (protein-sequence-msa). Выполняет множественное выравнивание белковых последовательностей через сервис EBI Clustal Omega, чтобы оценить сходство, консервативность доменов и ключевых остатков.',
    whatYouGet: [
      'Множественное выравнивание до 4000 последовательностей',
      'Оценка консервативности доменов и остатков',
      'Готовый пайплайн через EBI Clustal Omega',
    ],
    tags: ['наука', 'белки', 'выравнивание', 'Clustal Omega'],
  },
  {
    id: 'deepmind-literature-arxiv',
    name: 'Поиск статей на arXiv',
    category: 'search',
    slug: 'literature-search-arxiv',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/literature_search_arxiv',
    author: 'Google DeepMind',
    tagline:
      'Поиск препринтов и статей на arXiv: метаданные, аннотации и загрузка полных текстов в PDF или HTML.',
    description:
      'Навык Google DeepMind (literature-search-arxiv). Ищет научные статьи и препринты на arXiv по запросу или arXiv ID, извлекает метаданные и аннотации и скачивает полные версии статей в PDF или HTML с соблюдением лимитов API.',
    whatYouGet: [
      'Поиск статей и препринтов на arXiv',
      'Метаданные и аннотации',
      'Загрузка полных текстов в PDF или HTML',
    ],
    tags: ['наука', 'arXiv', 'поиск', 'статьи'],
  },
  {
    id: 'deepmind-pubmed',
    name: 'Поиск в PubMed',
    category: 'search',
    slug: 'pubmed-database',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/pubmed_database',
    author: 'Google DeepMind',
    tagline:
      'Поиск биомедицинской литературы в PubMed и PMC: аннотации, полные тексты, связи с генами, белками и соединениями.',
    description:
      'Навык Google DeepMind (pubmed-database). Ищет научные публикации и клинические исследования в PubMed через NCBI E-utilities, получает аннотации и полные тексты PMC, связывает статьи с биологическими базами (гены, белки, нуклеотиды, PubChem) и кеширует выдачу для пакетной обработки.',
    whatYouGet: [
      'Поиск по PubMed и PMC',
      'Аннотации и полные тексты статей',
      'Связи статей с генами, белками и соединениями',
    ],
    tags: ['наука', 'PubMed', 'поиск', 'медицина'],
  },
  {
    id: 'deepmind-pymol',
    name: 'Молекулярная визуализация в PyMOL',
    category: 'data',
    slug: 'pymol',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/pymol',
    author: 'Google DeepMind',
    tagline:
      'Рендер и анализ белковых структур в PyMOL: выравнивание, контакты, сайты связывания, раскраска по pLDDT или B-factor.',
    description:
      'Навык Google DeepMind (pymol). Запускает PyMOL через uv с программным рендерингом OSMesa (без GPU и дисплея): создаёт изображения структур, выполняет наложение и структурное выравнивание, измеряет расстояния и контакты, подсвечивает сайты связывания и анализирует взаимодействия белок–лиганд.',
    whatYouGet: [
      'Изображения белковых структур в высоком качестве',
      'Структурное выравнивание и суперпозиция',
      'Анализ контактов и сайтов связывания',
    ],
    tags: ['наука', 'PyMOL', 'визуализация', 'структуры'],
  },
  {
    id: 'deepmind-clinical-trials',
    name: 'Клинические исследования',
    category: 'search',
    slug: 'clinical-trials-database',
    owner: 'google-deepmind',
    repo: 'science-skills',
    dir: 'skills/clinical_trials_database',
    author: 'Google DeepMind',
    tagline:
      'Поиск клинических исследований на ClinicalTrials.gov: заболевания, препараты, фазы, статус, спонсоры и критерии включения.',
    description:
      'Навык Google DeepMind (clinical-trials-database). Запрашивает ClinicalTrials.gov через API v2: ищет исследования по заболеванию, препарату, месту, статусу и фазе, получает детали по NCT ID, проверяет критерии включения, считает исследования по условиям и периодам и находит набор пациентов в активные исследования.',
    whatYouGet: [
      'Поиск исследований по заболеванию и препарату',
      'Детали по NCT ID и критерии включения',
      'Подбор активных исследований для пациентов',
    ],
    tags: ['наука', 'клинические исследования', 'медицина', 'ClinicalTrials.gov'],
  },
]);
