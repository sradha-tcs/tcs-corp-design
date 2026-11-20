import { useEffect, useRef, useState } from 'react';
import Button from '../components/Button/Button.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import IntroStatement from '../components/IntroStatement/IntroStatement.jsx';
import Pill from '../components/Pill/Pill.jsx';
import ThreeColumnSlider from '../components/ThreeColumnSlider/ThreeColumnSlider.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import FourColumnRow from '../components/FourColumnRow/FourColumnRow.jsx';
import FeatureCardCarousel from '../components/FeatureCardCarousel/FeatureCardCarousel.jsx';
import NewsAndEvents from '../components/NewsAndEvents/NewsAndEvents.jsx';
import HistoryTimeline from '../components/HistoryTimeline/HistoryTimeline.jsx';
import MixedGrid, { CardCatalog } from '../components/MixedGrid/MixedGrid.jsx';
import featureCards from '../data/featureCards.json';
import whoWeAre from '../data/whoWeAre.json';
import whatWeDo from '../data/whatWeDo.json';
import headerVideo from '../../jaguar_s11_reveal_16x9.mp4';
import './ComponentsPage.css';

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
          <h2>Header</h2>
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
        />
        <FourColumnSlider id="components-four-column-slider" />
        <section className="components-directory__section" aria-labelledby="components-history-title">
          <div className="components-directory__inner">
            <h2 id="components-history-title">History timeline</h2>
            <HistoryTimeline items={whoWeAre.timeline.slice(0, 4)} />
          </div>
        </section>
        <MixedGrid id="components-mixed-grid" />
        <CardCatalog />
        <FeatureCardCarousel
          id="components-feature-card-carousel"
          title="Feature card carousel"
          actionHref="#feature-card-image"
          items={featureCards.items}
        />
        <NewsAndEvents id="components-news-and-events" title="News and events" actionHref="/#news" />
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}