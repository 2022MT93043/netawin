# Monitoring & Logging — NetaWin

## Overview

NetaWin uses a layered observability stack:

| Layer | Tool | Location |
|-------|------|----------|
| Structured logging | Pino | `nw-backend/src/utils/logger.ts` |
| Request logging | pino-http | `nw-backend/src/middleware/requestLogger.ts` |
| Metrics | Prometheus (prom-client) | `nw-backend/src/middleware/metrics.ts` |
| Exception capture | Custom + optional Sentry | `nw-backend/src/utils/monitoring.ts` |
| Health checks | Express routes | `nw-backend/src/routes/health.ts` |
| Web Vitals | web-vitals v5 | `nw-frontend/src/utils/monitoring.ts` |
| Frontend error boundaries | React ErrorBoundary | `nw-frontend/src/components/ErrorBoundary.tsx` |

---

## Backend

### Logging

Pino is used for all structured logging. Log level is controlled by the `LOG_LEVEL` environment variable (`trace | debug | info | warn | error | fatal`, default: `info`).

In development, logs are pretty-printed with colour. In production, raw JSON is emitted for ingestion by log aggregators (e.g. Loki, Datadog, CloudWatch).

**Creating a module logger:**
```typescript
import { createLogger } from '../utils/logger';
const log = createLogger('my-module');
log.info({ userId }, 'User action');
log.error({ err }, 'Something failed');
```

**Request logs** are automatically emitted by `pino-http` for every request, including:
- `req.method`, `req.url`, `res.statusCode`
- `responseTime` in ms
- Redacted: `Authorization` header, `password`, `token` body fields
- A UUID `requestId` is injected into every log line

### Metrics (Prometheus)

The `/metrics` endpoint exposes Prometheus-format metrics. It is unauthenticated — restrict access at the load balancer or reverse proxy in production.

**Metrics exposed:**

| Metric | Type | Labels |
|--------|------|--------|
| `nw_http_request_duration_seconds` | Histogram | `method`, `route`, `status_code` |
| `nw_http_requests_total` | Counter | `method`, `route`, `status_code` |
| `nw_nodejs_*` | Various | Default Node.js process metrics |
| `nw_process_*` | Various | CPU, memory, event loop lag |

Route labels normalise dynamic segments to avoid cardinality explosion:
- `/api/v1/voters/3f2a...` → `/api/v1/voters/:id`
- `/api/v1/campaigns/42` → `/api/v1/campaigns/:id`

**Scraping config (prometheus.yml):**
```yaml
scrape_configs:
  - job_name: nw-backend
    static_configs:
      - targets: ['localhost:3001']
    metrics_path: /metrics
    scrape_interval: 15s
```

### Health Endpoints

| Endpoint | Purpose | Auth |
|----------|---------|------|
| `GET /health` | Quick liveness + version info | None |
| `GET /health/detailed` | DB + Redis latency, memory usage | None |
| `GET /ready` | Kubernetes readiness probe | None |
| `GET /live` | Kubernetes liveness probe | None |

`/health/detailed` returns HTTP 503 if any dependency is `error` status:
```json
{
  "status": "degraded",
  "dependencies": {
    "database": { "status": "error", "latencyMs": 0 },
    "redis": { "status": "ok", "latencyMs": 12 }
  }
}
```

### Exception Capture

`monitoring.captureException(error, context)` is called from the global error handler for all 5xx responses. In production with `SENTRY_DSN` set, it posts to Sentry's Store API without requiring the `@sentry/node` package.

To enable Sentry, add to your environment:
```
SENTRY_DSN=https://<key>@<host>/<project-id>
```

To add Sentry to a specific module:
```typescript
import { monitoring } from '../utils/monitoring';

try {
  await riskyOperation();
} catch (err) {
  monitoring.captureException(err as Error, { userId, tenantId });
  throw err;
}
```

---

## Frontend

### Initialisation

