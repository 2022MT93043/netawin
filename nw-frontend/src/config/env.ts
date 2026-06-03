/**
 * Frontend Environment Configuration
 * Loads environment variables from .env files
 * All VITE_ prefixed variables are exposed to the browser
 */

export const env = {
  // API
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1',
  appEnv: (import.meta.env.VITE_APP_ENV || 'development') as
    | 'development'
    | 'staging'
    | 'production',

  // App Info
  appName: import.meta.env.VITE_APP_NAME || 'NetaWin',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',

  // Supabase
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',

  // Authentication
  authRedirectUrl: import.meta.env.VITE_AUTH_REDIRECT_URL || window.location.origin,

  // Turnstile (CAPTCHA)
  turnstileSiteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY || '',

  // Error Reporting (Sentry)
  sentryDsn: import.meta.env.VITE_SENTRY_DSN || '',
  sentryEnvironment: import.meta.env.VITE_SENTRY_ENVIRONMENT || 'development',
  sentrySampleRate: parseFloat(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE || '0.1'),

  // Feature Flags
  enableDevTools: import.meta.env.VITE_ENABLE_DEVTOOLS === 'true',
  enableDebugPanel: import.meta.env.VITE_ENABLE_DEBUG_PANEL === 'true',
  enableRequestMock: import.meta.env.VITE_ENABLE_REQUEST_MOCK === 'true',

  // Analytics
  analyticsEnabled: import.meta.env.VITE_ANALYTICS_ENABLED === 'true',

  // Payment
  stripePublicKey: import.meta.env.VITE_STRIPE_PUBLIC_KEY || '',

  // Maps
  mapsApiKey: import.meta.env.VITE_MAPS_API_KEY || '',

  // Logging
  logLevel: (import.meta.env.VITE_LOG_LEVEL || 'info') as 'debug' | 'info' | 'warn' | 'error',
  logToConsole: import.meta.env.VITE_LOG_TO_CONSOLE === 'true',

  // Helper booleans
  isDevelopment: import.meta.env.VITE_APP_ENV === 'development',
  isStaging: import.meta.env.VITE_APP_ENV === 'staging',
  isProduction: import.meta.env.VITE_APP_ENV === 'production',
} as const;

// Validate required environment variables
export function validateEnv(): string[] {
  const errors: string[] = [];

  if (!env.apiBaseUrl) {
    errors.push('VITE_API_BASE_URL is required');
  }

  if (!env.turnstileSiteKey && env.isProduction) {
    errors.push('VITE_TURNSTILE_SITE_KEY is required in production');
  }

  if (!env.supabaseUrl) {
    errors.push('VITE_SUPABASE_URL is required');
  }

  if (!env.supabaseAnonKey) {
    errors.push('VITE_SUPABASE_ANON_KEY is required');
  }

  return errors;
}

// Check environment on app startup
if (env.isProduction) {
  const errors = validateEnv();
  if (errors.length > 0) {
    // eslint-disable-next-line no-console
    console.error('❌ Invalid environment configuration:', errors);
  }
}

export default env;
