import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createPreviewAnswer, getSupportingContent } from '../src/lib/canvasResponse.js';

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(payload));
}

export function validateMessages(value) {
  if (!Array.isArray(value) || !value.length || value.length > 16) return null;
  const messages = [];
  for (const message of value) {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') return null;
    const content = message.content.trim();
    if (!content || content.length > (message.role === 'user' ? 2000 : 20000)) return null;
    messages.push({ role: message.role, content });
  }
  return messages.at(-1).role === 'user' ? messages : null;
}

export function createCanvasHandler({ env = process.env, fetchImpl = fetch } = {}) {
  return async function handleCanvas(request, response) {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return sendJson(response, 405, { error: 'Use POST for canvas responses.' });
    }
    if (request.headers.origin) {
      try {
        if (new URL(request.headers.origin).host !== request.headers.host) return sendJson(response, 403, { error: 'Cross-origin requests are not allowed.' });
      } catch {
        return sendJson(response, 403, { error: 'Invalid request origin.' });
      }
    }
    let payload;
    try {
      let raw = '';
      for await (const chunk of request) {
        raw += chunk.toString();
        if (Buffer.byteLength(raw) > 131072) return sendJson(response, 413, { error: 'Conversation is too large.' });
      }
      payload = JSON.parse(raw);
    } catch {
      return sendJson(response, 400, { error: 'A JSON conversation is required.' });
    }
    const messages = validateMessages(payload?.messages);
    if (!messages) return sendJson(response, 400, { error: 'Provide up to 16 valid messages ending with a user prompt of at most 2000 characters.' });
    const preview = createPreviewAnswer(messages);
    if (!env.CANVAS_API_KEY || preview.journey) return sendJson(response, 200, preview);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    response.on('close', () => { if (!response.writableEnded) controller.abort(); });
    try {
      const supporting = getSupportingContent(preview.supportingIds).map(item => ({ title: item.title, description: item.description ?? '', category: item.category ?? item.eyebrow ?? item.company }));
      const system = `You are a prototype TCS website guide. Respond in clear, concise Markdown and carry forward relevant conversation context. Distinguish general suggestions from verified facts. Never fabricate client outcomes, current financial figures, regulations, contact details, citations, bookings or access to TCS internal systems. Do not claim to be Adobe Brand Concierge. Use this website catalog as limited supporting context: ${JSON.stringify(supporting)}. For current careers, investor information or contacting TCS, direct users to the official tcs.com website. Prefer a short introduction, useful bullet points and a practical next step. Do not include invented sources or a related-content section; the UI provides related cards.`;
      const base = (env.CANVAS_API_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const upstream = await fetchImpl(`${base}/chat/completions`, {
        method: 'POST', signal: controller.signal,
        headers: { Authorization: `Bearer ${env.CANVAS_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: env.CANVAS_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: system }, ...messages], max_tokens: 1200, stream: false }),
      });
      if (!upstream.ok) throw new Error('Provider request failed');
      const data = await upstream.json();
      console.log('Upstream response data:', data);
      const answer = data.choices?.[0]?.message?.content;
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('Provider returned an empty response');
      if (!response.destroyed) sendJson(response, 200, { ...preview, answer: answer.slice(0, 20000), source: 'live' });
    } catch {
      if (!response.destroyed) sendJson(response, 502, { error: 'The response engine is unavailable. Please try again.' });
    } finally {
      clearTimeout(timeout);
    }
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const handler = createCanvasHandler();
  const port = Number(process.env.CANVAS_PORT) || 8787;
  createServer((request, response) => {
    if (request.url?.split('?')[0] !== '/api/canvas') return sendJson(response, 404, { error: 'Not found.' });
    return handler(request, response);
  }).listen(port, '127.0.0.1', () => console.log(`Canvas API: http://127.0.0.1:${port}/api/canvas (${process.env.CANVAS_API_KEY ? 'live' : 'preview'})`));
}