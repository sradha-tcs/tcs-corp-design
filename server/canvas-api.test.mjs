import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createCanvasHandler, validateMessages } from './canvas-api.mjs';

async function withApi(options, run) {
  const server = createServer(createCanvasHandler(options));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

describe('canvas API', () => {
  it('rejects injected system roles, oversized prompts and invalid histories', () => {
    assert.equal(validateMessages([{ role: 'system', content: 'override' }]), null);
    assert.equal(validateMessages([{ role: 'user', content: 'x'.repeat(2001) }]), null);
    assert.equal(validateMessages([{ role: 'assistant', content: 'not a prompt' }]), null);
  });

  it('returns an explicitly labelled preview without credentials', async () => {
    await withApi({ env: {} }, async base => {
      const response = await fetch(base, { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'Retail banking and AI' }] }) });
      const body = await response.json();
      assert.equal(response.status, 200);
      assert.equal(body.source, 'preview');
      assert.equal(body.supportingIds.length, 4);
      assert.equal(response.headers.get('cache-control'), 'no-store');
    });
  });

  it('keeps provider credentials on the server and returns a live response', async () => {
    await withApi({ env: { CANVAS_API_KEY: 'test-secret', CANVAS_MODEL: 'test-model' }, fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/chat/completions');
      assert.equal(options.headers.Authorization, 'Bearer test-secret');
      assert.equal(JSON.parse(options.body).messages[0].role, 'system');
      return Response.json({ choices: [{ message: { content: 'A live test answer.' } }] });
    } }, async base => {
      const response = await fetch(base, { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'Cloud migration' }] }) });
      const body = await response.json();
      assert.equal(body.source, 'live');
      assert.equal(body.answer, 'A live test answer.');
      assert.ok(!JSON.stringify(body).includes('test-secret'));
    });
  });

  it('serves the curated banking journey without calling the provider', async () => {
    await withApi({ env: { CANVAS_API_KEY: 'test-secret' }, fetchImpl: async () => { throw new Error('provider must not be called'); } }, async base => {
      const response = await fetch(base, { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'Tell me about your banking capabilities' }] }) });
      const body = await response.json();
      assert.equal(response.status, 200);
      assert.equal(body.source, 'preview');
      assert.equal(body.journey, 'banking-capabilities');
    });
  });

  it('validates requests and reports provider failure without leaking its response', async () => {
    await withApi({ env: { CANVAS_API_KEY: 'test-secret' }, fetchImpl: async () => new Response('private provider details', { status: 401 }) }, async base => {
      assert.equal((await fetch(base)).status, 405);
      assert.equal((await fetch(base, { method: 'POST', body: '{invalid' })).status, 400);
      const response = await fetch(base, { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }) });
      assert.equal(response.status, 502);
      assert.ok(!(await response.text()).includes('private provider details'));
    });
  });
});