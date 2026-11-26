import { useEffect, useRef, useState } from 'react';
import Pill from '../Pill/Pill.jsx';
import CarouselNavigation from '../CarouselNavigation/CarouselNavigation.jsx';
import PillarDiagram from './PillarDiagram.jsx';
import { canvasHref } from '../../lib/canvasNavigation.js';
import { getPillarIndex, getPillarOffset } from '../../lib/pillarScroll.js';
import './PillarScroll.css';

const LINEAR_QUERY = '(prefers-reduced-motion: reduce), (max-height: 799px)';

export default function PillarScroll({ items, id = 'infrastructure-to-intelligence' }) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [linear, setLinear] = useState(() => window.matchMedia(LINEAR_QUERY).matches);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !viewportRef.current) return undefined;
    const media = window.matchMedia(LINEAR_QUERY);
    let frame;
    let disposed = false;
    function alignCapabilities() {
      if (disposed) return;
      if (media.matches) {
        section.style.removeProperty('--pillar-capabilities-height');
        section.style.removeProperty('--pillar-description-height');
        return;
      }
      const descriptionHeight = Math.max(...[...section.querySelectorAll('.pillar-scroll__description')].map(description => description.offsetHeight));
      const descriptionValue = `${Math.ceil(descriptionHeight)}px`;
      if (section.style.getPropertyValue('--pillar-description-height') !== descriptionValue) section.style.setProperty('--pillar-description-height', descriptionValue);
      const height = Math.max(...[...section.querySelectorAll('.pillar-scroll__capabilities')].map(capabilities => {
        const label = capabilities.firstElementChild;
        const pills = capabilities.lastElementChild;
        return label.offsetHeight + parseFloat(getComputedStyle(label).marginBottom) + pills.offsetHeight + parseFloat(getComputedStyle(capabilities).marginTop);
      }));
      const value = `${Math.ceil(height)}px`;
      if (section.style.getPropertyValue('--pillar-capabilities-height') !== value) section.style.setProperty('--pillar-capabilities-height', value);
    }
    function update() {
      const viewport = viewportRef.current;
      if (disposed || media.matches || !viewport) return;
      const range = section.offsetHeight - viewport.offsetHeight;
      setActiveIndex(getPillarIndex(-section.getBoundingClientRect().top, range, items.length));
    }
    function scheduleUpdate() {
      if (disposed) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(update);
    }
    function updateMode() {
      if (disposed) return;
      setLinear(media.matches);
      scheduleUpdate();
    }
    const observer = new ResizeObserver(() => {
      alignCapabilities();
      scheduleUpdate();
    });
    observer.observe(section);
    observer.observe(viewportRef.current);
    section.querySelectorAll('.pillar-scroll__description, .pillar-scroll__capabilities > p, .pillar-scroll__pills').forEach(element => observer.observe(element));
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    media.addEventListener('change', updateMode);
    alignCapabilities();
    document.fonts.ready.then(() => {
      if (!disposed) alignCapabilities();
    });
    update();
    return () => {
      disposed = true;
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      media.removeEventListener('change', updateMode);
    };
  }, [items.length]);

  function navigate(index) {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const range = section.offsetHeight - viewport.offsetHeight;
    window.scrollTo({ top: top + getPillarOffset(index, range, items.length), behavior: 'smooth' });
  }

  return (
    <section className="pillar-scroll" id={id} ref={sectionRef} style={{ '--pillar-count': items.length }} aria-labelledby={`${id}-title`}>
      <h2 className="sr-only" id={`${id}-title`}>Infrastructure to intelligence</h2>
      <div className="pillar-scroll__viewport" ref={viewportRef}>
        <div className="pillar-scroll__stage">
          {items.map((item, index) => {
            const active = linear || activeIndex === index;
            return (
              <article key={item.id} id={item.id} className="pillar-scroll__slide" data-active={active} aria-hidden={!active} inert={!active} aria-labelledby={`${item.id}-title`}>
                <div className="pillar-scroll__copy">
                  <h3 className="eyebrow" id={`${item.id}-title`}>{item.title}</h3>
                  <p className="pillar-scroll__description">{item.description}</p>
                  <div className="pillar-scroll__capabilities">
                    <p>Our capabilities</p>
                    <div className="pillar-scroll__pills">
                      {item.capabilities.map(capability => (
                        <Pill key={capability} href={canvasHref(`Tell me about TCS ${capability}`)}>{capability}</Pill>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="pillar-scroll__art" aria-hidden="true">
                  {linear && <PillarDiagram stage={index} staticScene />}
                </div>
              </article>
            );
          })}
          {!linear && (
            <div className="pillar-scroll__scene" aria-hidden="true">
              <div className="pillar-scroll__art"><PillarDiagram stage={activeIndex} /></div>
            </div>
          )}
        </div>
        {!linear && (
          <div className="pillar-scroll__navigation">
            <p className="pillar-scroll__position" role="status" aria-live="polite" aria-atomic="true">
              <span>{String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
              <span className="sr-only">{items[activeIndex].title}</span>
            </p>
            <CarouselNavigation label="capability slides" placement="inline" canScrollPrevious={activeIndex > 0} canScrollNext={activeIndex < items.length - 1} onPrevious={() => navigate(activeIndex - 1)} onNext={() => navigate(activeIndex + 1)} />
          </div>
        )}
      </div>
    </section>
  );
}