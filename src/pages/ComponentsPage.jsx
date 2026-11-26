import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Headphones, Mic, Share2 } from 'lucide-react';
import Button from '../components/Button/Button.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import IntroStatement from '../components/IntroStatement/IntroStatement.jsx';
import Pill from '../components/Pill/Pill.jsx';
import ListShowcase from '../components/ListShowcase/ListShowcase.jsx';
import ThreeColumnSlider from '../components/ThreeColumnSlider/ThreeColumnSlider.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import FourColumnRow from '../components/FourColumnRow/FourColumnRow.jsx';
import FeatureCardCarousel from '../components/FeatureCardCarousel/FeatureCardCarousel.jsx';
import NewsAndEvents from '../components/NewsAndEvents/NewsAndEvents.jsx';
import HistoryTimeline from '../components/HistoryTimeline/HistoryTimeline.jsx';
import CuratedGrid from '../components/ContentGrid/CuratedGrid.jsx';
import FilteredGrid from '../components/ContentGrid/FilteredGrid.jsx';
import GlowOutline from '../components/GlowOutline/GlowOutline.jsx';
import { CardCatalog } from '../components/MixedGrid/MixedGrid.jsx';
import ThemeHoverLab, { ThemeCardRail } from './ThemeHoverLab.jsx';
import featureCards from '../data/featureCards.json';
import whoWeAre from '../data/whoWeAre.json';
import whatWeDo from '../data/whatWeDo.json';
import homepage from '../data/homepage.json';
import { ARTICLE_ITEMS } from '../data/content.js';
import headerVideo from '../../jaguar_s11_reveal_16x9.mp4';
import demoVideo from '../../insights-hero.mp4';
import './ComponentsPage.css';

const DEMO_VIDEO_CARD = {
  kind: 'video',
  video: demoVideo,
  image: '/assets/video-poster.jpg',
  title: 'Reimagining banking for the future of AI',
};
const THREE_COLUMN_ITEMS = [DEMO_VIDEO_CARD, ...homepage.caseStudies.items, ...homepage.caseStudies.items];
const FOUR_COLUMN_ITEMS = [DEMO_VIDEO_CARD, ...ARTICLE_ITEMS, ...ARTICLE_ITEMS];

