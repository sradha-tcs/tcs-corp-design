import { FeatureCard } from '../Cards/Cards.jsx';
import { GridCard } from '../MixedGrid/MixedGrid.jsx';
import { CONTENT_FEED_ITEMS, CURATED_GRID_SLOTS } from '../../data/contentGrid.js';
import { buildCuratedGrid } from '../../lib/contentGrid.js';
import '../MixedGrid/MixedGrid.css';

// Editorially chosen cards: no filters and no pagination, always whole rows of four columns.
export default function CuratedGrid({ id = 'curated-grid', title = 'Curated grid', slots = CURATED_GRID_SLOTS, feeds = CONTENT_FEED_ITEMS }) {
  const items = buildCuratedGrid(slots, feeds);
  if (!items.length) return null;

  return (
    <section className="section mixed-grid" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading"><h2 id={`${id}-title`}>{title}</h2></div>
        <div className="mixed-grid__cards">
          {items.map(item => item.layout === 'full'
            ? <FeatureCard key={item.id} className="mixed-grid__full" item={{ ...item, action: 'Read more', actionHref: item.href }} variant="image" />
            : <GridCard key={item.id} item={item} />)}
        </div>
      </div>
    </section>
  );
}
