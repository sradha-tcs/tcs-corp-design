import { useEffect, useRef, useState } from 'react';
import { getPillarDiagram, PILLAR_DIAGRAM_STAGES } from '../../lib/pillarDiagram.js';
import './PillarDiagram.css';

const TILE_TOP = 'M0 -17.32 30 0 0 17.32 -30 0Z';
const TILE_SIDES = 'M-30 0V12L0 29.32 30 12V0M0 17.32V29.32';

function Equipment({ type }) {
  if (type === 'robot') {
    return (
      <g className="pillar-diagram__equipment">
        <path d="M-12 0 0 -7 12 0 0 7ZM0 -2V-22L-15 -36 -5 -52 10 -44 14 -31M10 -44 21 -49 25 -43 17 -38" />
        <circle cx="0" cy="-22" r="3" />
        <circle cx="-15" cy="-36" r="3" />
      </g>
    );
  }
  if (type === 'factory') {
    return (
      <g className="pillar-diagram__equipment">
        <path d="M-19 2V-22L-6 -29V-17L7 -24V-12L20 -19V2L0 14ZM0 14V-5M-19 -22 0 -11 20 -19M10 -18V-43L16 -46V-21M-12 -8V0M-5 -4V4M6 -3V5M13 -7V1" />
      </g>
    );
  }
  if (type === 'interface') {
    return (
      <g className="pillar-diagram__equipment">
        <path d="M-20 -34 12 -16V5L-20 -13ZM-16 -26 7 -13V-1L-16 -14ZM-4 -4V10M-14 16 -4 10 7 16M-12 -17 -7 -12 -1 -15 4 -8" />
      </g>
    );
  }
  return (
    <g className="pillar-diagram__equipment">
      <path d="M-9 -28 0 -33 9 -28V-3L0 2 -9 -3ZM-9 -28 0 -23 9 -28M0 -23V2M-5 -18 -2 -16M-5 -11 -2 -9M13 -24Q23 -18 13 -12M17 -29Q33 -18 17 -7" />
    </g>
  );
}

export default function PillarDiagram({ stage = 0, staticScene = false, loop = false }) {
  const graphicRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [loopStage, setLoopStage] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const scene = getPillarDiagram(loop ? loopStage : stage);

  useEffect(() => {
    if (!loop) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() {
      setReducedMotion(media.matches);
    }
    media.addEventListener('change', updateMotion);
    return () => media.removeEventListener('change', updateMotion);
  }, [loop]);

  useEffect(() => {
    if (!loop || staticScene || reducedMotion || !visible) return undefined;
    const duration = getComputedStyle(graphicRef.current).getPropertyValue('--motion-reveal-duration').trim();
    const interval = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000) * 7;
    let timer;
    function updatePlayback() {
      window.clearInterval(timer);
      if (!document.hidden) timer = window.setInterval(() => setLoopStage(current => (current + 1) % PILLAR_DIAGRAM_STAGES.length), interval);
    }
    document.addEventListener('visibilitychange', updatePlayback);
    updatePlayback();
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updatePlayback);
    };
  }, [loop, staticScene, reducedMotion, visible]);

  useEffect(() => {
    if (staticScene) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(graphicRef.current);
    return () => observer.disconnect();
  }, [staticScene]);

  return (
    <svg className="pillar-diagram" ref={graphicRef} viewBox="0 60 640 560" data-stage={scene.stage} data-static={staticScene || (loop && reducedMotion)} data-visible={visible} data-loop={loop} aria-hidden="true" focusable="false">
      <g className="pillar-diagram__ground">
        <path d="M320 232 596 392 320 552 44 392Z" />
        <path d="M136 339 412 499M228 285 504 445M136 445 412 285M228 499 504 339" />
        <path className="pillar-diagram__axis" d="M320 552V610M44 392V346M596 392V346" />
      </g>

      <g className="pillar-diagram__connections">
        {scene.connections.map(connection => (
          <path key={connection.id} className="pillar-diagram__route" d={connection.path} vectorEffect="non-scaling-stroke" style={{ d: `path("${connection.path}")` }} />
        ))}
      </g>

      <g className="pillar-diagram__stems">
        {scene.nodes.map(node => (
          <path key={node.id} className="pillar-diagram__stem" d={`M${node.base.x} ${node.base.y}L${node.x} ${node.y}`} vectorEffect="non-scaling-stroke" style={{ d: `path("M${node.base.x} ${node.base.y}L${node.x} ${node.y}")` }} />
        ))}
      </g>

      {scene.nodes.map(node => (
        <g key={node.id} className="pillar-diagram__node" data-core={node.id === 0 || node.id === 12} data-node={node.id} style={{ transform: `translate(${node.x}px, ${node.y}px) scale(${node.scale})` }}>
          <path className="pillar-diagram__tile" d={TILE_TOP} vectorEffect="non-scaling-stroke" />
          <path className="pillar-diagram__sides" d={TILE_SIDES} vectorEffect="non-scaling-stroke" />
          <path className="pillar-diagram__tile-grid" d="M-15 -8.66 15 8.66M15 -8.66 -15 8.66" vectorEffect="non-scaling-stroke" />
          <g className="pillar-diagram__rack">
            <path d="M-22 8 0 20 22 8M-22 12 0 24 22 12" vectorEffect="non-scaling-stroke" />
            <path className="pillar-diagram__accent" d="M-17 13 -13 15M-9 17 -5 19M5 19 9 17M13 15 17 13" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="pillar-diagram__agent">
            <path d="M0 -11 12 -4 0 3 -12 -4ZM-10 5 0 11 10 5" vectorEffect="non-scaling-stroke" />
          </g>
        </g>
      ))}

      <g className="pillar-diagram__chip" transform="translate(320 296)">
        <path d="M0 -14 24 0 0 14 -24 0ZM0 -7 12 0 0 7 -12 0Z" />
        <path d="M-17 -10 -23 -14M-9 -15 -15 -19M9 -15 15 -19M17 -10 23 -14M-17 10 -23 14M-9 15 -15 19M9 15 15 19M17 10 23 14" />
      </g>

      <g className="pillar-diagram__outcomes">
        {[['interface', 1], ['robot', 2], ['factory', 3], ['sensor', 4]].map(([type, index]) => (
          <g key={type} style={{ transform: `translate(${scene.nodes[index].x}px, ${scene.nodes[index].y}px) scale(1.45)` }}>
            <Equipment type={type} />
          </g>
        ))}
      </g>
    </svg>
  );
}