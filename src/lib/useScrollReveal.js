import { useEffect, useRef } from 'react';

export default function useScrollReveal() {
  const revealRef = useRef(null);

  useEffect(() => {
    const element = revealRef.current;
    if (!element) return undefined;

    const reveal = () => element.setAttribute('data-scroll-revealed', 'true');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bounds = element.getBoundingClientRect();

    const inViewport = bounds.top < window.innerHeight
      && bounds.bottom > 0
      && bounds.left < window.innerWidth
      && bounds.right > 0;

    if (reduceMotion || !('IntersectionObserver' in window) || inViewport) {
      reveal();
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        reveal();
        observer.disconnect();
      }
    }, { threshold: .12, rootMargin: '0px 0px -32px 0px' });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return revealRef;
}