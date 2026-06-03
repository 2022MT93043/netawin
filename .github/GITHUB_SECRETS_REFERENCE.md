# GitHub Secrets Configuration Reference

This document lists all GitHub Secrets required for the NetaWin CI/CD pipeline to function correctly.

## Overview

GitHub Secrets are encrypted environment variables available only to GitHub Actions workflows. They are:
- ✅ Encrypted in transit and at rest
- ✅ Masked in logs and UI
- ✅ Available only to GitHub Actions workflows
- ✅ Per-repository or organization-level

## Setup Instructions

1. Go to your GitHub repository
2. Click **Settings** (top menu)
3. In left sidebar, click **Secrets and variables** → **Actions**
4. Click **New repository secret** for each secret below

---

## Required Secrets by Workflow

### 1. Backend CI/CD (`.github/workflows/backend.yml`)

#### `RAILWAY_TOKEN` ⭐ REQUIRED

**Purpose**: Deploy backend to Railway  
**When**: On push to `main` branch (production deployment)  
**Where to find**:
1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Click your project
3. Settings → Tokens
4. Copy the API token

**Format**: Long alphanumeric string (e.g., `railway_...`)

---

### 2. Frontend CI/CD (`.github/workflows/frontend.yml`)

#### `VERCEL_TOKEN` ⭐ REQUIRED

**Purpose**: Deploy frontend to Vercel  
**When**: On push to `main` branch (production deployment)  
**Where to find**:
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click your profile → Settings
3. Tokens
4. Create new token (recommended: name it `github-netawin`)
5. Copy the token

**Format**: Long alphanumeric string (e.g., `VercelTokenv1_...`)

#### `VERCEL_ORG_ID` ⭐ REQUIRED

**Purpose**: Identify your Vercel organization  
**When**: During Vercel deployment  
**Where to find**:
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Settings → General
3. Copy "Organization ID"

**Format**: 20-character alphanumeric string

#### `VERCEL_PROJECT_ID` ⭐ REQUIRED

**Purpose**: Identify your NetaWin project in Vercel  
**When**: During Vercel deployment  
**Where to find**:
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select NetaWin project
3. Settings → General
4. Copy "Project ID"

**Format**: 20-character alphanumeric string

#### `LHCI_GITHUB_APP_TOKEN` (Optional)

