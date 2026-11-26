export const GRID_COLUMNS = 4;
export const CURATED_MIN_SLOTS = GRID_COLUMNS * 2;
export const CURATED_MAX_SLOTS = GRID_COLUMNS * 3;
export const FILTERED_PAGE_SIZE = 12;
export const FILTERED_MAX_ITEMS = 36;

export const CONTENT_TYPES = [
  { id: 'perspectives', label: 'Perspectives' },
  { id: 'research', label: 'Research' },
  { id: 'blogs', label: 'Blogs' },
];

export function sortByRecency(items) {
  return [...items].sort((a, b) => new Date(b.recencyDate) - new Date(a.recencyDate));
}

// A slot names a feed and a recency rank, so the grid stays valid when a refresh replaces item ids.
// Cards are 1 column wide, or 'full' width, which must start a row. Trailing partial rows are dropped.
export function buildCuratedGrid(slots, feeds) {
  const sortedFeeds = {};
  const used = new Set();
  const placed = [];
  let columns = 0;

  for (const slot of slots) {
    const width = slot.layout === 'full' ? GRID_COLUMNS : 1;
    if (columns + width > CURATED_MAX_SLOTS) break;
    if (width === GRID_COLUMNS && columns % GRID_COLUMNS !== 0) continue;

    sortedFeeds[slot.source] ??= sortByRecency(feeds[slot.source] ?? []);
    const item = sortedFeeds[slot.source][slot.rank ?? 0];
    if (!item || used.has(item.id)) continue;

    used.add(item.id);
    placed.push({ item: width === GRID_COLUMNS ? { ...item, layout: 'full' } : item, width });
    columns += width;
  }

  while (columns % GRID_COLUMNS !== 0) columns -= placed.pop().width;
  return columns >= CURATED_MIN_SLOTS ? placed.map(({ item }) => item) : [];
}

export function filterByType(items, type) {
  return type ? items.filter(item => item.contentType === type) : items;
}

export function buildFilteredItems(feeds, type) {
  const tagged = CONTENT_TYPES.flatMap(({ id }) => (feeds[id] ?? []).map(item => ({ ...item, contentType: id })));
  return filterByType(sortByRecency(tagged), type).slice(0, FILTERED_MAX_ITEMS);
}

export function clampPage(page, pageCount) {
  return Math.min(Math.max(1, Math.floor(page) || 1), Math.max(1, pageCount));
}

export function paginate(items, page, pageSize = FILTERED_PAGE_SIZE) {
  const pageCount = Math.ceil(items.length / pageSize);
  const current = clampPage(page, pageCount);
  return { page: current, pageCount, items: items.slice((current - 1) * pageSize, current * pageSize) };
}

// Page numbers with 'ellipsis' gaps, always keeping the first, last and current neighbours.
export function pageWindow(pageCount, page) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach(value => pages.add(value));
  if (page >= pageCount - 2) [pageCount - 3, pageCount - 2, pageCount - 1].forEach(value => pages.add(value));
  const sorted = [...pages].filter(value => value >= 1 && value <= pageCount).sort((a, b) => a - b);
  return sorted.flatMap((value, index) => {
    const gap = index > 0 ? value - sorted[index - 1] : 1;
    if (gap === 2) return [value - 1, value];
    return gap > 2 ? ['ellipsis', value] : [value];
  });
}

// Remount key for a page: grid type/page changes must not remount it, other query changes still do.
export function pageKey(url) {
  const params = new URLSearchParams(url.search);
  params.delete('type');
  params.delete('page');
  const query = params.toString();
  return `${url.pathname}${query ? `?${query}` : ''}`;
}

export function parseGridParams(search, types = CONTENT_TYPES.map(({ id }) => id)) {
  const params = new URLSearchParams(search);
  const type = params.get('type');
  const page = Number(params.get('page'));
  return {
    type: types.includes(type) ? type : null,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

// Writes type and page, omitting defaults and leaving unrelated query parameters untouched.
export function buildGridSearch(search, { type = null, page = 1 }) {
  const params = new URLSearchParams(search);
  if (type) params.set('type', type); else params.delete('type');
  if (page > 1) params.set('page', String(page)); else params.delete('page');
  const query = params.toString();
  return query ? `?${query}` : '';
}
