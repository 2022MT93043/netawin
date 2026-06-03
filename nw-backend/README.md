# nw-backend

NetaWin API Server — Political Campaign Management Platform

**Stack**: Express.js · TypeScript · PostgreSQL (Supabase + RLS) · Prisma · Upstash Redis · BullMQ

---

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL database (Supabase recommended)
- Upstash Redis account

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in values
cp .env.example .env

# 3. Generate Prisma client
npm run db:generate

# 4. Run database migrations
npm run db:migrate

# 5. Start development server
npm run dev
```

Server starts at `http://localhost:3001`

Health check: `GET /health`

---

## Environment Variables

See [.env.example](.env.example) for all required variables with descriptions.

**Minimum required for development:**
- `DATABASE_URL` — Supabase PostgreSQL connection string
- `DIRECT_URL` — Direct connection (bypasses pgBouncer, for migrations)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`, `JWT_REFRESH_SECRET` (min 32 chars each)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

---

## Project Structure

```
src/
├── config/          # Env validation, DB & Redis connections
├── middleware/      # Auth, RBAC, tenancy (RLS), rate limiting, error handling
├── modules/         # 14 service modules (feature-first)
│   ├── auth/
│   ├── campaign/
│   ├── content/
│   ├── publishing/
│   ├── agent-voter/
│   ├── analytics/
│   ├── billing/
│   ├── ai/
│   ├── geo-opportunity/
│   ├── consent/
│   ├── audit/
│   ├── admin/
│   ├── notification/
│   └── tenancy/
├── types/           # Shared TypeScript types
├── utils/           # Errors, response helpers, logger, pagination
├── app.ts           # Express app configuration
└── server.ts        # HTTP server entry point
prisma/
└── schema.prisma    # Database schema with RLS support
```

---

## API

Base URL: `/api/v1`

| Module        | Prefix               |
|---------------|----------------------|
| Auth          | `/api/v1/auth`       |
| Campaigns     | `/api/v1/campaigns`  |
| Content       | `/api/v1/content`    |
| Publishing    | `/api/v1/publishing` |
| Agents/Voters | `/api/v1/agents`     |
| Analytics     | `/api/v1/analytics`  |
| Billing       | `/api/v1/billing`    |
| AI            | `/api/v1/ai`         |
| Geo           | `/api/v1/geo`        |
| Consent       | `/api/v1/consent`    |
| Audit         | `/api/v1/audit`      |
| Admin         | `/api/v1/admin`      |
| Notifications | `/api/v1/notifications` |
| Tenancy       | `/api/v1/tenancy`    |

---

## Multi-Tenancy

NetaWin uses PostgreSQL Row-Level Security (RLS). Every authenticated request sets a session variable:

```sql
SET LOCAL app.current_candidate_id = '<uuid>';
```

All sensitive tables have an RLS policy that uses this variable to isolate tenant data automatically, even if application-level WHERE clauses are missing.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled server |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations (dev) |
| `npm run db:migrate:deploy` | Deploy migrations (production) |
| `npm run db:studio` | Open Prisma Studio |
| `npm test` | Run all tests |
| `npm run test:coverage` | Tests with coverage report |

---

## Docker

```bash
docker build -t nw-backend .
docker run -p 3001:3001 --env-file .env nw-backend
```
