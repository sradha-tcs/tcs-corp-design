import React from 'react';
import { createRoot } from 'react-dom/client';
import AppWrapper from './AppWrapper.jsx';
import { applyTheme, getInitialTheme } from './lib/theme.js';
import './styles.css';

applyTheme(getInitialTheme(window), window);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppWrapper />
  </React.StrictMode>,
);