import { useRef } from 'react';
import { ArrowRightCircle } from 'lucide-react';
import Button from '../components/Button/Button.jsx';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import IntroStatement from '../components/IntroStatement/IntroStatement.jsx';
import PillarScroll from '../components/PillarScroll/PillarScroll.jsx';
import PillarDiagram from '../components/PillarScroll/PillarDiagram.jsx';
import FeatureCardCarousel from '../components/FeatureCardCarousel/FeatureCardCarousel.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import { canvasHref } from '../lib/canvasNavigation.js';
import useScrollReveal from '../lib/useScrollReveal.js';
import { TextArrowListItem } from '../components/ListShowcase/ListItems.jsx';
import content from '../data/whatWeDo.json';
import featureCards from '../data/featureCards.json';
import homepage from '../data/homepage.json';
import './WhatWeDoPage.css';

const impactStories = [featureCards.items[1], featureCards.items[0], featureCards.items[2]];

function AutonomyLevel({ level, index }) {
  const revealRef = useScrollReveal();

  return (
    <li ref={revealRef} data-scroll-reveal>
      <TextArrowListItem
        interactive={false}
        className="what-we-do__level-row"
        endContent={<Button variant="tertiary" href={canvasHref(`Tell me about TCS ${level.title} in the Human + AI service autonomy model`)} ariaLabel={`Explore ${level.title}`} endIcon={<ArrowRightCircle size={24} aria-hidden="true" />}><span className="sr-only">Explore {level.title}</span></Button>}
      >
        <>
          <h3><span>{String(index + 1).padStart(2, '0')}</span> {level.title}</h3>
          <p>{level.description}</p>
        </>
      </TextArrowListItem>
    </li>
  );
}

export default function WhatWeDoPage() {
  const footerPromptRef = useRef(null);
  const autonomyCopyRef = useScrollReveal();
  const navigation = {
    ...homepage.navigation,
    links: homepage.navigation.links.map(link => link.label === 'What we do' ? { ...link, href: '/what-we-do#top' } : link),
  };

  return (
    <>
      <main className="what-we-do-page">
        <HeroHeader id="top" className="what-we-do__hero" logoHref="/" backgroundImage={null} eyebrow={content.hero.eyebrow} emblemImage={null} title={content.hero.title}>
          <div className="what-we-do__hero-art" aria-hidden="true"><PillarDiagram loop /></div>
        </HeroHeader>

        <IntroStatement id="what-we-do-intro" label="From infrastructure to intelligence" lead={content.intro.lead} ending={content.intro.ending} theme="dark" />

        <PillarScroll items={content.pillars} />

        <IntroStatement id="autonomy-title" label="Human and AI autonomy" lead={content.autonomy.title} ending={content.autonomy.ending} theme="dark" as="h2" />

        <section className="section what-we-do__autonomy" aria-labelledby="autonomy-description-title">
          <div className="section-inner what-we-do__autonomy-grid">
            <div className="what-we-do__autonomy-copy" ref={autonomyCopyRef} data-scroll-reveal>
              <h2 className="eyebrow" id="autonomy-description-title">{content.autonomy.eyebrow}</h2>
              <p>{content.autonomy.description}</p>
            </div>
            <ol className="what-we-do__levels">
              {content.autonomy.levels.map((level, index) => (
                <AutonomyLevel level={level} index={index} key={level.title} />
              ))}
            </ol>
          </div>
        </section>

        <FeatureCardCarousel id="what-we-do-impact" title={content.impact.title} actionLabel={content.impact.actionLabel} actionHref={content.impact.actionHref} items={impactStories} />
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/what-we-do" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} {...navigation} />
    </>
  );
}