function TypographySpec() {
  const specRef = useRef(null);
  const [spec, setSpec] = useState('');

  useEffect(() => {
    const preview = specRef.current.previousElementSibling;
    function update() {
      const style = getComputedStyle(preview);
      setSpec(`${style.fontSize} / ${style.lineHeight}`);
    }
    const observer = new ResizeObserver(update);
    observer.observe(preview);
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return <span className="components-directory__type-spec" ref={specRef}>{spec}</span>;
}

// TEMP: glow comparison. Delete this block, the .glow-lab section below and its CSS once a variant is chosen.
const GLOW_VARIANTS = [
  { id: 1, name: 'Twin comets', note: '4.5s, even taper, long blue-to-yellow glow, standard ease', glow: { length: 55, haloWidth: 20, blur: 10, duration: 4.5, motion: '2' } },
  { id: 2, name: 'Long and soft', note: '6s, very long glow, wide halo, gentle ease', glow: { length: 70, haloWidth: 28, blur: 16, duration: 6, motion: '2-soft', haloOpacity: 0.8 } },
  { id: 3, name: 'Short and sharp', note: '4s, shorter glow, tight blur, strong ease', glow: { length: 28, haloWidth: 14, blur: 5, duration: 4, motion: '2-strong', haloOpacity: 1 } },
  { id: 4, name: 'Four lobes', note: '5s, four glows, four eased quarter-turns', glow: { lobes: 2, length: 32, haloWidth: 20, blur: 10, duration: 5, motion: '4' } },
  { id: 5, name: 'Blue only', note: '4.5s, single blue glow', glow: { colors: ['blue'], length: 45, haloWidth: 22, blur: 12, duration: 4.5, motion: '2' } },
  { id: 6, name: 'Fat head comet', note: '6s, fat front and a long thin tail', glow: { length: 65, skew: 2.4, haloWidth: 24, blur: 12, motion: '2-soft', duration: 6 } },
  { id: 7, name: 'Wide halo', note: '5s, very soft and wide, low opacity', glow: { length: 70, haloWidth: 40, blur: 22, haloOpacity: 0.4, duration: 5, motion: '2' } },
  { id: 8, name: 'Slow breathing', note: '8s, longest and gentlest', glow: { length: 85, haloWidth: 32, blur: 18, haloOpacity: 0.7, duration: 8, motion: '2-soft' } },
];

function GlowLabBar({ glow }) {
  return (
    <div className="floating-prompt__bar-lift">
      <form className="floating-prompt__bar" onSubmit={(event) => event.preventDefault()}>
        <div className="floating-prompt__bar-row">
          <button className="floating-prompt__prompt" type="button">
            <span className="floating-prompt__prompt-copy">Ask a follow-up</span>
          </button>
          <div className="floating-prompt__controls">
            <button className="floating-prompt__mic" type="button" aria-label="Use voice search">
              <Mic size={24} strokeWidth={2} />
            </button>
            <button className="floating-prompt__submit" type="button" aria-label="Submit question">
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </form>
      {glow && <GlowOutline active {...glow} />}
    </div>
  );
}

export default function ComponentsPage() {
  const footerPromptRef = useRef(null);

  return (
    <>
      <main className="components-directory">
        <header className="components-directory__intro">
          <p className="eyebrow">Reusable site components</p>
          <h1>Components</h1>
        </header>

        <div className="components-directory__header-label">
          <h2>Header L1: homepage hero</h2>
        </div>
        <HeroHeader
          id="component-header"
          logoHref="/"
          eyebrow="Infrastructure to intelligence"
          title="We help brands turn AI ambition into competitive advantage"
          backgroundImage="/assets/hero-header.png"
          backgroundVideo={headerVideo}
          emblemImage="/assets/hero-emblem.svg"
          ctaLabel="Transform your business"
          ctaHref="/#transformation"
        />

        <div className="components-directory__header-label">
          <h2>Header L2: industry and service</h2>
        </div>
        <HeroHeader
          level={2}
          logoHref="/"
          title="Banking"
          backgroundImage="/assets/hero-header.png"
          backgroundVideo={headerVideo}
        />

        <div className="components-directory__header-label">
          <h2>Header L3: article and case study</h2>
        </div>
        <HeroHeader
          level={3}
          logoHref="/"
          tags={['Case study', 'Published date', '15 minutes']}
          metaActions={(
            <div className="hero-header__meta-actions" aria-label="Article actions">
              <button className="hero-header__icon-button" type="button" aria-label="Listen to article" title="Listen to article"><Headphones size={20} aria-hidden="true" /></button>
              <button className="hero-header__icon-button" type="button" aria-label="Download article text" title="Download article text"><Download size={20} aria-hidden="true" /></button>
              <button className="hero-header__icon-button" type="button" aria-label="Share article" title="Share article"><Share2 size={20} aria-hidden="true" /></button>
            </div>
          )}
          title="TCS HyperVault™ AI-Led data centres"
          description={[
            'Gigawatt-scale, AI-ready infrastructure — sovereign, liquid-cooled, green.',
            'TCS HyperVault™ delivers secure, scalable, AI-ready data centre infrastructure — purpose-built for high-performance, compute-intensive AI workloads and the foundation for sovereign and enterprise AI.',
            'The infrastructure that turns AI ambition into AI at scale.',
          ]}
          ctaLabel="Speak to an expert"
          ctaHref="/#contact"
        />

        <div className="components-directory__header-label">
          <h2>Header L4: image strip</h2>
        </div>
        <HeroHeader
          level={4}
          logoHref="/"
          title="Insights"
          backgroundImage="/assets/insights-hero.png"
        />

        <div className="components-directory__header-label">
          <h2>Header L5: minimal text</h2>
        </div>
        <HeroHeader
          level={5}
          logoHref="/"
          eyebrow="Careers"
          title="Find your next opportunity"
        />

        <div className="components-directory__header-label"><h2>Intro statement</h2></div>
        <IntroStatement id="components-intro-light" label="Intro statement, light" lead={whoWeAre.intro.lead} ending={whoWeAre.intro.ending} theme="light" />
        <IntroStatement id="components-intro-dark" label="Intro statement, dark" lead={whatWeDo.intro.lead} ending={whatWeDo.intro.ending} theme="dark" />

        <section className="components-directory__section" aria-labelledby="components-buttons-title">
          <div className="components-directory__inner">
            <h2 id="components-buttons-title">Buttons</h2>
            <div className="components-directory__examples">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="tertiary">Tertiary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="primary" disabled>Disabled</Button>
            </div>
          </div>
        </section>

        <section className="components-directory__section components-directory__section--pills" aria-labelledby="components-pills-title">
          <div className="components-directory__inner">
            <h2 id="components-pills-title">Pills and Tags</h2>
            <div className="components-directory__examples">
              <Pill>Default</Pill>
              <Pill active>Active</Pill>
              <Pill showChevron>With chevron</Pill>
            </div>
          </div>
        </section>

        <ListShowcase />

        <section className="components-directory__section components-directory__section--typography" aria-labelledby="components-typography-title">
          <div className="components-directory__inner">
            <h2 id="components-typography-title">Global text styles</h2>
            <div className="components-directory__type-scale">
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Display 1</span>
                <p className="components-directory__type-preview components-directory__type-preview--display-1">Let's make big things happen</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Display 2</span>
                <p className="components-directory__type-preview components-directory__type-preview--display-2">We help brands turn AI ambition into competitive advantage</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Display 3</span>
                <p className="components-directory__type-preview components-directory__type-preview--display-3">Power the next era of cloud.</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Heading 1</span>
                <p className="components-directory__type-preview components-directory__type-preview--heading-1">Modernise your cloud. Accelerate what comes next.</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Heading 2</span>
                <p className="components-directory__type-preview components-directory__type-preview--heading-2">Build a smarter cloud foundation.</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Heading 3</span>
                <p className="components-directory__type-preview components-directory__type-preview--heading-3">Modernise the cloud. Power what's next.</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Heading 4</span>
                <p className="components-directory__type-preview components-directory__type-preview--heading-4">Building a powerful remote workforce</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Heading 5</span>
                <p className="components-directory__type-preview components-directory__type-preview--heading-5">A compact heading</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Body large</span>
                <p className="components-directory__type-preview components-directory__type-preview--body-large">Turn bold ideas into real-world outcomes with the right mix of people, process and technology.</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Body</span>
                <p className="components-directory__type-preview components-directory__type-preview--body">As enterprises move beyond simple copilots to fully autonomous agentic clusters, the traditional corporate hierarchy is shifting.</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Body small</span>
                <p className="components-directory__type-preview components-directory__type-preview--body-small">AI | 4 min read</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row">
                <span className="components-directory__type-name">Label</span>
                <p className="components-directory__type-preview components-directory__type-preview--label">CLOUD MODERNISATION</p>
                <TypographySpec />
              </div>
              <div className="components-directory__type-row components-directory__type-row--statistic">
                <span className="components-directory__type-name">Statistic</span>
                <p className="components-directory__type-preview components-directory__type-preview--statistic-value">72%</p>
                <TypographySpec />
              </div>
            </div>
          </div>
        </section>

        <FourColumnRow
          id="components-four-column-row"
          title="Four-column row: theme cards"
          actionHref="/insights"
        />
        <ThreeColumnSlider
          id="components-slider"
          title="Three-column slider"
          actionHref="/#case-studies"
          items={THREE_COLUMN_ITEMS}
        />
        <FourColumnSlider id="components-four-column-slider" items={FOUR_COLUMN_ITEMS} />
        <section className="components-directory__section" aria-labelledby="components-history-title">
          <div className="components-directory__inner">
            <h2 id="components-history-title">History timeline</h2>
            <HistoryTimeline items={whoWeAre.timeline.slice(0, 4)} />
          </div>
        </section>
        <CuratedGrid id="components-curated-grid" />
        <FilteredGrid id="components-filtered-grid" />
        <CardCatalog />
        <ThemeHoverLab />
        <ThemeCardRail />
        <FeatureCardCarousel
          id="components-feature-card-carousel"
          title="Feature card carousel"
          actionHref="#feature-card-image"
          items={featureCards.items}
        />
        <NewsAndEvents id="components-news-and-events" title="News and events" actionHref="/#news" />
        
        <section className="components-directory__section" aria-labelledby="components-prompt-title">
          <div className="components-directory__inner">
            <h2 id="components-prompt-title">Prompt bar interactive states</h2>
            <div className="components-directory__prompt-example">
              <div>
                <p className="components-directory__prompt-state-description">
                  The floating prompt bar is a reusable input component that provides users with a simple, centered interface for text entry and prompt submission.
                </p>
              </div>
              
              <div className="components-directory__prompt-state">
                <span className="components-directory__prompt-state-label">Default state</span>
                <form className="components-directory__prompt-form">
                  <span className="components-directory__prompt-form-text">Ask us about generative AI</span>
                  <span style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🎤</span>
                  <span style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🔍</span>
                </form>
              </div>
              
              <div className="components-directory__prompt-state">
                <span className="components-directory__prompt-state-label">Focused state with glow animation</span>
                <input 
                  className="components-directory__prompt-input"
                  placeholder="Click here to activate the glow effect..."
                  autoFocus
                />
              </div>
            </div>
          </div>
        </section>
        <section className="glow-lab">
          <h2>Glow variants (temporary)</h2>
          <div className="glow-lab__grid">
            {GLOW_VARIANTS.map(variant => (
              <div className="glow-lab__item" key={variant.id}>
                <h3>{variant.id}. {variant.name}</h3>
                <p>{variant.note}</p>
                <GlowLabBar glow={variant.glow} />
                <button className="filter-pill glow-lab__pill" type="button">
                  <span className="filter-pill__label">Show me digital twin use cases</span>
                  <GlowOutline active {...variant.glow} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}