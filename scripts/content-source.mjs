import { load } from 'cheerio';

export const CONTENT_SOURCES = [
  { key: 'news-releases', type: 'news-release', label: 'News release', listing: 'https://www.tcs.com/who-we-are/newsroom', prefix: '/who-we-are/newsroom/press-release/' },
  { key: 'perspectives', type: 'perspective', label: 'Perspective', listing: 'https://www.tcs.com/insights/perspectives', prefix: '/insights/perspectives/' },
  { key: 'blogs', type: 'blog', label: 'Blog', listing: 'https://www.tcs.com/tcs-insights', prefix: '/insights/blogs/' },
  { key: 'research', type: 'research', label: 'Research', listing: 'https://www.tcs.com/what-we-do/research', prefix: '/what-we-do/research/', articlePrefixes: ['/what-we-do/research/white-paper/', '/what-we-do/research/article/'] },
  { key: 'events', type: 'event', label: 'Event', listing: 'https://www.tcs.com/who-we-are/events', prefix: '/who-we-are/events/' },
];

export function matchesSource(url, source) {
  const canonical = tcsUrl(url);
  if (!canonical) return false;
  const path = new URL(canonical).pathname;
  return path.startsWith(source.prefix) && (!source.articlePrefixes || source.articlePrefixes.some(prefix => path.startsWith(prefix)));
}

export function contentText(value) {
  let text = String(value ?? '');
  for (let pass = 0; pass < 2; pass += 1) text = load(text, null, false).text();
  return text.replace(/\s+/g, ' ').trim();
}

export function normalizeDate(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

export function tcsUrl(value, base = 'https://www.tcs.com') {
  try {
    const url = new URL(value, base);
    if (url.protocol !== 'https:' || !['www.tcs.com', 'tcs.com'].includes(url.hostname) || url.username || url.password) return null;
    if (typeof value !== 'string' || !value.trim()) return null;
    url.hostname = 'www.tcs.com';
    url.hash = '';
    url.search = '';
    url.pathname = url.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    return url.href;
  } catch { return null; }
}

export function imageUrl(value, base) {
  try {
    const url = new URL(value, base);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (typeof value !== 'string' || !value.trim()) return null;
    if (url.hostname !== 'tcs.com' && !url.hostname.endsWith('.tcs.com') && !url.hostname.endsWith('.scene7.com')) return null;
    return url.href;
  } catch { return null; }
}

export function sitemapEntries(xml) {
  const document = load(xml, { xmlMode: true });
  return document('url').toArray().flatMap(element => {
    const url = tcsUrl(document(element).find('loc').text());
    return url ? [{ url, modifiedAt: normalizeDate(document(element).find('lastmod').text()) }] : [];
  });
}

export function listingEntries(html, source) {
  const document = load(html);
  return [...new Set(document('a[href]').toArray().map(element => tcsUrl(document(element).attr('href'), source.listing)).filter(url => url && matchesSource(url, source)))];
}

function structuredArticles(document) {
  const articles = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    const types = [value['@type']].flat();
    if (types.some(type => ['Article', 'NewsArticle', 'BlogPosting', 'TechArticle', 'Event', 'BusinessEvent', 'EducationEvent'].includes(type))) articles.push(value);
    if (value['@graph']) visit(value['@graph']);
  }
  document('script[type="application/ld+json"]').each((index, element) => {
    try { visit(JSON.parse(document(element).text())); } catch {}
  });
  return articles;
}

