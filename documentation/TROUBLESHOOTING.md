# NetaWin Troubleshooting Guide

Quick-reference for common issues during development, staging, and production.

---

## Startup Issues

### Backend fails to start with "Invalid environment variables"

**Symptom:** Server crashes immediately with `❌ Invalid environment variables: { DATABASE_URL: [...] }`

**Cause:** A required env var is missing or malformed.

**Fix:**
```bash
# Check which vars are missing
cat .env | grep "DATABASE_URL\|SUPABASE_URL\|JWT_SECRET\|UPSTASH"

# Verify the DATABASE_URL format
node -e "console.log(new URL(process.env.DATABASE_URL))"
```

Ensure:
- `DATABASE_URL` is a valid `postgresql://` URL
- `JWT_SECRET` and `JWT_REFRESH_SECRET` are at least 32 characters
- `SUPABASE_URL` is a valid HTTPS URL (e.g., `https://xyz.supabase.co`)
- `UPSTASH_REDIS_REST_URL` is a valid HTTPS URL

---

### "Cannot find module 'dist/server.js'"

**Cause:** Production build hasn't been run.

**Fix:**
```bash
cd nw-backend
npm run build
node dist/server.js
```

---

### Port already in use

**Symptom:** `Error: listen EADDRINUSE :::3001`

**Fix:**
```bash
# Find and kill the process using port 3001
npx kill-port 3001

# Or change PORT in .env
PORT=3002
```

---

## Database Issues

### Prisma migration fails

**Symptom:** `npx prisma migrate deploy` fails with "relation already exists"

**Cause:** Migration was partially applied or the database is in an inconsistent state.

**Fix:**
```bash
# Check migration status
npx prisma migrate status

# If a migration is marked as failed:
npx prisma migrate resolve --applied MIGRATION_NAME   # mark as applied
# OR
npx prisma migrate resolve --rolled-back MIGRATION_NAME  # mark as rolled back

# Then re-run deploy
npx prisma migrate deploy
```

---

### "Can't reach database server"

**Symptom:** `PrismaClientInitializationError: Can't reach database server at HOST:5432`

**Cause:** Wrong connection string or database is not accepting connections.

**Fix:**
1. Verify `DATABASE_URL` is correct in `.env`
2. If using Supabase: use the **Transaction mode** URL (port 6543) for `DATABASE_URL` and **Session mode** URL (port 5432) for `DIRECT_URL`
3. Check Supabase dashboard → Project Settings → Database → Connection Pooling
4. Ensure IP allowlist includes your server IP (Supabase: not required by default)

---

### RLS policy blocking queries

**Symptom:** Queries return empty results or `42501: permission denied` errors for authenticated users.

**Cause:** Row Level Security policy is not finding the expected `app.current_candidate_id` session variable.

**Fix:**
1. Verify that `npm run db:rls` completed successfully
2. Check the tenancy middleware is applied to the route:
   ```typescript
   // Route should use: router.use(tenantMiddleware)
   ```
3. Verify the JWT payload contains `candidateId`
4. Test directly in Supabase SQL editor:
   ```sql
   SET LOCAL app.current_candidate_id = 'YOUR_CANDIDATE_ID';
   SELECT * FROM "Voter" LIMIT 5;
   ```

---

### Prisma client out of sync

**Symptom:** `The table 'public.Campaign' does not exist in the current database.`

**Cause:** Prisma client was not regenerated after schema changes.

**Fix:**
```bash
cd nw-backend
npx prisma generate
npm run build
```

---

## Redis / Cache Issues

### Upstash connection fails

**Symptom:** `TypeError: fetch failed` or `Error: Redis connection refused`

**Cause:** `UPSTASH_REDIS_REST_URL` or `UPSTASH_REDIS_REST_TOKEN` is wrong.

**Fix:**
```bash
# Test connectivity
curl -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN" \
  "$UPSTASH_REDIS_REST_URL/ping"
# Expected: "+PONG"
```