`initMonitoring()` is called once in `main.tsx` before render. It sets up:
1. **Web Vitals reporting** — CLS, INP, FCP, LCP, TTFB
2. **Page load tracking** — total load time and TTFB from the Navigation Timing API

In development all data is logged to the browser console. In production it is sent via `navigator.sendBeacon` (or `fetch` fallback) to the backend audit endpoints.

### Web Vitals Thresholds (Google Core Web Vitals)

| Metric | Good | Needs Improvement | Poor |
|--------|------|--------------------|------|
| LCP (Largest Contentful Paint) | ≤ 2.5s | 2.5–4.0s | > 4.0s |
| INP (Interaction to Next Paint) | ≤ 200ms | 200–500ms | > 500ms |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | 0.1–0.25 | > 0.25 |
| FCP (First Contentful Paint) | ≤ 1.8s | 1.8–3.0s | > 3.0s |
| TTFB (Time to First Byte) | ≤ 800ms | 800ms–1.8s | > 1.8s |

### Frontend Error Boundaries

`ErrorBoundary` wraps the entire app in `App.tsx`. When a render error is caught:
1. `captureError()` fires — dev console in development, beacon to `/api/v1/audit/client-error` in production
2. A branded fallback UI is shown with a reload button
3. In development mode, the full stack trace is displayed on screen

---

## Alerting Rules

Configure these in your alerting system (Grafana Alerting, Prometheus Alertmanager, etc.):

### Critical Alerts (page immediately)

```yaml
# Error rate > 5% over 5 minutes
- alert: HighErrorRate
  expr: sum(rate(nw_http_requests_total{status_code=~"5.."}[5m])) / sum(rate(nw_http_requests_total[5m])) > 0.05
  for: 2m

# p99 latency > 2 seconds
- alert: HighLatencyP99
  expr: histogram_quantile(0.99, rate(nw_http_request_duration_seconds_bucket[5m])) > 2
  for: 5m

# Service down
- alert: ServiceDown
  expr: up{job="nw-backend"} == 0
  for: 1m
```

### Warning Alerts (notify on-call)

```yaml
# p95 latency > 1 second
- alert: ElevatedLatency
  expr: histogram_quantile(0.95, rate(nw_http_request_duration_seconds_bucket[5m])) > 1
  for: 10m

# Heap memory > 512MB
- alert: HighMemoryUsage
  expr: nw_nodejs_heap_size_used_bytes > 536870912
  for: 5m

# Database health check failing
- alert: DatabaseDegraded
  expr: probe_success{job="nw-backend-health"} == 0
  for: 2m
```

---

## Log Retention Policy

| Environment | Retention | Storage |
|-------------|-----------|---------|
| Production | 90 days | Loki / CloudWatch / Datadog |
| Staging | 14 days | Same as production |
| Development | Session only | Console (no persistence) |

Logs containing personal data (voter names, phone numbers) are never logged at body level. The `pino-http` redact config covers request bodies, and service-level code must not log PII.

---

## Grafana Dashboard

A starter Grafana dashboard JSON is available at `documentation/grafana-dashboard.json` (to be added). Key panels:

1. **Request Rate** — `sum(rate(nw_http_requests_total[1m])) by (route)`
2. **Error Rate** — `sum(rate(nw_http_requests_total{status_code=~"5.."}[1m]))`
3. **Latency P50/P95/P99** — `histogram_quantile(0.95, ...)`
4. **Active Connections** — `nw_nodejs_active_handles_total`
5. **Heap Usage** — `nw_nodejs_heap_size_used_bytes`
6. **Health Check Status** — `/health/detailed` JSON panel

---

## Local Development

Prometheus and Grafana can be run locally with Docker Compose. Add to the root `docker-compose.yml`:

```yaml
services:
  prometheus:
    image: prom/prometheus:v2.53.0
    volumes:
      - ./scripts/prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:11.1.0
    ports:
      - "3002:3000"
    environment:
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_AUTH_ANONYMOUS_ORG_ROLE: Admin
```

Then visit:
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3002
- Metrics endpoint: http://localhost:3001/metrics
