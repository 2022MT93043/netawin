# Production Deployment with Vercel & Railway

## Overview

This guide covers deploying NetaWin to production using **Vercel** (frontend) and **Railway** (backend, database, Redis) - a simpler, more cost-effective alternative to AWS with automatic scaling and built-in monitoring.

**Stack**:
- **Frontend**: Vercel (Next.js, React, static hosting)
- **Backend**: Railway (Node.js, Docker containers)
- **Database**: Railway PostgreSQL
- **Cache**: Railway Redis
- **CDN**: Vercel built-in (global edge network)
- **Monitoring**: Railway + Vercel dashboards + Sentry

**Estimated Monthly Cost**: $25-100 (vs AWS $580-1,200)

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│              Internet Users                      │
└────────────────────┬────────────────────────────┘
                     ↓
        ┌────────────────────────────────┐
        │   Vercel Global Edge Network   │
        │   - Automatic scaling          │
        │   - Built-in CDN               │
        │   - SSL/TLS included           │
        │   - DDoS protection            │
        │   Domain: netawin.com          │
        └────────────────┬───────────────┘
                         ↓
        ┌────────────────────────────────┐
        │   Frontend (React/Vite Build)  │
        │   - Static assets              │
        │   - API routes                 │
        │   - Serverless functions       │
        └────────────────┬───────────────┘
                         ↓
    ┌────────────────────────────────────────┐
    │   Railway Backend Container            │
    │   - Node.js/Express API                │
    │   - Auto-scaling (2-10 instances)     │
    │   - Health checks                      │
    │   Domain: api.railway.app              │
    └────────────────┬───────────────────────┘
                     ↓
    ┌────────────────────────────────────────┐
    │   Railway PostgreSQL (Managed)         │
    │   - Automated backups                  │
    │   - Point-in-time recovery             │
    │   - Replication                        │
    └────────────────────────────────────────┘
                     ↓
    ┌────────────────────────────────────────┐
    │   Railway Redis (Managed)              │
    │   - Sessions & caching                 │
    │   - Persistence enabled                │
    │   - Auto-backups                       │
    └────────────────────────────────────────┘
```

---

## Phase 1: Vercel Frontend Deployment

### 1.1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub account
3. Import your frontend repository
4. Select `nw-frontend` project
5. Configure build settings

### 1.2: Project Configuration

Create `vercel.json` in `nw-frontend` root:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_BASE_URL": "@vite_api_base_url",
    "VITE_APP_ENV": "@vite_app_env",
    "VITE_SENTRY_DSN": "@vite_sentry_dsn"
  },
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=3600, must-revalidate"
        }
      ]
    },
    {
      "source": "/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### 1.3: Environment Variables

In Vercel Dashboard → Settings → Environment Variables:

```
VITE_API_BASE_URL = https://api.netawin.com/api/v1
VITE_APP_ENV = production
VITE_SENTRY_DSN = https://xxx@sentry.io/project-id
SENTRY_AUTH_TOKEN = (for Vercel error reporting)
```

### 1.4: Custom Domain Setup

1. Go to Vercel Dashboard → Project Settings → Domains
2. Add custom domain: `netawin.com`
3. Update DNS records at your registrar:
   ```
   A record:  netawin.com → 76.76.19.132
   CNAME:     www.netawin.com → cname.vercel-dns.com.
   ```
4. Vercel auto-provisions SSL certificate
5. Enforce HTTPS in Project Settings

### 1.5: Deployment Configuration

**Automatic Deployments**:
- Push to `main` → automatically deploys to production
- Push to `develop` → deploys to preview environment
- PR → creates preview deployment

**Environment-specific settings**:
```bash
# In CI/CD pipeline, set environment before build
export VITE_API_BASE_URL=https://api.netawin.com/api/v1
npm run build
```

### 1.6: Analytics & Monitoring

Enable in Project Settings:
- ✅ Web Analytics (traffic, page views, conversion events)
- ✅ Core Web Vitals (LCP, CLS, FID)
- ✅ Sentry integration for error tracking

**Add Sentry to React app**:
```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_APP_ENV,
  integrations: [
    new Sentry.Replay(),
    new Sentry.BrowserTracing()
  ],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
});

// Wrap app with Sentry
const App = Sentry.withProfiler(AppComponent);
```

### 1.7: Performance Optimization

**Image Optimization**:
```tsx
// Use Image component for automatic optimization
import Image from 'next/image';  // if using Next.js
// or configure Vercel Image Optimization for Vite
```

**Bundle Analysis**:
```bash
# Install
npm install --save-dev @next/bundle-analyzer

