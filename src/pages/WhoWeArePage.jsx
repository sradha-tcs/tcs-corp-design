import { useRef } from 'react';
import Button from '../components/Button/Button.jsx';
import CarouselNavigation, { useCarouselNavigation } from '../components/CarouselNavigation/CarouselNavigation.jsx';
import { LearningCard, PromoCard, StatCard } from '../components/Cards/Cards.jsx';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import HeroHeader from '../components/HeroHeader/HeroHeader.jsx';
import IntroStatement from '../components/IntroStatement/IntroStatement.jsx';
import HistoryTimeline from '../components/HistoryTimeline/HistoryTimeline.jsx';
import homepage from '../data/homepage.json';
import content from '../data/whoWeAre.json';
import './WhoWeArePage.css';

export default function WhoWeArePage() {
  const footerPromptRef = useRef(null);
  const valuesTrackRef = useRef(null);
  const valuesNavigation = useCarouselNavigation(valuesTrackRef, '.who-we-are__value-card');
  const pageNavigation = {
    ...homepage.navigation,
    links: homepage.navigation.links.map(link => (
      link.label === 'Who we are' ? { ...link, href: '#top' } : link
    )),
  };

  return (
    <>
      <main className="who-we-are-page">
        <HeroHeader
          id="top"
          className="who-we-are__hero"
          logoHref="/"
          backgroundImage={content.hero.backgroundImage}
          emblemImage={null}
          title={<>Built on trust<br />Driven by possibility</>}
          actions={(
            <div className="who-we-are__hero-actions">
              {content.hero.actions.map(action => (
                <Button key={action.label} href={action.href} variant={action.variant}>{action.label}</Button>
              ))}
            </div>
          )}
        />

        <IntroStatement id="who-we-are-intro" label="Our heritage" lead={content.intro.lead} ending={content.intro.ending} />

        <section className="who-we-are__stats" aria-labelledby="who-we-are-stats-title">
          <div className="who-we-are__section-inner">
            <h2 id="who-we-are-stats-title">Global scale. shared ambition</h2>
            <div className="who-we-are__stats-grid">
              {content.statistics.map(item => (
                <StatCard key={item.stat} className="who-we-are__stat-card" item={{ ...item, backgroundColor: 'var(--color-surface-tertiary)' }} />
              ))}
            </div>
          </div>
        </section>

        <section className="who-we-are__history" aria-label="Our history">
          <HistoryTimeline items={content.timeline} />
        </section>

        <section className="who-we-are__people" id="people" aria-labelledby="who-we-are-people-title">
          <div className="who-we-are__people-collage" aria-hidden="true">
            {content.people.photos.map((src, index) => (
              <img className={`who-we-are__people-photo who-we-are__people-photo--${index + 1}`} src={src} alt="" key={`${src}-${index}`} loading="lazy" />
            ))}
          </div>
          <div className="who-we-are__people-copy">
            <h2 id="who-we-are-people-title">{content.people.title}</h2>
            <p>{content.people.description}</p>
            <div className="who-we-are__people-actions">
              {content.people.actions.map(action => (
                <Button key={action.label} href={action.href} variant="outline">{action.label}</Button>
              ))}
            </div>
          </div>
        </section>

        <section className="who-we-are__testimonial" aria-labelledby="who-we-are-testimonial-title">
          <div className="who-we-are__testimonial-inner">
            <p id="who-we-are-testimonial-title" className="who-we-are__testimonial-label">{content.testimonial.eyebrow}</p>
            <blockquote>{content.testimonial.quote}</blockquote>
            <p className="who-we-are__testimonial-attribution">{content.testimonial.attribution}</p>
          </div>
        </section>

        <section className="who-we-are__learning" id="learning" aria-label="How our people grow">
          <div className="who-we-are__learning-grid">
            {content.learning.map(item => <LearningCard item={item} key={item.title} />)}
          </div>
        </section>

        <section className="who-we-are__quote" aria-label="Partner perspective">
          <div className="who-we-are__quote-image">
            <img src={content.quote.image} alt="TCS leader standing in a studio" loading="lazy" />
          </div>
          <blockquote className="who-we-are__quote-card">
            <span className="who-we-are__quote-mark" aria-hidden="true">“</span>
            <div>
              <p>{content.quote.quote}</p>
              <footer><strong>{content.quote.name}</strong><span>{content.quote.role}</span></footer>
            </div>
          </blockquote>
        </section>

        <IntroStatement id="who-we-are-values-intro" label="Our values" lead={content.valuesIntro.lead} ending={content.valuesIntro.ending} />

        <section className="who-we-are__values" aria-label="TCS values">
          <div className="who-we-are__values-carousel">
            <div className="who-we-are__values-grid" ref={valuesTrackRef}>
              {content.values.map(item => (
                <PromoCard
                  key={item.title}
                  variant="panel"
                  className="who-we-are__value-card promo-card--square"
                  item={{
                    ...item,
                    backgroundColor: 'var(--ds-brand-default)',
                    labelColor: 'var(--ds-neutral-white)',
                    headingColor: 'var(--ds-neutral-white)',
                    bodyColor: 'var(--ds-neutral-white)',
                  }}
                />
              ))}
            </div>
            <CarouselNavigation
              label="values"
              {...valuesNavigation}
              onPrevious={valuesNavigation.movePrevious}
              onNext={valuesNavigation.moveNext}
            />
          </div>
        </section>

        {content.stories.map((story, index) => (
          <HeroHeader
            key={story.eyebrow}
            id={index === 0 ? 'our-story' : 'our-journeys'}
            className={`who-we-are__story-hero who-we-are__story-hero--${index + 1}`}
            showBrandBar={false}
            backgroundImage={story.image}
            emblemImage={null}
            eyebrow={story.eyebrow}
            title={story.title}
            ctaLabel={story.action}
            ctaHref="#contact"
          />
        ))}
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/who-we-are" content={homepage.footer} className="who-we-are-footer" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} {...pageNavigation} />
    </>
  );
}