import { useRef } from 'react';
import { Download, Headphones, Share2 } from 'lucide-react';
import Button from '../components/Button/Button.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import IntroStatement from '../components/IntroStatement/IntroStatement.jsx';
import Pill from '../components/Pill/Pill.jsx';
import ListShowcase from '../components/ListShowcase/ListShowcase.jsx';
import FourColumnRow from '../components/FourColumnRow/FourColumnRow.jsx';
import FeatureCardCarousel from '../components/FeatureCardCarousel/FeatureCardCarousel.jsx';
import NewsAndEvents from '../components/NewsAndEvents/NewsAndEvents.jsx';
import ThreeColumnArticleList from '../components/ThreeColumnArticleList/ThreeColumnArticleList.jsx';
import HistoryTimeline from '../components/HistoryTimeline/HistoryTimeline.jsx';
import CuratedGrid from '../components/ContentGrid/CuratedGrid.jsx';
import FilteredGrid from '../components/ContentGrid/FilteredGrid.jsx';
import { CardCatalog } from '../components/MixedGrid/MixedGrid.jsx';
import featureCards from '../data/featureCards.json';
import whoWeAre from '../data/whoWeAre.json';
import whatWeDo from '../data/whatWeDo.json';
import headerVideo from '../../jaguar_s11_reveal_16x9.mp4';
import './ComponentsPage.css';

export default function ComponentsPage() {
  const footerPromptRef = useRef(null);

  return (
    <>
      <main className="components-directory components-directory--outlined">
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

        <FourColumnRow
          id="components-four-column-row"
          title="Four-column row: theme cards"
          actionHref="/insights"
        />
        <section className="components-directory__section" aria-labelledby="components-history-title">
          <div className="components-directory__inner">
            <h2 id="components-history-title">History timeline</h2>
            <HistoryTimeline items={whoWeAre.timeline.slice(0, 4)} />
          </div>
        </section>
        <CuratedGrid id="components-curated-grid" />
        <FilteredGrid id="components-filtered-grid" />
        <CardCatalog />
        <FeatureCardCarousel
          id="components-feature-card-carousel"
          title="Feature card carousel"
          actionHref="#feature-card-image"
          items={featureCards.items}
        />
        <NewsAndEvents id="components-news-and-events" title="News and events" actionHref="/#news" />
        <ThreeColumnArticleList id="components-three-column-article-list" title="Three-column article list" />
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}