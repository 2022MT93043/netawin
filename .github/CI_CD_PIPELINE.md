# CI/CD Pipeline Documentation

## Overview

NetaWin uses **GitHub Actions** for automated testing, security scanning, and deployment. This document explains the complete CI/CD workflow.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  GitHub Repository (main branch)            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  On Push / Pull Request to main                       │   │
│  │                                                       │   │
│  │  ├─ backend.yml (backend CI/CD)                      │   │
│  │  │  ├─ Test Job (TypeScript, Tests)                 │   │
│  │  │  └─ Deploy Job → Railway (production)            │   │
│  │  │                                                   │   │
│  │  ├─ frontend.yml (frontend CI/CD)                    │   │
│  │  │  ├─ Test Job (TypeScript, Vitest)               │   │
│  │  │  ├─ Lighthouse Job → Performance Audit          │   │
│  │  │  └─ Deploy Job → Vercel (production)            │   │
│  │  │                                                   │   │
│  │  └─ security.yml (security scanning)                │   │
│  │     ├─ Dependency Audit (npm audit)                 │   │
│  │     ├─ Secret Scanning (Gitleaks)                   │   │
│  │     ├─ Code Quality (ESLint, OWASP)                 │   │
│  │     └─ Container Scanning (Trivy)                   │   │
│  │                                                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Automated: Weekly (Sundays at midnight)             │   │
│  │  security.yml → Dependency scanning                  │   │
│  │  dependabot.yml → Auto-update dependencies           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘

                                │
                        ┌───────┴────────┐
                        ▼                ▼
                   ┌─────────┐      ┌─────────┐
                   │ Railway │      │ Vercel  │
                   │ Backend │      │Frontend │
                   └────┬────┘      └────┬────┘
                        │                │
                        └────────┬───────┘
                                 ▼
                        ┌──────────────────┐
                        │ Production Stack │
                        │ - API (Railway)  │
                        │ - Web (Vercel)   │
                        │ - DB (Supabase)  │
                        │ - Cache (Upstash)│
                        └──────────────────┘
