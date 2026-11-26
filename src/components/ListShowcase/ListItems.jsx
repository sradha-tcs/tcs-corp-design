import { Fragment } from 'react';
import { ArrowRightCircle, CircleMinus, CirclePlus } from 'lucide-react';
import './ListShowcase.css';

export function TextArrowListItem({ href, children, endContent, className = '', interactive = Boolean(href) }) {
  const Row = href ? 'a' : 'div';

  return (
    <Row
      className={`list-showcase__row${interactive ? ' list-showcase__row--interactive' : ''} list-showcase__text-row ${className}`.trim()}
      href={href}
    >
      <div className="list-showcase__copy">{children}</div>
      {endContent ?? <span className="list-showcase__icon list-showcase__icon--arrow" aria-hidden="true"><ArrowRightCircle size={24} strokeWidth={1.5} /></span>}
    </Row>
  );
}

export function AccordionListItem({ id, label, content, isOpen, onToggle }) {
  return (
    <div className={`list-showcase__accordion${isOpen ? ' list-showcase__accordion--open' : ''}`}>
      <button
        className="list-showcase__row list-showcase__row--interactive list-showcase__accordion-trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={onToggle}
      >
        <span className="list-showcase__copy">{label}</span>
        <span className="list-showcase__icon list-showcase__icon--toggle" aria-hidden="true">
          {isOpen ? <CircleMinus size={24} strokeWidth={1.5} /> : <CirclePlus size={24} strokeWidth={1.5} />}
        </span>
      </button>
      <div
        className={`list-showcase__accordion-panel${isOpen ? ' list-showcase__accordion-panel--open' : ''}`}
        id={id}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="list-showcase__accordion-content">{content}</div>
      </div>
    </div>
  );
}

export function GeneralListItem({ label, value, href, action, className = '' }) {
  const Row = href ? 'a' : 'div';

  return (
    <Row className={`list-showcase__row${href ? ' list-showcase__row--interactive' : ''} list-showcase__general-row ${className}`.trim()} href={href}>
      <div className="list-showcase__copy list-showcase__general-label">{label}</div>
      <div className="list-showcase__copy list-showcase__general-value">{value}</div>
      {action ?? <ArrowRightCircle className="list-showcase__large-arrow" size={48} strokeWidth={1.2} aria-hidden="true" />}
    </Row>
  );
}

export function ArticleListItem({ href, title, tags = [], date, readTime, variant = 'row', headingLevel = 'h4', className = '' }) {
  const isCard = variant === 'card';
  const Title = headingLevel === 'h3' ? 'h3' : 'h4';
  const metadata = [
    ...tags.filter(Boolean).map(label => ({ label, className: 'list-showcase__tag' })),
    ...(date ? [{ label: date, className: 'list-showcase__date' }] : []),
    ...(readTime ? [{ label: readTime, className: 'list-showcase__read-time' }] : []),
  ];

  return (
    <a className={`list-showcase__row list-showcase__row--interactive ${isCard ? 'list-showcase__article-card' : 'list-showcase__article-row'} ${className}`.trim()} href={href}>
      <div className={`list-showcase__copy ${isCard ? 'list-showcase__article-card-copy' : 'list-showcase__article-copy'}`}>
        {metadata.length > 0 && (
          <div className="list-showcase__article-meta">
            {metadata.map((item, index) => (
              <Fragment key={`${item.className}-${index}`}>
                {index > 0 && <span className="list-showcase__meta-separator" aria-hidden="true" />}
                <span className={item.className}>{item.label}</span>
              </Fragment>
            ))}
          </div>
        )}
        <Title>{title}</Title>
      </div>
      <ArrowRightCircle className="list-showcase__article-arrow" size={48} strokeWidth={1.2} aria-hidden="true" />
    </a>
  );
}

export function IndustryListItem({ href, title, description, titleTag = 'span', iconSize = 48, className = '' }) {
  const Title = titleTag === 'h3' ? 'h3' : 'span';

  return (
    <a className={`list-showcase__row list-showcase__row--interactive list-showcase__industry-row ${className}`.trim()} href={href}>
      <Title className="list-showcase__copy list-showcase__industry-name">{title}</Title>
      <span className="list-showcase__copy list-showcase__industry-description">{description}</span>
      <ArrowRightCircle className="list-showcase__large-arrow" size={iconSize} strokeWidth={1.2} aria-hidden="true" />
    </a>
  );
}