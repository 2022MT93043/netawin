# NetaWin Testing Guide

## Overview

This guide covers all testing approaches for the NetaWin platform — from automated unit tests to manual pre-release checklists, cross-browser compatibility, accessibility, performance, and security.

---

## Automated Test Infrastructure

### Stack

| Tool | Purpose |
|------|---------|
| [Vitest](https://vitest.dev) | Test runner (Jest-compatible, native Vite integration) |
| [@testing-library/react](https://testing-library.com/react) | Component rendering and queries |
| [@testing-library/user-event](https://testing-library.com/user-event) | Realistic user interaction simulation |
| [MSW (Mock Service Worker)](https://mswjs.io) | API mocking at the network layer |
| [jsdom](https://github.com/jsdom/jsdom) | Browser environment simulation |

### Commands

```bash
# Run all tests once
npm test

# Run in watch mode during development
npm run test:watch

# Generate coverage report (target: 80%+ on all metrics)
npm run test:coverage

# Open visual test UI
npm run test:ui
```

### Coverage Targets

| Metric | Target |
|--------|--------|
| Lines | ≥ 80% |
| Functions | ≥ 80% |
| Branches | ≥ 80% |
| Statements | ≥ 80% |

### Test File Conventions

- Unit/component tests: `*.test.tsx` co-located with the file being tested
- Integration tests: `src/test/integration.*.test.tsx`
- Test helpers: `src/test/test-utils.tsx` — use `renderWithProviders` instead of `render` for components that need routing or React Query

### Writing Tests

```tsx
// Use renderWithProviders for components needing context
import { render, screen } from '@/test/test-utils';

// Use plain render for pure UI components
import { render, screen } from '@testing-library/react';

// Mock API calls with MSW handlers
import { http, HttpResponse } from 'msw';
server.use(
  http.get('/api/v1/campaigns', () =>
    HttpResponse.json({ success: true, data: { items: [] } })
  )
);
```

---

## Manual Testing Checklist

Run before every release. Assign each section to a tester.

### Auth Flow

- [ ] Login with valid credentials → redirected to dashboard
- [ ] Login with wrong password → inline error, no redirect
- [ ] Login with unregistered email → error message
- [ ] "Forgot password" flow → email received, link works, password reset succeeds
- [ ] Token refresh: leave tab open for 20+ min, make a request → token auto-refreshes silently
- [ ] Session timeout (25 min inactivity): warning modal appears at 23 min, logout at 25 min
- [ ] "Stay signed in" button resets the timer
- [ ] Logout → session cleared, redirect to login, back button does not reveal protected page

### Campaign Management

- [ ] Create campaign: fill required fields, save → appears in list
- [ ] Create campaign: omit required field → validation error shown
- [ ] Edit campaign → changes persisted, optimistic update shows immediately
- [ ] Edit campaign offline → shows offline banner, retries on reconnect
- [ ] Archive campaign → removed from active list
- [ ] Search campaigns → results filter correctly
- [ ] Pagination: navigate pages, per-page size change

### Content

- [ ] Create content (text, image, video types)
- [ ] Upload file: valid type → upload completes, preview shown
- [ ] Upload file: disallowed type → validation error, no upload
- [ ] Upload file > size limit → error message
- [ ] AI content generation (if enabled on plan)

### Voter Management

- [ ] Add voter manually → appears in list
- [ ] Edit voter → change support status → list reflects update
- [ ] Delete voter → confirmation dialog, then removed
- [ ] Bulk import CSV → success count shown, error rows reported
- [ ] Bulk update support status
- [ ] Export voters as CSV → file downloads

### Publishing

- [ ] Schedule post to a channel → appears in publishing calendar
- [ ] Cancel scheduled post → removed from calendar
- [ ] Published post shows correct status

### Analytics

- [ ] Dashboard loads and shows real data (not loading forever)
- [ ] Date range picker changes data
- [ ] Channel breakdown chart renders
- [ ] Empty state shown for new campaigns with no data

### Billing

- [ ] Current plan is displayed
- [ ] Upgrade modal opens
- [ ] Feature locked for tier → appropriate upgrade prompt shown

### Offline Behaviour

- [ ] Disconnect network → offline banner appears in app header
- [ ] Reconnect network → banner disappears
- [ ] Attempt mutation while offline → queued or graceful error
- [ ] Page loaded while offline → cached data shown, offline banner visible

### Error Recovery

- [ ] Simulate JS crash in a page section → regional error boundary shows "Something went wrong" + Try again
- [ ] Clicking "Try again" restores the section
- [ ] 500 response from API → toast error, no crash
- [ ] 403 response → redirect to /unauthorized page

---

## Cross-Browser Testing Matrix

Test the following browsers before each major release:

| Browser | Version | OS | Priority |
|---------|---------|-----|----------|
| Chrome | Latest + 1 previous | Windows, macOS | High |
| Firefox | Latest + 1 previous | Windows, macOS | High |
| Safari | 17+ | macOS | High |
| Edge (Chromium) | Latest | Windows | Medium |
| Chrome for Android | Latest | Android 12+ | High |
| Safari for iOS | 16+ | iPhone, iPad | High |
| Samsung Internet | Latest | Android | Low |

### Browser Test Checklist

For each browser:
- [ ] Login flow
- [ ] Sidebar open/close (mobile)
- [ ] File upload
- [ ] Date pickers
- [ ] Modals (focus trap, scroll lock)
- [ ] Toast notifications
- [ ] Dark/light mode toggle
- [ ] Charts/analytics charts render

---

## Mobile Device Testing

### Viewport Sizes

| Breakpoint | Width | Target Devices |
|-----------|-------|----------------|
| xs (mobile) | 375px | iPhone SE, small Android |
| sm | 640px | Large phones (iPhone Pro Max) |
| md | 768px | iPad mini, tablet portrait |
| lg | 1024px | iPad Pro, small laptops |
| xl | 1280px | Standard laptop |

### Mobile-Specific Checklist

- [ ] Sidebar: hidden by default, opens via hamburger, closes on overlay tap
- [ ] Tables: horizontal scroll works, no content clipped
- [ ] Forms: inputs don't zoom on focus (font-size ≥ 16px)
- [ ] Modals: scrollable content, close button reachable
- [ ] Touch targets: all buttons/links ≥ 44×44px
- [ ] No horizontal overflow on any page
- [ ] Bottom-sheet or drawer patterns (if any) work with swipe

### iOS Safari Quirks to Watch

- Position fixed elements inside modals: test scroll behaviour
- `100vh` includes browser chrome — use `dvh` or JavaScript fallback if needed
- File input `accept` attribute filtering works

---

## Accessibility Testing

### Automated Checks

Run axe-core or Lighthouse before each release:

```bash
# Lighthouse CLI (install globally: npm i -g lighthouse)
lighthouse http://localhost:5173 --only-categories=accessibility --output=html --output-path=./lighthouse-a11y.html

# Or use the axe browser extension for spot checks
```

### WCAG 2.1 AA Checklist

**Perceivable**
- [ ] All images have meaningful `alt` text (decorative images have `alt=""`)
- [ ] Color is not the only means of conveying information
- [ ] Minimum contrast ratio 4.5:1 for normal text, 3:1 for large text
- [ ] Audio/video content has captions or transcripts
- [ ] Page is usable at 200% zoom without horizontal scrolling

**Operable**
- [ ] All functionality accessible by keyboard alone
- [ ] No keyboard trap (focus can always move out of any component)
- [ ] Skip-to-content link present
- [ ] Focus indicator visible on all interactive elements
- [ ] Session timeout warning has 2+ minutes warning and user can extend
- [ ] No content flashes more than 3 times per second

**Understandable**
- [ ] Page language declared (`lang` attribute on `<html>`)
- [ ] Error messages describe what went wrong and how to fix it
- [ ] Labels associated with all form inputs
- [ ] Required fields marked and indicated in instructions

**Robust**
- [ ] All pages validate against WCAG parsing requirements
- [ ] ARIA attributes used correctly (no invalid roles or properties)
- [ ] Dynamic content updates announced via `aria-live` regions

### Screen Reader Testing

| Screen Reader | Browser | Platform |
|--------------|---------|---------|
| NVDA (free) | Firefox | Windows |
| JAWS | Chrome | Windows |
| VoiceOver | Safari | macOS, iOS |
| TalkBack | Chrome | Android |

Key flows to test with screen readers:
1. Login: read form labels, error messages, submission feedback
2. Session timeout modal: countdown announced, buttons focusable
3. DataTable: column headers read, row selection announced
4. Toasts/notifications: announced without moving focus
5. Modal open/close: focus moves correctly, background inert

### Keyboard Navigation Checklist

- [ ] Tab order is logical (matches visual order)
- [ ] Sidebar navigation: all items reachable by Tab
- [ ] Modals: focus trapped inside when open, returns to trigger on close
- [ ] DataTable: column sort via Enter/Space, row selection via checkbox Tab/Space
- [ ] Dropdown menus: open with Enter, navigate with Arrow keys, close with Escape
- [ ] Date pickers: fully keyboard accessible
- [ ] Form submission with Enter key

---

## Performance Testing

### Web Vitals Thresholds

| Metric | Good | Needs Improvement | Poor |
|--------|------|-------------------|------|
| LCP (Largest Contentful Paint) | ≤ 2.5s | 2.5s – 4s | > 4s |
| INP (Interaction to Next Paint) | ≤ 200ms | 200ms – 500ms | > 500ms |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | 0.1 – 0.25 | > 0.25 |
| FCP (First Contentful Paint) | ≤ 1.8s | 1.8s – 3s | > 3s |
| TTFB (Time to First Byte) | ≤ 800ms | 800ms – 1800ms | > 1800ms |

### Lighthouse CI

```bash
# Install
npm install -g @lhci/cli

# Run against local build
npm run build
npx serve dist &
lhci autorun --collect.url=http://localhost:3000
```

Target Lighthouse scores:
- Performance: ≥ 85
- Accessibility: ≥ 95
- Best Practices: ≥ 90
- SEO: ≥ 80

### Bundle Size Checks

```bash
# Analyse bundle after build
npm run build
npx vite-bundle-visualizer
```

Watch for:
- Vendor chunk > 500KB (consider further splitting)
- Any route chunk > 200KB
- Duplicate dependencies (lodash vs lodash-es, etc.)

---

## Load Testing

Use [k6](https://k6.io) for backend load testing. Install: `brew install k6` or download from k6.io.

### Example k6 Script

```javascript
// scripts/load-test.js
import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },   // Ramp up
    { duration: '1m', target: 50 },    // Sustained
    { duration: '20s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% of requests under 500ms
    http_req_failed: ['rate<0.01'],    // < 1% error rate
  },
};

export default function () {
  const res = http.get('https://staging.netawin.in/api/v1/health');
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```

```bash
k6 run scripts/load-test.js
```

### Load Test Targets

| Endpoint | Target RPS | p95 Latency |
|----------|-----------|-------------|
| `GET /api/v1/health` | 500 | < 50ms |
| `GET /api/v1/campaigns` | 100 | < 300ms |
| `GET /api/v1/analytics/overview` | 50 | < 500ms |
| `POST /api/v1/auth/login` | 20 | < 200ms |

---

## Security Testing

### OWASP Top 10 Checklist

| Vulnerability | Test Method | Status |
|--------------|-------------|--------|
| A01: Broken Access Control | Test cross-tenant API calls with another user's token | |
| A02: Cryptographic Failures | Verify HTTPS enforced, no secrets in responses | |
| A03: Injection | Test SQL, NoSQL, command injection via all API inputs | |
| A04: Insecure Design | Review RLS policies, verify candidateId scoping | |
| A05: Security Misconfiguration | Check headers (CSP, HSTS, X-Frame-Options) | |
| A06: Vulnerable Components | Run `npm audit` on both projects | |
| A07: Auth Failures | Test brute force, token expiry, refresh flow | |
| A08: Software Integrity | Verify no unsigned dependencies | |
| A09: Logging Failures | Confirm audit logs write on sensitive actions | |
| A10: SSRF | Test URL inputs to prevent internal network calls | |

### Authentication Testing

```bash
# Check security headers
curl -I https://staging.netawin.in/api/v1/health

# Expected headers:
# Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
# X-Content-Type-Options: nosniff
# Content-Security-Policy: default-src 'self'; ...
# Referrer-Policy: strict-origin-when-cross-origin
# Permissions-Policy: camera=(), microphone=(), ...
```

### Manual Security Checklist

- [ ] API returns 401 for missing/invalid JWT
- [ ] API returns 403 when accessing another candidate's data
- [ ] Rate limiting triggers on `/api/v1/auth/login` after 5 failed attempts
- [ ] File upload rejects disallowed extensions (e.g., `.php`, `.exe`)
- [ ] File upload rejects path traversal filenames (`../../etc/passwd.jpg`)
- [ ] `/api/v1/metrics` returns 401 without `PROMETHEUS_BEARER_TOKEN`
- [ ] Refresh token cannot be reused after logout
- [ ] Password reset token is single-use and expires after 1 hour
- [ ] CORS rejects requests from unlisted origins (check browser console)
- [ ] No sensitive data (passwords, tokens) in response bodies or logs
- [ ] `npm audit --audit-level=high` returns 0 vulnerabilities

### Dependency Audit

```bash
# Backend
cd nw-backend && npm audit --audit-level=high

# Frontend
cd nw-frontend && npm audit --audit-level=high
```

Run on every CI build. Block merges on high or critical findings.

---

## CI/CD Integration

Recommended GitHub Actions gates (`.github/workflows/ci.yml`):

```yaml
jobs:
  test:
    steps:
      - run: cd nw-frontend && npm run test:coverage
      - run: cd nw-frontend && npm run typecheck
      - run: cd nw-frontend && npm run lint
      - run: cd nw-backend && npm run typecheck
      - run: cd nw-backend && npm run lint
      - run: npm audit --audit-level=high
        working-directory: nw-backend
      - run: npm audit --audit-level=high
        working-directory: nw-frontend
```

All gates must pass before merge to `main`.