Check the Upstash dashboard for the correct REST URL and token.

---

### Analytics data appears stale

**Symptom:** Analytics numbers don't reflect recent changes.

**Cause:** Redis cache is serving a cached response. TTL is 5 minutes (MEDIUM) or 1 hour (LONG) for stable data.

**Fix:**
```bash
# Flush all analytics cache keys (development only)
redis-cli -u $REDIS_URL --scan --pattern "analytics:*" | xargs redis-cli -u $REDIS_URL DEL

# Or for Upstash via REST:
curl -X POST "$UPSTASH_REDIS_REST_URL/flushdb" \
  -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
```

> Do not flush all keys in production — target specific patterns.

---

### BullMQ jobs stuck in "waiting"

**Symptom:** Publishing jobs are created but never processed. Status stays `SCHEDULED`.

**Cause:** `REDIS_URL` (standard Redis URL) is not set. BullMQ requires a standard TCP Redis connection, not the Upstash REST API.

**Fix:** Set `REDIS_URL=redis://default:PASS@HOST:6379` in `.env`. If using Upstash, use the **TLS** connection URL from the Upstash dashboard (not the REST URL).

---

## Authentication Issues

### JWT signature validation fails

**Symptom:** `401 Unauthorized — invalid signature` after deploying.

**Cause:** `JWT_SECRET` changed between deployments, invalidating all existing tokens.

**Fix:**
- In production: do not rotate secrets without a migration plan. All users will be logged out.
- For planned rotation: add a `JWT_SECRET_LEGACY` env var and validate against both secrets during a transition window.

---

### Refresh token returns 401

**Symptom:** Users are logged out immediately despite active sessions.

**Cause:** Refresh token has expired (default 7 days) or `JWT_REFRESH_SECRET` was rotated.

**Fix:**
```bash
# Verify token expiry settings
echo $JWT_REFRESH_EXPIRES_IN   # Should be "7d" or similar
echo $JWT_EXPIRES_IN           # Should be "15m"
```

---

### CORS errors in browser

**Symptom:** `Access-Control-Allow-Origin` header is missing or wrong.

**Cause:** `CORS_ORIGINS` env var doesn't include the frontend origin.

**Fix:**
```bash
# Backend .env
CORS_ORIGINS=https://app.netawin.in,https://staging.netawin.in
```

For local development: `CORS_ORIGINS=http://localhost:5173`

---

### Login works but API calls return 403

**Symptom:** User is authenticated but can't access resources.

**Cause:** User's `role` or `candidateId` is missing/wrong in the JWT payload. Can also be RLS blocking the query.

