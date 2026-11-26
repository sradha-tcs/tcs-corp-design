import { ChevronDown } from 'lucide-react';
import GlowOutline, { WIDE_HALO } from '../GlowOutline/GlowOutline.jsx';
import './Pill.css';

export default function Pill({
  href,
  children,
  active = false,
  showChevron = false,
  className = '',
  style,
  onClick,
  onFocus,
  onMouseEnter,
  onMouseMove,
  ariaLabel,
  ariaExpanded,
  ariaControls,
}) {
  const classes = ['filter-pill', active ? 'filter-pill--active' : '', className].filter(Boolean).join(' ');
  const content = (
    <>
      <span className="filter-pill__label">{children}</span>
      {showChevron && <ChevronDown className="filter-pill__chevron" size={20} aria-hidden="true" />}
      <GlowOutline {...WIDE_HALO} />
    </>
  );

  if (href) {
    return (
      <a
        className={classes}
        href={href}
        aria-label={ariaLabel}
        aria-current={active ? 'page' : undefined}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        style={style}
        onClick={onClick}
        onFocus={onFocus}
        onMouseEnter={onMouseEnter}
        onMouseMove={onMouseMove}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={active}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      style={style}
      onClick={onClick}
      onFocus={onFocus}
      onMouseEnter={onMouseEnter}
      onMouseMove={onMouseMove}
    >
      {content}
    </button>
  );
}