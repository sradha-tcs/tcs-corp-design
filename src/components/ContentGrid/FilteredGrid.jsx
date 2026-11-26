import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Pill from '../Pill/Pill.jsx';
import Pagination from '../Pagination/Pagination.jsx';
import { GridCard } from '../MixedGrid/MixedGrid.jsx';
import { CONTENT_FEED_ITEMS } from '../../data/contentGrid.js';
import { CONTENT_TYPES, FILTERED_PAGE_SIZE, buildFilteredItems, buildGridSearch, paginate, parseGridParams } from '../../lib/contentGrid.js';
import '../MixedGrid/MixedGrid.css';

// Filter and page live in the URL (?type=research&page=2); omitted values mean All and page 1.
export default function FilteredGrid({ id = 'filtered-grid', title = 'Filtered grid with pagination', feeds = CONTENT_FEED_ITEMS }) {
  const [view, setView] = useState(() => parseGridParams(window.location.search));
  const sectionRef = useRef(null);
  const scrollToGridRef = useRef(false);
  const items = buildFilteredItems(feeds, view.type);
  const { page, pageCount, items: pageItems } = paginate(items, view.page, FILTERED_PAGE_SIZE);

  useEffect(() => {
    const handlePopState = () => setView(parseGridParams(window.location.search));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const search = buildGridSearch(window.location.search, { type: view.type, page });
    if (search !== window.location.search) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${search}${window.location.hash}`);
    }
  }, [view.type, page]);

  useEffect(() => {
    if (!scrollToGridRef.current) return;
    scrollToGridRef.current = false;
    sectionRef.current?.scrollIntoView({ block: 'start' });
  }, [page]);

  function goTo(next) {
    const search = buildGridSearch(window.location.search, next);
    window.history.pushState(window.history.state, '', `${window.location.pathname}${search}${window.location.hash}`);
    scrollToGridRef.current = next.page !== page;
    setView(next);
  }

  const toggleType = type => goTo({ type: view.type === type ? null : type, page: 1 });
  const clearFilters = () => goTo({ type: null, page: 1 });

  return (
    <section className="section mixed-grid" id={id} ref={sectionRef} aria-labelledby={`${id}-title`}>
      <div className="section-inner">
        <div className="section-heading"><h2 id={`${id}-title`}>{title}</h2></div>
        <div className="mixed-grid__filters" role="group" aria-label="Filter content">
          <span className="mixed-grid__filter-label">Filters</span>
          {CONTENT_TYPES.map(({ id: typeId, label }) => (
            <Pill key={typeId} className="mixed-grid__filter" active={view.type === typeId} onClick={() => toggleType(typeId)}>
              {label}
            </Pill>
          ))}
          {view.type && (
            <button className="mixed-grid__reset" type="button" onClick={clearFilters}>
              <RotateCcw size={16} aria-hidden="true" />Clear filters
            </button>
          )}
          <p className="mixed-grid__count" role="status" aria-live="polite" aria-atomic="true">
            {items.length} {items.length === 1 ? 'result' : 'results'}
          </p>
        </div>
        <div className="mixed-grid__results">
          {pageItems.length > 0 && <div className="mixed-grid__cards">{pageItems.map(item => <GridCard key={item.id} item={item} />)}</div>}
          {pageItems.length === 0 && (
            <div className="mixed-grid__empty">
              <h3>No matching content</h3>
              <button className="mixed-grid__reset" type="button" onClick={clearFilters}>
                <RotateCcw size={16} aria-hidden="true" />Clear filters
              </button>
            </div>
          )}
          <Pagination page={page} pageCount={pageCount} onChange={nextPage => goTo({ type: view.type, page: nextPage })} label="Content pages" />
        </div>
      </div>
    </section>
  );
}
