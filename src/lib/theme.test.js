import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { applyTheme, getInitialTheme, saveTheme } from './theme.js';

function environment(saved, dark = false) {
  return {
    localStorage: {
      getItem: () => saved,
      setItem(key, value) { this.saved = { key, value }; },
    },
    matchMedia: () => ({ matches: dark }),
    document: { documentElement: { dataset: {}, style: {} } },
  };
}

describe('site theme', () => {
  it('uses the device preference unless a valid choice is saved', () => {
    assert.equal(getInitialTheme(environment(null)), 'light');
    assert.equal(getInitialTheme(environment(null, true)), 'dark');
    assert.equal(getInitialTheme(environment('light', true)), 'light');
    assert.equal(getInitialTheme(environment('dark')), 'dark');
    assert.equal(getInitialTheme(environment('invalid', true)), 'dark');
  });

  it('applies the selected theme and persists an explicit choice', () => {
    const browser = environment(null);
    applyTheme('light', browser);
    assert.equal(browser.document.documentElement.dataset.theme, 'light');
    assert.equal(browser.localStorage.saved, undefined);
    saveTheme('dark', browser);
    assert.equal(browser.document.documentElement.dataset.theme, 'dark');
    assert.equal(browser.document.documentElement.style.colorScheme, 'dark');
    assert.deepEqual(browser.localStorage.saved, { key: 'tcs.theme', value: 'dark' });
  });

  it('still works when browser storage is unavailable', () => {
    const browser = environment(null, true);
    Object.defineProperty(browser, 'localStorage', { get() { throw new Error('Blocked'); } });
    assert.equal(getInitialTheme(browser), 'dark');
    assert.doesNotThrow(() => saveTheme('light', browser));
    assert.equal(browser.document.documentElement.dataset.theme, 'light');
  });
});