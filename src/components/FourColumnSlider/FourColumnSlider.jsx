import { useRef } from 'react';
import Button from '../Button/Button.jsx';
import { ArticleCard, VideoCard } from '../Cards/Cards.jsx';
import CarouselNavigation, { useCarouselNavigation } from '../CarouselNavigation/CarouselNavigation.jsx';
import { ARTICLE_ITEMS } from '../../data/content.js';
import './FourColumnSlider.css';

const DEFAULT_ITEMS = [...ARTICLE_ITEMS, ...ARTICLE_ITEMS];

export default function FourColumnSlider({
  id = 'four-column-slider',
  title = '4 col carousel',
  actionHref = '/insights',
  items = DEFAULT_ITEMS,
  showHeading = true,
  renderItem,
}) {
  const trackRef = useRef(null);
  const navigation = useCarouselNavigation(trackRef, '.four-column-slider__card');

  return (
    <section className="section four-column-slider" id={id} aria-label={title}>
      <div className="section-inner">
        {showHeading && <div className="section-heading">
          <h2>{title}</h2>
          <Button href={actionHref} variant="tertiary">All insights</Button>
        </div>}
        <div className="case-carousel four-column-slider__carousel">
          <div className="four-column-slider__track" ref={trackRef}>
            {items.map((item, index) => {
              if (renderItem) return renderItem(item, index);
              if (item.kind === 'video') return <VideoCard item={item} key={`${item.title}-${index}`} />;
              return <ArticleCard className="four-column-slider__card" item={item} key={`${item.title}-${index}`} />;
            })}
          </div>
          <CarouselNavigation
            label="articles"
            {...navigation}
            onPrevious={navigation.movePrevious}
            onNext={navigation.moveNext}
          />
        </div>
      </div>
    </section>
  );
}