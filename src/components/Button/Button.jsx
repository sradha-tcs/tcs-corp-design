import { ArrowRight } from 'lucide-react';
import './Button.css';

export default function Button({
  href,
  children,
  variant = 'primary',
  disabled = false,
  showStartIcon = false,
  startIcon,
  showEndIcon = true,
  endIcon,
  type = 'button',
  className = '',
  onClick,
  ariaLabel,
}) {
  const classes = ['ds-button', `ds-button--${variant}`, className].filter(Boolean).join(' ');
  const content = (
    <>
      {showStartIcon && startIcon && <span className="ds-button__icon">{startIcon}</span>}
      <span className="ds-button__label">{children}</span>
      {showEndIcon && (
        <span className="ds-button__icon ds-button__icon--end" aria-hidden="true">
          {endIcon ?? <ArrowRight size={24} strokeWidth={1.6} />}
        </span>
      )}
    </>
  );

  function handleClick(event) {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  if (href) {
    return (
      <a
        className={classes}
        href={disabled ? undefined : href}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {content}
    </button>
  );
}