# nw-frontend

NetaWin Web App — Political Campaign Management Platform

**Stack**: React 18 · Vite 5 · TypeScript · Tailwind CSS (custom tokens) · Zustand · TanStack Query · React Router v6 · i18next · Sonner

---

## Prerequisites

- Node.js 20+
- npm 10+
- `nw-backend` running on port 3001

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file
cp .env.example .env.local

# 3. Start development server
npm run dev
```

App runs at `http://localhost:5173`

Proxies `/api/*` to `http://localhost:3001` (configured in vite.config.ts)

---

## Design System

### Colors

Custom branded palette — **never use Tailwind's default gray-900 or dark-mode defaults**.

| Token | Value | Use |
|---|---|---|
| `primary-500` | `#2B5F8E` | Buttons, links, active nav |
| `primary-900` | `#0A2036` | Dark text, sidebar |
| `secondary-500` | `#FF6B35` | CTA buttons, badges |
| `accent-500` | `#F5A623` | Highlights, premium |
| `surface-900` | `#0F1923` | Dark page background (NOT gray-900) |
| `surface-50` | `#FAFAF7` | Light page background |

### CSS Variables

```css
var(--color-primary)       /* #2B5F8E */
var(--color-secondary)     /* #FF6B35 */
var(--color-bg)            /* #FAFAF7 light / #0F1923 dark */
var(--color-bg-card)       /* #FFFFFF light / #1E2A3A dark */
```

---

## Project Structure

```
src/
├── components/
│   ├── ui/          # Button, Input, Card, Badge, Skeleton
│   ├── layout/      # AppShell, Sidebar, Header
│   └── common/      # ErrorBoundary
├── pages/           # Route-level page components
│   ├── auth/        # Login, ForgotPassword
│   ├── dashboard/   # Main dashboard with stats
│   ├── campaigns/   # Campaign list + detail
│   ├── content/     # Content library + create
│   ├── publishing/  # Publish scheduler
│   ├── agents/      # Field agent management
│   ├── voters/      # Voter database
│   ├── analytics/   # Analytics dashboard
│   ├── billing/     # Subscription + plans
│   └── settings/    # Profile + integrations
├── services/        # Axios API client + per-module services
├── store/           # Zustand (auth, ui)
├── hooks/           # TanStack Query + mutation hooks
├── router/          # React Router + PrivateRoute RBAC guard
├── types/           # Shared TypeScript types
├── utils/           # cn(), formatters, i18n init
├── styles/          # Tailwind globals + CSS custom properties
├── locales/         # i18n translations (en, hi, ...)
├── App.tsx          # QueryClient + RouterProvider + Toaster
└── main.tsx         # Entry point + i18n init
```

---

## i18n

Supports 15+ Indian languages via `i18next-http-backend`. Translation files loaded from `/locales/{lang}/{namespace}.json`.

Namespaces: `common`, `auth`, `campaign`, `content`, `publishing`, `analytics`

Seed files provided for: `en`, `hi`

---

## Auth Flow

1. `LoginPage` submits → `authService.login()` → stores tokens in `useAuthStore` + `localStorage`
2. `apiClient` interceptor injects `Bearer <token>` on every request
3. On 401, interceptor automatically refreshes via `/auth/refresh` and retries
4. `PrivateRoute` guards all app routes; redirects to `/auth/login` if unauthenticated
5. Role-based access enforced per route via `allowedRoles` prop

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Dev server with HMR on :5173 |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run typecheck` | TypeScript type check |
| `npm test` | Vitest unit tests |
| `npm run test:coverage` | Tests with coverage |

---

## Docker

```bash
docker build --build-arg VITE_API_BASE_URL=https://api.netawin.com/api/v1 -t nw-frontend .
docker run -p 80:80 nw-frontend
```
