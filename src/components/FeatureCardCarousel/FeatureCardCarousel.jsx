import { useRef } from 'react';
import Button from '../Button/Button.jsx';
import { FeatureCard } from '../Cards/Cards.jsx';
import CarouselNavigation, { useCarouselNavigation } from '../CarouselNavigation/CarouselNavigation.jsx';
import './FeatureCardCarousel.css';

export default function FeatureCardCarousel({
  id = 'feature-card-carousel',
  title = 'Featured stories',
  actionLabel = 'More impact',
  actionHref = '#',
  items = [],
}) {
  const trackRef = useRef(null);
  const navigation = useCarouselNavigation(trackRef, '.feature-card-carousel__card');

  return (
    <section className="section feature-card-carousel" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading">
          <h2 id={`${id}-title`}>{title}</h2>
          {actionLabel && <Button href={actionHref} variant="tertiary">{actionLabel}</Button>}
        </div>
        <div className="feature-card-carousel__viewport">
          <div className="feature-card-carousel__track" ref={trackRef}>
            {items.map((item, index) => (
              <FeatureCard
                key={`${item.title}-${index}`}
                className="feature-card-carousel__card"
                item={item}
                variant="image"
              />
            ))}
          </div>
          <CarouselNavigation
            label="feature cards"
            {...navigation}
            onPrevious={navigation.movePrevious}
            onNext={navigation.moveNext}
          />
        </div>
      </div>
    </section>
  );
}
