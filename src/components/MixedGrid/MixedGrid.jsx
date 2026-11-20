import { useEffect, useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { ArticleCard, FeatureCard, LearningCard, PromoCard, ReportCard, StatCard, ThemeCard } from '../Cards/Cards.jsx';
import Pill from '../Pill/Pill.jsx';
import { FILTER_CATEGORIES, MIXED_GRID_ITEMS, filterCards } from '../../data/content.js';
import featureCards from '../../data/featureCards.json';
import whoWeAre from '../../data/whoWeAre.json';
import './MixedGrid.css';

const SAVED_CARDS_KEY = 'tcs.saved-cards';

function readSavedCards() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVED_CARDS_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(value => typeof value === 'string') : [];
  } catch {
    return [];
  }
}

function GridCard({ item, saved = false, onSave }) {
  const props = { item, saved, onSave };
  if (item.kind === 'feature') return <FeatureCard {...props} variant="editorial" />;
  if (item.kind === 'promo') return <ThemeCard {...props} variant={item.image ? 'image' : 'block'} />;
  if (item.kind === 'report') return <ReportCard {...props} />;
  if (item.kind === 'statistic') return <StatCard {...props} />;
  return <ArticleCard {...props} variant={item.kind === 'case-study' ? 'case-study' : 'article'} />;
}

export default function MixedGrid({ id = 'mixed-grid', title = 'Independent row behaviours', items = MIXED_GRID_ITEMS }) {
  const [categories, setCategories] = useState([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState(readSavedCards);
  const visibleItems = filterCards(items, categories, savedOnly, savedIds);
  const hasFilters = categories.length > 0 || savedOnly;
  const featureItems = visibleItems.filter(item => item.kind === 'feature');
  const gridItems = visibleItems.filter(item => item.kind !== 'feature');

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_CARDS_KEY, JSON.stringify(savedIds));
    } catch {
      return;
    }
  }, [savedIds]);

  function toggleCategory(category) {
    setCategories(current => current.includes(category)
      ? current.filter(value => value !== category)
      : [...current, category]);
  }

  function toggleSaved(idToToggle) {
    setSavedIds(current => current.includes(idToToggle)
      ? current.filter(value => value !== idToToggle)
      : [...current, idToToggle]);
  }

  function clearFilters() {
    setCategories([]);
    setSavedOnly(false);
  }

  function renderCard(item) {
    return <GridCard key={item.id} item={item} saved={savedIds.includes(item.id)} onSave={() => toggleSaved(item.id)} />;
  }

  return (
    <section className="section mixed-grid" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading"><h2 id={`${id}-title`}>{title}</h2></div>
        <div className="mixed-grid__filters" role="group" aria-label="Filter content">
          <span className="mixed-grid__filter-label">Filters</span>
          {FILTER_CATEGORIES.map(category => (
            <Pill key={category} className="mixed-grid__filter" active={categories.includes(category)} onClick={() => toggleCategory(category)}>
              {category}
            </Pill>
          ))}
          <button
            className="mixed-grid__saved-filter"
            type="button"
            aria-label="Saved only"
            aria-pressed={savedOnly}
            title="Saved only"
            onClick={() => setSavedOnly(current => !current)}
          >
            <Star size={20} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          {hasFilters && (
            <button className="mixed-grid__reset" type="button" onClick={clearFilters}>
              <RotateCcw size={16} aria-hidden="true" />Clear filters
            </button>
          )}
        </div>
        <p className="mixed-grid__count" role="status" aria-live="polite" aria-atomic="true">
          {visibleItems.length} {visibleItems.length === 1 ? 'result' : 'results'}
        </p>
        <div className="mixed-grid__results">
          {featureItems.map(renderCard)}
          {gridItems.length > 0 && <div className="mixed-grid__cards">{gridItems.map(renderCard)}</div>}
          {visibleItems.length === 0 && (
            <div className="mixed-grid__empty">
              <h3>No matching content</h3>
              <button className="mixed-grid__reset" type="button" onClick={clearFilters}>
                <RotateCcw size={16} aria-hidden="true" />Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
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
  const imageTheme = {
    eyebrow: 'Cloud modernisation',
    title: 'Modernise the cloud. Power what\u2019s next.',
    description: 'Build a cloud foundation that helps your business adapt, innovate and grow.',
    image: '/assets/theme-cloud-modernisation.png',
    imagePosition: { left: '-3.52%', top: '-17.54%', width: '107.04%', height: '117.53%' },
    backgroundColor: 'var(--palette-blue-muted)', labelColor: 'var(--ds-neutral-default)', headingColor: 'var(--ds-neutral-default)', bodyColor: 'var(--ds-neutral-default)',
  };
  const blockTheme = {
    ...MIXED_GRID_ITEMS[1],
    title: 'Transform banking with intelligent interactions that create lasting value for every customer',
  };

  return (
    <section className="section card-catalog" id="component-cards" aria-labelledby="component-cards-title">
      <div className="section-inner">
        <div className="section-heading"><h2 id="component-cards-title">Cards</h2></div>
        <div className="card-catalog__grid">
          <figure className="card-catalog__specimen" id="theme-card-block">
            <figcaption>Theme card: block colour</figcaption>
            <ThemeCard item={blockTheme} variant="block" />
          </figure>
          <figure className="card-catalog__specimen" id="theme-card-image">
            <figcaption>Theme card: image</figcaption>
            <ThemeCard item={imageTheme} variant="image" />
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
        </div>
        <figure className="card-catalog__specimen card-catalog__feature">
          <figcaption>Featured card</figcaption>
          <FeatureCard item={MIXED_GRID_ITEMS[0]} variant="editorial" />
        </figure>
        <figure className="card-catalog__specimen card-catalog__feature" id="feature-card-image">
          <figcaption>Feature card: image and body copy</figcaption>
          <FeatureCard item={featureCards.items[0]} variant="image" />
        </figure>
      </div>
    </section>
  );
}