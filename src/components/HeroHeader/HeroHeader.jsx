import { Children, isValidElement } from 'react';
import Button from '../Button/Button.jsx';
import useScrollReveal from '../../lib/useScrollReveal.js';
import './HeroHeader.css';

function titleText(content) {
  return Children.toArray(content).map(child => {
    if (typeof child === 'string' || typeof child === 'number') return String(child);
    if (!isValidElement(child)) return '';
    return child.type === 'br' ? '\n' : titleText(child.props.children);
  }).join('');
}

export default function HeroHeader({
  id,
  className = '',
  showBrandBar = true,
  logoHref = '#top',
  logoImage = '/assets/tcs-logo.svg',
  logoAlt = 'TCS',
  secondaryLogoImage = '/assets/tcs-brand-symbol.svg',
  secondaryLogoAlt = 'TCS brand symbol',
  backgroundImage = '/assets/hero-header.png',
  backgroundVideo,
  backgroundAlt = '',
  emblemImage = '/assets/hero-emblem.svg',
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref = '#',
  actions,
  children,
}) {
  const headingRef = useScrollReveal();
  const headingText = titleText(title);
  let wordIndex = 0;

  return (
    <section className={`hero-header ${className}`.trim()} id={id}>
      {backgroundVideo ? (
        <video
          className="hero-header__background"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={backgroundImage}
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src={backgroundVideo} type="video/mp4" />
        </video>
      ) : backgroundImage ? (
        <img className="hero-header__background" src={backgroundImage} alt={backgroundAlt} />
      ) : null}
      {showBrandBar && (
        <header className="hero-header__brand-bar">
          {logoImage && (
            <a className="hero-header__brand-mark" href={logoHref} aria-label={`${logoAlt} home`}>
              <img src={logoImage} alt={logoAlt} />
            </a>
          )}
          {secondaryLogoImage && (
            <img
              className="hero-header__secondary-logo"
              src={secondaryLogoImage}
              alt={secondaryLogoAlt}
            />
          )}
        </header>
      )}
      <div className="hero-header__content">
        {emblemImage && <img className="hero-header__emblem" src={emblemImage} alt="" />}
        {eyebrow && <p className="eyebrow hero-header__eyebrow">{eyebrow}</p>}
        <h1 ref={headingRef} data-hero-reveal aria-label={headingText.replace(/\s+/g, ' ').trim()}>
          {headingText.split(/(\s+)/).map((part, index) => {
            if (!part.trim()) return part.includes('\n') ? <br key={index} /> : part;
            const delayIndex = wordIndex;
            wordIndex += 1;
            return <span className="hero-header__word" key={index} aria-hidden="true" style={{ '--word-index': delayIndex }}>{part}</span>;
          })}
        </h1>
        {description && <p className="hero-header__description">{description}</p>}
        {ctaLabel && (
          <Button href={ctaHref} variant="outline">{ctaLabel}</Button>
        )}
        {actions}
      </div>
      {children}
    </section>
  );
}