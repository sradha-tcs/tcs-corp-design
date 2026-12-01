import { Fragment, useEffect, useRef, useState } from 'react';
import { Play, Star } from 'lucide-react';
import Button from '../Button/Button.jsx';
import useScrollReveal from '../../lib/useScrollReveal.js';
import './Cards.css';

function SaveCardButton({ title, saved, onSave }) {
  if (!onSave) return null;

  return (
    <button
      className="card-save"
      type="button"
      aria-label={`${saved ? 'Unsave' : 'Save'} ${title}`}
      aria-pressed={saved}
      title={saved ? 'Unsave card' : 'Save card'}
      onClick={onSave}
    >
      <Star size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}

function CardMetadata({ item, className }) {
  if (item.eyebrow) return <p className={className}>{item.eyebrow}</p>;
  const values = item.metadata ?? [item.company ?? item.category, item.industry ?? item.readTime].filter(Boolean);
  if (!values.length) return null;

  return (
    <p className={className}>
      {values.map((value, index) => (
        <Fragment key={`${value}-${index}`}>
          {index > 0 && <span aria-hidden="true">|</span>}
          {className === 'eyebrow' ? value : <span>{value}</span>}
        </Fragment>
      ))}
    </p>
  );
}

export function ArticleCard({ item, variant = 'article', className = '', saved = false, onSave }) {
  const revealRef = useScrollReveal();
  const prefix = variant === 'case-study' ? 'case-card' : 'article-card';
  const classes = ['content-card', `content-card--${variant}`, prefix, className].filter(Boolean).join(' ');

  return (
    <article ref={revealRef} data-scroll-reveal className={classes}>
      <div className={`${prefix}__image`}>
        <img src={item.image} alt={item.imageAlt ?? ''} style={item.imagePosition} loading="lazy" />
      </div>
      <div className={`${prefix}__copy`}>
        <CardMetadata item={item} className="article-card__metadata" />
        <h3>{item.href ? <a href={item.href}>{item.title}</a> : item.title}</h3>
        {item.description && <p className={`${prefix}__description`}>{item.description}</p>}
        {item.action && <Button href={item.actionHref ?? '#contact'} variant="tertiary">{item.action}</Button>}
      </div>
      <SaveCardButton title={item.title} saved={saved} onSave={onSave} />
    </article>
  );
}

// Video-only card that spans two carousel columns.
export function VideoCard({ item, className = '' }) {
  const revealRef = useScrollReveal();
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={revealRef} data-scroll-reveal className={`video-card ${className}`.trim()}>
      <video
        ref={videoRef}
        src={item.video}
        poster={item.image}
        controls={playing}
        preload="none"
        playsInline
        aria-label={item.title}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      >
        {item.captions && <track kind="captions" src={item.captions} srcLang={item.captionsLang ?? 'en'} label="Captions" default />}
      </video>
      {!playing && (
        <button className="video-card__play" type="button" aria-label={`Play video: ${item.title}`} onClick={() => videoRef.current?.play().catch(() => setPlaying(false))}>
          <Play size={28} fill="currentColor" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function FeatureCard({ item, variant = 'default', className = '', saved = false, onSave, isHidden = false }) {
  const revealRef = useScrollReveal();
  return (
    <article ref={revealRef} data-scroll-reveal aria-hidden={isHidden} className={`featured-insight feature-card feature-card--${variant}${item.noScrim ? ' feature-card--no-scrim' : ''} ${className}`}>
      <img className="featured-insight__image" src={item.image} alt={item.imageAlt ?? ''} loading="lazy" />
      {variant === 'default' && <div className="featured-insight__overlay" />}
      <div className="featured-insight__body">
        <div className="featured-insight__copy">
          <CardMetadata item={item} className="eyebrow" />
          <h3>{item.title}</h3>
          {item.description && <p className="featured-insight__description">{item.description}</p>}
        </div>
        {item.action && <Button href={item.actionHref ?? '#contact'} variant={item.actionVariant ?? 'outline'}>{item.action}</Button>}
        {item.author && (
          <div className="author">
            <img src={item.author.image} alt="" loading="lazy" />
            <p>{item.author.name}<br /><span>{item.author.role}</span></p>
          </div>
        )}
      </div>
      <SaveCardButton title={item.title} saved={saved} onSave={onSave} />
    </article>
  );
}

function ThemeCardVideo({ src, poster }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.pause();
  }, []);

  return <video ref={videoRef} className="theme-card__image" src={src} poster={poster} autoPlay loop muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />;
}

export function PromoCard({ item, variant = 'theme', className = '', saved = false, onSave, actionVariant = 'tertiary' }) {
  const revealRef = useScrollReveal();
  if (variant === 'report') {
    return (
      <article ref={revealRef} data-scroll-reveal className={`content-card insight-card insight-card--report ${className}`} style={{ '--card-image': `url("${item.image}")` }}>
        <div className="insight-card__copy">
          <CardMetadata item={item} className="eyebrow" />
          <h3>{item.title}</h3>
          {item.description && <p>{item.description}</p>}
          {item.action && <Button href={item.actionHref ?? '#contact'} variant="secondary">{item.action}</Button>}
        </div>
        <SaveCardButton title={item.title} saved={saved} onSave={onSave} />
      </article>
    );
  }

  const style = {
    '--card-background': item.backgroundColor,
    '--card-label-color': item.labelColor,
    '--card-heading-color': item.headingColor,
    '--card-body-color': item.bodyColor,
  };

  if (item.image) {
    style['--card-image-left'] = item.imagePosition?.left;
    style['--card-image-top'] = item.imagePosition?.top;
    style['--card-image-width'] = item.imagePosition?.width;
    style['--card-image-height'] = item.imagePosition?.height;
  }

  const half = item.variant === 'half';
  const action = half ? undefined : item.action ?? (variant === 'theme' && item.description ? 'Explore' : undefined);
  const title = item.stat ?? item.title;

  return (
    <article ref={revealRef} data-scroll-reveal className={`theme-card theme-card--${item.variant ?? 'brand'} promo-card promo-card--${variant} ${className}`} style={style}>
      {item.video && !half
        ? <ThemeCardVideo src={item.video} poster={item.image} />
        : item.image && !half && <img className="theme-card__image" src={item.image} alt="" aria-hidden="true" />}
      <div className="theme-card__content">
        <div className="theme-card__copy">
          <div className="theme-card__heading">
            {item.eyebrow && <p className="eyebrow">{item.eyebrow}</p>}
            <h3>{half ? <a className="theme-card__link" href={item.actionHref ?? '/insights'}>{title}</a> : title}</h3>
          </div>
          {item.description && <p className="theme-card__description">{item.description}</p>}
        </div>
        {action && <Button href={item.actionHref ?? '/insights'} variant={actionVariant}>{action}</Button>}
      </div>
      {half && item.image && <div className="theme-card__media"><img className="theme-card__image" src={item.image} alt="" aria-hidden="true" /></div>}
      <SaveCardButton title={item.title} saved={saved} onSave={onSave} />
    </article>
  );
}

export function ReportCard({ item, className = '', saved = false, onSave }) {
  return (
    <PromoCard
      variant="theme"
      className={`report-card ${className}`}
      actionVariant="secondary"
      saved={saved}
      onSave={onSave}
      item={{ ...item, action: item.action ?? 'Download report', actionHref: item.actionHref ?? '/#contact' }}
    />
  );
}

export function StatCard({ item, className = '', saved = false, onSave }) {
  const revealRef = useScrollReveal();
  const label = item.label ?? item.title;
  return (
    <article
      ref={revealRef}
      data-scroll-reveal
      className={`stat-card ${className}`}
      style={{
        '--stat-card-background': item.backgroundColor,
        '--stat-card-color': item.textColor,
        '--stat-card-description-color': item.descriptionColor,
        '--stat-card-eyebrow-color': item.eyebrowColor,
      }}
    >
      {item.image && <img className="stat-card__image" src={item.image} alt="" aria-hidden="true" loading="lazy" />}
      <div className="stat-card__top">
        {item.eyebrow && <p className="stat-card__eyebrow">{item.eyebrow}</p>}
        <p className="stat-card__value">{item.stat}</p>
      </div>
      <div className="stat-card__copy">
        {label && <h3>{label}</h3>}
        {item.description && <p>{item.description}</p>}
      </div>
      <SaveCardButton title={label || item.stat} saved={saved} onSave={onSave} />
    </article>
  );
}

export function LearningCard({ item, className = '', saved = false, onSave }) {
  const revealRef = useScrollReveal();
  const actions = item.actions ?? [{ label: item.action, href: item.actionHref }];

  return (
    <article ref={revealRef} data-scroll-reveal className={`learning-card ${className}`}>
      <h3>{item.title}</h3>
      <div className="learning-card__content">
        {item.eyebrow && <p className="eyebrow">{item.eyebrow}</p>}
        {item.description && <p className="learning-card__description">{item.description}</p>}
        <div className="learning-card__actions">
          {actions.filter(action => action?.label).map(action => (
            <Button key={action.label} href={action.href} variant="secondary">{action.label}</Button>
          ))}
        </div>
      </div>
      <SaveCardButton title={item.title} saved={saved} onSave={onSave} />
    </article>
  );
}

export function ThemeCard({ item, variant = 'block', className = '', saved = false, onSave }) {
  return (
    <PromoCard
      variant="theme"
      className={`theme-card--interactive theme-card--${variant} ${className}`}
      saved={saved}
      onSave={onSave}
      item={{
        ...item,
        variant: variant === 'image' || variant === 'half' ? variant : 'brand',
        image: variant === 'image' || variant === 'half' ? item.image : undefined,
        action: item.action ?? 'Explore',
        actionHref: item.actionHref ?? '/insights',
      }}
    />
  );
}