**Fix:**
1. Decode the JWT at [jwt.io](https://jwt.io) and check the payload
2. Verify `candidateId` is non-null in the `User` record
3. Check the user's role against the route's allowed roles

---

## Frontend Build Issues

### Vite build fails with "Cannot find module @/..."

**Cause:** Path alias `@` is not configured or `tsconfig.json` paths are missing.

**Fix:**
```typescript
// vite.config.ts should have:
resolve: {
  alias: { '@': resolve(__dirname, 'src') },
},
```

---

### "process is not defined" in browser

**Cause:** Node.js-specific code (using `process.env`) leaked into frontend code.

**Fix:** Use `import.meta.env` instead of `process.env` for all frontend environment access:
```typescript
// ❌ Wrong
const url = process.env.VITE_API_BASE_URL;

// ✅ Correct
const url = import.meta.env.VITE_API_BASE_URL;
```

---

### TypeScript errors in test files after adding vitest globals

**Symptom:** `Cannot find name 'vi'` or `Cannot find name 'describe'`

**Fix:** Add to the top of `test-setup.ts`:
```typescript
/// <reference types="vitest/globals" />
```

Or add to `tsconfig.json`:
```json
{ "compilerOptions": { "types": ["vitest/globals"] } }
```

---

## Performance Issues

### Analytics queries are slow

**Symptom:** `/api/v1/analytics/overview` takes > 2 seconds.

**Cause:** Cache miss (first request after server restart or cache expiry).

**Diagnosis:**
```bash
# Check if Redis is working
curl https://api.netawin.in/health/detailed
# Look for "redis": {"status": "ok"}

# Check cache hit rate in Upstash dashboard
```

**Fix:** If Redis is down, the queries fall back to the database. Restore Redis connectivity. If queries are slow even with Redis, check for missing database indexes via:
```sql
EXPLAIN ANALYZE SELECT * FROM "Voter" WHERE "candidateId" = 'uuid' AND "deletedAt" IS NULL;
```

---

### Frontend bundle is too large

**Symptom:** Initial page load is slow. Bundle size > 2 MB.

**Diagnosis:**
```bash
cd nw-frontend
npm run build
npx vite-bundle-visualizer
```

**Fix:**
- Ensure all page components are lazy-loaded (check `router/index.tsx`)
- Check for accidentally importing the entire lodash or similar large libraries
- Use `import type` for type-only imports

---

### Memory leak — Node.js heap growing

**Symptom:** `process_heap_bytes` metric climbs and does not stabilize.

**Common causes:**
1. Event listeners added in request handlers without cleanup
2. BullMQ workers accumulating completed jobs without cleanup

**Fix for BullMQ cleanup:**
```typescript
// In worker config, enable auto-cleanup:
new Worker('queue', handler, {
  connection: redisConnection,
  removeOnComplete: { count: 100 },  // keep last 100 completed jobs
  removeOnFail: { count: 500 },
});
```

---

## Security Issues

### `/metrics` endpoint is publicly accessible

**Symptom:** `GET /metrics` returns Prometheus data without authentication.

**Fix:**
```bash
# Set PROMETHEUS_BEARER_TOKEN in .env (min 16 chars)
PROMETHEUS_BEARER_TOKEN=$(node -e "console.log(require('crypto').randomBytes(16).toString('hex'))")
```

---

### Rate limiter not triggering

**Symptom:** More than 100 requests per 15 minutes are accepted from the same IP.

**Cause:** `app.set('trust proxy', 1)` may not be set correctly, causing the wrong IP to be used for rate limiting.

**Fix:** Ensure `app.set('trust proxy', 1)` is set in `app.ts` (already done). If behind multiple proxies, adjust the trust level.

---

## Email / SMS Issues

### Emails not sending

**Symptom:** No error thrown, but users don't receive emails.

**Diagnosis:**
```bash
# Check SMTP configuration
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});
transporter.verify(console.log);
"
```

**Fix:**
- Verify SMTP credentials in `.env`
- Check if the email provider has IP allowlisting (whitelist your server IP)
- Check spam folder for test emails

---

### Twilio SMS fails with 21608

**Symptom:** SMS sends fail with error code 21608.

**Cause:** The destination phone number is not on the Twilio trial account's verified list.

**Fix:** Add the destination number to Twilio's verified caller IDs during development. In production, purchase a Twilio phone number with messaging capabilities.

---

## Monitoring & Logging

### No logs appearing in production

**Cause:** `LOG_LEVEL` is set too high, or logs are going to stdout but not captured.

**Fix:**
```bash
# .env
LOG_LEVEL=info  # or 'debug' for verbose output
```

Railway and Render capture `stdout` automatically. Check the platform's log viewer.

---

### Sentry not receiving errors

**Fix:**
1. Verify `SENTRY_DSN` is set (backend) and `VITE_SENTRY_DSN` (frontend)
2. Test with a deliberate error in a non-critical path
3. Check Sentry dashboard → Issues → filter by `environment:production`
4. Ensure Sentry project's DSN matches the environment

---

## Getting Help

1. Check this guide and the [documentation folder](.)
2. Search existing GitHub issues
3. Check Supabase status at [status.supabase.com](https://status.supabase.com)
4. Check Upstash status at [status.upstash.com](https://status.upstash.com)
5. For critical production incidents: check `/health/detailed` first to identify which service is degraded
