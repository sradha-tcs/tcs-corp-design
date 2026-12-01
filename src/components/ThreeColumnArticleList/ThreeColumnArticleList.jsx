import Button from '../Button/Button.jsx';
import { ArticleListItem } from '../ListShowcase/ListItems.jsx';
import { PERSPECTIVE_ITEMS, contentDate } from '../../data/feeds.js';
import './ThreeColumnArticleList.css';

const DEFAULT_ITEMS = PERSPECTIVE_ITEMS.slice(0, 3);

export default function ThreeColumnArticleList({
  id = 'three-column-article-list',
  title = 'Latest perspectives',
  actionHref = '/insights',
  actionLabel = 'View all',
  items = DEFAULT_ITEMS,
}) {
  return (
    <section className="section three-column-article-list" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading">
          <h2 id={`${id}-title`}>{title}</h2>
          {actionLabel && <Button href={actionHref} variant="tertiary">{actionLabel}</Button>}
        </div>
        <div className="three-column-article-list__grid">
          {items.slice(0, 3).map(item => (
            <ArticleListItem
              key={item.id ?? item.href}
              variant="card"
              href={item.href}
              title={item.title}
              tags={[item.category]}
              date={item.label ?? (item.recencyDate ? contentDate(item) : item.date)}
              headingLevel="h3"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
