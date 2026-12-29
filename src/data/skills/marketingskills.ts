import { defineSkills } from './builder';

/** Маркетинговые навыки Corey Haines (marketingskills). */
export const marketingSkills = defineSkills([
  {
    id: 'marketing-seo-audit',
    name: 'SEO-аудит сайта',
    category: 'search',
    slug: 'seo-audit',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/seo-audit',
    author: 'Corey Haines',
    tagline:
      'Технический SEO-аудит: обход и индексация, метатеги, структура страниц и приоритеты исправлений.',
    description:
      'Навык из набора marketingskills (seo-audit). Проверяет сайт по техническим и контентным факторам SEO — robots.txt, sitemap, индексация, заголовки, метаописания, скорость и структура — и выдаёт список исправлений по приоритету.',
    whatYouGet: [
      'Проверка индексации и обхода сайта',
      'Аудит метатегов и структуры страниц',
      'Приоритизированный план исправлений',
    ],
    tags: ['SEO', 'аудит', 'маркетинг', 'индексация'],
  },
  {
    id: 'marketing-copywriting',
    name: 'Копирайтинг для лендингов',
    category: 'productivity',
    slug: 'copywriting',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/copywriting',
    author: 'Corey Haines',
    tagline:
      'Тексты для лендингов и страниц продукта: офферы, заголовки, выгоды и призывы к действию.',
    description:
      'Навык из набора marketingskills (copywriting). Помогает писать и переписывать продающие тексты для посадочных страниц и продуктовых страниц: формулирует ценностное предложение, выносит выгоды в заголовки и усиливает призывы к действию.',
    whatYouGet: [
      'Оффер и заголовки, которые цепляют',
      'Структура страницы под решение клиента',
      'Правки текста под конверсию',
    ],
    tags: ['копирайтинг', 'лендинг', 'маркетинг', 'тексты'],
  },
  {
    id: 'marketing-cro',
    name: 'Повышение конверсии (CRO)',
    category: 'productivity',
    slug: 'cro',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/cro',
    author: 'Corey Haines',
    tagline:
      'Находит барьеры на пути к покупке и предлагает изменения страниц и форм для роста конверсии.',
    description:
      'Навык из набора marketingskills (cro). Разбирает путь посетителя от первого экрана до заявки или оплаты, находит точки трения в тексте, структуре и формах и предлагает конкретные эксперименты по повышению конверсии.',
    whatYouGet: [
      'Разбор воронки и барьеров конверсии',
      'Рекомендации по страницам и формам',
      'Гипотезы для проверки на трафике',
    ],
    tags: ['CRO', 'конверсия', 'воронка', 'маркетинг'],
  },
  {
    id: 'marketing-emails',
    name: 'Email-рассылки и цепочки',
    category: 'productivity',
    slug: 'emails',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/emails',
    author: 'Corey Haines',
    tagline:
      'Сценарии welcome-, прогревающих и продающих писем: темы, структура и последовательности касаний.',
    description:
      'Навык из набора marketingskills (emails). Помогает строить email-цепочки для онбординга, прогрева и продаж: придумывает темы писем, структуру каждого шага и логику переходов между ними.',
    whatYouGet: [
      'Цепочки писем для онбординга и продаж',
      'Темы и структура каждого письма',
      'Логика и тайминг серии касаний',
    ],
    tags: ['email', 'рассылки', 'маркетинг', 'воронка'],
  },
  {
    id: 'marketing-analytics',
    name: 'Маркетинговая аналитика',
    category: 'data',
    slug: 'analytics',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/analytics',
    author: 'Corey Haines',
    tagline:
      'Метрики воронки, UTM-разметка, дашборды и чтение данных о трафике, источниках и конверсиях.',
    description:
      'Навык из набора marketingskills (analytics). Помогает настроить и интерпретировать маркетинговую аналитику: определить ключевые метрики, разметить кампании через UTM, собрать дашборд и сделать выводы по данным.',
    whatYouGet: [
      'Ключевые метрики и воронка',
      'UTM-разметка и атрибуция источников',
      'Выводы и следующие шаги по данным',
    ],
    tags: ['аналитика', 'метрики', 'UTM', 'маркетинг'],
  },
  {
    id: 'marketing-pricing',
    name: 'Стратегия и упаковка тарифов',
    category: 'productivity',
    slug: 'pricing',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/pricing',
    author: 'Corey Haines',
    tagline:
      'Помогает упаковать ценность в тарифы, выбрать модель монетизации и аргументировать цену.',
    description:
      'Навык из набора marketingskills (pricing). Помогает проектировать тарифы и цены: разложить ценность по планам, выбрать между подпиской, лимитами и разовыми платежами и объяснить клиенту цену.',
    whatYouGet: [
      'Упаковка тарифов и лимитов',
      'Выбор модели монетизации',
      'Аргументация цены для клиента',
    ],
    tags: ['цены', 'тарифы', 'pricing', 'монетизация'],
  },
  {
    id: 'marketing-ai-seo',
    name: 'SEO для AI-поиска (AEO/GEO)',
    category: 'search',
    slug: 'ai-seo',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/ai-seo',
    author: 'Corey Haines',
    tagline:
      'Оптимизация контента под ответы ИИ-поисковиков и LLM: структура, цитируемость и сущности.',
    description:
      'Навык из набора marketingskills (ai-seo). Помогает адаптировать сайт и контент к тому, как отвечают ИИ-поисковики и языковые модели: чёткие ответы, структурированные данные, сущности и источники, на которые удобно ссылаться.',
    whatYouGet: [
      'Структура страниц под ответы LLM',
      'Оптимизация сущностей и цитируемости',
      'Проверка видимости бренда в AI-поиске',
    ],
    tags: ['AI SEO', 'AEO', 'GEO', 'LLM', 'поиск'],
  },
  {
    id: 'marketing-ab-testing',
    name: 'Планирование A/B-тестов',
    category: 'data',
    slug: 'ab-testing',
    owner: 'coreyhaines31',
    repo: 'marketingskills',
    dir: 'skills/ab-testing',
    author: 'Corey Haines',
    tagline:
      'Гипотезы, метрики, размер выборки и корректная интерпретация результатов экспериментов.',
    description:
      'Навык из набора marketingskills (ab-testing). Помогает планировать эксперименты: формулирует гипотезу и основную метрику, считает нужный размер выборки, следит за сроками и объясняет, когда результат можно считать значимым.',
    whatYouGet: [
      'Гипотеза и метрика эксперимента',
      'Расчёт размера выборки и длительности',
      'Корректная интерпретация результатов',
    ],
    tags: ['A/B-тесты', 'эксперименты', 'статистика', 'маркетинг'],
  },
]);
