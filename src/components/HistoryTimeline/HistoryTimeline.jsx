import { useRef } from 'react';
import CarouselNavigation, { useCarouselNavigation } from '../CarouselNavigation/CarouselNavigation.jsx';
import useScrollReveal from '../../lib/useScrollReveal.js';
import './HistoryTimeline.css';

function TimelineCard({ item }) {
  const revealRef = useScrollReveal();

  return (
    <article ref={revealRef} data-scroll-reveal className="history-timeline__card">
      <img src={item.image} alt={item.imageAlt ?? ''} loading="lazy" />
      <div className="history-timeline__copy">
        <p className="history-timeline__year">{item.year}</p>
        <h3>{item.title}</h3>
        <p className="history-timeline__description">{item.description}</p>
      </div>
    </article>
  );
}

export default function HistoryTimeline({ items = [], className = '' }) {
  const trackRef = useRef(null);
  const navigation = useCarouselNavigation(trackRef, '.history-timeline__card');

  return (
    <div className={`history-timeline ${className}`.trim()}>
      <div className="history-timeline__range" aria-hidden="true">
        <span>{items[0]?.year}</span>
        <div className="history-timeline__rule"><span /></div>
        <span>{items.at(-1)?.year}</span>
      </div>
      <div className="history-timeline__viewport">
        <div className="history-timeline__track" ref={trackRef}>
          {items.map(item => <TimelineCard item={item} key={item.year} />)}
          <div className="history-timeline__end">The story continues</div>
        </div>
      </div>
      <CarouselNavigation
        label="timeline entries"
        {...navigation}
        onPrevious={navigation.movePrevious}
        onNext={navigation.moveNext}
      />
    </div>
  );
}