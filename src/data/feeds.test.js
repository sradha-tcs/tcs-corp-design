import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { CONTENT_SOURCES, validateFeed } from '../../scripts/content-source.mjs';
import { BLOG_ITEMS, CONTENT_FEEDS, EVENT_ITEMS, NEWS_RELEASE_ITEMS, PERSPECTIVE_ITEMS, RESEARCH_ITEMS, contentDate, toArticleCard } from './feeds.js';

describe('saved TCS content feeds', () => {
  it('provides ten validated records in each content bucket', () => {
    for (const feed of Object.values(CONTENT_FEEDS)) validateFeed(feed, CONTENT_SOURCES.find(source => source.type === feed.type));
    assert.deepEqual([NEWS_RELEASE_ITEMS.length, PERSPECTIVE_ITEMS.length, BLOG_ITEMS.length, RESEARCH_ITEMS.length, EVENT_ITEMS.length], [10, 10, 10, 10, 10]);
  });

  it('preserves one common schema for future mixed-content rails', () => {
    const records = [...NEWS_RELEASE_ITEMS, ...PERSPECTIVE_ITEMS, ...BLOG_ITEMS, ...RESEARCH_ITEMS, ...EVENT_ITEMS];
    assert.equal(new Set(records.map(item => item.id)).size, 50);
    assert.equal(new Set(records.map(item => item.type)).size, 5);
    for (const item of records) {
      const metadata = toArticleCard(item).metadata;
      assert.equal(metadata[0], item.category);
      assert.doesNotMatch(metadata[1], /^Updated /);
      assert.equal(item.action, undefined);
      assert.equal(item.actionHref, undefined);
    }
  });

  it('omits the update label from article card metadata', () => {
    const item = { category: 'Perspective', recencyDate: '2026-11-05T00:00:00.000Z', recencySource: 'sitemap' };
    assert.deepEqual(toArticleCard(item).metadata, ['Perspective', '05 Nov 2026']);
  });

  it('labels non-publication dates outside article metadata', () => {
    assert.equal(contentDate({ recencyDate: '2026-11-05T00:00:00.000Z', recencySource: 'published' }), '05 Nov 2026');
    assert.equal(contentDate({ recencyDate: '2026-11-05T00:00:00.000Z', recencySource: 'sitemap' }), 'Updated 05 Nov 2026');
  });

  it('keeps event dates separate and does not invent missing information', () => {
    for (const item of EVENT_ITEMS) {
      assert.ok(item.startDate === null || Number.isFinite(Date.parse(item.startDate)));
      assert.ok(item.endDate === null || Number.isFinite(Date.parse(item.endDate)));
      assert.ok(item.location === null || typeof item.location === 'string');
      if (!item.publishedAt) assert.ok(contentDate(item).startsWith('Updated '));
    }
  });

  it('provides local nonempty artwork and retains original image URLs', () => {
    for (const feed of Object.values(CONTENT_FEEDS)) {
      for (const item of feed.items) {
        assert.match(item.image, /^\/assets\/feeds\/[a-f0-9]{24}\.(jpg|png|webp|gif)$/);
        assert.ok(item.sourceImage.startsWith('https://www.tcs.com/'));
        const file = new URL(`../../public${item.image}`, import.meta.url);
        assert.ok(existsSync(file), item.image);
        assert.ok(statSync(file).size > 0);
      }
    }
  });
});