# Check bundle size
npm run build:analyze
```

---

## Phase 2: Railway Backend Deployment

### 2.1: Create Railway Account

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project
4. Connect GitHub repository (`nw-backend`)

### 2.2: Add Services

**Backend Service** (from Docker):

1. New → GitHub Repo
2. Select `nw-backend` repository
3. Railway auto-detects Dockerfile
4. Configure environment:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
JWT_ACCESS_SECRET=(32+ char random string)
JWT_REFRESH_SECRET=(32+ char random string)
SENTRY_DSN=https://xxx@sentry.io/project-id
LOG_LEVEL=info
```

### 2.3: Database Service (PostgreSQL)

**Add PostgreSQL**:
1. Project → New → Database → PostgreSQL
2. Configure:
   - Version: 15
   - Username: `postgres`
   - Password: (auto-generated)
   - Save as `Postgres`

**Initialize Database**:
```bash
# Run migrations
railway run npm run db:migrate:deploy

# Seed data (if needed)
railway run npm run db:seed
```

### 2.4: Redis Service

**Add Redis**:
1. Project → New → Database → Redis
2. Configure:
   - Version: 7
   - Save as `Redis`

Environment variable automatically available as `${{Redis.REDIS_URL}}`

### 2.5: Custom Domain for Backend

1. Railway Dashboard → Project → Backend Service → Settings
2. Add custom domain: `api.netawin.com`
3. Update DNS:
   ```
   CNAME: api.netawin.com → <railway-subdomain>
   ```
4. SSL auto-provisioned by Railway

### 2.6: Auto-scaling Configuration

In Railway settings:
```yaml
Compute:
  Minimum: 1
  Maximum: 5
  CPU: 0.5 CPU
  Memory: 512 MB

Auto-scaling triggers:
  - CPU > 70% for 30 seconds
  - Memory > 80% for 30 seconds
  - Response time > 1000ms
```

### 2.7: Health Checks

Configure in Railway:
```yaml
Health Check:
  Path: /health
  Interval: 30 seconds
  Timeout: 5 seconds
  Healthy threshold: 2
  Unhealthy threshold: 3
```

---

## Phase 3: Monitoring & Logging

### 3.1: Railway Dashboard

**Monitoring Overview**:
- CPU usage
- Memory usage
- Network I/O
- Request count
- Error rate
- Latency metrics

**Logs**:
- Real-time log streaming
- Log filtering and search
- 7-day retention by default

### 3.2: Sentry Integration

**Setup for Backend**:
```typescript
// src/app.ts
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// Middleware
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());

// Capture errors
try {
  // ... code
} catch (error) {
  Sentry.captureException(error);
}
```

**Setup for Frontend**:
```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_APP_ENV,
  integrations: [new Sentry.Replay()],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
});
```

### 3.3: Alerts Setup

**Railway Alerts**:
1. Project → Alerts
2. Add alert conditions:
   - CPU > 80% for 5 minutes
   - Memory > 90% for 5 minutes
   - Error rate > 10% for 1 minute
   - Response time > 2000ms

3. Notification channels:
   - Email
   - Slack webhook
   - Discord webhook
   - Telegram

**Email Alert Configuration**:
```
Recipient: ops-team@netawin.com
Frequency: Every occurrence
Channels: Email
```

**Slack Integration**:
```
1. Create Slack webhook URL
2. Railway → Project Settings → Integrations → Slack
3. Add webhook URL
4. Select channels for notifications
```

---

## Phase 4: Database Management

### 4.1: Connection Management

**Connection Pooling**:
```typescript
// src/db/connection.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,  // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Health check
app.get('/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ database: 'connected' });
  } catch (error) {
    res.status(503).json({ database: 'disconnected' });
  }
});
```

### 4.2: Backups

**Automatic Backups**:
- Railway PostgreSQL: Daily automated backups (7-day retention)
- Kept for 7 days by default
- Point-in-time recovery available

**Manual Backup**:
```bash
# Export database
railway run pg_dump $DATABASE_URL > backup.sql

# Compress
gzip backup.sql

# Upload to S3 (optional)
aws s3 cp backup.sql.gz s3://netawin-backups/
```

**Restore from Backup**:
```bash
# Create new PostgreSQL service in Railway
# Then restore:
railway run psql $NEW_DATABASE_URL < backup.sql
```

### 4.3: Database Migrations

**Run Migrations on Deployment**:
```bash
# In railway.json or CI/CD
railway run npm run db:migrate:deploy
```

**Rollback**:
```bash
railway run npm run db:migrate:resolve -- --rolled-back <migration-name>
```

---

## Phase 5: Security Configuration

### 5.1: Environment Variables

**Store secrets in Railway**:
1. Project → Variables
2. Add secrets (prefixed with `${{}}` in config)
3. Available to all services

**Example**:
```
JWT_ACCESS_SECRET: (generate: openssl rand -base64 32)
JWT_REFRESH_SECRET: (generate: openssl rand -base64 32)
SENTRY_DSN: https://xxx@sentry.io/project-id
DATABASE_URL: (auto from PostgreSQL service)
REDIS_URL: (auto from Redis service)
```

