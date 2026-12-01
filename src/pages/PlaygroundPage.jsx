import { useRef } from 'react';
import { ArrowRight, Mic } from 'lucide-react';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import GlowOutline from '../components/GlowOutline/GlowOutline.jsx';
import ThreeColumnSlider from '../components/ThreeColumnSlider/ThreeColumnSlider.jsx';
import FourColumnSlider from '../components/FourColumnSlider/FourColumnSlider.jsx';
import ThemeHoverLab, { ThemeCardRail } from './ThemeHoverLab.jsx';
import homepage from '../data/homepage.json';
import { ARTICLE_ITEMS } from '../data/content.js';
import demoVideo from '../../insights-hero.mp4';
import './ComponentsPage.css';
import './PlaygroundPage.css';

const DEMO_VIDEO_CARD = {
  kind: 'video',
  video: demoVideo,
  image: '/assets/video-poster.jpg',
  title: 'Reimagining banking for the future of AI',
};
const THREE_COLUMN_ITEMS = [DEMO_VIDEO_CARD, ...homepage.caseStudies.items, ...homepage.caseStudies.items];
const FOUR_COLUMN_ITEMS = [DEMO_VIDEO_CARD, ...ARTICLE_ITEMS, ...ARTICLE_ITEMS];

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

export default function PlaygroundPage() {
  const footerPromptRef = useRef(null);

  return (
    <>
      <main className="components-directory">
        <header className="components-directory__intro">
          <p className="eyebrow">Experiments and variations</p>
          <h1>Playground</h1>
        </header>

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

        <ThemeHoverLab />
        <ThemeCardRail />
        <ThreeColumnSlider
          id="playground-three-column-slider"
          title="Three-column slider"
          actionHref="/#case-studies"
          items={THREE_COLUMN_ITEMS}
        />
        <FourColumnSlider id="playground-four-column-slider" items={FOUR_COLUMN_ITEMS} />
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}
