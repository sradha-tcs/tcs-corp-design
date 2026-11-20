import newsReleases from './feeds/news-releases.json' with { type: 'json' };
import perspectives from './feeds/perspectives.json' with { type: 'json' };
import blogs from './feeds/blogs.json' with { type: 'json' };
import research from './feeds/research.json' with { type: 'json' };
import events from './feeds/events.json' with { type: 'json' };

export const CONTENT_FEEDS = { newsReleases, perspectives, blogs, research, events };

export function contentDate(item) {
  const date = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(item.recencyDate));
  return item.recencySource === 'published' ? date : `Updated ${date}`;
}

export function toArticleCard(item) {
  return { ...item, metadata: [item.category, contentDate(item)] };
}

export const NEWS_RELEASE_ITEMS = newsReleases.items.map(toArticleCard);
export const PERSPECTIVE_ITEMS = perspectives.items.map(toArticleCard);
export const BLOG_ITEMS = blogs.items.map(toArticleCard);
export const RESEARCH_ITEMS = research.items.map(toArticleCard);
export const EVENT_ITEMS = events.items.map(toArticleCard);