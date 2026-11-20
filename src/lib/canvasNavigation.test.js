import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canvasHref } from './canvasNavigation.js';

describe('canvas entry links', () => {
  it('encodes the prompt and trims surrounding whitespace', () => {
    const href = canvasHref('  How can TCS help with AI & data?  ');
    assert.equal(href.split('?')[0], '/canvas');
    assert.equal(new URLSearchParams(href.split('?')[1]).get('prompt'), 'How can TCS help with AI & data?');
  });

  it('opens an empty canvas for an empty prompt', () => {
    assert.equal(canvasHref('  '), '/canvas');
  });
});