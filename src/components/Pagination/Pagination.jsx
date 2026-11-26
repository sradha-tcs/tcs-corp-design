import { ArrowLeft, ArrowRight } from 'lucide-react';
import { pageWindow } from '../../lib/contentGrid.js';
import './Pagination.css';

export default function Pagination({ page, pageCount, onChange, label = 'Pagination' }) {
  if (pageCount < 2) return null;

  return (
    <nav className="pagination" aria-label={label}>
      <ul className="pagination__list">
        <li>
          <button className="pagination__step" type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="pagination__step-label">Previous</span>
          </button>
        </li>
        {pageWindow(pageCount, page).map((entry, index) => (
          <li key={entry === 'ellipsis' ? `gap-${index}` : entry}>
            {entry === 'ellipsis' ? (
              <span className="pagination__gap" aria-hidden="true">&hellip;</span>
            ) : (
              <button
                className="pagination__page"
                type="button"
                aria-label={`Page ${entry}`}
                aria-current={entry === page ? 'page' : undefined}
                onClick={() => entry !== page && onChange(entry)}
              >
                {entry}
              </button>
            )}
          </li>
        ))}
        <li>
          <button className="pagination__step pagination__step--next" type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
            <span className="pagination__step-label">Next</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
