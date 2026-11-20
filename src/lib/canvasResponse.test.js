import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createPreviewAnswer, detectTopic, getSupportingContent } from './canvasResponse.js';

describe('canvas preview responses', () => {
  it('responds to banking prompts with four real catalog items and refinements', () => {
    const response = createPreviewAnswer([{ role: 'user', content: 'How can we adopt agentic AI in retail banking?' }]);
    assert.equal(response.topic, 'banking');
    assert.match(response.answer, /human approval/i);
    assert.equal(response.source, 'preview');
    assert.equal(getSupportingContent(response.supportingIds).length, 4);
    assert.equal(response.refinements.length, 4);
  });

  it('retains the topic for a context-dependent refinement', () => {
    const messages = [{ role: 'user', content: 'Agentic AI in retail banking' }, { role: 'user', content: 'Show me the lowest risk use cases' }];
    assert.equal(detectTopic(messages), 'banking');
    assert.match(createPreviewAnswer(messages).answer, /Knowledge retrieval/);
  });

  it('uses the latest explicit topic when the conversation changes direction', () => {
    assert.equal(detectTopic([{ role: 'user', content: 'Retail banking' }, { role: 'user', content: 'Now focus on cloud migration' }]), 'cloud');
  });

  it('does not mistake human-oversight refinements for careers questions', () => {
    const messages = [{ role: 'user', content: 'Agentic AI in retail banking' }, { role: 'user', content: 'Explain the role of human oversight' }];
    assert.equal(detectTopic(messages), 'banking');
    assert.match(createPreviewAnswer(messages).answer, /banking workflow/);
    assert.equal(detectTopic([{ role: 'user', content: 'Help me find a role with TCS' }]), 'careers');
  });

  it('does not invent live investor information or legal approval', () => {
    assert.match(createPreviewAnswer([{ role: 'user', content: 'Invest in TCS' }]).answer, /does not have a live financial-data feed/);
    assert.match(createPreviewAnswer([{ role: 'user', content: 'Focus on UK regulation' }]).answer, /not legal advice/);
  });

  it('returns only known supporting content and removes duplicate IDs', () => {
    assert.equal(getSupportingContent(['factory-floor', 'factory-floor', 'missing']).length, 1);
  });
});