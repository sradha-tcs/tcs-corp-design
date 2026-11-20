import { createPreviewAnswer } from './canvasResponse.js';

export async function requestCanvasAnswer(messages, signal) {
  let response;
  try {
    response = await fetch('/api/canvas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }), signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    if (error instanceof TypeError) return createPreviewAnswer(messages);
    throw error;
  }
  if (response.status === 404 || response.status === 405) return createPreviewAnswer(messages);
  if (!response.ok) throw new Error('The response service is unavailable. Please try again.');
  const result = await response.json();
  if (typeof result.answer !== 'string' || !result.answer.trim()) throw new Error('The response was empty. Please try again.');
  return { ...createPreviewAnswer(messages), ...result };
}