### 5.2: Network Security

**Enable Railway Private Networks**:
1. Project → Settings → Private Networks
2. All services communicate via private network
3. No exposure to public internet except API

**Firewall Rules**:
- Only API service exposes port 443 (HTTPS)
- Database only accessible via connection string
- Redis only accessible via connection string

### 5.3: SSL/TLS Certificates

**Automatic HTTPS**:
- Vercel: Auto-provisioned for custom domain
- Railway: Auto-provisioned for custom domain
- Both support wildcard certificates

**Certificate Details**:
- Issued by: Let's Encrypt (free)
- Auto-renewal: 30 days before expiration
- No additional configuration needed

---

## Phase 6: CI/CD Integration

### 6.1: GitHub Integration

Both Vercel and Railway connect directly to GitHub:

**Automatic Deployments**:
```
Push to main → 
  Railway backend auto-deploys
  Vercel frontend auto-deploys
  Both run in parallel
  ~2-3 minutes total
```

**Preview Deployments**:
```
Open PR →
  Railway creates preview environment
  Vercel creates preview deployment
  Both linked in PR comments
  Automatic cleanup on PR close
```

### 6.2: Deployment Status

**Check Status**:
```bash
# Vercel CLI
vercel status

# Railway CLI
railway status
```

### 6.3: Rollback Procedure

**Vercel Rollback**:
1. Vercel Dashboard → Deployments
2. Find previous successful deployment
3. Click "Redeploy" → "Redeploy to production"
4. Takes ~30 seconds

**Railway Rollback**:
1. Railway Dashboard → Deployments
2. Find previous successful deployment
3. Click deploy
4. Takes ~1-2 minutes

---

## Phase 7: Monitoring & Performance

### 7.1: Vercel Analytics

**Track Performance**:
```bash
npm install web-vitals

# In src/main.tsx
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

**View in Vercel Dashboard**:
- Real User Monitoring (RUM) data
- Core Web Vitals scores
- Performance trends
- Device and browser breakdown

### 7.2: Railway Metrics

**View Metrics**:
1. Dashboard → Services → Backend
2. CPU, Memory, Network graphs
3. Request count and latency
4. Error rate and 5xx count

### 7.3: Custom Metrics

**Emit from Backend**:
```typescript
// Track custom metrics
app.post('/api/v1/orders', async (req, res) => {
  const startTime = Date.now();
  try {
    // ... create order
    const duration = Date.now() - startTime;
    
    // Log to stdout (Railway captures)
    console.log(JSON.stringify({
      event: 'order_created',
      duration_ms: duration,
      timestamp: new Date().toISOString()
    }));
  } catch (error) {
    Sentry.captureException(error);
  }
});
```

### 7.4: Uptime Monitoring

**Setup External Uptime Check**:
```bash
# Using Pingdom / Uptime.com / Betterstack

Add checks:
- https://netawin.com (frontend)
- https://api.netawin.com/health (backend API)

Interval: 5 minutes
Alert on: 2 consecutive failures
Notification: Email + Slack
```

---

## Phase 8: Backup & Disaster Recovery

### 8.1: Database Backups

**Automated (Railway)**:
- Daily automatic backups
- 7-day retention
- Point-in-time recovery available
- Stored in Railway infrastructure

**Manual Backup Script**:
```bash
#!/bin/bash
# backup-railway.sh

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_${TIMESTAMP}.sql.gz"

mkdir -p $BACKUP_DIR

# Export from Railway PostgreSQL
railway run pg_dump $DATABASE_URL | gzip > $BACKUP_FILE

# Upload to S3
aws s3 cp $BACKUP_FILE s3://netawin-backups/

echo "✓ Backup complete: $BACKUP_FILE"
```

**Schedule in GitHub Actions**:
```yaml
name: Daily Database Backup
on:
  schedule:
    - cron: '0 2 * * *'  # 2 AM UTC daily

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: ./scripts/backup-railway.sh
        env:
          DATABASE_URL: ${{ secrets.RAILWAY_DATABASE_URL }}
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

### 8.2: Frontend Backup

**Vercel Deployment History**:
- All deployments kept in history
- Easy rollback to any previous deployment
- No separate backup needed

**Content Backup** (Git):
- GitHub is the backup
- All code versioned
- Easy recovery from any commit

### 8.3: Full Recovery Procedure

**If production data is lost**:

1. **Database Recovery** (Railway):
   ```bash
   # Restore from automated backup
   1. Railway Dashboard → PostgreSQL → Backups
   2. Select backup → Restore
   3. Creates new database instance
   4. Verify data restored
   5. Update connection string if needed
   ```

