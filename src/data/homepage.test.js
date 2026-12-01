import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ARTICLE_ITEMS } from './content.js';

const content = JSON.parse(readFileSync(new URL('./homepage.json', import.meta.url), 'utf8'));

function text(value, label) {
  assert.equal(typeof value, 'string', `${label} must be text`);
  assert.ok(value.trim(), `${label} must not be empty`);
}

function walk(value, visit, path = 'homepage') {
  if (!value || typeof value !== 'object') return;
  for (const [key, item] of Object.entries(value)) {
    visit(key, item, `${path}.${key}`);
    walk(item, visit, `${path}.${key}`);
  }
}

describe('homepage JSON content', () => {
  it('provides all homepage sections with unique anchor IDs', () => {
    const ids = ['hero', 'transformation', 'insights', 'caseStudies', 'news', 'careers', 'footer'].map(section => {
      assert.ok(content[section], `${section} is required`);
      text(content[section].title, `${section}.title`);
      text(content[section].id, `${section}.id`);
      return content[section].id;
    });
    assert.equal(new Set(ids).size, ids.length);
  });

  it('provides editable introductory copy with a unique section anchor', () => {
    for (const field of ['id', 'label', 'lead', 'ending']) text(content.intro[field], `intro.${field}`);
    const ids = Object.values(content).map(section => section.id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('provides editable cards, news, career links and navigation prompts', () => {
    for (const section of ['transformation', 'insights', 'caseStudies', 'news']) {
      assert.ok(Array.isArray(content[section].items) && content[section].items.length, `${section}.items needs at least one entry`);
      for (const item of content[section].items) text(item.title, `${section} card title`);
      assert.equal(new Set(content[section].items.map(item => item.title)).size, content[section].items.length, `${section} titles must be unique`);
    }
    assert.ok(content.navigation.prompts.length > 0);
    for (const prompt of content.navigation.prompts) text(prompt, 'navigation prompt');
    assert.deepEqual(content.navigation.links.map(link => link.label), [
      'What we do', 'Who we are', 'Insights', 'Careers', 'News & Events', 'Investors'
    ]);
    for (const link of [...content.navigation.links, ...content.careers.actions]) {
      text(link.label, 'link label');
      text(link.href, 'link href');
    }
    const whatWeDo = content.navigation.links.find(link => link.label === 'What we do');
    const industries = whatWeDo.groups.find(group => group.label === 'Industries');
    const services = whatWeDo.groups.find(group => group.label === 'Services');
    assert.equal(industries.items.length, 13);
    assert.equal(services.items.length, 8);
    for (const section of content.navigation.links) {
      assert.ok(section.groups?.length, `${section.label} needs at least one navigation group`);
      for (const group of section.groups) {
        text(group.label, 'navigation category');
        if (group.items) {
          assert.ok(group.items.length, `${group.label} needs at least one destination`);
          for (const item of group.items) {
            text(item.label, 'navigation destination');
            text(item.href, 'navigation destination href');
          }
        } else {
          text(group.href, 'navigation category href');
        }
      }
    }
    for (const photo of content.careers.photos) assert.ok(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].includes(photo.position));
    for (const photo of content.careers.photos) assert.ok(typeof photo.depth === 'number' && photo.depth >= 0 && photo.depth <= 1, `${photo.position} needs a depth from 0 to 1`);
    for (const row of content.footer.quickLinks) {
      assert.ok(Array.isArray(row) && row.length);
      for (const link of row) { text(link.label, 'footer link label'); text(link.href ?? link.prompt, 'footer link destination or prompt'); }
    }
  });

  it('matches the Components carousel article content without card CTAs', () => {
    const fields = ['image', 'imagePosition', 'category', 'readTime', 'title', 'description'];
    const visibleContent = item => Object.fromEntries(fields.map(field => [field, item[field]]));
    assert.deepEqual(content.insights.items.map(visibleContent), ARTICLE_ITEMS.map(visibleContent));
    for (const item of content.insights.items) {
      assert.equal(item.type, 'article');
      assert.equal(item.action, undefined);
      assert.equal(item.actionHref, undefined);
    }
  });

  it('references existing local media files', () => {
    const mediaKeys = new Set(['image', 'src', 'logoImage', 'secondaryLogoImage', 'emblemImage', 'backgroundImage', 'backgroundVideo']);
    walk(content, (key, value, path) => {
      if (!mediaKeys.has(key) || !value) return;
      text(value, path);
      if (/^https?:\/\//.test(value)) return;
      const location = value === '/jaguar_s11_reveal_16x9.mp4'
        ? new URL('../../jaguar_s11_reveal_16x9.mp4', import.meta.url)
        : new URL(`../../public${value}`, import.meta.url);
      assert.ok(existsSync(location), `${path} points to a missing asset: ${value}`);
    });
  });

  it('uses supported link formats and valid homepage anchors', () => {
    const ids = new Set(['hero', 'intro', 'transformation', 'insights', 'caseStudies', 'news', 'careers', 'footer'].map(section => content[section].id));
    walk(content, (key, value, path) => {
      if (!/href$/i.test(key) || !value) return;
      assert.match(value, /^(?:#|\/(?!\/)|https?:\/\/|mailto:|tel:)/, `${path} must be a site path, anchor or supported URL`);
      if (value.startsWith('#')) assert.ok(ids.has(value.slice(1)), `${path} references an unknown homepage anchor`);
    });
    for (const item of content.insights.items) assert.ok(['article', 'report'].includes(item.type));
    for (const action of content.careers.actions) assert.ok(['primary', 'secondary', 'tertiary', 'outline'].includes(action.variant));
  });
});