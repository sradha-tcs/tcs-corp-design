import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import './CarouselNavigation.css';

export function useCarouselNavigation(trackRef, itemSelector = ':scope > *') {
  const [state, setState] = useState({ canScrollPrevious: false, canScrollNext: false, progress: 0, thumbSize: 1 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    function update() {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const nextState = {
        canScrollPrevious: track.scrollLeft > 1,
        canScrollNext: maxScroll > 1 && track.scrollLeft < maxScroll - 1,
        progress: maxScroll > 1 ? track.scrollLeft / maxScroll : 0,
        thumbSize: track.scrollWidth > 0 ? Math.min(1, track.clientWidth / track.scrollWidth) : 1,
      };
      setState(current => (
        current.canScrollPrevious === nextState.canScrollPrevious
        && current.canScrollNext === nextState.canScrollNext
        && Math.abs(current.progress - nextState.progress) < .002
        && Math.abs(current.thumbSize - nextState.thumbSize) < .002
          ? current
          : nextState
      ));
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    resizeObserver?.observe(track);
    [...track.children].forEach(child => resizeObserver?.observe(child));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      resizeObserver?.disconnect();
    };
  }, [trackRef, itemSelector]);

  function move(direction) {
    const track = trackRef.current;
    if (!track) return;
    const firstItem = track.querySelector(itemSelector);
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
    const distance = (firstItem?.getBoundingClientRect().width ?? track.clientWidth) + gap;
    track.scrollBy({ left: direction * distance, behavior: 'smooth' });
  }

  return {
    ...state,
    movePrevious: () => move(-1),
    moveNext: () => move(1),
  };
}

export default function CarouselNavigation({
  label = 'Carousel',
  canScrollPrevious,
  canScrollNext,
  onPrevious,
  onNext,
  placement = 'overlay',
}) {
  return (
    <div className={`carousel-navigation carousel-navigation--${placement}`}>
      <div className={`carousel-controls${placement === 'inline' ? ' carousel-controls--inline' : ''}`} role="group" aria-label={`${label} controls`}>
        <button
          className="case-arrow case-arrow--previous"
          type="button"
          aria-label={`Previous ${label.toLowerCase()}`}
          disabled={!canScrollPrevious}
          onClick={onPrevious}
        >
          <ArrowLeft size={24} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          className="case-arrow case-arrow--next"
          type="button"
          aria-label={`Next ${label.toLowerCase()}`}
          disabled={!canScrollNext}
          onClick={onNext}
        >
          <ArrowRight size={24} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}