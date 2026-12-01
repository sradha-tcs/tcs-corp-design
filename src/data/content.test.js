import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { MIXED_GRID_ITEMS, filterCards } from './content.js';

describe('mixed grid filters', () => {
  it('shows all nine cards by default without changing their order', () => {
    assert.deepEqual(filterCards(MIXED_GRID_ITEMS), MIXED_GRID_ITEMS);
    assert.equal(MIXED_GRID_ITEMS.length, 9);
  });

  it('matches any selected category without duplicates', () => {
    const results = filterCards(MIXED_GRID_ITEMS, ['Cloud', 'AI & data']);
    assert.equal(results.length, 5);
    assert.equal(new Set(results.map(item => item.id)).size, results.length);
    assert.ok(results.every(item => item.categories.some(category => ['Cloud', 'AI & data'].includes(category))));
  });

  it('combines saved-only with category filters', () => {
    const savedIds = ['sovereign-cloud', 'factory-floor'];
    assert.deepEqual(filterCards(MIXED_GRID_ITEMS, [], true, savedIds).map(item => item.id), savedIds);
    assert.deepEqual(filterCards(MIXED_GRID_ITEMS, ['Manufacturing'], true, savedIds).map(item => item.id), ['factory-floor']);
  });

  it('supports empty results and does not mutate the source cards', () => {
    assert.deepEqual(filterCards(MIXED_GRID_ITEMS, [], true, []), []);
    assert.deepEqual(filterCards(MIXED_GRID_ITEMS, ['Unknown']), []);
    assert.equal(MIXED_GRID_ITEMS.length, 9);
  });

  it('filters the featured card with the same rules as every other card', () => {
    assert.ok(filterCards(MIXED_GRID_ITEMS, ['Banking']).some(item => item.kind === 'feature'));
    assert.equal(filterCards(MIXED_GRID_ITEMS, ['Cloud']).some(item => item.kind === 'feature'), false);
  });
});

describe('image feature card content', () => {
  const { items } = JSON.parse(readFileSync(new URL('./featureCards.json', import.meta.url), 'utf8'));

  it('provides three distinct stories with metadata; body copy is optional', () => {
    assert.equal(items.length, 3);
    assert.equal(new Set(items.map(item => item.title)).size, items.length);
    for (const item of items) {
      assert.ok(item.title.trim());
      if (item.description !== undefined) assert.ok(item.description.trim());
      assert.equal(item.metadata.length, 2);
      assert.ok(item.metadata.every(value => typeof value === 'string' && value.trim()));
    }
  });

  it('references existing local feature images', () => {
    for (const item of items) {
      assert.ok(item.image.startsWith('/assets/'));
      assert.ok(existsSync(new URL(`../../public${item.image}`, import.meta.url)), item.image);
    }
  });
});

describe('What We Do content', () => {
  const content = JSON.parse(readFileSync(new URL('./whatWeDo.json', import.meta.url), 'utf8'));

  it('provides the five scroll-story chapters in design order', () => {
    assert.deepEqual(content.pillars.map(item => item.id), [
      'hardware-infrastructure', 'models-data', 'frameworks-tools', 'applications-agents', 'intelligence-action',
    ]);
    for (const item of content.pillars) {
      assert.ok(item.title.trim());
      assert.ok(item.description.trim());
      assert.ok(item.capabilities.length >= 2);
      assert.ok(item.capabilities.every(capability => capability.trim()));
      assert.equal(new Set(item.capabilities).size, item.capabilities.length);
    }
  });

  it('provides five distinct autonomy levels and complete statement copy', () => {
    assert.equal(content.autonomy.levels.length, 5);
    assert.equal(new Set(content.autonomy.levels.map(level => level.title)).size, 5);
    assert.ok(content.autonomy.levels.every(level => level.title.trim() && level.description.trim()));
    assert.ok(content.intro.lead.trim() && content.intro.ending.trim());
    assert.ok(content.autonomy.title.trim() && content.autonomy.ending.trim());
  });

  it('uses downloaded nonempty local media, not temporary Figma URLs', () => {
    for (const image of [content.hero.backgroundImage, content.hero.graphic, content.impact.leadImage]) {
      assert.ok(image.startsWith('/assets/'));
      const location = new URL(`../../public${image}`, import.meta.url);
      assert.ok(existsSync(location), image);
      assert.ok(statSync(location).size > 0, image);
    }
  });
});