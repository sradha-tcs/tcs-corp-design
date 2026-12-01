import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sectionProgress } from './careersParallax.js';

describe('careers parallax progress', () => {
  it('is -1 when the section enters, 0 when centred and 1 when it leaves', () => {
    assert.equal(sectionProgress({ top: 800, height: 1000 }, 800), -1);
    assert.equal(sectionProgress({ top: -100, height: 1000 }, 800), 0);
    assert.equal(sectionProgress({ top: -1000, height: 1000 }, 800), 1);
  });

  it('clamps outside the section and handles empty layouts', () => {
    assert.equal(sectionProgress({ top: 5000, height: 1000 }, 800), -1);
    assert.equal(sectionProgress({ top: -5000, height: 1000 }, 800), 1);
    assert.equal(sectionProgress({ top: 0, height: 0 }, 0), 0);
  });

  it('increases steadily while scrolling down', () => {
    const samples = [700, 400, 100, -200, -500].map(top => sectionProgress({ top, height: 1000 }, 800));
    assert.deepEqual([...samples].sort((a, b) => a - b), samples);
  });
});
