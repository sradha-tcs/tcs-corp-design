import { useEffect, useId, useRef, useState } from 'react';
import './GlowOutline.css';

const MOTIONS = {
  '1': 'glow-run-1',
  '2': 'glow-run-2',
  '2-soft': 'glow-run-2-soft',
  '2-strong': 'glow-run-2-strong',
  '4': 'glow-run-4',
};

const SLICES = 24;

// Shared "Wide halo" variant used by the prompt bar and pills.
export const WIDE_HALO = { length: 70, haloWidth: 40, blur: 22, haloOpacity: 0.4, duration: 5, motion: '2' };

// Width envelope from tail (0) to head (1): zero at both ends; skew 1 is symmetric, higher skews fatten the front.
const taper = (p, skew) => Math.sin(Math.PI * p ** skew);

function smoothstep(t) {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * (3 - 2 * c);
}

// The glow is a run of short slices travelling the host's perimeter, so shape and brightness stay even on any host.
// `length` is the whole glow; the front `split` is blue, the tail yellow, blended across `overlap` of the length.
export default function GlowOutline({
  active = false,
  colors = ['blue', 'yellow'],
  lobes = 1,
  length = 55,
  split = 0.5,
  overlap = 0.4,
  skew = 1,
  haloWidth = 12,
  blur = 10,
  haloOpacity = 0.85,
  duration = 4.5,
  motion = '2',
  radius,
}) {
  const ref = useRef(null);
  const id = useId().replace(/:/g, '');
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return undefined;
    const measure = () => setSize({ width: host.offsetWidth, height: host.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const pad = Math.ceil(blur * 3 + haloWidth);
  const period = 100 / lobes;
  const single = colors.length === 1;
  const sliceLength = length / SLICES;
  const slices = Array.from({ length: SLICES }, (_, index) => {
    const p = (index + 0.5) / SLICES;
    const blue = single ? 1 : smoothstep((p - (1 - split)) / overlap + 0.5);
    const dash = sliceLength * 1.2;
    const start = index * sliceLength;
    return {
      strokeWidth: haloWidth * taper(p, skew),
      stroke: `color-mix(in srgb, var(--glow-blue) ${Math.round(blue * 100)}%, var(--glow-end))`,
      strokeDasharray: `0 ${start} ${dash} ${Math.max(0, period - start - dash)}`,
    };
  }).filter(slice => slice.strokeWidth > 0.5);
  const corner = Math.min(radius ?? height / 2, height / 2);
  const halo = { x: 0, y: 0, width, height, rx: corner };

  function runs(rect) {
    return slices.map(({ strokeWidth, stroke, strokeDasharray }, index) => (
      <rect
        key={index}
        className="glow-outline__run"
        {...rect}
        pathLength="100"
        strokeWidth={strokeWidth}
        style={{ stroke, strokeDasharray, animationDuration: `${duration}s` }}
      />
    ));
  }

  return (
    <svg
      ref={ref}
      className="glow-outline"
      data-active={active}
      width={width}
      height={height}
      aria-hidden="true"
      focusable="false"
      style={{ '--glow-anim': MOTIONS[motion] }}
    >
      {width > 0 && (
        <>
          <defs>
            <filter id={`${id}-blur`} filterUnits="userSpaceOnUse" x={-pad} y={-pad} width={width + pad * 2} height={height + pad * 2}>
              <feGaussianBlur stdDeviation={blur} />
            </filter>
            <mask id={`${id}-hole`} maskUnits="userSpaceOnUse" x={-pad} y={-pad} width={width + pad * 2} height={height + pad * 2}>
              <rect x={-pad} y={-pad} width={width + pad * 2} height={height + pad * 2} fill="#fff" />
              <rect x="0.5" y="0.5" width={width - 1} height={height - 1} rx={Math.max(0, corner - 0.5)} fill="#000" />
            </mask>
          </defs>
          <g mask={`url(#${id}-hole)`} opacity={haloOpacity}>
            <g filter={`url(#${id}-blur)`}>{runs(halo)}</g>
          </g>
        </>
      )}
    </svg>
  );
}
