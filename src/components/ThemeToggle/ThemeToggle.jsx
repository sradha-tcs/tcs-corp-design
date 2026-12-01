import { useEffect, useState } from 'react';
import { FlaskConical, Moon, PanelsTopLeft, Palette, Sun } from 'lucide-react';
import { applyTheme, getInitialTheme, saveTheme } from '../../lib/theme.js';
import './ThemeToggle.css';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => getInitialTheme(window));

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    function syncTheme() {
      const nextTheme = getInitialTheme(window);
      applyTheme(nextTheme, window);
      setTheme(nextTheme);
    }
    media.addEventListener('change', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      media.removeEventListener('change', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    saveTheme(nextTheme, window);
    setTheme(nextTheme);
  }

  return (
    <nav className="site-utilities" aria-label="Site utilities">
      <a className="site-utilities__button" href="/components" aria-label="Components" title="Components" aria-current={window.location.pathname === '/components' ? 'page' : undefined}>
        <PanelsTopLeft size={19} strokeWidth={1.8} aria-hidden="true" />
      </a>
      <a className="site-utilities__button" href="/style-guide" aria-label="Style guide" title="Style guide" aria-current={window.location.pathname === '/style-guide' ? 'page' : undefined}>
        <Palette size={19} strokeWidth={1.8} aria-hidden="true" />
      </a>
      <a className="site-utilities__button" href="/playground" aria-label="Playground" title="Playground" aria-current={window.location.pathname === '/playground' ? 'page' : undefined}>
        <FlaskConical size={19} strokeWidth={1.8} aria-hidden="true" />
      </a>
      <button className="site-utilities__button" type="button" role="switch" aria-label="Dark mode" aria-checked={theme === 'dark'} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={toggleTheme}>
        {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
      </button>
    </nav>
  );
}