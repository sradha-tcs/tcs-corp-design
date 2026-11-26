import { BLOG_ITEMS, PERSPECTIVE_ITEMS, RESEARCH_ITEMS } from './feeds.js';

export const CONTENT_FEED_ITEMS = { perspectives: PERSPECTIVE_ITEMS, research: RESEARCH_ITEMS, blogs: BLOG_ITEMS };

// Slots pick the nth newest item from a feed, so the curated grid follows content refreshes.
// Keep 8 to 12 slots; a 'full' slot is a full-width card and must start a row (4 columns per row).
export const CURATED_GRID_SLOTS = [
  { source: 'research', rank: 0, layout: 'full' },
  { source: 'perspectives', rank: 0 },
  { source: 'blogs', rank: 0 },
  { source: 'research', rank: 1 },
  { source: 'perspectives', rank: 1 },
  { source: 'blogs', rank: 1 },
  { source: 'perspectives', rank: 2 },
  { source: 'research', rank: 2 },
  { source: 'blogs', rank: 2 },
];
