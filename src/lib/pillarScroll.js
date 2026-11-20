export function getPillarIndex(scrollOffset, scrollRange, count) {
  if (count < 2 || scrollRange <= 0) return 0;
  const progress = Math.max(0, Math.min(1, scrollOffset / scrollRange));
  return Math.min(count - 1, Math.floor(progress * count));
}

export function getPillarOffset(index, scrollRange, count) {
  if (count < 2 || scrollRange <= 0) return 0;
  const target = Math.max(0, Math.min(count - 1, index));
  return target === 0 ? 0 : (target + .5) / count * scrollRange;
}