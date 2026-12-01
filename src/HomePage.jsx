import { useRef } from 'react';
import Button from './components/Button/Button.jsx';
import Footer from './components/Footer/Footer.jsx';
import HeroHeader from './components/HeroHeader/HeroHeader.jsx';
import IntroStatement from './components/IntroStatement/IntroStatement.jsx';
import FloatingPromptBar from './components/FloatingPromptBar/FloatingPromptBar.jsx';
import ThreeColumnSlider from './components/ThreeColumnSlider/ThreeColumnSlider.jsx';
import FourColumnRow from './components/FourColumnRow/FourColumnRow.jsx';
import FourColumnSlider from './components/FourColumnSlider/FourColumnSlider.jsx';
import NewsAndEvents from './components/NewsAndEvents/NewsAndEvents.jsx';
import { FeatureCard } from './components/Cards/Cards.jsx';
import content from './data/homepage.json';
import { PERSPECTIVE_ITEMS } from './data/feeds.js';
import headerVideo from '../jaguar_s11_reveal_16x9.mp4';
import useCareersParallax from './lib/useCareersParallax.js';

const caseStudyItems = [...content.caseStudies.items, ...content.caseStudies.items];
const heroVideo = content.hero.backgroundVideo === '/jaguar_s11_reveal_16x9.mp4' ? headerVideo : content.hero.backgroundVideo;

function SectionHeading({ title, action, light = false }) {
  return (
    <div className={`section-heading${light ? ' section-heading--light' : ''}`}>
      <h2>{title}</h2>
      {action && <Button href="#case-studies" variant="tertiary">{action}</Button>}
    </div>
  );
}

function Insights() {
  return (
    <section className="section insights-section" id={content.insights.id}>
      <div className="section-inner">
        <SectionHeading title={content.insights.title} />
        <FeatureCard item={content.insights.featured} variant="image" />
        <FourColumnSlider
          id="homepage-insight-articles"
          title={content.insights.title}
          showHeading={false}
          items={PERSPECTIVE_ITEMS}
        />
      </div>
    </section>
  );
}

function Careers() {
  const sectionRef = useCareersParallax();

  return (
    <section className="careers-section" id={content.careers.id} ref={sectionRef}>
      <div className="career-collage" aria-hidden="true">
        {content.careers.photos.map(({ src, position, depth }, index) => (
          <img
            className={`career-photo career-photo--${position}`}
            style={{ '--depth': depth, '--float-duration': `${(9 + (index * 1.7) % 5).toFixed(1)}s`, '--float-delay': `-${((index * 2.3) % 7).toFixed(1)}s` }}
            src={src}
            alt=""
            key={position}
            loading="lazy"
          />
        ))}
      </div>
      <div className="career-content">
        <p className="eyebrow">{content.careers.eyebrow}</p>
        <h2>{content.careers.title}</h2>
        <p>{content.careers.description}</p>
        <div className="career-actions">
          {content.careers.actions.map(action => <Button key={action.label} href={action.href} variant={action.variant}>{action.label}</Button>)}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const footerPromptRef = useRef(null);

  return (
    <>
      <main>
        <HeroHeader {...content.hero} backgroundVideo={heroVideo} />
        <IntroStatement {...content.intro} />
        <FourColumnRow {...content.transformation} />
        <Insights />
        <ThreeColumnSlider {...content.caseStudies} items={caseStudyItems} />
        <NewsAndEvents />
        <Careers />
      </main>
      <Footer footerPromptRef={footerPromptRef} content={content.footer} />
      <FloatingPromptBar footerPromptRef={footerPromptRef} {...content.navigation} />
    </>
  );
}