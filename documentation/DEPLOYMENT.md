# NetaWin Deployment Guide

## Architecture Overview

```
Browser ──► Vercel (nw-frontend) ──► Railway / Render (nw-backend) ──► Supabase (PostgreSQL + Storage)
                                                                    ──► Upstash (Redis)
```

---

## Prerequisites

| Tool | Minimum Version | Purpose |
|------|----------------|---------|
| Node.js | 20.x LTS | Runtime |
| npm | 10.x | Package manager |
| Supabase project | — | Database + Auth + Storage |
| Upstash Redis | — | Caching + BullMQ queues |
| Vercel account | — | Frontend hosting |
| Railway or Render | — | Backend hosting |

---

## 1. Environment Setup

### 1.1 Backend — `nw-backend/.env`

Copy `.env.example` and fill in real values. All fields marked **required** will cause the server to crash on startup if missing.

```bash
# ── Core ────────────────────────────────────────────────────────────────
NODE_ENV=production
PORT=3001
API_VERSION=v1

# ── Database ────────────────────────────────────────────────────────────
# Pool URL (via PgBouncer — for Prisma in serverless/edge environments)
DATABASE_URL=postgresql://USER:PASS@HOST:6543/postgres?pgbouncer=true    # required
# Direct URL (for Prisma migrations)
DIRECT_URL=postgresql://USER:PASS@HOST:5432/postgres                     # required for migrations

# ── Supabase ────────────────────────────────────────────────────────────
SUPABASE_URL=https://PROJECT.supabase.co                                 # required
SUPABASE_ANON_KEY=eyJ...                                                 # required
SUPABASE_SERVICE_ROLE_KEY=eyJ...                                         # required (keep secret)

# ── JWT ─────────────────────────────────────────────────────────────────
JWT_SECRET=<min-32-char-random-string>                                   # required
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=<different-min-32-char-random-string>                 # required
JWT_REFRESH_EXPIRES_IN=7d

# ── Redis (Upstash REST API) ─────────────────────────────────────────────
UPSTASH_REDIS_REST_URL=https://INSTANCE.upstash.io                      # required
UPSTASH_REDIS_REST_TOKEN=AX...                                           # required

# ── Redis (standard URL — for BullMQ, optional) ─────────────────────────
# Leave unset to disable background workers; jobs stay SCHEDULED.
REDIS_URL=redis://default:PASS@HOST:6379

# ── Storage (Cloudflare R2, optional — falls back to Supabase Storage) ───
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=netawin-media
R2_PUBLIC_URL=https://BUCKET.ACCOUNT.r2.cloudflarestorage.com

# ── AI Providers (at least one required for AI content generation) ────────
GROQ_API_KEY=gsk_...
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# ── Payments ─────────────────────────────────────────────────────────────
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...

# ── Email (SMTP) ──────────────────────────────────────────────────────────
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=re_...
FROM_EMAIL=noreply@netawin.in

# ── SMS (Twilio) ──────────────────────────────────────────────────────────
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+91...

# ── App ───────────────────────────────────────────────────────────────────
APP_BASE_URL=https://app.netawin.in
CORS_ORIGINS=https://app.netawin.in
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# ── Monitoring ────────────────────────────────────────────────────────────
SENTRY_DSN=https://KEY@sentry.io/PROJECT
LOG_LEVEL=info
PROMETHEUS_BEARER_TOKEN=<min-16-char-token-for-metrics-scraping>
```

**Generate secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 1.2 Frontend — `nw-frontend/.env.production`

```bash
VITE_APP_ENV=production
VITE_API_BASE_URL=https://api.netawin.in/api/v1
VITE_APP_NAME=NetaWin
VITE_APP_VERSION=1.0.0
VITE_SUPABASE_URL=https://PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_AUTH_REDIRECT_URL=https://app.netawin.in
VITE_TURNSTILE_SITE_KEY=0x...
VITE_SENTRY_DSN=https://KEY@sentry.io/PROJECT
VITE_SENTRY_ENVIRONMENT=production
VITE_SENTRY_TRACES_SAMPLE_RATE=0.1
VITE_ANALYTICS_ENABLED=true
```

---

## 2. Database Setup

### 2.1 Supabase Project

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Copy `DATABASE_URL` (Session mode, port 5432) and `DIRECT_URL` (Transaction mode, port 6543) from Project Settings → Database → Connection string
3. Enable Row Level Security in the Supabase dashboard — it will be activated by the migration

### 2.2 Run Migrations

```bash
cd nw-backend

# Install dependencies
npm install

# Run all pending migrations (uses DIRECT_URL, not the pooled URL)
npx prisma migrate deploy

# Apply RLS policies
npm run db:rls

# Seed initial data (party, admin user, plans)
npm run db:seed
```

### 2.3 Storage Buckets

In the Supabase dashboard → Storage, create:

| Bucket | Public | Purpose |
|--------|--------|---------|
| `netawin-media` | No (private) | Avatars, content media, documents |

Set the bucket policy to allow service role uploads and signed URL downloads.

### 2.4 Verify Database

