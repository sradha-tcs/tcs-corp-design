import { useEffect, useState } from 'react';
import Button from '../Button/Button.jsx';
import { FeatureCard } from '../Cards/Cards.jsx';
import CarouselNavigation from '../CarouselNavigation/CarouselNavigation.jsx';
import './FeatureCardCarousel.css';

export default function FeatureCardCarousel({
  id = 'feature-card-carousel',
  title = 'Featured stories',
  actionLabel = 'More impact',
  actionHref = '#',
  items = [],
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(current => Math.min(current, Math.max(items.length - 1, 0)));
  }, [items.length]);

  return (
    <section className="section feature-card-carousel" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading">
          <h2 id={`${id}-title`}>{title}</h2>
          {actionLabel && <Button href={actionHref} variant="tertiary">{actionLabel}</Button>}
        </div>
        <div className="feature-card-carousel__viewport">
          <div className="feature-card-carousel__track" aria-live="polite">
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <FeatureCard
                  key={`${item.title}-${index}`}
                  className="feature-card-carousel__card"
                  item={item}
                  variant="image"
                  isHidden={!isActive}
                />
              );
            })}
          </div>
          <CarouselNavigation
            label="feature cards"
            canScrollPrevious={activeIndex > 0}
            canScrollNext={activeIndex < items.length - 1}
            onPrevious={() => setActiveIndex(index => Math.max(0, index - 1))}
            onNext={() => setActiveIndex(index => Math.min(items.length - 1, index + 1))}
          />
        </div>
      </div>
    </section>
  );
}
