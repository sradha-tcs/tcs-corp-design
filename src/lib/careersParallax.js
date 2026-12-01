const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// -1 as the section enters at the bottom of the viewport, 0 when centred, 1 as it leaves at the top.
export function sectionProgress({ top, height }, viewportHeight) {
  const travel = (viewportHeight + height) / 2;
  if (travel <= 0) return 0;
  const offsetFromCentre = viewportHeight / 2 - (top + height / 2);
  return clamp(offsetFromCentre / travel, -1, 1);
}