```

---

## Workflows Explained

### 1. Backend CI/CD (`backend.yml`)

**Triggered**: 
- Push to `main` branch
- Pull request to `main`
- Changes in `nw-backend/**` or `.github/workflows/backend.yml`

**Jobs**:

#### A. Test Job (Always Runs)

```yaml
name: TypeScript + Tests
runs-on: ubuntu-latest
```

**Steps**:
1. ✅ Checkout code
2. ✅ Setup Node.js 20
3. ✅ Install dependencies (`npm ci`)
4. ✅ TypeScript compilation check (`npx tsc --noEmit`)
5. ✅ Run database migrations (`npx prisma migrate deploy`)
6. ✅ Run tests (`npm test`)

**Services**:
- 🐘 PostgreSQL 15 (test database)
- 🔴 Redis 7 (test cache)

**Test Environment Variables**:
```
NODE_ENV=test
DATABASE_URL=postgresql://test_user:test_password@localhost:5432/netawin_test
REDIS_URL=redis://localhost:6379
JWT_SECRET=ci-test-secret-minimum-32-characters-long
JWT_REFRESH_SECRET=ci-test-refresh-minimum-32-characters-long
```

**Failure Conditions**:
- ❌ TypeScript errors
- ❌ Test failures
- ❌ Database migration failures

#### B. Deploy Job (Production Only)

```yaml
name: Deploy to Railway
if: github.ref == 'refs/heads/main' && github.event_name == 'push'
```

**When**: Only on successful `main` push (NOT on PR)

**Steps**:
1. ✅ Checkout code
2. ✅ Install Railway CLI
3. ✅ Deploy to Railway (`railway up --service api`)

**Secrets Required**:
- `RAILWAY_TOKEN` ⭐

**Failure Conditions**:
- ❌ Test job failed (deploy skipped)
- ❌ `RAILWAY_TOKEN` not configured
- ❌ Railway deployment command fails

---

### 2. Frontend CI/CD (`frontend.yml`)

**Triggered**: 
- Push to `main` branch
- Pull request to `main`
- Changes in `nw-frontend/**` or `.github/workflows/frontend.yml`

**Jobs**:

#### A. Test Job (Always Runs)

```yaml
name: TypeScript + Vitest
runs-on: ubuntu-latest
```

**Steps**:
1. ✅ Checkout code
2. ✅ Setup Node.js 20
3. ✅ Install dependencies (`npm ci`)
4. ✅ TypeScript check (`npx tsc --noEmit -p tsconfig.app.json`)
5. ✅ Run Vitest (`npm test -- --run`)

**Environment**:
```
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

**Failure Conditions**:
- ❌ TypeScript errors
- ❌ Test failures

#### B. Lighthouse Job (Performance Audit)

```yaml
name: Lighthouse CI (performance ≥ 90)
needs: test
runs-on: ubuntu-latest
```

**Runs After**: Test job passes

**Steps**:
1. ✅ Checkout code
2. ✅ Setup Node.js 20
3. ✅ Install dependencies
4. ✅ Build production bundle (`npm run build`)
5. ✅ Install Lighthouse CI
6. ✅ Generate `.lighthouserc.json` config
7. ✅ Run Lighthouse audit (`lhci autorun`)

**Build Environment**:
```
VITE_API_BASE_URL=https://api.netawin.com/api/v1
VITE_APP_ENV=production
```

**Lighthouse Assertions**:
- 🔴 Performance ≥ 90 (required)
- 🟡 Accessibility ≥ 80 (warning)
- 🟡 Best Practices ≥ 80 (warning)

**Failure Conditions**:
- ❌ Performance score < 90 (blocks PR/deployment)
- ⚠️  Other scores < threshold (warning only)

#### C. Deploy Job (Production Only)

```yaml
name: Deploy to Vercel
needs: test
if: github.ref == 'refs/heads/main' && github.event_name == 'push'
```

**When**: Only on successful `main` push (NOT on PR)

**Steps**:
1. ✅ Checkout code
2. ✅ Setup Node.js 20
3. ✅ Install Vercel CLI
4. ✅ Deploy to Vercel production

**Secrets Required**:
- `VERCEL_TOKEN` ⭐
- `VERCEL_ORG_ID` ⭐
- `VERCEL_PROJECT_ID` ⭐

**Failure Conditions**:
- ❌ Test job failed (deploy skipped)
- ❌ Any secret not configured
- ❌ Vercel deployment fails

---

### 3. Security Scanning (`security.yml`)

**Triggered**:
- Push to `main` or `develop`
- Pull request to `main` or `develop`
- Weekly schedule (Sundays at midnight UTC)

**Jobs**:

#### A. Dependency Security Scan

```yaml
name: Dependency Security Scan
runs-on: ubuntu-latest
```

**Steps**:
1. ✅ Install backend dependencies
2. ✅ Install frontend dependencies
3. ✅ Run `npm audit --audit-level=high` on backend
4. ✅ Run `npm audit --audit-level=high` on frontend
5. ✅ Upload SBOM to GitHub dependency submission API

**Failure Conditions**:
- ❌ High or Critical vulnerabilities found
- ❌ Blocks PR if on pull request

#### B. Secret Scanning

```yaml
name: Secret Scanning
runs-on: ubuntu-latest
```

**Tool**: Gitleaks

**Detects**: 
- AWS keys, GitHub tokens, database passwords, API keys
- Prevents accidental secret commits

**Failure Conditions**:
- ❌ Secrets found in code

#### C. Code Quality & SAST

```yaml
name: Code Quality & SAST
runs-on: ubuntu-latest
```

**Tools**:
- ESLint security plugin
- OWASP Dependency Check
- SonarQube (optional)

**Detects**:
- Security vulnerabilities in code
- Code quality issues
- Dependency vulnerabilities

#### D. Container Scanning

```yaml
name: Container Image Scanning
if: github.event_name == 'push' && github.ref == 'refs/heads/main'
```

**Runs On**: Only `main` push (not PR)

**Tool**: Trivy

**Scans**:
- `nw-backend:scan` Docker image
- `nw-frontend:scan` Docker image

**Detects**:
- OS package vulnerabilities
- Base image issues
- Container misconfigurations

---

### 4. Dependency Updates (`dependabot.yml`)

**Automated**: No workflow file (GitHub-managed)

**Schedule**: Weekly, Monday 6:00 AM IST (Asia/Kolkata)

**What it does**:
- Scans `nw-backend/package.json` and `nw-frontend/package.json`
- Creates PRs for available updates
- Groups related dependencies (Prisma, React, etc.)

**Dependency Groups**:
- `dev-dependencies`: Development-only packages
- `prisma`: Prisma ORM related
- `react-ecosystem`: React, React Router, etc.
- `github-actions`: GitHub Actions versions

**Limits**: Max 10 open PRs per ecosystem

---

## Workflow Execution Flows

### Scenario 1: Developer Opens a Pull Request

```
Push to feature branch → PR to main

↓

backend.yml triggered:
├─ Test job: TypeScript ✅ → Tests ✅
└─ Deploy job: SKIPPED (not on main)

frontend.yml triggered:
├─ Test job: TypeScript ✅ → Tests ✅
├─ Lighthouse job: Build ✅ → Audit ✅ (≥90)
└─ Deploy job: SKIPPED (not on main)

security.yml triggered:
├─ Dependency scan: npm audit ✅
├─ Secret scan: No secrets ✅
├─ Code quality: ESLint ✅
└─ Container scan: SKIPPED (not on main)

Result: ✅ All checks pass → Ready to merge
```

### Scenario 2: PR Merge to Main

```
Merge PR to main

↓

backend.yml triggered:
├─ Test job: TypeScript ✅ → Tests ✅
└─ Deploy job: ✅ Deploy to Railway
   └─ Railway API live at https://api.netawin.com ✅

frontend.yml triggered:
├─ Test job: TypeScript ✅ → Tests ✅
├─ Lighthouse job: Build ✅ → Audit ✅ (≥90)
└─ Deploy job: ✅ Deploy to Vercel
   └─ Vercel frontend live at https://app.netawin.com ✅

security.yml triggered:
├─ Dependency scan: npm audit ✅
├─ Secret scan: No secrets ✅
├─ Code quality: ESLint ✅
└─ Container scan: ✅ Trivy scan complete

Result: ✅ Full deployment to production
```

### Scenario 3: Dependency Update (Dependabot)

```
Weekly Monday 6:00 AM IST

↓

Dependabot creates PR with updates:
├─ Backend: @prisma/client 5.23.0 → 5.24.0
├─ Frontend: react 18.2.0 → 18.3.0
└─ GitHub Actions: actions/checkout@v4 → v4.1.0

↓

backend.yml + frontend.yml + security.yml triggered:

├─ Backend test: ✅ (if vulnerable dep not updated)
├─ Frontend test: ✅ (if vulnerable dep not updated)
├─ npm audit: ⚠️  (if CVE found)
└─ Gitleaks: ✅ (no secrets)

Result: Dependabot auto-merges if all checks pass
        Maintainer reviews if audit fails
```

### Scenario 4: Weekly Security Audit

```
Every Sunday 00:00 UTC

↓

security.yml triggered (scheduled):
├─ Dependency scan (npm audit)
├─ Secret scanning (Gitleaks)
├─ Code quality (ESLint, OWASP)
└─ Container scanning (Trivy)

Result: Report generated, maintainers notified if issues found
```

---

## Key Features

### ✅ Fail-Fast Testing

Tests run in parallel where possible:
- Backend tests: 1-2 minutes
- Frontend tests: 2-3 minutes
- Lighthouse audit: 3-5 minutes

### ✅ Protected Main Branch

Requires all checks to pass before merging:
- ❌ TypeScript errors → PR blocked
- ❌ Test failures → PR blocked
- ❌ Performance < 90 → PR blocked
- ❌ Security vulnerabilities (high/critical) → PR blocked

### ✅ Automatic Deployment

On successful `main` merge:
- 🚀 Backend: Railway deployment (5-10 min)
- 🚀 Frontend: Vercel deployment (2-5 min)
- 🎯 Automatic DNS update
- 🔐 SSL certificates auto-renewed

### ✅ Automatic Rollback

If deployment fails:
- Manual: `railway rollback` or Vercel dashboard
- Automatic (if recovery logic implemented): Previous version restored

### ✅ Monitoring & Alerts

Workflows integrate with:
- 📊 GitHub Status checks
- 📧 Email notifications (GitHub)
- 🔔 Slack notifications (optional, can be added)
- 📈 Sentry error tracking (from deployed apps)

---

## File Structure

```
.github/
├── workflows/
│   ├── backend.yml              # Backend CI/CD (TypeScript, Tests, Deploy)
│   ├── frontend.yml             # Frontend CI/CD (TypeScript, Tests, Lighthouse, Deploy)
│   ├── security.yml             # Security scanning (audits, secrets, SAST)
│   ├── ci.yml                   # Legacy CI (may be removed)
│   ├── build-staging.yml        # Staging build (optional)
│   └── deploy-production.yml    # Production deploy (alternative)
├── dependabot.yml               # Automated dependency updates
└── GITHUB_SECRETS_REFERENCE.md  # Secrets configuration guide
```

---

## Troubleshooting

### Build Fails with "TypeScript compilation error"

**Solution**:
```bash
cd nw-backend  # or nw-frontend
npm run typecheck
# Fix errors and commit
```

### Build Fails with "npm audit high vulnerabilities"

**Solution**:
```bash
cd nw-backend  # or nw-frontend
npm audit
npm audit fix  # Auto-fix where possible
npm audit fix --force  # Force fix (may break code)
npm test  # Verify nothing broke
```

### Lighthouse performance score too low

**Causes**: 
- Large JavaScript bundle
- Unoptimized images
- Slow API responses
- Third-party script blocking

**Solution**:
```bash
npm run build
npm install -g @lhci/cli serve
lhci autorun  # Run locally to debug
```

### Deployment fails with "RAILWAY_TOKEN invalid"

**Solution**:
1. Go to GitHub Settings → Secrets → Actions
2. Delete `RAILWAY_TOKEN`
3. Go to Railway Dashboard → Settings → Tokens
4. Create new token
5. Add as new secret `RAILWAY_TOKEN`

### "Container scan" fails with Trivy vulnerabilities

**Solution**:
- Update base image in `Dockerfile`
- Or add vulnerability exceptions (if acceptable risk)
- Or patch vulnerable package in source code

---

## Performance Metrics

Typical execution times:

| Job | Time | Dependencies |
|-----|------|--------------|
| Backend Test | 2-3 min | Sequential (checkout→setup→install→tsc→prisma→test) |
| Frontend Test | 2-3 min | Sequential |
| Lighthouse | 5-8 min | After frontend test (build+audit) |
| Backend Deploy | 5-10 min | After backend test passes |
| Frontend Deploy | 3-5 min | After frontend test passes |
| Security Audit | 3-5 min | Parallel (audit+secret+quality+container) |
| **Total (PR)** | **~10 min** | Both test jobs run in parallel |
| **Total (Main)** | **~15 min** | Tests + Lighthouse + Deploy (both) + Security |

---

## Next Steps

1. ✅ Configure GitHub Secrets (see [GITHUB_SECRETS_REFERENCE.md](.github/GITHUB_SECRETS_REFERENCE.md))
2. ✅ Test PR workflow with a dummy change
3. ✅ Monitor first deployment to production
4. ✅ Set up Slack notifications (optional)
5. ✅ Enable branch protection rules in GitHub Settings

---

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Railway Deployment](../PRODUCTION_DEPLOYMENT_GUIDE.md#railway)
- [Vercel Deployment](../PRODUCTION_DEPLOYMENT_GUIDE.md#vercel)
- [Security Scanning](../documentation/TESTING.md#security-scanning)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