2. **Application Recovery** (Railway):
   ```bash
   # Re-deploy from GitHub
   railway up
   ```

3. **Frontend Recovery** (Vercel):
   ```bash
   # Redeploy previous version
   vercel --prod --force
   ```

---

## Phase 9: Cost Optimization

### 9.1: Vercel Pricing

| Feature | Hobby | Pro | Enterprise |
|---------|-------|-----|-----------|
| Deployments/month | Unlimited | Unlimited | Unlimited |
| Serverless Functions | 100 hours/month | 1000 hours/month | Custom |
| Bandwidth | 100 GB/month | 1000 GB/month | Custom |
| Custom Domains | 1 | Unlimited | Unlimited |
| Team Members | - | 5 | Custom |
| **Monthly Cost** | **Free** | **$20** | **Custom** |

### 9.2: Railway Pricing

| Service | Size | Monthly Cost |
|---------|------|-------------|
| Backend Service | 0.5 CPU, 512 MB | $5-30 |
| PostgreSQL | Shared | $15-50 |
| Redis | Shared | $5-20 |
| Network Egress | 1 GB free, then $0.10/GB | $0-20 |
| **Total** | | **$25-100** |

### 9.3: Cost Saving Tips

1. **Use Railway's Starter Plan**:
   - $5/month baseline
   - Scales with usage
   - Good for small-medium apps

2. **Optimize Database Queries**:
   - Add indexes
   - Use connection pooling
   - Cache frequently accessed data

3. **Reduce Image Size**:
   - Optimize Docker image
   - Use alpine base
   - Remove dev dependencies

4. **Use Vercel's Free Tier**:
   - Includes generous bandwidth
   - 100 GB/month free
   - Perfect for most applications

---

## Deployment Checklist

### Pre-Deployment

- [ ] GitHub account linked to Vercel & Railway
- [ ] Repositories pushed to GitHub
- [ ] Dockerfile in backend ready
- [ ] Environment variables prepared
- [ ] Domain registered
- [ ] DNS records ready
- [ ] SSL certificates ready
- [ ] Sentry account created

### Vercel Frontend

- [ ] Project imported from GitHub
- [ ] Build command configured
- [ ] Environment variables set
- [ ] Custom domain configured
- [ ] DNS records updated
- [ ] Auto-deployment enabled
- [ ] Analytics enabled

### Railway Backend

- [ ] Project created
- [ ] Backend service added
- [ ] PostgreSQL service added
- [ ] Redis service added
- [ ] Environment variables set
- [ ] Migrations run
- [ ] Custom domain configured
- [ ] Health checks verified

### Post-Deployment

- [ ] Frontend loads: https://netawin.com
- [ ] Backend responding: https://api.netawin.com/health
- [ ] Database connected
- [ ] Redis working
- [ ] SSL certificates valid
- [ ] Sentry collecting errors
- [ ] Monitoring dashboards active
- [ ] Backups enabled

---

## Common Issues & Solutions

### Issue: Railway builds fail

**Solution**:
```bash
# Check logs
railway logs --follow

# Verify Dockerfile
docker build -f nw-backend/Dockerfile ./nw-backend

# Check environment variables
railway variables
```

### Issue: Database connection timeout

**Solution**:
```typescript
// Increase connection timeout
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,  // Increase from 2000
});
```

### Issue: Frontend/Backend CORS errors

**Solution**:
```typescript
// Update CORS in backend
app.use(cors({
  origin: ['https://netawin.com', 'https://*.vercel.app'],
  credentials: true
}));
```

### Issue: Vercel redirects to preview instead of production

**Solution**:
```bash
# Use Vercel CLI to deploy to production
vercel --prod
```

---

## Monitoring Dashboard URLs

| Service | Dashboard |
|---------|-----------|
| **Vercel** | https://vercel.com/dashboard |
| **Railway** | https://railway.app/project |
| **Sentry** | https://sentry.io/ |
| **GitHub** | https://github.com/settings/deployments |

---

## Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app)
- [Sentry Setup Guide](https://docs.sentry.io)
- [PostgreSQL Best Practices](https://www.postgresql.org/docs/current/sql-syntax.html)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

---

## Summary

**Vercel + Railway provides**:
- ✅ Simpler deployment process
- ✅ Lower costs ($25-100 vs $580-1,200)
- ✅ Automatic scaling
- ✅ Built-in monitoring & logging
- ✅ Free SSL certificates
- ✅ Global edge network (Vercel)
- ✅ One-click rollbacks
- ✅ Minimal DevOps required
- ✅ Perfect for teams without dedicated DevOps

**Best for**:
- Startups
- Small teams
- MVP/prototype phase
- Projects under 1M requests/month

**Consider AWS instead if**:
- Need advanced customization
- Enterprise requirements
- Complex multi-region setup
- Specific compliance needs

