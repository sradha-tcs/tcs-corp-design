import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CONTENT_SOURCES, contentText, listingEntries, matchesSource, normalizeDate, parseArticle, sitemapEntries, tcsUrl, validateFeed } from './content-source.mjs';
import { refreshIsDue } from './refresh-content.mjs';

const source = CONTENT_SOURCES[2];
const url = 'https://www.tcs.com/insights/blogs/example';
const html = `<html><head><link rel="canonical" href="${url}"><meta property="og:title" content="AI &amp; people"><meta name="description" content="A verified summary."><meta property="og:image" content="/content/dam/image.jpg"><script type="application/ld+json">{"@type":"BlogPosting","datePublished":"2026-11-05","dateModified":"2026-11-08"}</script></head></html>`;

describe('TCS content collection', () => {
  it('normalizes double-encoded metadata without rendering markup', () => {
    assert.equal(contentText('FP&amp;amp;A &amp; people'), 'FP&A & people');
    assert.equal(contentText('<strong>Trusted</strong> AI'), 'Trusted AI');
  });
  it('parses sitemap records and rejects non-TCS candidates', () => {
    assert.deepEqual(sitemapEntries(`<urlset><url><loc>${url}</loc><lastmod>2026-11-08</lastmod></url><url><loc>https://evil.example/x</loc></url></urlset>`), [{ url, modifiedAt: '2026-11-08T00:00:00.000Z' }]);
    assert.equal(tcsUrl('javascript:alert(1)'), null);
    assert.equal(tcsUrl('https://www.tcs.com.evil.example/a'), null);
    assert.equal(tcsUrl('/insights/blogs/example.html?tracking=1#top'), url);
    assert.equal(normalizeDate('not a date'), null);
  });

  it('extracts unique bucket-specific listing links', () => {
    assert.deepEqual(listingEntries(`<a href="${url}">A</a><a href="${url}#top">A again</a><a href="/insights/perspectives/other">Other</a>`, source), [url]);
  });

  it('uses the supplied Insights index for Blogs and only article paths for Research', () => {
    assert.equal(CONTENT_SOURCES.find(source => source.type === 'blog').listing, 'https://www.tcs.com/tcs-insights');
    const research = CONTENT_SOURCES.find(source => source.type === 'research');
    assert.ok(matchesSource('https://www.tcs.com/what-we-do/research/white-paper/example', research));
    assert.ok(matchesSource('https://www.tcs.com/what-we-do/research/article/example', research));
    assert.equal(matchesSource('https://www.tcs.com/what-we-do/research/careers', research), false);
  });

  it('retains verified event dates separately from publication/update dates', () => {
    const eventSource = CONTENT_SOURCES.find(source => source.type === 'event');
    const eventUrl = 'https://www.tcs.com/who-we-are/events/example';
    const eventHtml = `<h1>Research summit</h1><meta name="description" content="A summit about applied research."><meta property="og:image" content="/content/dam/summit.jpg"><script type="application/ld+json">{"@type":"Event","startDate":"2026-11-18","endDate":"2026-11-20","location":{"name":"London"}}</script>`;
    const item = parseArticle(eventHtml, { url: eventUrl, modifiedAt: '2026-11-12T00:00:00.000Z' }, eventSource);
    assert.equal(item.startDate, '2026-11-18T00:00:00.000Z');
    assert.equal(item.endDate, '2026-11-20T00:00:00.000Z');
    assert.equal(item.location, 'London');
    assert.equal(item.publishedAt, null);
    assert.equal(item.recencySource, 'sitemap');
    assert.equal(item.recencyDate, '2026-11-12T00:00:00.000Z');
  });

  it('uses publication dates without relabeling updates as new publications', () => {
    const item = parseArticle(html, { url, modifiedAt: '2026-11-10T00:00:00.000Z' }, source);
    assert.equal(item.title, 'AI & people');
    assert.equal(item.image, 'https://www.tcs.com/content/dam/image.jpg');
    assert.equal(item.recencyDate, '2026-11-05T00:00:00.000Z');
    assert.equal(item.recencySource, 'published');
  });

  it('labels sitemap-date fallback honestly and refuses incomplete records', () => {
    const undated = html.replace(/<script[\s\S]*?<\/script>/, '');
    const item = parseArticle(undated, { url, modifiedAt: '2026-11-10T00:00:00.000Z' }, source);
    assert.equal(item.publishedAt, null);
    assert.equal(item.recencySource, 'sitemap');
    assert.throws(() => parseArticle('<h1>Missing metadata</h1>', { url }, source));
    assert.throws(() => parseArticle(html.replace('/content/dam/image.jpg', 'javascript:bad'), { url }, source));
  });

  it('uses the visible title and a bounded article excerpt without navigation text', () => {
    const body = '<h1>Visible article title</h1><nav><p>Navigation content that should never be reused as the summary for an article in the design feed.</p></nav><div class="article-body"><p>This is the verified article introduction, with enough detail to serve as a useful short summary for the design.</p></div>';
    const legacy = html.replace(/<meta name="description"[^>]+>/, '').replace('</html>', `<body>${body}</body></html>`);
    const item = parseArticle(legacy, { url }, source);
    assert.equal(item.title, 'Visible article title');
    assert.equal(item.descriptionSource, 'excerpt');
    assert.ok(item.description.startsWith('This is the verified'));
    assert.ok(item.description.length <= 320);
  });

  it('requires ten complete unique items sorted by recency', () => {
    const item = parseArticle(html, { url }, source);
    const feed = { schemaVersion: 1, type: source.type, refreshedAt: '2026-11-12T00:00:00.000Z', items: Array.from({ length: 10 }, (_, index) => ({ ...item, id: `blog-${index}`, href: `${url}-${index}` })) };
    assert.equal(validateFeed(feed, source), feed);
    assert.throws(() => validateFeed({ ...feed, items: feed.items.slice(1) }, source));
    assert.throws(() => validateFeed({ ...feed, items: Array(10).fill(item) }, source));
    assert.throws(() => validateFeed({ ...feed, items: feed.items.map(record => ({ ...record, category: undefined })) }, source));
  });

  it('refreshes every four elapsed days rather than every browser visit', () => {
    const now = Date.parse('2026-11-12T06:00:00Z');
    const feeds = CONTENT_SOURCES.map(() => ({ refreshedAt: '2026-11-09T06:00:00Z' }));
    assert.equal(refreshIsDue(feeds, now), false);
    assert.equal(refreshIsDue(feeds, now + 24 * 60 * 60 * 1000), true);
    assert.equal(refreshIsDue([], now), true);
    assert.equal(refreshIsDue([{ refreshedAt: 'invalid' }, ...feeds.slice(1)], now), true);
  });
});