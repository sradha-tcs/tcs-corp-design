import { useEffect, useRef } from 'react';
import './PageTransition.css';

export default function PageTransition({ phase }) {
  const displacementAnimationRef = useRef(null);

  useEffect(() => {
    if (phase !== 'idle') {
      displacementAnimationRef.current?.beginElement();
    }
  }, [phase]);

  return (
    <>
      <svg className="page-transition__filters" aria-hidden="true" focusable="false">
        <filter id="page-warp" x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .035" numOctaves="1" seed="8" result="warp-noise" />
          <feDisplacementMap in="SourceGraphic" in2="warp-noise" scale="0" xChannelSelector="R" yChannelSelector="G">
            <animate
              ref={displacementAnimationRef}
              attributeName="scale"
              values="0;28;0"
              dur={phase === 'cover' ? '560ms' : '700ms'}
              begin="indefinite"
              fill="freeze"
            />
          </feDisplacementMap>
        </filter>
      </svg>
      <div
        aria-hidden="true"
        className={`page-transition${phase === 'idle' ? '' : ` page-transition--${phase}`}`}
      />
    </>
  );
}