import Button from '../Button/Button.jsx';
import { ArticleListItem } from '../ListShowcase/ListItems.jsx';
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
          {items.map(item => <ArticleListItem key={item.id ?? item.href} href={item.href} title={item.title} tags={[item.category]} date={item.label ?? (item.recencyDate ? contentDate(item) : item.date)} headingLevel="h3" />)}
        </div>
      </div>
    </section>
  );
}