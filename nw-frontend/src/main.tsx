import React from 'react';
import ReactDOM from 'react-dom/client';
import './utils/i18n'; // initialise i18next before rendering
import './styles/globals.css';
import App from './App';
import * as Sentry from '@sentry/react';
import env from './config/env';

// Initialize Sentry
if (env.sentryDsn) {
  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.sentryEnvironment,
    tracesSampleRate: env.sentrySampleRate,
    integrations: [new Sentry.BrowserTracing()],
  });
}
// Apply saved theme before first paint (avoids flash)
const savedTheme = localStorage.getItem('nw-theme');
if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Sentry.ErrorBoundary fallback={<p>An error has occurred</p>}>
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </Sentry.ErrorBoundary>,
);