export function parseArticle(html, candidate, source) {
  const document = load(html);
  const meta = name => document(`meta[property="${name}"], meta[name="${name}"]`).first().attr('content')?.trim();
  const article = structuredArticles(document)[0] ?? {};
  const canonical = tcsUrl(document('link[rel="canonical"]').attr('href') || candidate.url, candidate.url);
  if (!canonical || !matchesSource(canonical, source)) throw new Error('Article canonical URL is outside its content bucket');
  const title = contentText(document('h1').first().text() || article.headline || article.name || meta('og:title'));
  const metadataDescription = meta('description') || meta('og:description') || article.description;
  const elements = document('body *').toArray();
  const headingIndex = elements.indexOf(document('h1').first()[0]);
  const excerpt = document('p').toArray().filter(element => elements.indexOf(element) > headingIndex && !document(element).closest('header,nav,footer,.sub-header-content,#onetrust-banner-sdk,#onetrust-consent-sdk').length).map(element => document(element).text().replace(/\s+/g, ' ').trim()).find(text => text.length >= 80);
  const summary = contentText(metadataDescription || excerpt);
  const description = summary.length > 320 ? `${summary.slice(0, 317).replace(/\s+\S*$/, '')}...` : summary;
  const publishedAt = normalizeDate(article.datePublished || meta('article:published_time') || meta('publicationDate') || document('time[datetime]').first().attr('datetime'));
  const modifiedAt = normalizeDate(article.dateModified || meta('article:modified_time'));
  const rawImage = meta('og:image') || meta('twitter:image') || (Array.isArray(article.image) ? article.image[0] : article.image);
  const image = imageUrl(typeof rawImage === 'object' ? rawImage?.url : rawImage, canonical);
  if (!title || !description || !image) throw new Error('Article is missing its title, summary or image');
  const recencyDate = publishedAt || modifiedAt || candidate.modifiedAt;
  if (!recencyDate) throw new Error('Article has no verifiable publication or update date');
  const item = {
    id: `${source.type}-${new URL(canonical).pathname.split('/').filter(Boolean).join('-')}`,
    type: source.type,
    category: source.label,
    title,
    description,
    descriptionSource: metadataDescription ? 'metadata' : 'excerpt',
    image,
    imageAlt: '',
    authors: [article.author].flat().filter(Boolean).map(author => typeof author === 'string' ? author : author.name).filter(name => typeof name === 'string' && name.trim()),
    href: canonical,
    publishedAt,
    modifiedAt,
    recencyDate,
    recencySource: publishedAt ? 'published' : modifiedAt ? 'modified' : 'sitemap',
  };
  if (source.type === 'event') {
    item.startDate = normalizeDate(article.startDate);
    item.endDate = normalizeDate(article.endDate);
    const location = Array.isArray(article.location) ? article.location[0] : article.location;
    item.location = location ? contentText(typeof location === 'string' ? location : location.name) || null : null;
  }
  return item;
}

export function validateFeed(feed, source) {
  if (feed.schemaVersion !== 1 || feed.type !== source.type || !normalizeDate(feed.refreshedAt)) throw new Error('Invalid feed metadata');
  if (!Array.isArray(feed.items) || feed.items.length !== 10) throw new Error(`${source.key} requires exactly ten items`);
  if (new Set(feed.items.map(item => item.href)).size !== 10 || new Set(feed.items.map(item => item.id)).size !== 10) throw new Error('Duplicate article in feed');
  for (const [index, item] of feed.items.entries()) {
    if (item.type !== source.type || item.category !== source.label || !item.id || !item.title?.trim() || !item.description?.trim() || typeof item.imageAlt !== 'string' || !Array.isArray(item.authors)) throw new Error('Invalid article fields');
    const localImage = typeof item.image === 'string' && /^\/assets\/feeds\/[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(item.image);
    if (tcsUrl(item.href) !== item.href || !matchesSource(item.href, source) || !(localImage ? imageUrl(item.sourceImage, item.href) : imageUrl(item.image, item.href))) throw new Error('Invalid article or image URL');
    if (!normalizeDate(item.recencyDate) || !['published', 'modified', 'sitemap'].includes(item.recencySource)) throw new Error('Invalid article date');
    if (item.recencySource === 'published' && item.publishedAt !== item.recencyDate) throw new Error('Publication date provenance mismatch');
    if (source.type === 'event') {
      for (const field of ['startDate', 'endDate']) if (item[field] !== null && !normalizeDate(item[field])) throw new Error('Invalid event date');
      if (item.startDate && item.endDate && item.endDate < item.startDate) throw new Error('Event ends before it starts');
    }
    if (index && feed.items[index - 1].recencyDate < item.recencyDate) throw new Error('Feed is not newest first');
  }
  return feed;
}