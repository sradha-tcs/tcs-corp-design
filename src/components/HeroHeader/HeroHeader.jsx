import { Children, isValidElement } from 'react';
import Button from '../Button/Button.jsx';
import useScrollReveal from '../../lib/useScrollReveal.js';
import HeroEmblem3D from './HeroEmblem3D.jsx';
import './HeroHeader.css';

function titleText(content) {
  return Children.toArray(content).map(child => {
    if (typeof child === 'string' || typeof child === 'number') return String(child);
    if (!isValidElement(child)) return '';
    return child.type === 'br' ? '\n' : titleText(child.props.children);
  }).join('');
}

const LEVELS = [1, 2, 3, 4, 5];
// Levels 3 and 5 sit on the page surface instead of a media background.
const LIGHT_LEVELS = [3, 5];

export default function HeroHeader({
  id,
  className = '',
  level = 1,
  showBrandBar = true,
  logoHref = '#top',
  logoImage = '/assets/tcs-logo.svg',
  logoAlt = 'TCS',
  secondaryLogoImage = '/assets/tcs-brand-symbol.svg',
  secondaryLogoAlt = 'TCS brand symbol',
  backgroundImage = '/assets/hero-header.png',
  backgroundVideo,
  backgroundAlt = '',
  emblemImage,
  eyebrow,
  tags,
  metaActions,
  title,
  description,
  ctaLabel,
  ctaHref = '#',
  ctaVariant,
  actions,
  children,
}) {
  const headingRef = useScrollReveal();
  const headingText = titleText(title);
  const headerLevel = LEVELS.includes(level) ? level : 1;
  const isLight = LIGHT_LEVELS.includes(headerLevel);
  const emblem = emblemImage === undefined ? (headerLevel === 1 ? '/assets/hero-emblem.svg' : null) : emblemImage;
  let wordIndex = 0;

  return (
    <section className={`hero-header hero-header--l${headerLevel} ${className}`.trim()} id={id}>
      {isLight ? null : backgroundVideo ? (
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
        {emblem && (id === 'top'
          ? <HeroEmblem3D src={emblem} />
          : <img className="hero-header__emblem" src={emblem} alt="" />)}
        {eyebrow && <p className="eyebrow hero-header__eyebrow">{eyebrow}</p>}
        {(tags?.length > 0 || metaActions) && (
          <div className="hero-header__meta">
            {tags?.length > 0 && (
              <p className="hero-header__tags">
                {tags.map((tag, index) => <span key={tag}>{index > 0 && <span className="hero-header__tag-separator" aria-hidden="true">|</span>}{tag}</span>)}
              </p>
            )}
            {metaActions}
          </div>
        )}
        <h1 ref={headingRef} data-hero-reveal aria-label={headingText.replace(/\s+/g, ' ').trim()}>
          {headingText.split(/(\s+)/).map((part, index) => {
            if (!part.trim()) return part.includes('\n') ? <br key={index} /> : part;
            const delayIndex = wordIndex;
            wordIndex += 1;
            return <span className="hero-header__word" key={index} aria-hidden="true" style={{ '--word-index': delayIndex }}>{part}</span>;
          })}
        </h1>
        {Array.isArray(description)
          ? <div className="hero-header__description">{description.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
          : description && <p className="hero-header__description">{description}</p>}
        {ctaLabel && (
          <Button href={ctaHref} variant={ctaVariant ?? (isLight ? 'secondary' : 'outline')}>{ctaLabel}</Button>
        )}
        {actions}
      </div>
      {children}
    </section>
  );
}