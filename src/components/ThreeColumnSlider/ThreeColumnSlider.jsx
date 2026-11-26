import { useEffect, useRef } from 'react';
import Button from '../Button/Button.jsx';
import { ArticleCard, VideoCard } from '../Cards/Cards.jsx';
import CarouselNavigation, { useCarouselNavigation } from '../CarouselNavigation/CarouselNavigation.jsx';
import homepage from '../../data/homepage.json';

const DEFAULT_ITEMS = [...homepage.caseStudies.items, ...homepage.caseStudies.items];

export default function ThreeColumnSlider({
  id = homepage.caseStudies.id,
  title = homepage.caseStudies.title,
  actionHref = homepage.caseStudies.actionHref,
  actionLabel = homepage.caseStudies.actionLabel,
  items = DEFAULT_ITEMS,
}) {
  const trackRef = useRef(null);
  const carouselRef = useRef(null);
  const navigation = useCarouselNavigation(trackRef, '.case-card');

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    function updateControls() {
      const image = track.querySelector('.case-card__image');
      const controls = carouselRef.current?.querySelector('.carousel-controls');
      if (image && controls) controls.style.height = `${image.getBoundingClientRect().height}px`;
    }

    updateControls();
    track.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls);
    const observer = new ResizeObserver(updateControls);
    observer.observe(track);

    return () => {
      track.removeEventListener('scroll', updateControls);
      window.removeEventListener('resize', updateControls);
      observer.disconnect();
    };
  }, [items]);

  return (
    <section className="section case-section" id={id}>
      <div className="section-inner">
        <div className="section-heading section-heading--light">
          <h2>{title}</h2>
          <Button href={actionHref} variant="tertiary">{actionLabel}</Button>
        </div>
        <div className="case-carousel" ref={carouselRef}>
          <div className="case-track" ref={trackRef}>
            {items.map((item, index) => item.kind === 'video'
              ? <VideoCard item={item} key={`${item.title}-${index}`} />
              : <ArticleCard item={item} variant="case-study" key={`${item.company}-${index}`} />)}
          </div>
          <CarouselNavigation
            label="case studies"
            {...navigation}
            onPrevious={navigation.movePrevious}
            onNext={navigation.moveNext}
          />
        </div>
      </div>
    </section>
  );
}