import { ThemeCard } from '../Cards/Cards.jsx';
import homepage from '../../data/homepage.json';

export default function FourColumnRow({
  id = homepage.transformation.id,
  title = homepage.transformation.title,
  items = homepage.transformation.items,
  actionHref = homepage.transformation.actionHref,
}) {
  return (
    <section className="section themes-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading"><h2 id={`${id}-title`}>{title}</h2></div>
        <div className="theme-grid">
          {items.map(item => (
            <ThemeCard
              key={item.eyebrow ?? item.title}
              variant={item.image ? 'image' : 'block'}
              item={{ ...item, actionHref: item.actionHref ?? actionHref }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}