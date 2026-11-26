import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import Button from '../components/Button/Button.jsx';
import { ArticleCard, FeatureCard, PromoCard, ReportCard, StatCard } from '../components/Cards/Cards.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import { IndustryListItem, TextArrowListItem } from '../components/ListShowcase/ListItems.jsx';
import NewsAndEvents from '../components/NewsAndEvents/NewsAndEvents.jsx';
import homepage from '../data/homepage.json';
import content from '../data/bankingPage.json';
import headerVideo from '../../jaguar_s11_reveal_16x9.mp4';
import './BankingPage.css';

const heroVideo = homepage.hero.backgroundVideo === '/jaguar_s11_reveal_16x9.mp4' ? headerVideo : homepage.hero.backgroundVideo;

function BankingVideo() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try {
        await video.play();
      } catch {
        setPlaying(false);
      }
    } else {
      video.pause();
    }
  }

  return (
    <section className="banking-video" aria-label="Banking technology in action">
      <video
        ref={videoRef}
        poster={homepage.hero.backgroundImage}
        playsInline
        preload="none"
        controls={playing}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      >
        <source src={heroVideo} type="video/mp4" />
      </video>
      {!playing && <button className="banking-video__play" type="button" aria-label="Play banking video" onClick={togglePlayback}><Play size={24} fill="currentColor" aria-hidden="true" /></button>}
    </section>
  );
}

function TopicList({ items }) {
  return (
    <ul className="banking-forces__topics">
      {items.map(item => (
        <li key={item}><TextArrowListItem href="#insights">{item}</TextArrowListItem></li>
      ))}
    </ul>
  );
}

function CaseStudySection() {
  return (
    <section className="section banking-case-studies" id="case-studies" aria-labelledby="banking-case-studies-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="banking-case-studies-title">Intelligence in Action</h2>
          <Button href="/insights" variant="tertiary">All case studies</Button>
        </div>
        <div className="banking-case-studies__grid">
          {content.customerStory.items.map(item => <ArticleCard key={item.company} item={item} variant="case-study" />)}
        </div>
      </div>
    </section>
  );
}

function RecognitionSection() {
  return (
    <section className="section banking-recognition" id="recognition" aria-labelledby="banking-recognition-title">
      <div className="section-inner">
        <div className="section-heading"><h2 id="banking-recognition-title">Industry Recognition</h2></div>
        <div className="banking-recognition__grid">
          {content.recognition.map(item => <ArticleCard key={item.title} item={item} />)}
        </div>
      </div>
    </section>
  );
}

export default function BankingPage() {
  const footerPromptRef = useRef(null);
  const insightItems = content.insights.articles;

  return (
    <>
      <main className="banking-page">
        <HeroHeader
          level={2}
          logoHref="/"
          title={content.hero.title}
          backgroundImage={homepage.hero.backgroundImage}
          backgroundVideo={heroVideo}
        />

        <section className="banking-intro" aria-labelledby="banking-intro-title">
          <div className="banking-intro__inner">
            <p className="eyebrow">{content.intro.label}</p>
            <div className="banking-intro__row">
              <h1 id="banking-intro-title">{content.intro.title}</h1>
              <p>{content.intro.description}</p>
            </div>
          </div>
        </section>

        <section className="section themes-section banking-themes" id="themes" aria-labelledby="banking-themes-title">
          <div className="section-inner">
            <div className="section-heading"><h2 id="banking-themes-title">Themes driving banking growth</h2></div>
            <div className="theme-grid">
              {content.themes.map(item => <PromoCard key={item.eyebrow} item={item} variant="theme" />)}
            </div>
          </div>
        </section>

        <BankingVideo />

        <section className="banking-forces" id="forces" aria-labelledby="banking-forces-title">
          <div className="banking-forces__inner">
            <h2 id="banking-forces-title">{content.forces.title}</h2>
            <div className="banking-forces__copy">
              <p>{content.forces.opening}</p>
              <TopicList items={content.forces.topics} />
              <p>{content.forces.closing}</p>
            </div>
          </div>
        </section>

        <section className="section banking-insights" id="insights" aria-labelledby="banking-insights-title">
          <div className="section-inner">
            <div className="section-heading">
              <h2 id="banking-insights-title">{content.insights.title}</h2>
              <Button href="/insights" variant="outline">Discover more</Button>
            </div>
            <div className="banking-insights__grid">
              <PromoCard item={content.insights.featured} variant="theme" className="banking-insights__feature" />
              {insightItems.map((item, index) => <ArticleCard key={`${item.title}-${index}`} item={item} />)}
              <ReportCard item={content.insights.report} />
            </div>
          </div>
        </section>

        <CaseStudySection />

        <section className="section banking-customer-stories" id="stories" aria-labelledby="banking-stories-title">
          <div className="section-inner">
            <div className="section-heading section-heading--light"><h2 id="banking-stories-title">{content.customerStory.title}</h2></div>
            <FeatureCard item={content.customerStory.featured} variant="image" className="banking-customer-stories__feature" />
            <div className="banking-customer-stories__stats">
              {content.customerStory.statistics.map(item => <StatCard key={item.label} item={item} />)}
            </div>
          </div>
        </section>

        <section className="banking-quote" aria-label="Customer testimonial">
          <div className="banking-quote__inner">
            <p className="banking-quote__eyebrow">{content.quote.eyebrow}</p>
            <blockquote>{content.quote.text}</blockquote>
            <p className="banking-quote__attribution">{content.quote.attribution}</p>
          </div>
        </section>

        <section className="section banking-segments" id="segments" aria-labelledby="banking-segments-title">
          <div className="section-inner">
            <div className="section-heading"><h2 id="banking-segments-title">{content.segments.title}</h2></div>
            <div className="banking-segments__list">
              {content.segments.items.map(item => <IndustryListItem key={item.title} title={item.title} description={item.description} titleTag="h3" iconSize={28} href="#insights" className="banking-segment" />)}
            </div>
          </div>
        </section>

        <div className="banking-news">
          <FourColumnSlider
            id="industry-news"
            title="What’s happening across TCS"
            actionHref="/insights"
            items={content.industryNews}
            renderItem={(item, index) => <ArticleCard className="four-column-slider__card" item={item} key={`${item.title}-${index}`} />}
          />
        </div>

        <NewsAndEvents
          id="events"
          title="Upcoming Events"
          actionLabel="All"
          actionHref="https://www.tcs.com/who-we-are/events"
          items={content.events}
        />

        <RecognitionSection />
      </main>
      <Footer footerPromptRef={footerPromptRef} content={content.footer} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}