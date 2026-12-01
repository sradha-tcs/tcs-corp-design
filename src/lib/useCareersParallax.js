import { useEffect, useRef } from 'react';
import { sectionProgress } from './careersParallax.js';

export default function useCareersParallax() {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let nearViewport = false;

    function update() {
      frame = 0;
      const progress = reduceMotion.matches ? 0 : sectionProgress(element.getBoundingClientRect(), window.innerHeight);
      element.style.setProperty('--parallax-progress', progress.toFixed(4));
    }

    function schedule() {
      if (nearViewport && !frame) frame = window.requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(([entry]) => {
      nearViewport = entry.isIntersecting;
      schedule();
    }, { rootMargin: '25% 0px' });
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduceMotion.addEventListener('change', schedule);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduceMotion.removeEventListener('change', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
