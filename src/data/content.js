export const ARTICLE_ITEMS = [
  {
    id: 'sovereign-cloud',
    image: '/assets/article-sovereign-cloud.png',
    imagePosition: { left: '-10.34%', top: '-10.62%', width: '116.5%', height: '116.5%' },
    category: 'AI',
    readTime: '4m',
    title: 'TCS partners with Zoho Corp\u2019s ManageEngine to supercharge sovereign cloud adoption in',
    description: 'As enterprises move beyond simple copilots to fully autonomous agentic clusters, the traditional corporate hierarchy is shifting. .',
    categories: ['AI & data', 'Cloud'],
  },
  {
    id: 'factory-floor',
    image: '/assets/article-factory-floor.png',
    category: 'Baekert',
    readTime: '14m',
    title: 'Foresight on the factory floor \u2014 How a digital Twin reduced logistics costs by 14%',
    description: 'As enterprises move beyond simple copilots to fully autonomous agentic clusters,',
    categories: ['Manufacturing'],
  },
  {
    id: 'remote-workforce',
    image: '/assets/article-remote-workforce.png',
    category: 'Operations',
    readTime: '4m',
    title: 'Building a powerful and passionate remote workforce',
    description: 'As enterprises move beyond simple copilots to fully autonomous agentic clusters, the traditional corporate hierarchy is shifting.',
    categories: ['AI & data'],
  },
  {
    id: 'agentic-hr',
    image: '/assets/article-agentic-hr.png',
    category: 'CPG',
    readTime: '14m',
    title: 'Agentic AI in HR: How CHRO\u2019s are creating future ready enterprises',
    description: 'As enterprises move beyond simple copilots to fully autonomous agentic clusters, the traditional corporate hierarchy is shifting. .',
    categories: ['AI & data'],
  },
];

export const BANKING_FEATURE = {
  id: 'banking-feature',
  kind: 'feature',
  image: '/assets/insight-asset-01.png',
  metadata: ['Banking', 'AI', '14 min read'],
  title: 'Enabling banking innovation & resilience for core modernisation',
  author: { name: 'Priya Sharma', role: 'BFSI Head', image: '/assets/insight-asset-10.png' },
  categories: ['Banking', 'AI & data'],
};

export const FILTER_CATEGORIES = ['AI & data', 'Cloud', 'Customer experience', 'Banking', 'Manufacturing'];

export const MIXED_GRID_ITEMS = [
  { ...BANKING_FEATURE, title: 'Enabling banking\ninnovation & resilience\nfor core modernisation' },
  {
    id: 'agentic-bank', kind: 'promo', eyebrow: 'AI adoption',
    title: 'Beyond transactions - towards the agentic bank',
    description: 'Discover how AI transforms banking operations customer relationships and everyday interactions',
    backgroundColor: 'var(--palette-blue-muted)', labelColor: 'var(--ds-neutral-secondary)', headingColor: 'var(--ds-neutral-white)', bodyColor: 'var(--ds-neutral-white)',
    categories: ['AI & data', 'Banking'],
  },
  { ...ARTICLE_ITEMS[2], kind: 'article' },
  {
    id: 'verizon-growth', kind: 'case-study', image: '/assets/case-verizon.png',
    imagePosition: { left: '-24.28%', top: '0', width: '175.82%', height: '100%' },
    company: 'Verizon', industry: 'Streaming', title: 'Audience growth in a stagnant streaming market',
    categories: ['Customer experience'],
  },
  { ...ARTICLE_ITEMS[0], kind: 'article', title: 'TCS partners with Zoho Corp\u2019s ManageEngine to supercharge sovereign cloud' },
  {
    id: 'engagement-savings', kind: 'statistic', stat: '\u00a33.2m', label: 'Savings', title: 'Infra and income savings',
    description: 'Infra and income savings across the duration of the engagement',
    backgroundColor: 'var(--palette-blue-deep)', categories: ['Banking'],
  },
  {
    id: 'nationwide-growth', kind: 'case-study', image: '/assets/case-nationwide.png',
    company: 'Nationwide', industry: 'Banking', title: 'Audience growth in a stagnant streaming market',
    categories: ['Banking', 'Customer experience'],
  },
  {
    id: 'wisdom-impact', kind: 'report', eyebrow: 'Overline', title: 'Real world impact with TCS Wisdom AI',
    description: 'As enterprises move beyond simple copilots to fully autonomous agentic clusters',
    backgroundColor: 'var(--color-surface-tertiary)', labelColor: 'var(--ds-neutral-default)', headingColor: 'var(--ds-neutral-default)', bodyColor: 'var(--ds-neutral-default)',
    categories: ['AI & data'],
  },
  { ...ARTICLE_ITEMS[1], kind: 'article' },
];

export function filterCards(items, categories = [], savedOnly = false, savedIds = []) {
  return items.filter(item => (
    (!categories.length || categories.some(category => item.categories?.includes(category)))
    && (!savedOnly || savedIds.includes(item.id))
  ));
}