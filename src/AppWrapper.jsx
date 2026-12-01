import { useEffect, useRef, useState } from 'react';
import ComponentsPage from './pages/ComponentsPage.jsx';
import PlaygroundPage from './pages/PlaygroundPage.jsx';
import StyleGuidePage from './pages/StyleGuidePage.jsx';
import CanvasPage from './pages/CanvasPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import WhoWeArePage from './pages/WhoWeArePage.jsx';
import WhatWeDoPage from './pages/WhatWeDoPage.jsx';
import BankingPage from './pages/BankingPage.jsx';
import AiAdoptionBankingPage from './pages/AiAdoptionBankingPage.jsx';
import HomePage from './HomePage.jsx';
import ThemeToggle from './components/ThemeToggle/ThemeToggle.jsx';
import PageTransition from './components/PageTransition/PageTransition.jsx';
import { pageKey } from './lib/contentGrid.js';

const ENABLE_ORGANIC_TRANSITION = false;
const COVER_DURATION = 180;
const REVEAL_DURATION = 320;

function getPageComponent(path) {
  const normalizedPath = path.replace(/\/+$/, '') || '/';
  
  if (normalizedPath === '/canvas') return CanvasPage;
  if (normalizedPath === '/components') return ComponentsPage;
  if (normalizedPath === '/playground') return PlaygroundPage;
  if (normalizedPath === '/style-guide') return StyleGuidePage;
  if (normalizedPath === '/insights') return InsightsPage;
  if (normalizedPath === '/who-we-are') return WhoWeArePage;
  if (normalizedPath === '/what-we-do') return WhatWeDoPage;
  if (normalizedPath === '/banking-financial-services') return BankingPage;
  if (normalizedPath === '/ai-adoption-in-banking') return AiAdoptionBankingPage;
  return HomePage;
}

export default function AppWrapper() {
  const [currentUrl, setCurrentUrl] = useState(() => new URL(window.location.href));
  const [transitionPhase, setTransitionPhase] = useState('idle');
  const timerRef = useRef(null);
  const transitionActiveRef = useRef(false);
  
  useEffect(() => {
    const handleClick = (event) => {
      const link = event.target.closest?.('a[href]');
      if (!link || link.target || link.hasAttribute('download') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const nextUrl = new URL(link.href, window.location.href);
      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) return;
      if (transitionActiveRef.current) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      transitionActiveRef.current = true;
      setTransitionPhase('cover');

      timerRef.current = window.setTimeout(() => {
        window.history.pushState({}, '', nextUrl.href);
        setCurrentUrl(nextUrl);
        window.scrollTo(0, 0);
        setTransitionPhase('reveal');

        timerRef.current = window.setTimeout(() => {
          setTransitionPhase('idle');
          transitionActiveRef.current = false;
          if (nextUrl.hash) {
            document.getElementById(decodeURIComponent(nextUrl.hash.slice(1)))?.scrollIntoView();
          }
        }, REVEAL_DURATION);
      }, COVER_DURATION);
    };

    const handlePopState = () => {
      window.clearTimeout(timerRef.current);
      transitionActiveRef.current = false;
      setTransitionPhase('idle');
      setCurrentUrl(new URL(window.location.href));
    };

    document.addEventListener('click', handleClick);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('click', handleClick);
      window.removeEventListener('popstate', handlePopState);
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentPath = currentUrl.pathname;
  const Page = getPageComponent(currentPath);

  return (
    <>
      <PageTransition phase={ENABLE_ORGANIC_TRANSITION ? transitionPhase : 'idle'} />
      <div className={`app-content${transitionPhase === 'cover' ? ' app-content--covering' : ''}${transitionPhase === 'reveal' ? ' app-content--revealing' : ''}`}>
        <Page key={pageKey(currentUrl)} />
        <ThemeToggle />
      </div>
    </>
  );
}