**Purpose**: Upload Lighthouse CI results to GitHub  
**When**: Lighthouse performance test runs  
**Where to find**:
1. Go to [Lighthouse CI Dashboard](https://github.com/apps/lighthouse-ci)
2. Connect the app to your repository
3. The token is auto-generated

**Format**: Long alphanumeric string

---

### 3. Security Scanning (`.github/workflows/security.yml`)

#### `SONAR_TOKEN` (Optional)

**Purpose**: Upload code quality analysis to SonarQube  
**When**: Security scanning runs (weekly or on PR)  
**Where to find**:
1. Go to your SonarQube instance
2. Click your profile → Security
3. Generate new token
4. Copy the token

**Format**: Long alphanumeric string

#### `SONAR_HOST_URL` (Optional)

**Purpose**: SonarQube instance URL  
**When**: Security scanning runs  
**Format**: URL (e.g., `https://sonarqube.example.com`)

---

## Auto-Provided Secrets

The following secrets are **automatically provided** by GitHub and don't need to be manually created:

### `GITHUB_TOKEN` ✅ AUTO-PROVIDED

**Purpose**: GitHub Actions authentication  
**Available**: All workflows automatically  
**Used in**:
- Uploading SBOM to dependency submission API
- Gitleaks scanning
- Any GitHub API calls

No configuration needed — it's injected automatically!

---

## Workflow Execution Summary

### On Pull Request to `main`

**Triggered**: `backend.yml`, `frontend.yml`, `security.yml`

**Jobs**:
1. ✅ Backend: Install → TypeScript check → Tests
2. ✅ Frontend: Install → TypeScript check → Tests
3. ✅ Lighthouse: Build → Performance audit (≥90)
4. ✅ Security: npm audit, dependency scan, secret scan, code quality

**Requirements**:
- No secrets required for PR (deploy jobs skipped)
- PRs blocked if:
  - TypeScript compilation fails
  - Tests fail
  - Lighthouse performance < 90
  - npm audit finds high/critical vulnerabilities

### On Push to `main`

**Triggered**: `backend.yml`, `frontend.yml`, `security.yml`

**Jobs**:
1. All PR checks run first (see above)
2. ✅ Backend deploy to Railway (needs `RAILWAY_TOKEN`)
3. ✅ Frontend deploy to Vercel (needs `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`)
4. ✅ Security scanning (no secrets required)

**Requirements**:
- All PR checks must pass
- Secrets must be configured for deployments to proceed

### On Schedule (Weekly)

**Triggered**: `security.yml` (Sundays at midnight)

**Jobs**:
- ✅ Dependency scan
- ✅ Secret scanning
- ✅ Code quality checks
- ✅ Container vulnerability scanning

**Requirements**:
- No secrets required

---

## Dependabot Configuration

**File**: `.github/dependabot.yml`

**What it does**:
- Weekly dependency updates for `nw-backend/` and `nw-frontend/`
- Automatic PR creation for security updates
- Groups related dependencies (Prisma, React, etc.)

**No secrets required** — uses auto-provided `GITHUB_TOKEN`

**Schedule**: Monday 6:00 AM IST (Asia/Kolkata)

---

## Quick Setup Checklist

- [ ] **RAILWAY_TOKEN** — Set for backend deployments
- [ ] **VERCEL_TOKEN** — Set for frontend deployments
- [ ] **VERCEL_ORG_ID** — Set for frontend deployments
- [ ] **VERCEL_PROJECT_ID** — Set for frontend deployments
- [ ] Test PR workflow runs successfully
- [ ] Test main branch deployment after PR merge
- [ ] Monitor GitHub Actions for successful execution

---

## Troubleshooting

### "Deploy to Railway" fails with "invalid token"

**Solution**: Verify `RAILWAY_TOKEN` is correct and has API access. Regenerate if needed.

### "Deploy to Vercel" fails with "Authentication failed"

**Solution**: Check that `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` are all set correctly.

### "Lighthouse CI" fails to upload

**Solution**: This is optional — the workflow will continue even if upload fails. Set `LHCI_GITHUB_APP_TOKEN` if you want result uploads.

### "npm audit" fails in PR

**Solution**: PR is blocked intentionally. Fix vulnerabilities:
```bash
cd nw-backend  # or nw-frontend
npm audit fix
npm audit fix --force  # Only if needed
```

### TypeScript compilation fails

**Solution**: Fix TypeScript errors before merging to main:
```bash
cd nw-backend  # or nw-frontend
npm run typecheck
```

### Tests fail in CI

**Solution**: Run tests locally to debug:
```bash
cd nw-backend  # or nw-frontend
npm test
```

---

## Environment Variables in Workflows

### Backend Test Environment Variables

Automatically set by `.github/workflows/backend.yml` for tests:

```
NODE_ENV=test
DATABASE_URL=postgresql://test_user:test_password@localhost:5432/netawin_test
REDIS_URL=redis://localhost:6379
JWT_SECRET=ci-test-secret-minimum-32-characters-long
JWT_REFRESH_SECRET=ci-test-refresh-minimum-32-characters-long
```

These are **test-only** and don't use production values.

### Frontend Build Environment Variables

Set by `.github/workflows/frontend.yml` for production build:

```
VITE_API_BASE_URL=https://api.netawin.com/api/v1
VITE_APP_ENV=production
```

Other frontend env vars come from `.env.production` or Vercel dashboard.

---

## Additional Resources

- [GitHub Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Railway Deployment Guide](../PRODUCTION_DEPLOYMENT_GUIDE.md#railway)
- [Vercel Deployment Guide](../PRODUCTION_DEPLOYMENT_GUIDE.md#vercel)
- [Security Scanning Guide](../documentation/TESTING.md#security-scanning)
- [Lighthouse CI Documentation](https://github.com/GoogleChrome/lighthouse-ci)
