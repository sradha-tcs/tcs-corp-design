import { ArrowRightCircle } from 'lucide-react';
import Button from '../Button/Button.jsx';
import homepage from '../../data/homepage.json';
import { NEWS_RELEASE_ITEMS, contentDate } from '../../data/feeds.js';

const DEFAULT_ITEMS = NEWS_RELEASE_ITEMS.slice(0, homepage.news.items.length);

export default function NewsAndEvents({
  id = homepage.news.id,
  title = homepage.news.title,
  actionLabel = homepage.news.actionLabel,
  actionHref = homepage.news.actionHref,
  items = DEFAULT_ITEMS,
}) {
  return (
    <section className="section news-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading">
          <h2 id={`${id}-title`}>{title}</h2>
          {actionLabel && <Button href={actionHref} variant="tertiary">{actionLabel}</Button>}
        </div>
        <div className="news-list">
          {items.map(item => (
            <a className="news-item" href={item.href} key={item.id ?? item.href}>
              <div className="news-item__copy">
                <p className="eyebrow">{item.category}<span className="news-item__label">{item.label ?? (item.recencyDate ? contentDate(item) : item.date)}</span></p>
                <h3>{item.title}</h3>
              </div>
              <ArrowRightCircle className="news-item__arrow" size={48} strokeWidth={1.2} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}