import type { Metric } from 'web-vitals';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
const IS_DEV = import.meta.env.DEV;

export function initMonitoring(): void {
  reportWebVitals();
  trackPageLoad();
}

export function captureError(error: Error, context: Record<string, unknown> = {}): void {
  if (IS_DEV) {
    console.error('[Monitoring] Error captured:', error, context);
    return;
  }
  // Fire-and-forget; errors in error reporting must not propagate
  sendBeacon(`${API_BASE}/audit/client-error`, {
    message: error.message,
    stack: error.stack,
    context,
    url: window.location.href,
    timestamp: new Date().toISOString(),
  });
}

function reportWebVitals(): void {
  import('web-vitals').then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
    [onCLS, onINP, onFCP, onLCP, onTTFB].forEach((fn) =>
      fn((metric: Metric) => {
        if (IS_DEV) {
          console.info(`[WebVital] ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`);
          return;
        }
        sendBeacon(`${API_BASE}/audit/web-vitals`, {
          name: metric.name,
          value: metric.value,
          rating: metric.rating,
          id: metric.id,
          url: window.location.href,
        });
      }),
    );
  });
}

function trackPageLoad(): void {
  window.addEventListener('load', () => {
    const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!nav) return;
    const loadMs = nav.loadEventEnd - nav.startTime;
    const ttfbMs = nav.responseStart - nav.requestStart;
    if (IS_DEV) {
      console.info(`[Monitoring] Page load: ${loadMs.toFixed(0)}ms | TTFB: ${ttfbMs.toFixed(0)}ms`);
      return;
    }
    sendBeacon(`${API_BASE}/audit/page-load`, {
      loadMs,
      ttfbMs,
      url: window.location.href,
      timestamp: new Date().toISOString(),
    });
  });
}

function sendBeacon(url: string, data: unknown): void {
  try {
    // Use sendBeacon so reports don't block page unload
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    if (!navigator.sendBeacon(url, blob)) {
      // Fall back to fetch if sendBeacon returns false (e.g. payload too large)
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    // Silent — monitoring must never crash the app
  }
}
