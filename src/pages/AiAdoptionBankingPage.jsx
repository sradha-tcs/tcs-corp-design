import { useEffect, useRef, useState } from 'react';
import { Download, Filter, Headphones, Share2, Square } from 'lucide-react';
import Button from '../components/Button/Button.jsx';
import { ArticleCard, FeatureCard, PromoCard, StatCard, ThemeCard } from '../components/Cards/Cards.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import { IndustryListItem } from '../components/ListShowcase/ListItems.jsx';
import Pill from '../components/Pill/Pill.jsx';
import { BANKING_FEATURE, ARTICLE_ITEMS, MIXED_GRID_ITEMS, filterCards } from '../data/content.js';
import bankingPage from '../data/bankingPage.json';
import content from '../data/aiAdoptionBanking.json';
import { canvasHref } from '../lib/canvasNavigation.js';
import './AiAdoptionBankingPage.css';

const featureStory = {
  ...BANKING_FEATURE,
  title: content.featuredStory.title,
  metadata: ['Banking', 'AI', '14 min read'],
  categories: ['Banking', 'AI & data'],
  author: { ...BANKING_FEATURE.author, name: 'Creator Name', role: 'TCS Role' },
};

const cardsById = new Map(MIXED_GRID_ITEMS.map(item => [item.id, item]));
cardsById.set('sovereign-cloud', {
  ...cardsById.get('sovereign-cloud'),
  title: content.collection.sovereignCloudTitle,
});
cardsById.set('engagement-savings', {
  ...cardsById.get('engagement-savings'),
  label: '',
  title: '',
});
cardsById.set(content.verizonImpact.id, content.verizonImpact);

const relatedItems = [
  content.activeUsersStat,
  cardsById.get('factory-floor'),
  cardsById.get('remote-workforce'),
  ARTICLE_ITEMS.find(item => item.id === 'agentic-hr'),
].filter(Boolean);

function CollectionCard({ item }) {
  if (item.kind === 'statistic') return <StatCard item={item} className="ai-adoption-card ai-adoption-card--stat" />;
  if (item.kind === 'promo') return <ThemeCard item={{ ...item, action: '' }} variant="block" className="ai-adoption-card" />;
  if (item.kind === 'report') return <PromoCard item={{ ...item, action: '' }} variant="theme" className="ai-adoption-card ai-adoption-card--report" />;
  return <ArticleCard item={item} variant={item.kind === 'case-study' ? 'case-study' : 'article'} className="ai-adoption-card" />;
}

function BrandBar() {
  return (
    <header className="ai-adoption-brand">
      <a href="/" aria-label="TCS home"><img className="ai-adoption-brand__logo" src="/assets/tcs-logo.svg" alt="TCS" /></a>
      <img className="ai-adoption-brand__symbol" src="/assets/tcs-brand-symbol.svg" alt="Tata" />
    </header>
  );
}

function ArticleActions({ onListen, onDownload, onShare, listening }) {
  return (
    <div className="ai-adoption-actions" aria-label="Article actions">
      <button className="ai-adoption-actions__button" type="button" aria-label={listening ? 'Stop listening' : 'Listen to article'} title={listening ? 'Stop listening' : 'Listen to article'} aria-pressed={listening} onClick={onListen}>
        {listening ? <Square size={18} fill="currentColor" aria-hidden="true" /> : <Headphones size={20} aria-hidden="true" />}
      </button>
      <button className="ai-adoption-actions__button" type="button" aria-label="Download article text" title="Download article text" onClick={onDownload}><Download size={20} aria-hidden="true" /></button>
      <button className="ai-adoption-actions__button" type="button" aria-label="Share article" title="Share article" onClick={onShare}><Share2 size={20} aria-hidden="true" /></button>
    </div>
  );
}

function CapabilitiesSection() {
  return (
    <section className="section ai-adoption-capabilities" id="capabilities" aria-labelledby="ai-adoption-capabilities-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="ai-adoption-capabilities-title">{content.capabilities.title}</h2>
          <Button href={content.capabilities.servicesHref} variant="secondary">Services</Button>
        </div>
        <div className="ai-adoption-capabilities__list">
          {content.capabilities.items.map(item => <IndustryListItem key={item.title} href={item.href} title={item.title} description={item.description} titleTag="h3" iconSize={28} className="ai-adoption-capability" />)}
        </div>
      </div>
    </section>
  );
}