```bash
# Connect to the database and check tables
npx prisma studio
```

---

## 3. Backend Deployment (Railway)

### 3.1 Deploy

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and link project
railway login
railway link

# Deploy
railway up
```

Or connect the GitHub repo in the Railway dashboard and enable auto-deploy on `main`.

### 3.2 Railway Configuration

- **Build command:** `npm install && npm run build && npx prisma generate`
- **Start command:** `node dist/server.js`
- **Health check path:** `/health`
- **Port:** Railway auto-detects via `$PORT`

### 3.3 Environment Variables

Set all variables from section 1.1 in Railway → Variables. Set `PORT=3001` (Railway overrides this with `$PORT` automatically).

### 3.4 Verify Deployment

```bash
curl https://api.netawin.in/health
# Expected: {"status":"ok","version":"1.0.0",...}

curl https://api.netawin.in/health/detailed
# Expected: {"db":"ok","redis":"ok","latency":{...}}
```

---

## 4. Frontend Deployment (Vercel)

### 4.1 Deploy

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from nw-frontend directory
cd nw-frontend
vercel --prod
```

Or connect the GitHub repo in Vercel dashboard.

### 4.2 Vercel Configuration (`nw-frontend/vercel.json`)

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(self), payment=()" },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https:; media-src 'self' blob:; object-src 'none'; form-action 'self'; frame-ancestors 'none';"
        }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

### 4.3 Set Environment Variables

Add all variables from section 1.2 in Vercel → Settings → Environment Variables. Set scope to **Production**.

---

## 5. Supabase Storage CORS

In Supabase dashboard → Storage → Policies, add CORS for the `netawin-media` bucket:

```json
[
  {
    "AllowedOrigins": ["https://app.netawin.in"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

---

## 6. DNS & Custom Domains

| Subdomain | Service | Record Type | Value |
|-----------|---------|-------------|-------|
| `app.netawin.in` | Vercel | CNAME | `cname.vercel-dns.com` |
| `api.netawin.in` | Railway | CNAME | Railway-provided domain |

Enable HTTPS (automatic via Vercel and Railway's built-in TLS).

---

## 7. Production Readiness Checklist (Deployment Phase)

Before going live, verify:

```bash
# Backend
curl https://api.netawin.in/health
curl https://api.netawin.in/ready

# Security headers
curl -I https://api.netawin.in/health | grep -E "strict-transport|content-security|x-frame|x-content-type"

# Metrics endpoint blocked without token
curl https://api.netawin.in/metrics
# Expected: 403 or 401

# Database connectivity
curl https://api.netawin.in/health/detailed
# Expected: {"db":"ok","redis":"ok",...}
```

---

## 8. Rollback Procedure

### 8.1 Backend Rollback

```bash
# View recent Railway deployments
railway deployments

# Roll back to a previous deployment in Railway dashboard:
# Deployments → select previous → Rollback

# Or via CLI (get deployment ID from dashboard):
railway rollback DEPLOYMENT_ID
```

For database migrations, Prisma supports rollback via:
```bash
# List migrations
npx prisma migrate status

# Roll back last migration (generates down migration)
npx prisma migrate resolve --rolled-back MIGRATION_NAME
```

> **Important:** Always test rollback migrations in staging before production. RLS policy changes may not be automatically reversible.

### 8.2 Frontend Rollback

In Vercel dashboard → Deployments → select a previous deployment → Promote to Production.

```bash
# Or via CLI
vercel rollback DEPLOYMENT_URL
```

### 8.3 Emergency Procedure

If a production incident requires immediate rollback:

1. Roll back frontend first (zero downtime, clients hit old frontend → old API)
2. Roll back backend if DB schema is compatible with previous code
3. If DB schema is incompatible, keep backend at new version, re-deploy frontend at new version
4. File incident report and root-cause analysis

---

## 9. Monitoring & Alerts

After deployment:

1. Set up Prometheus scraping at `https://api.netawin.in/metrics` with `Authorization: Bearer TOKEN`
2. Import the Grafana dashboard (see `documentation/MONITORING.md`)
3. Configure PagerDuty or Opsgenie alerts for:
   - `up{job="netawin-backend"} == 0` (backend down)
   - `http_request_duration_seconds{quantile="0.95"} > 1` (p95 latency > 1s)
   - `process_heap_bytes > 400000000` (memory > 400 MB)
4. Verify Sentry is receiving events by triggering a test error:
   ```bash
   curl -X POST https://api.netawin.in/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"bad"}'
   ```

---

## 10. Scaling Considerations

| Component | Horizontal Scaling Strategy |
|-----------|---------------------------|
| Backend (Express) | Stateless — scale to multiple Railway instances behind load balancer. Session state is JWT-based, cache is Redis. |
| Worker (BullMQ) | Run as a separate Railway service pointing to same `REDIS_URL`. |
| Frontend (Vercel) | Stateless CDN — auto-scales globally. |
| Database (Supabase) | Upgrade Supabase plan or enable read replicas for analytics queries. |
| Redis (Upstash) | Serverless auto-scales. Monitor `redis_connected_clients` and upgrade tier if needed. |
