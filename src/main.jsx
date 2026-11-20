import React from 'react';
import { createRoot } from 'react-dom/client';
import ComponentsPage from './pages/ComponentsPage.jsx';
import CanvasPage from './pages/CanvasPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import WhoWeArePage from './pages/WhoWeArePage.jsx';
import WhatWeDoPage from './pages/WhatWeDoPage.jsx';
import HomePage from './HomePage.jsx';
import ThemeToggle from './components/ThemeToggle/ThemeToggle.jsx';
import { applyTheme, getInitialTheme } from './lib/theme.js';
import './styles.css';

applyTheme(getInitialTheme(window), window);

const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
const Page = currentPath === '/canvas' ? CanvasPage : currentPath === '/components' ? ComponentsPage : currentPath === '/insights' ? InsightsPage : currentPath === '/who-we-are' ? WhoWeArePage : currentPath === '/what-we-do' ? WhatWeDoPage : HomePage;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Page />
    <ThemeToggle />
  </React.StrictMode>,
);