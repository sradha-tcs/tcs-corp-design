import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Menu, Mic, Square, X } from 'lucide-react';
import Pill from '../Pill/Pill.jsx';
import GlowOutline, { WIDE_HALO } from '../GlowOutline/GlowOutline.jsx';
import { canvasHref } from '../../lib/canvasNavigation.js';
import homepage from '../../data/homepage.json';
import './FloatingPromptBar.css';

const FULL_WIDTH = 530;
const MIN_WIDTH = 450;
const WIDTH_SCROLL_ZONE = 400;
const TAKEOVER_BREAKPOINT = 1200;
const MOBILE_MARGIN = 16;
const MOBILE_BOTTOM = 24;
const DESKTOP_BOTTOM = 44;
const DESKTOP_MENU_TRANSITION_MS = 420;
const PILL_HEIGHT = 53;
const MENU_BAR_GAP = 28;
const BAR_LIFT = PILL_HEIGHT + MENU_BAR_GAP;
const FOOTER_MENU_GAP = 20;
const FOOTER_TRIGGER_ZONE = 500;
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function luminanceFromColor(color) {
  const hexMatch = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    const channels = hex.length === 3
      ? [...hex].map((digit) => parseInt(digit + digit, 16))
      : [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16));
    return 0.299 * channels[0] / 255 + 0.587 * channels[1] / 255 + 0.114 * channels[2] / 255;
  }

  const match = color.match(/^rgba?\(([^)]+)\)$/i);
  if (!match) return null;
  const parts = match[1].replace('/', ' ').trim().split(/[\s,]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const channels = parts.slice(0, 3).map((part) => {
    const value = parseFloat(part);
    return part.endsWith('%') ? value * 2.55 : value;
  });
  if (parts[3] && parseFloat(parts[3]) <= 0.05) return null;
  return 0.299 * channels[0] / 255 + 0.587 * channels[1] / 255 + 0.114 * channels[2] / 255;
}