export default function AiAdoptionBankingPage() {
  const footerPromptRef = useRef(null);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [listening, setListening] = useState(false);
  const [actionStatus, setActionStatus] = useState('');
  const mappedCategories = content.filters.filter(item => selectedFilters.includes(item.label)).map(item => item.category);
  const visibleRows = content.collection.rows.map(row => filterCards(row.map(id => cardsById.get(id)).filter(Boolean), mappedCategories));
  const visibleFeatures = filterCards([featureStory], mappedCategories).length > 0;
  const resultCount = visibleRows.reduce((count, row) => count + row.length, 0) + (visibleFeatures ? 2 : 0);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function toggleFilter(label) {
    setSelectedFilters(current => current.includes(label)
      ? current.filter(value => value !== label)
      : [...current, label]);
  }

  function toggleListening() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setActionStatus('Audio playback is not available in this browser.');
      return;
    }
    if (listening) {
      window.speechSynthesis.cancel();
      setListening(false);
      return;
    }
    const utterance = new window.SpeechSynthesisUtterance(`${content.title}. ${content.description}`);
    utterance.onend = () => setListening(false);
    utterance.onerror = () => setListening(false);
    window.speechSynthesis.speak(utterance);
    setListening(true);
  }

  function downloadArticle() {
    const article = `${content.title}\n\n${content.description}\n\nKey question\n${content.keyQuestion}`;
    const url = URL.createObjectURL(new Blob([article], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ai-adoption-in-banking.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setActionStatus('Article text downloaded.');
  }

  async function shareArticle() {
    const url = `${window.location.origin}/ai-adoption-in-banking`;
    try {
      if (navigator.share) {
        await navigator.share({ title: content.title, text: content.description, url });
        setActionStatus('Article shared.');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setActionStatus('Article link copied.');
      } else {
        setActionStatus('Sharing is not available in this browser.');
      }
    } catch (error) {
      if (error.name !== 'AbortError') setActionStatus('The article link could not be shared.');
    }
  }

  return (
    <>
      <main className="ai-adoption-page">
        <BrandBar />
        <section className="ai-adoption-header" id="top" aria-labelledby="ai-adoption-title">
          <div className="ai-adoption-header__inner">
            <div className="ai-adoption-header__meta">
              <div className="ai-adoption-header__tags">
                {content.tags.map((tag, index) => <span key={tag}>{index > 0 && <span className="ai-adoption-header__separator" aria-hidden="true">|</span>}{tag}</span>)}
              </div>
              <ArticleActions onListen={toggleListening} onDownload={downloadArticle} onShare={shareArticle} listening={listening} />
            </div>
            <div className="ai-adoption-header__row">
              <h1 id="ai-adoption-title">{content.title}</h1>
              <p>{content.description}</p>
            </div>
            <p className="sr-only" role="status" aria-live="polite">{actionStatus}</p>
          </div>
        </section>

        <section className="ai-adoption-key-question" aria-labelledby="ai-adoption-question-title">
          <div className="ai-adoption-key-question__copy">
            <p>Key question</p>
            <h2 id="ai-adoption-question-title">{content.keyQuestion}</h2>
          </div>
          <Button href={canvasHref(content.keyQuestion)} variant="secondary" className="ai-adoption-ask" showEndIcon={false}>Ask Canvas</Button>
        </section>

        <section className="section ai-adoption-collection" id="collection" aria-labelledby="ai-adoption-collection-title">
          <div className="section-inner">
            <div className="section-heading">
              <h2 id="ai-adoption-collection-title">{content.collection.title}</h2>
              <Button href={content.collection.allInsightsHref} variant="tertiary">All insights</Button>
            </div>
            <div className="ai-adoption-filters" role="group" aria-label="Filter collection">
              <span className="ai-adoption-filters__label">Filters</span>
              {content.filters.map(filter => (
                <Pill key={filter.label} className="ai-adoption-filter" active={selectedFilters.includes(filter.label)} onClick={() => toggleFilter(filter.label)}>{filter.label}</Pill>
              ))}
              <button className="ai-adoption-filters__clear" type="button" aria-label="Clear filters" title="Clear filters" disabled={!selectedFilters.length} onClick={() => setSelectedFilters([])}><Filter size={16} aria-hidden="true" /></button>
              <p className="sr-only" role="status" aria-live="polite">{resultCount} matching cards</p>
            </div>
            <div className="ai-adoption-collection__rows">
              {visibleFeatures && <FeatureCard item={{ ...featureStory, image: content.featuredStory.topImage, imageAlt: content.featuredStory.imageAlt }} variant="editorial" className="ai-adoption-feature" />}
              {visibleRows.map((row, rowIndex) => row.length > 0 && (
                <div className="mixed-grid__cards ai-adoption-collection__row" key={rowIndex}>
                  {row.map(item => <CollectionCard key={item.id} item={item} />)}
                </div>
              ))}
              {visibleFeatures && <FeatureCard item={{ ...featureStory, image: content.featuredStory.bottomImage, imageAlt: content.featuredStory.bottomImageAlt }} variant="editorial" className="ai-adoption-feature" />}
              {!resultCount && <p className="ai-adoption-collection__empty">No matching content</p>}
            </div>
          </div>
        </section>

        <CapabilitiesSection />

        <div className="ai-adoption-related">
          <FourColumnSlider
            id="ai-adoption-related"
            title={content.relatedCollection.title}
            actionHref={content.relatedCollection.actionHref}
            items={relatedItems}
            renderItem={(item, index) => item.kind === 'statistic'
              ? <StatCard className="four-column-slider__card ai-adoption-related__stat" item={item} key={item.id} />
              : <ArticleCard className="four-column-slider__card" item={item} key={`${item.id}-${index}`} />}
          />
        </div>
      </main>
      <Footer footerPromptRef={footerPromptRef} content={bankingPage.footer} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}