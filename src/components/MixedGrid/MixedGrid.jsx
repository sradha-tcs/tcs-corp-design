import { ArticleCard, FeatureCard, LearningCard, PromoCard, ReportCard, StatCard, ThemeCard, VideoCard } from '../Cards/Cards.jsx';
import { MIXED_GRID_ITEMS } from '../../data/content.js';
import featureCards from '../../data/featureCards.json';
import whoWeAre from '../../data/whoWeAre.json';
import demoVideo from '../../../insights-hero.mp4';
import './MixedGrid.css';

export function GridCard({ item, saved = false, onSave }) {
  const props = { item, saved, onSave };
  if (item.kind === 'feature') return <FeatureCard {...props} variant="editorial" />;
  if (item.kind === 'promo') return <ThemeCard {...props} variant={item.image ? 'image' : 'block'} />;
  if (item.kind === 'report') return <ReportCard {...props} />;
  if (item.kind === 'statistic') return <StatCard {...props} />;
  return <ArticleCard {...props} variant={item.kind === 'case-study' ? 'case-study' : 'article'} />;
}

export function CardCatalog() {
  const specimens = [
    ['Article card', MIXED_GRID_ITEMS[2]],
    ['Case study card', MIXED_GRID_ITEMS[3]],
    ['Report card', { ...MIXED_GRID_ITEMS[7], image: '/assets/insight-asset-04.png' }],
  ];
  const stat = {
    stat: '\u00a33.2m', label: 'Savings', backgroundColor: 'var(--palette-blue-deep)',
    description: 'Infra and income savings across the duration of the engagement',
  };
  const integrityCard = {
    ...whoWeAre.values.find(item => item.title === 'Integrity'),
    backgroundColor: 'var(--ds-brand-default)', labelColor: 'var(--ds-neutral-white)', headingColor: 'var(--ds-neutral-white)', bodyColor: 'var(--ds-neutral-white)',
  };
  const themeCopy = {
    eyebrow: 'AI adoption',
    title: 'Reimagine banking with the power of agentic AI',
    description: 'Empower banking teams and deepen customer connections with agentic AI.',
  };
  const blockTheme = {
    ...themeCopy,
    backgroundColor: 'var(--palette-blue-muted)', labelColor: 'var(--ds-neutral-secondary)', headingColor: 'var(--ds-neutral-white)', bodyColor: 'var(--ds-neutral-white)',
  };
  const imageTheme = { ...themeCopy, image: '/assets/theme-agentic-banking.png' };

  return (
    <section className="section card-catalog" id="component-cards" aria-labelledby="component-cards-title">
      <div className="section-inner">
        <div className="section-heading"><h2 id="component-cards-title">Cards</h2></div>
        <div className="card-catalog__grid">
          <figure className="card-catalog__specimen" id="theme-card-block">
            <figcaption>Theme card: no image (block colour)</figcaption>
            <ThemeCard item={blockTheme} variant="block" />
          </figure>
          <figure className="card-catalog__specimen" id="theme-card-image">
            <figcaption>Theme card: full image</figcaption>
            <ThemeCard item={imageTheme} variant="image" />
          </figure>
          <figure className="card-catalog__specimen" id="theme-card-half">
            <figcaption>Theme card: half image</figcaption>
            <ThemeCard item={imageTheme} variant="half" />
          </figure>
          <figure className="card-catalog__specimen" id="stat-card">
            <figcaption>Stat card</figcaption>
            <StatCard item={stat} />
          </figure>
          {specimens.map(([label, item]) => (
            <figure className="card-catalog__specimen" key={label}>
              <figcaption>{label}</figcaption>
              <GridCard item={item} />
            </figure>
          ))}
          <figure className="card-catalog__specimen" id="learning-card">
            <figcaption>Learning card: square</figcaption>
            <LearningCard item={whoWeAre.learning[0]} />
          </figure>
          <figure className="card-catalog__specimen" id="value-panel-card">
            <figcaption>Value card: square panel</figcaption>
            <PromoCard item={integrityCard} variant="panel" className="promo-card--square" />
          </figure>
          <figure className="card-catalog__specimen card-catalog__specimen--wide" id="video-card">
            <figcaption>Video card: two columns</figcaption>
            <VideoCard item={{ video: demoVideo, image: '/assets/video-poster.jpg', title: 'Reimagining banking for the future of AI' }} />
          </figure>
        </div>
        <figure className="card-catalog__specimen card-catalog__feature">
          <figcaption>Featured card</figcaption>
          <FeatureCard item={{ ...MIXED_GRID_ITEMS[0], image: '/assets/feature-card-itvx.png' }} variant="image" />
        </figure>
        <figure className="card-catalog__specimen card-catalog__feature" id="feature-card-image">
          <figcaption>Feature card: image and body copy</figcaption>
          <FeatureCard item={{ ...MIXED_GRID_ITEMS[0], image: '/assets/feature-card-itvx.png', description: featureCards.items[0].description }} variant="image" />
        </figure>
      </div>
    </section>
  );
}