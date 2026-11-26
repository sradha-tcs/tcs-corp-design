import { useRef } from 'react';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import IntroStatement from '../components/IntroStatement/IntroStatement.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import FilteredGrid from '../components/ContentGrid/FilteredGrid.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import { BLOG_ITEMS, PERSPECTIVE_ITEMS } from '../data/feeds.js';
import Footer from '../components/Footer/Footer.jsx';
import insightsHeroVideo from '../../insights-hero.mp4';
export default function InsightsPage() {
  const footerPromptRef = useRef(null);

  return (
    <>
      <main className="insights-page">
        <HeroHeader
          id="top"
          logoHref="/"
          title={<>Informed by perspective<br />Inspired by possibility</>}
          backgroundVideo={insightsHeroVideo}
          backgroundImage="/assets/insights-hero.png"
          backgroundAlt="People moving through a busy station concourse"
          emblemImage={null}
          ctaLabel="Explore what we do"
          ctaHref="/#transformation"
        />
        <IntroStatement
          id="insights-intro"
          label="About our insights"
          lead={'Research, industry expertise and fresh perspectives, we explore the forces shaping business and society \u2014 from infrastructure to intelligence \u2014'}
          ending="to help you see further, think differently and act with confidence."
          separator=" "
        />
        <FourColumnSlider id="insights-perspectives" title="Perspectives" actionHref="https://www.tcs.com/insights/perspectives" items={PERSPECTIVE_ITEMS} />
        <FourColumnSlider id="insights-blogs" title="Blogs" actionHref="https://www.tcs.com/insights" items={BLOG_ITEMS} />
        <FilteredGrid id="insights-content" title="All insights" />
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}