function activeThemeIsDark() {
  const theme = document.documentElement.dataset.theme;
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function sampleBackgroundIsDark(rect) {
  const themeIsDark = activeThemeIsDark();
  const width = window.innerWidth;
  const height = window.innerHeight;
  const points = rect
    ? [0.2, 0.5, 0.8].map(position => [rect.left + rect.width * position, rect.top + rect.height / 2])
    : [[width * 0.25, height - 160], [width * 0.5, height - 160], [width * 0.75, height - 160], [width * 0.5, height - 300], [width * 0.5, height - 80]];
  const luminances = [];

  for (const [x, y] of points) {
    const sampleCount = luminances.length;
    for (const element of document.elementsFromPoint(x, y)) {
      if (element.closest('.floating-prompt-viewport')) continue;
      let current = element;
      while (current && current !== document.documentElement) {
        const style = getComputedStyle(current);
        const solidLuminance = luminanceFromColor(style.backgroundColor);
        if (solidLuminance !== null) {
          luminances.push(solidLuminance);
          break;
        }
        if (style.backgroundImage.includes('gradient')) {
          const colors = style.backgroundImage.match(/rgba?\([^)]+\)|#[\da-f]{3,6}\b/gi) ?? [];
          const gradientLuminances = colors.map(luminanceFromColor).filter((value) => value !== null);
          if (gradientLuminances.length) {
            luminances.push(gradientLuminances.reduce((sum, value) => sum + value, 0) / gradientLuminances.length);
            break;
          }
        }
        current = current.parentElement;
      }
      if (luminances.length > sampleCount) break;
    }
  }

  if (luminances.length) return luminances.reduce((sum, value) => sum + value, 0) / luminances.length < 0.5;
  return themeIsDark;
}

function buildScrimGradient(dark) {
  const color = dark ? 'var(--palette-black)' : 'var(--ds-neutral-white)';
  const stops = [[0, 0], [4, 15], [14, 30], [32, 45], [55, 58], [75, 70], [90, 82], [100, 100]];
  return `linear-gradient(to bottom, ${stops.map(([opacity, position]) => `color-mix(in srgb, ${color} ${opacity}%, transparent) ${position}%`).join(', ')})`;
}

function updateBarBackground(bar, backgroundMode) {
  if (!bar) return;
  const isDark = backgroundMode === 'auto'
    ? sampleBackgroundIsDark(bar.getBoundingClientRect())
    : backgroundMode === 'dark';
  bar.dataset.background = isDark ? 'dark' : 'light';
}

export default function FloatingPromptBar({
  footerPromptRef,
  backgroundMode = 'auto',
  promptText,
  onSubmitPrompt,
  busy = false,
  onStop,
  protectBottom = false,
  notice,
  errorMessage,
  resetKey = 0,
  prompts = homepage.navigation.prompts,
  links = homepage.navigation.links,
}) {
  const [query, setQuery] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDesktopMenuMounted, setIsDesktopMenuMounted] = useState(false);
  const [isDesktopMenuVisible, setIsDesktopMenuVisible] = useState(false);
  const [isTakeover, setIsTakeover] = useState(() => window.innerWidth < TAKEOVER_BREAKPOINT);
  const [activeSectionLabel, setActiveSectionLabel] = useState(() => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    return links.find(link => link.href.startsWith('/') && new URL(link.href, window.location.origin).pathname === path)?.label ?? null;
  });
  const [hoveredCategoryLabel, setHoveredCategoryLabel] = useState(null);
  const [mobileSectionLabel, setMobileSectionLabel] = useState(null);
  const [mobileCategoryLabel, setMobileCategoryLabel] = useState(null);
  const barShellRef = useRef(null);
  const barLiftRef = useRef(null);
  const barRef = useRef(null);
  const desktopMenuRef = useRef(null);
  const scrimRef = useRef(null);
  const desktopToggleRef = useRef(null);
  const mobileOpenRef = useRef(null);
  const mobileCloseRef = useRef(null);
  const menuWasOpenRef = useRef(false);
  const isEditingRef = useRef(false);
  const isMenuOpenRef = useRef(false);
  const isTakeoverRef = useRef(isTakeover);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef(null);
  const frameRef = useRef(null);
  const footerProgressRef = useRef(0);
  const followingFooterRef = useRef(false);
  const targetWidthRef = useRef(FULL_WIDTH);
  const activeSection = links.find(link => link.label === activeSectionLabel);
  const hoveredCategory = activeSection?.groups?.find(group => group.label === hoveredCategoryLabel && group.items?.length);
  const mobileSection = links.find(link => link.label === mobileSectionLabel);
  const mobileCategory = mobileSection?.groups?.find(group => group.label === mobileCategoryLabel);
  const isHomePage = (window.location.pathname.replace(/\/+$/, '') || '/') === '/';
  const viewportRef = useRef(null);
  isEditingRef.current = isEditing;
  isMenuOpenRef.current = isMenuOpen;
  isTakeoverRef.current = isTakeover;

  function resolveHref(href) {
    return !isHomePage && href.startsWith('#') ? `/${href}` : href;
  }

  function positionDesktopMenu() {
    const menu = desktopMenuRef.current;
    if (!menu) return;

    if (!followingFooterRef.current || isTakeoverRef.current) {
      menu.style.top = '';
      menu.style.bottom = '';
      menu.style.maxHeight = '';
      menu.style.overflowY = '';
      return;
    }

    const footer = footerPromptRef?.current?.closest('.footer');
    const footerMeta = footer?.querySelector('.footer-meta');
    const hookRect = footerPromptRef?.current?.getBoundingClientRect();
    const barRect = barRef.current?.getBoundingClientRect();
    if (!hookRect || !footer) return;

    const menuHeight = menu.scrollHeight;
    const menuTop = (barRect?.bottom ?? hookRect.bottom) + MENU_BAR_GAP;
    const footerMetaTop = footerMeta?.getBoundingClientRect().top ?? window.innerHeight - DESKTOP_BOTTOM;
    const regionBottom = Math.min(footerMetaTop, window.innerHeight - DESKTOP_BOTTOM);
    const maxHeight = Math.max(0, regionBottom - FOOTER_MENU_GAP - menuTop);

    menu.style.top = `${menuTop}px`;
    menu.style.bottom = 'auto';
    menu.style.maxHeight = `${maxHeight}px`;
    menu.style.overflowY = menu.scrollHeight > maxHeight ? 'auto' : 'visible';
  }

  function toggleMenu() {
    if (isMenuOpen) {
      setHoveredCategoryLabel(null);
      setIsMenuOpen(false);
      return;
    }
    setMobileSectionLabel(null);
    setMobileCategoryLabel(null);
    setHoveredCategoryLabel(null);
    setIsMenuOpen(true);
  }

  function selectDesktopSection(section) {
    setActiveSectionLabel(section?.label ?? null);
    setHoveredCategoryLabel(null);
  }

  function showDesktopCategory(group) {
    setHoveredCategoryLabel(group.items?.length ? group.label : null);
  }

  useEffect(() => {
    if (!resetKey) return;
    setQuery('');
    setIsEditing(true);
  }, [resetKey]);

  useEffect(() => {
    if (promptText) return undefined;
    function markScrolling() {
      isScrollingRef.current = true;
      window.clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = window.setTimeout(() => {
        isScrollingRef.current = false;
      }, 250);
    }

    window.addEventListener('scroll', markScrolling, { passive: true });
    const interval = window.setInterval(() => {
      if (!isScrollingRef.current && !isEditingRef.current) {
        setPromptIndex((index) => (index + 1) % prompts.length);
      }
    }, 2800);

    return () => {
      window.removeEventListener('scroll', markScrolling);
      window.clearTimeout(scrollTimeoutRef.current);
      window.clearInterval(interval);
    };
  }, [promptText, prompts.length]);

  useEffect(() => {
    let frame;
    let timeout;
    if (isMenuOpen && !isTakeover) {
      if (isDesktopMenuMounted) {
        frame = window.requestAnimationFrame(() => setIsDesktopMenuVisible(true));
      } else {
        setIsDesktopMenuMounted(true);
      }
    } else if (isDesktopMenuMounted) {
      setIsDesktopMenuVisible(false);
      timeout = window.setTimeout(() => setIsDesktopMenuMounted(false), DESKTOP_MENU_TRANSITION_MS);
    } else {
      setIsDesktopMenuVisible(false);
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (timeout) window.clearTimeout(timeout);
    };
  }, [isMenuOpen, isTakeover, isDesktopMenuMounted]);

  useEffect(() => {
    function updatePosition() {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const takeover = viewportWidth < TAKEOVER_BREAKPOINT;
      if (takeover !== isTakeoverRef.current) {
        isTakeoverRef.current = takeover;
        setIsTakeover(takeover);
        setIsMenuOpen(false);
      }

      const scrollY = window.scrollY;
      barRef.current?.toggleAttribute('data-scrolled', scrollY > 16);
      const pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const maxScroll = Math.max(0, pageHeight - viewportHeight);
      const distanceFromBottom = maxScroll - scrollY;
      const footerProgress = maxScroll > 0
        ? clamp(1 - distanceFromBottom / FOOTER_TRIGGER_ZONE)
        : 0;
      footerProgressRef.current = footerProgress;

      const widthProgress = takeover ? 0 : clamp(scrollY / WIDTH_SCROLL_ZONE);
      const scrollWidth = FULL_WIDTH - widthProgress * (FULL_WIDTH - MIN_WIDTH);
      const width = takeover
        ? Math.min(FULL_WIDTH, viewportWidth - MOBILE_MARGIN * 2)
        : Math.min(FULL_WIDTH, scrollWidth + footerProgress * (FULL_WIDTH - scrollWidth));
      targetWidthRef.current = width;

      const bottomInset = takeover ? MOBILE_BOTTOM : DESKTOP_BOTTOM;
      const barHeight = barRef.current?.getBoundingClientRect().height ?? 64;
      const fixedTop = viewportHeight - bottomInset - barHeight;
      const hookRect = footerPromptRef?.current?.getBoundingClientRect();
      const hookTop = hookRect
        ? hookRect.top + (hookRect.height - barHeight) / 2
        : fixedTop;
      const followingFooter = Boolean(hookRect) && hookTop < fixedTop;
      followingFooterRef.current = followingFooter;
      viewportRef.current?.toggleAttribute('data-following-footer', followingFooter);
      const targetTop = followingFooter ? Math.max(0, hookTop) : fixedTop;
      const translateY = targetTop - fixedTop;
      const transform = takeover ? `translateY(${translateY}px)` : `translateX(-50%) translateY(${translateY}px)`;
      if (barShellRef.current) barShellRef.current.style.transform = transform;
      footerPromptRef?.current?.toggleAttribute('data-prompt-positioned', followingFooter && hookTop >= 0);
      positionDesktopMenu();

      if (barRef.current && !isEditingRef.current) {
        barRef.current.style.transition = 'none';
        barRef.current.style.width = `${width}px`;
      }
      updateBarBackground(barRef.current, backgroundMode);
      if (scrimRef.current) {
        scrimRef.current.style.opacity = isMenuOpenRef.current && !followingFooter ? '1' : '0';
      }
    }

    function onScroll() {
      if (isMenuOpenRef.current && !isTakeoverRef.current) setIsMenuOpen(false);
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = window.requestAnimationFrame(updatePosition);
    }

    function onResize() {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = window.requestAnimationFrame(updatePosition);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    updatePosition();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    bar.style.transition = `width 0.45s ${EASE}`;
    bar.style.width = `${isEditing ? Math.min(FULL_WIDTH, isTakeover ? window.innerWidth - MOBILE_MARGIN * 2 : FULL_WIDTH) : targetWidthRef.current}px`;
  }, [isEditing, isTakeover]);

  useEffect(() => {
    function updateAppearance() {
      updateBarBackground(barRef.current, backgroundMode);
      if (barLiftRef.current) {
        const shouldLift = isMenuOpen && !isTakeover && !followingFooterRef.current;
        barLiftRef.current.style.transform = shouldLift ? `translateY(-${BAR_LIFT}px)` : 'translateY(0px)';
      }
      positionDesktopMenu();
      if (scrimRef.current) {
        if (isMenuOpen && backgroundMode === 'auto') {
          scrimRef.current.style.background = buildScrimGradient(sampleBackgroundIsDark());
        } else if (backgroundMode !== 'auto') {
          scrimRef.current.style.background = buildScrimGradient(backgroundMode === 'dark');
        }
        scrimRef.current.style.opacity = isMenuOpen && !followingFooterRef.current ? '1' : '0';
      }
    }
    const observer = new MutationObserver(updateAppearance);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    updateAppearance();
    return () => observer.disconnect();
  }, [isMenuOpen, isTakeover, backgroundMode, activeSectionLabel, hoveredCategoryLabel, isDesktopMenuMounted]);

  useEffect(() => {
    const footer = footerPromptRef?.current?.closest('.footer');
    const footerPills = footer?.querySelector('.footer-pills');
    if (!footer || !footerPills) return undefined;

    const hideFooterPills = isMenuOpen && !isTakeover && followingFooterRef.current;
    footer.dataset.promptMenuOpen = String(hideFooterPills);
    footerPills.inert = hideFooterPills;

    return () => {
      footer.removeAttribute('data-prompt-menu-open');
      footerPills.inert = false;
    };
  }, [isMenuOpen, isTakeover, footerPromptRef]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    if (isTakeover) {
      document.body.style.overflow = 'hidden';
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        return;
      }
      if (!isTakeover || event.key !== 'Tab') return;
      const focusable = document.querySelectorAll('.floating-prompt__takeover a[href], .floating-prompt__takeover button:not(:disabled)');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isMenuOpen, isTakeover]);

  useEffect(() => {
    if (isTakeover && isMenuOpen) mobileCloseRef.current?.focus();
    if (menuWasOpenRef.current && !isMenuOpen) {
      (isTakeover ? mobileOpenRef.current : desktopToggleRef.current)?.focus();
    }
    menuWasOpenRef.current = isMenuOpen;
  }, [isMenuOpen, isTakeover]);

  function submit(event) {
    event.preventDefault();
    if (!query.trim() || busy) return;
    if (onSubmitPrompt) {
      if (onSubmitPrompt(query.trim()) === false) return;
      setQuery('');
    } else {
      window.location.assign(canvasHref(query));
    }
    setIsEditing(false);
  }

  return (
    <div ref={viewportRef} className={`floating-prompt-viewport${isTakeover ? ' floating-prompt-viewport--takeover' : ''}${isMenuOpen ? ' floating-prompt-viewport--open' : ''}`}>
      <div className="floating-prompt__scrim" ref={scrimRef} onClick={() => setIsMenuOpen(false)} />
      {protectBottom && <div className="floating-prompt__bottom-protection" aria-hidden="true" />}
      {!isTakeover && isDesktopMenuMounted && (
        <div
          className={`floating-prompt__desktop-menu${isDesktopMenuVisible ? ' floating-prompt__desktop-menu--visible' : ''}`}
          id="floating-prompt-desktop-menu"
          ref={desktopMenuRef}
          aria-hidden={!isDesktopMenuVisible}
          inert={!isDesktopMenuVisible}
          onMouseLeave={() => setHoveredCategoryLabel(null)}
        >
          {activeSection ? (
            <>
              <nav className="floating-prompt__category-nav" aria-label={`${activeSection.label} navigation`}>
                <button className="floating-prompt__desktop-back" type="button" aria-label="Back to main navigation" onClick={() => selectDesktopSection(null)}>
                  <ArrowLeft size={20} strokeWidth={1.7} aria-hidden="true" />
                </button>
                {activeSection.groups?.map(group => group.items?.length ? (
                  <Pill
                    ariaControls={hoveredCategoryLabel === group.label ? 'floating-prompt-mega-menu' : undefined}
                    ariaExpanded={hoveredCategoryLabel === group.label}
                    ariaLabel={`${group.label} destinations`}
                    className="floating-prompt__category-link"
                    key={group.label}
                    onClick={() => setHoveredCategoryLabel(hoveredCategoryLabel === group.label ? null : group.label)}
                    onFocus={() => showDesktopCategory(group)}
                    onMouseMove={() => showDesktopCategory(group)}
                    showChevron
                  >
                    {group.label}
                  </Pill>
                ) : (
                  <Pill
                    className="floating-prompt__category-link"
                    href={resolveHref(group.href)}
                    key={group.label}
                    onClick={() => setIsMenuOpen(false)}
                    onFocus={() => showDesktopCategory(group)}
                    onMouseMove={() => showDesktopCategory(group)}
                  >
                    {group.label}
                  </Pill>
                ))}
              </nav>
              {hoveredCategory && (
                <nav className="floating-prompt__mega-menu" id="floating-prompt-mega-menu" aria-label={`${hoveredCategory.label} destinations`}>
                  {hoveredCategory.items.map(item => (
                    <a className="floating-prompt__destination" href={item.href} key={item.label} onClick={() => setIsMenuOpen(false)}>
                      <span>{item.label}</span>
                      <ArrowRight size={20} strokeWidth={1.6} aria-hidden="true" />
                    </a>
                  ))}
                </nav>
              )}
            </>
          ) : (
            <nav className="floating-prompt__primary-nav" aria-label="Primary navigation">
              {links.map(link => link.groups?.length ? (
                <div className="filter-pill floating-prompt__primary-item" key={link.label}>
                  <a className="floating-prompt__primary-item-link" href={resolveHref(link.href)} onClick={() => setIsMenuOpen(false)}>
                    {link.label}
                  </a>
                  <button
                    className="floating-prompt__primary-item-toggle"
                    type="button"
                    aria-label={`${activeSectionLabel === link.label ? 'Close' : 'Open'} ${link.label} submenu`}
                    aria-expanded={activeSectionLabel === link.label}
                    aria-controls={activeSectionLabel === link.label ? 'floating-prompt-desktop-menu' : undefined}
                    onClick={() => selectDesktopSection(activeSectionLabel === link.label ? null : link)}
                    onFocus={() => setHoveredCategoryLabel(null)}
                  >
                    <ChevronDown size={18} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <Pill
                  className="floating-prompt__primary-link"
                  href={resolveHref(link.href)}
                  key={link.label}
                  onClick={() => setIsMenuOpen(false)}
                  onFocus={() => setHoveredCategoryLabel(null)}
                  onMouseEnter={() => setHoveredCategoryLabel(null)}
                >
                  {link.label}
                </Pill>
              ))}
            </nav>
          )}
        </div>
      )}
      {isTakeover && isMenuOpen && (
        <div className="floating-prompt__takeover" id="floating-prompt-takeover" role="dialog" aria-modal="true" aria-label="Site navigation">
          <header className="floating-prompt__takeover-header">
            <a className="floating-prompt__takeover-brand" href="/" aria-label="TCS home">
              <img src="/assets/tcs-logo.svg" alt="TCS" />
              <img src="/assets/tcs-brand-symbol.svg" alt="TCS brand symbol" />
            </a>
            <button
              className="floating-prompt__menu-toggle floating-prompt__menu-toggle--mobile"
              type="button"
              aria-label="Close navigation menu"
              aria-expanded="true"
              aria-controls="floating-prompt-takeover"
              onClick={toggleMenu}
              ref={mobileCloseRef}
            >
              <X size={21} strokeWidth={1.6} />
            </button>
          </header>
          <div className="floating-prompt__takeover-body">
            {mobileCategory?.items?.length > 0 ? (
              <div className="floating-prompt__mobile-drilldown">
                <button className="floating-prompt__mobile-back" type="button" onClick={() => setMobileCategoryLabel(null)}>
                  <ArrowLeft size={22} strokeWidth={1.7} aria-hidden="true" />
                  <span>Back to {mobileSection.label}</span>
                </button>
                <nav className="floating-prompt__mobile-destinations" aria-label={`${mobileCategory.label} destinations`}>
                  {mobileCategory.items.map(item => (
                    <a href={item.href} key={item.label} onClick={() => setIsMenuOpen(false)}>{item.label}</a>
                  ))}
                </nav>
              </div>
            ) : (
              <nav className="floating-prompt__mobile-nav" aria-label="Main navigation">
                {links.map(link => link.groups?.length ? (
                  <section className="floating-prompt__mobile-section" key={link.label}>
                    <button
                      className={`floating-prompt__mobile-section-toggle${mobileSectionLabel === link.label ? ' floating-prompt__mobile-section-toggle--active' : ''}`}
                      type="button"
                      aria-expanded={mobileSectionLabel === link.label}
                      onClick={() => {
                        setMobileSectionLabel(mobileSectionLabel === link.label ? null : link.label);
                        setMobileCategoryLabel(null);
                      }}
                    >
                      <span>{link.label}</span>
                      <ChevronDown size={20} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    {mobileSectionLabel === link.label && (
                      <div className="floating-prompt__mobile-subnav">
                        {link.groups.map(group => group.items?.length ? (
                          <button
                            className="floating-prompt__mobile-category"
                            key={group.label}
                            type="button"
                            onClick={() => setMobileCategoryLabel(group.label)}
                          >
                            <span>{group.label}</span>
                            <ChevronRight size={21} strokeWidth={1.7} aria-hidden="true" />
                          </button>
                        ) : (
                          <a className="floating-prompt__mobile-category" href={resolveHref(group.href)} key={group.label} onClick={() => setIsMenuOpen(false)}>
                            <span>{group.label}</span>
                            <ArrowRight size={19} strokeWidth={1.6} aria-hidden="true" />
                          </a>
                        ))}
                        <a className="floating-prompt__mobile-explore" href={resolveHref(link.href)} onClick={() => setIsMenuOpen(false)}>
                          Explore {link.label}
                        </a>
                      </div>
                    )}
                  </section>
                ) : (
                  <a className="floating-prompt__mobile-direct-link" href={resolveHref(link.href)} key={link.label} onClick={() => setIsMenuOpen(false)}>
                    <span>{link.label}</span>
                    <ArrowRight size={19} strokeWidth={1.6} aria-hidden="true" />
                  </a>
                ))}
              </nav>
            )}
          </div>
        </div>
      )}
      <div className="floating-prompt__bar-shell" ref={barShellRef}>
        <div className="floating-prompt__bar-lift" ref={barLiftRef}>
          <form className="floating-prompt__bar" ref={barRef} onSubmit={submit}>
            <div className="floating-prompt__bar-row">
              {isEditing ? (
                <input
                  autoFocus
                  aria-label="Ask TCS a question"
                  className="floating-prompt__input"
                  onBlur={() => setIsEditing(false)}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={promptText ?? 'Type your question...'}
                  maxLength={2000}
                  value={query}
                />
              ) : (
                <button className="floating-prompt__prompt" type="button" onClick={() => setIsEditing(true)}>
                  <span key={promptText ?? promptIndex} className="floating-prompt__prompt-copy">{promptText ?? prompts[promptIndex % prompts.length]}</span>
                </button>
              )}
              <div className="floating-prompt__controls">
                <button className="floating-prompt__mic" type="button" aria-label="Use voice search">
                  <Mic size={24} strokeWidth={2} />
                </button>
                <button className={`floating-prompt__submit${query.trim() || busy ? ' floating-prompt__submit--active' : ''}`} type={busy ? 'button' : 'submit'} aria-label={busy ? 'Stop response' : 'Submit question'} onClick={busy ? onStop : undefined}>
                  {busy ? <Square size={16} fill="currentColor" /> : <ArrowRight size={16} strokeWidth={1.5} />}
                </button>
              </div>
            </div>
          </form>
          <GlowOutline {...WIDE_HALO} />
          {!isTakeover && (
            <button
              className="floating-prompt__menu-toggle floating-prompt__menu-toggle--desktop"
              type="button"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls={isMenuOpen ? 'floating-prompt-desktop-menu' : undefined}
              onClick={toggleMenu}
              ref={desktopToggleRef}
            >
              {isMenuOpen ? <X size={21} strokeWidth={1.6} /> : <Menu size={21} strokeWidth={1.6} />}
            </button>
          )}
          {notice && <p className="floating-prompt__notice">{notice}</p>}
          {errorMessage && <p className="floating-prompt__error" role="alert">{errorMessage}</p>}
        </div>
      </div>
      {isTakeover && !isMenuOpen && (
        <button
          className="floating-prompt__menu-toggle floating-prompt__menu-toggle--mobile floating-prompt__menu-toggle--open"
          type="button"
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
          aria-expanded="false"
          onClick={toggleMenu}
          ref={mobileOpenRef}
        >
          <Menu size={21} strokeWidth={1.6} />
        </button>
      )}
    </div>
  );
}