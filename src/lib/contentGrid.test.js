import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CURATED_MAX_SLOTS,
  FILTERED_MAX_ITEMS,
  buildCuratedGrid,
  buildFilteredItems,
  buildGridSearch,
  clampPage,
  pageWindow,
  paginate,
  pageKey,
  parseGridParams,
} from './contentGrid.js';

function feed(prefix, count) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index}`,
    recencyDate: new Date(Date.UTC(2026, 0, 1 + (prefix === 'r' ? 100 : 0) + (count - index))).toISOString(),
  }));
}

const feeds = { perspectives: feed('p', 10), research: feed('r', 10), blogs: feed('b', 10) };
const slot = (source, rank, layout) => ({ source, rank, layout });

describe('curated grid', () => {
  it('keeps complete rows and puts a full-width card on its own row', () => {
    const items = buildCuratedGrid([
      slot('research', 0, 'full'),
      slot('perspectives', 0), slot('blogs', 0), slot('research', 1), slot('perspectives', 1),
    ], feeds);
    assert.equal(items.length, 5);
    assert.equal(items[0].layout, 'full');
  });

  it('caps the grid at three rows', () => {
    const slots = Array.from({ length: 20 }, (_, rank) => slot('perspectives', rank % 10));
    assert.ok(buildCuratedGrid([...slots, ...Array.from({ length: 10 }, (_, rank) => slot('blogs', rank))], feeds).length <= CURATED_MAX_SLOTS);
  });

  it('skips repeated items and drops a trailing partial row', () => {
    const items = buildCuratedGrid([
      slot('perspectives', 0), slot('perspectives', 0), slot('perspectives', 1), slot('perspectives', 2), slot('perspectives', 3),
      slot('blogs', 0), slot('blogs', 1), slot('blogs', 2), slot('blogs', 3), slot('research', 0),
    ], feeds);
    assert.equal(items.length, 8);
    assert.equal(new Set(items.map(item => item.id)).size, 8);
  });

  it('ignores a full-width card that would start mid-row', () => {
    const items = buildCuratedGrid([
      slot('perspectives', 0), slot('research', 0, 'full'), slot('perspectives', 1), slot('perspectives', 2), slot('perspectives', 3),
      slot('blogs', 0), slot('blogs', 1), slot('blogs', 2), slot('blogs', 3),
    ], feeds);
    assert.equal(items.some(item => item.layout === 'full'), false);
    assert.equal(items.length, 8);
  });

  it('returns nothing when the feeds cannot fill two rows', () => {
    assert.deepEqual(buildCuratedGrid([slot('perspectives', 0), slot('blogs', 0), slot('research', 0), slot('blogs', 1)], feeds), []);
    assert.deepEqual(buildCuratedGrid([slot('perspectives', 0)], {}), []);
  });

  it('resolves slots by recency rank, not feed order', () => {
    const shuffled = { perspectives: [...feeds.perspectives].reverse() };
    const items = buildCuratedGrid(Array.from({ length: 8 }, (_, rank) => slot('perspectives', rank)), shuffled);
    assert.equal(items[0].id, 'p-0');
  });
});

describe('filtered items', () => {
  it('merges the feeds newest first and tags each item with its type', () => {
    const items = buildFilteredItems(feeds);
    assert.equal(items.length, 30);
    assert.equal(items[0].contentType, 'research');
    assert.ok(items.every((item, index) => index === 0 || new Date(items[index - 1].recencyDate) >= new Date(item.recencyDate)));
  });

  it('filters to one content type', () => {
    const items = buildFilteredItems(feeds, 'blogs');
    assert.equal(items.length, 10);
    assert.ok(items.every(item => item.contentType === 'blogs'));
  });

  it('caps the result', () => {
    const big = { perspectives: feed('p', 20), research: feed('r', 20), blogs: feed('b', 20) };
    assert.equal(buildFilteredItems(big).length, FILTERED_MAX_ITEMS);
  });

  it('does not mutate the source feeds', () => {
    const before = feeds.perspectives.map(item => item.id);
    buildFilteredItems(feeds, 'perspectives');
    assert.deepEqual(feeds.perspectives.map(item => item.id), before);
  });
});

describe('pagination', () => {
  const items = Array.from({ length: 30 }, (_, index) => index);

  it('slices full pages and a partial last page', () => {
    assert.equal(paginate(items, 1, 12).items.length, 12);
    assert.equal(paginate(items, 3, 12).items.length, 6);
    assert.equal(paginate(items, 1, 12).pageCount, 3);
  });

  it('clamps out-of-range pages', () => {
    assert.equal(paginate(items, 9, 12).page, 3);
    assert.equal(paginate(items, 0, 12).page, 1);
    assert.equal(paginate(items, Number.NaN, 12).page, 1);
    assert.equal(clampPage(5, 0), 1);
  });

  it('handles an empty list', () => {
    assert.deepEqual(paginate([], 1, 12), { page: 1, pageCount: 0, items: [] });
  });

  it('lists every page when there are few', () => {
    assert.deepEqual(pageWindow(3, 1), [1, 2, 3]);
    assert.deepEqual(pageWindow(7, 4), [1, 2, 3, 4, 5, 6, 7]);
  });

  it('collapses long ranges with ellipses around the current page', () => {
    assert.deepEqual(pageWindow(9, 1), [1, 2, 3, 4, 'ellipsis', 9]);
    assert.deepEqual(pageWindow(9, 5), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 9]);
    assert.deepEqual(pageWindow(9, 9), [1, 'ellipsis', 6, 7, 8, 9]);
    assert.deepEqual(pageWindow(9, 4), [1, 2, 3, 4, 5, 'ellipsis', 9]);
  });
});

describe('url state', () => {
  it('reads a valid type and page', () => {
    assert.deepEqual(parseGridParams('?type=research&page=2'), { type: 'research', page: 2 });
  });

  it('falls back to defaults for invalid values', () => {
    assert.deepEqual(parseGridParams('?type=news&page=abc'), { type: null, page: 1 });
    assert.deepEqual(parseGridParams('?page=-3'), { type: null, page: 1 });
    assert.deepEqual(parseGridParams('?page=2.5'), { type: null, page: 1 });
    assert.deepEqual(parseGridParams(''), { type: null, page: 1 });
  });

  it('omits defaults and keeps unrelated parameters', () => {
    assert.equal(buildGridSearch('', { type: null, page: 1 }), '');
    assert.equal(buildGridSearch('?type=blogs&page=3', { type: null, page: 1 }), '');
    assert.equal(buildGridSearch('?prompt=hi', { type: 'research', page: 2 }), '?prompt=hi&type=research&page=2');
  });

  it('keeps the page mounted across grid changes but not other query changes', () => {
    const key = search => pageKey(new URL(`http://localhost/insights${search}`));
    assert.equal(key('?type=blogs&page=2'), key(''));
    assert.notEqual(key('?prompt=a'), key('?prompt=b'));
    assert.equal(key('?prompt=a&page=3'), key('?prompt=a'));
  });
});
