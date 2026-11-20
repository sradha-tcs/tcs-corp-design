export function canvasHref(prompt = '') {
  const query = prompt.trim();
  return query ? `/canvas?${new URLSearchParams({ prompt: query })}` : '/canvas';
}