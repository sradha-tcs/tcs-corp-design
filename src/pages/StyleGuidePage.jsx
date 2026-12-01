import { useEffect, useRef, useState } from 'react';
import Footer from '../components/Footer/Footer.jsx';
import FloatingPromptBar from '../components/FloatingPromptBar/FloatingPromptBar.jsx';
import { BREAKPOINTS, COLOUR_GROUPS, SPACING_TOKENS, TYPE_STYLES } from '../data/designTokens.js';
import './ComponentsPage.css';
import './StyleGuidePage.css';

function toHex(colour) {
  const channels = colour.match(/-?\d*\.?\d+/g)?.map(Number);
  if (!channels || channels.length < 3) return colour;
  const isSrgb = colour.startsWith('color(');
  const [r, g, b] = channels.slice(0, 3).map(value => Math.round(isSrgb ? value * 255 : value));
  const alpha = channels[3];
  const hex = [r, g, b].map(value => value.toString(16).padStart(2, '0')).join('');
  return `#${hex}${alpha !== undefined && alpha < 1 ? ` at ${Math.round(alpha * 100)}%` : ''}`;
}

function ColourSwatch({ token }) {
  const swatchRef = useRef(null);
  const [value, setValue] = useState('');

  useEffect(() => {
    const swatch = swatchRef.current;
    const update = () => setValue(toHex(getComputedStyle(swatch).backgroundColor));
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <li className="style-guide__colour">
      <span className="style-guide__swatch" ref={swatchRef} style={{ background: `var(--${token})` }} />
      <code>--{token}</code>
      <span className="style-guide__value">{value}</span>
    </li>
  );
}

function SpacingRow({ token, use, radius = false }) {
  const barRef = useRef(null);
  const [value, setValue] = useState('');

  useEffect(() => {
    const bar = barRef.current;
    const update = () => setValue(`${Math.round(bar.getBoundingClientRect().width * 10) / 10}px`);
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <li className="style-guide__spacing-row">
      <code>--{token}</code>
      <span className="style-guide__spacing-use">{use}</span>
      <span className="style-guide__spacing-visual" aria-hidden="true">
        <span className={`style-guide__spacing-bar${radius ? ' style-guide__spacing-bar--radius' : ''}`} ref={barRef} style={{ width: `var(--${token})` }} />
      </span>
      <span className="style-guide__value">{value}</span>
    </li>
  );
}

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

export default function StyleGuidePage() {
  const footerPromptRef = useRef(null);

  return (
    <>
      <main className="components-directory">
        <header className="components-directory__intro">
          <p className="eyebrow">Design tokens</p>
          <h1>Style guide</h1>
        </header>

        <section className="components-directory__section" aria-labelledby="style-guide-colour-title">
          <div className="components-directory__inner">
            <h2 id="style-guide-colour-title">Colour tokens</h2>
            <p className="style-guide__intro">Values are read from the live CSS variables. Switch between light and dark mode in the toolbar to see the semantic tokens change.</p>
            {COLOUR_GROUPS.map(group => (
              <div className="style-guide__group" key={group.title}>
                <h3>{group.title}</h3>
                <ul className="style-guide__colours">
                  {group.tokens.map(token => <ColourSwatch token={token} key={token} />)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="components-directory__section components-directory__section--typography" aria-labelledby="components-typography-title">
          <div className="components-directory__inner">
            <h2 id="components-typography-title">Global text styles</h2>
            <div className="components-directory__type-scale">
              {TYPE_STYLES.map(style => (
                <div className={`components-directory__type-row${style.statistic ? ' components-directory__type-row--statistic' : ''}`} key={style.modifier}>
                  <span className="components-directory__type-name">{style.name}</span>
                  <p className={`components-directory__type-preview components-directory__type-preview--${style.modifier}`}>{style.sample}</p>
                  <TypographySpec />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="components-directory__section" aria-labelledby="style-guide-spacing-title">
          <div className="components-directory__inner">
            <h2 id="style-guide-spacing-title">Spacing and layout</h2>
            <p className="style-guide__intro">Measured at the current viewport width, so resize the window to see each token change at the breakpoints below.</p>
            <ul className="style-guide__spacing">
              {SPACING_TOKENS.map(item => <SpacingRow {...item} key={item.token} />)}
            </ul>
            <div className="style-guide__group">
              <h3>Page gutter by breakpoint</h3>
              <ul className="style-guide__breakpoints">
                {BREAKPOINTS.map(item => (
                  <li key={item.label}><strong>{item.label}</strong><span>{item.range}</span><span>{item.gutter}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer footerPromptRef={footerPromptRef} rootPath="/" />
      <FloatingPromptBar footerPromptRef={footerPromptRef} />
    </>
  );
}
