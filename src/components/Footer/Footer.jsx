import { Fragment, useEffect, useId, useRef, useState } from 'react';
import Pill from '../Pill/Pill.jsx';
import { canvasHref } from '../../lib/canvasNavigation.js';
import homepage from '../../data/homepage.json';

export default function Footer({ footerPromptRef, rootPath = '', content = homepage.footer, className = '' }) {
  const privacyHref = content.privacyHref.startsWith('#') ? `${rootPath}${content.privacyHref}` : content.privacyHref;
  const headingRef = useRef(null);
  const gradientId = useId();
  const [gradientWords, setGradientWords] = useState([]);
  const [started, setStarted] = useState(false);
  const [titleReady, setTitleReady] = useState(false);
  const [promptReady, setPromptReady] = useState(!footerPromptRef);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lines = content.title.split('\n').map(line => line.trim().split(/\s+/));
  const wordCount = lines.flat().length;
  const pillsReady = reducedMotion || (titleReady && promptReady);

  useEffect(() => {
    const heading = headingRef.current;
    const context = document.createElement('canvas').getContext('2d');
    function alignGradient() {
      const style = getComputedStyle(heading);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const metrics = context.measureText('Hg');
      const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
      const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
      setGradientWords([...heading.querySelectorAll('.footer-title__word')].map(word => ({
        text: word.textContent,
        left: word.offsetLeft,
        baseline: word.offsetTop + (word.offsetHeight - ascent - descent) / 2 + ascent,
        width: word.getBoundingClientRect().width,
      })));
    }
    const observer = new ResizeObserver(alignGradient);
    observer.observe(heading);
    let active = true;
    document.fonts.ready.then(() => { if (active) alignGradient(); });
    alignGradient();
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [content.title]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() {
      setReducedMotion(media.matches);
      if (media.matches) {
        setStarted(true);
        setTitleReady(true);
      }
    }
    updateMotion();
    media.addEventListener('change', updateMotion);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStarted(true);
        observer.disconnect();
      }
    }, { threshold: .2 });
    let active = true;
    document.fonts.ready.then(() => { if (active) observer.observe(headingRef.current); });
    return () => {
      active = false;
      observer.disconnect();
      media.removeEventListener('change', updateMotion);
    };
  }, []);

  useEffect(() => {
    const hook = footerPromptRef?.current;
    if (!hook) return undefined;
    let settleTimer;
    function updatePrompt() {
      window.clearTimeout(settleTimer);
      if (hook.hasAttribute('data-prompt-positioned')) {
        settleTimer = window.setTimeout(() => setPromptReady(true), 220);
      } else {
        setPromptReady(false);
      }
    }
    const observer = new MutationObserver(updatePrompt);
    observer.observe(hook, { attributes: true, attributeFilter: ['data-prompt-positioned'] });
    updatePrompt();
    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
    };
  }, [footerPromptRef]);

  return (
    <footer className={`footer ${className}`.trim()} id={content.id} data-reveal-started={started} data-pills-ready={pillsReady}>
      <div className="footer-glow footer-glow--blue" />
      <div className="footer-glow footer-glow--yellow" />
      <div className="footer-content">
        <h2 ref={headingRef} aria-label={content.title.replace(/\s+/g, ' ')} style={{ '--footer-word-count': wordCount }}>
          {lines.map((words, lineIndex) => (
            <Fragment key={lineIndex}>
              {lineIndex > 0 && <br />}
              {words.map((word, index) => {
                return (
                  <Fragment key={index}>
                    {index > 0 && ' '}
                    <span className="footer-title__word" aria-hidden="true">{word}</span>
                  </Fragment>
                );
              })}
            </Fragment>
          ))}
          <svg className="footer-title__gradient" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100%" y2="0">
                <stop offset="0" style={{ '--footer-gradient-color': 'var(--palette-blue-light)' }} />
                <stop offset="55%" style={{ '--footer-gradient-color': 'var(--ds-brand-accessible)' }} />
                <stop offset="100%" style={{ '--footer-gradient-color': 'var(--palette-blue-deep)' }} />
              </linearGradient>
            </defs>
            {gradientWords.map((word, index) => (
              <text className="footer-title__gradient-word" key={index} x={word.left} y={word.baseline} textLength={word.width} lengthAdjust="spacingAndGlyphs" fill={`url(#${gradientId})`} style={{ '--word-index': index }} onAnimationEnd={event => {
                if (event.target === event.currentTarget && event.animationName === 'footer-word-reveal' && index === wordCount - 1) setTitleReady(true);
              }}>{word.text}</text>
            ))}
          </svg>
        </h2>
        <div className="footer-prompt-hook" ref={footerPromptRef} aria-hidden="true" />
        <nav className="footer-pills" aria-label="Quick links" inert={!pillsReady}>
          {content.quickLinks.map((row, index) => (
            <div className="footer-pills__row" key={index}>
              {row.map(link => <Pill key={link.label} href={link.href ?? canvasHref(link.prompt)}>{link.label}</Pill>)}
            </div>
          ))}
        </nav>
        <div className="footer-meta">
          <span>{content.copyright}</span>
          <a href={privacyHref}>{content.privacyLabel}</a>
        </div>
      </div>
    </footer>
  );
}