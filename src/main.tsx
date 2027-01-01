import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// Screenshot protection: black overlay when the tab is hidden, window blurs, or printing
(function setupScreenshotGuard() {
  const overlay = document.createElement('div');
  overlay.id = 'raven-screenshot-guard';
  overlay.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2147483647;display:none;pointer-events:none;';
  document.body.appendChild(overlay);

  function show() {
    overlay.style.display = 'block';
  }
  function hide() {
    if (!document.hidden) overlay.style.display = 'none';
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) show();
    else hide();
  });

  window.addEventListener('blur', show);
  window.addEventListener('focus', hide);
  window.addEventListener('beforeprint', show);
  window.addEventListener('afterprint', hide);
})();
