import { useEffect, useRef, useState } from 'react';

const START_VIEWPORT_RATIO = 0.96;
const END_VIEWPORT_RATIO = 0.25;
const PROGRESS_ENDPOINT_EPSILON = 0.001;
const WORD_REVEAL_TAIL = 4;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function useScrollTextProgress(targetRef) {
  const internalRef = useRef(null);
  const ref = targetRef ?? internalRef;
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function update() {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const start = window.innerHeight * START_VIEWPORT_RATIO;
      const end = window.innerHeight * END_VIEWPORT_RATIO;
      const rawProgress = motionPreference.matches ? 1 : clamp((start - bounds.top) / (start - end), 0, 1);
      const progress = rawProgress >= 1 - PROGRESS_ENDPOINT_EPSILON ? 1 : rawProgress <= PROGRESS_ENDPOINT_EPSILON ? 0 : rawProgress;
      const words = element.querySelectorAll('[data-scroll-word]');
      const wordCount = words.length;
      const styles = getComputedStyle(element);
      const distance = Number.parseFloat(styles.getPropertyValue('--motion-footer-word-distance')) || 16;
      const blur = Number.parseFloat(styles.getPropertyValue('--motion-footer-word-blur')) || 4;

      element.style.setProperty('--scroll-progress', `${progress * 100}%`);

      words.forEach((word, index) => {
        const wordIndex = Number(word.style.getPropertyValue('--word-index')) || index;
        const revealProgress = progress * (wordCount + WORD_REVEAL_TAIL * 2);
        const wordProgress = clamp(
          (revealProgress - wordIndex - WORD_REVEAL_TAIL) / (WORD_REVEAL_TAIL + 1),
          0,
          1,
        );
        word.style.setProperty('--word-progress', wordProgress.toString());
        word.style.setProperty('--word-offset', `${distance * (1 - wordProgress)}px`);
        word.style.setProperty('--word-blur', `${blur * (1 - wordProgress)}px`);
      });

      if (progress === 1) setComplete(true);
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(element, { childList: true, subtree: true });
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(element);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    motionPreference.addEventListener('change', scheduleUpdate);
    scheduleUpdate();

    return () => {
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      motionPreference.removeEventListener('change', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ref]);

  return { ref, complete };
}