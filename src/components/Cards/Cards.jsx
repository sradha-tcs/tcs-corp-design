import { Fragment } from 'react';
import { Star } from 'lucide-react';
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

export function FeatureCard({ item, variant = 'default', className = '', saved = false, onSave }) {
  const revealRef = useScrollReveal();
  return (
    <article ref={revealRef} data-scroll-reveal className={`featured-insight feature-card feature-card--${variant} ${className}`}>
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

  const action = item.action ?? (variant === 'theme' && item.description ? 'Explore' : undefined);

  return (
    <article ref={revealRef} data-scroll-reveal className={`theme-card theme-card--${item.variant ?? 'brand'} promo-card promo-card--${variant} ${className}`} style={style}>
      {item.image && <img className="theme-card__image" src={item.image} alt="" aria-hidden="true" />}
      <div className="theme-card__content">
        <div className="theme-card__copy">
          <div className="theme-card__heading">
            {item.eyebrow && <p className="eyebrow">{item.eyebrow}</p>}
            <h3>{item.stat ?? item.title}</h3>
          </div>
          {item.description && <p className="theme-card__description">{item.description}</p>}
        </div>
        {action && <Button href={item.actionHref ?? '/insights'} variant={actionVariant}>{action}</Button>}
      </div>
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
  return (
    <article
      ref={revealRef}
      data-scroll-reveal
      className={`stat-card ${className}`}
      style={{ '--stat-card-background': item.backgroundColor }}
    >
      <p className="stat-card__value">{item.stat}</p>
      <div className="stat-card__copy">
        <h3>{item.label ?? item.title}</h3>
        {item.description && <p>{item.description}</p>}
      </div>
      <SaveCardButton title={item.label ?? item.title} saved={saved} onSave={onSave} />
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
        variant: variant === 'image' ? 'image' : 'brand',
        image: variant === 'image' ? item.image : undefined,
        action: item.action ?? 'Explore',
        actionHref: item.actionHref ?? '/insights',
      }}
    />
  );
}