# CI/CD Pipeline Documentation

## Overview

This document describes the complete CI/CD pipeline for NetaWin, implemented with GitHub Actions. The pipeline automates testing, building, deploying, and monitoring of the application across development, staging, and production environments.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    GitHub Actions CI/CD                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  PR/Push (develop/main)                                     │
│         ↓                                                    │
│  ┌──────────────────┐                                       │
│  │  CI Workflow     │  Lint → Test → Build → Coverage       │
│  │  (ci.yml)        │  ✓ ESLint, Prettier                   │
│  │                  │  ✓ Unit & Integration Tests           │
│  │                  │  ✓ 80%+ Coverage Required             │
│  └──────────────────┘                                       │
│         ↓                                                    │
│  ┌──────────────────────────────────────┐                   │
│  │  Merge to Main                       │                   │
│  └──────────────────────────────────────┘                   │
│         ↓                                                    │
│  ┌──────────────────┐                                       │
│  │  Build & Staging │  Build Docker → Integration → Deploy  │
│  │  (build-staging) │  ✓ Push to Registry                   │
│  │                  │  ✓ Smoke Tests                        │
│  │                  │  ✓ Deploy to Staging                  │
│  └──────────────────┘                                       │
│         ↓                                                    │
│  ┌──────────────────────────────────────┐                   │
│  │  Manual Trigger: Deploy to Prod      │                   │
│  └──────────────────────────────────────┘                   │
│         ↓                                                    │
│  ┌──────────────────┐                                       │
│  │  Production      │  Backup → Deploy → Health Checks      │
│  │  (deploy-prod)   │  ✓ Rollback on Failure               │
│  │                  │  ✓ Post-Deploy Validation            │
│  └──────────────────┘                                       │
│         ↓                                                    │
│  ┌──────────────────┐                                       │
│  │  Security Scan   │  Dependencies → Secrets → Container    │
│  │  (security.yml)  │  ✓ SAST, DAST, License Check         │
│  └──────────────────┘                                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Workflows

### 1. CI Workflow (`ci.yml`)

**Trigger**: On push to `develop` or `main`, or on pull requests

**Jobs**:
- **Backend Lint** - ESLint, Prettier, TypeScript checks
- **Backend Test** - Unit & integration tests with coverage
- **Backend Build** - TypeScript compilation verification
- **Frontend Lint** - ESLint, Prettier, TypeScript checks
- **Frontend Test** - Component tests with coverage
- **Frontend Build** - Vite build verification

**Coverage Requirements**:
- Minimum 80% code coverage (statements, branches, functions, lines)
- Coverage reports uploaded to Codecov
- PR comments with coverage summary

**Success Criteria**:
- ✅ All linting passes
- ✅ All tests pass
- ✅ 80%+ coverage
- ✅ Build succeeds
- ✅ No TypeScript errors

```yaml
# Runs on every push to develop/main and all PRs
on:
  push:
    branches: [develop, main]
  pull_request:
    branches: [develop, main]
```

---

### 2. Build & Staging Workflow (`build-staging.yml`)

**Trigger**: On merge to `main` (automatic) or manual workflow dispatch

**Jobs**:
- **Build Backend Image** - Multi-stage Docker build + push to registry
- **Build Frontend Image** - Vite build + Nginx image + push
- **Integration Tests** - Full API testing with database
- **Deploy to Staging** - Deploy images to staging environment
- **Smoke Tests** - Health checks and basic endpoint tests

**Environment Variables**:
- `VITE_API_BASE_URL` - Backend API URL
- `VITE_APP_ENV` - Application environment
- `VITE_SENTRY_DSN` - Error tracking DSN

**Artifacts**:
- Docker images pushed to GitHub Container Registry (GHCR)
- Images tagged with:
  - Branch name (e.g., `main`, `develop`)
  - Commit SHA (e.g., `main-abc1234`)
  - `latest` tag for main branch

**Success Criteria**:
- ✅ Docker images build successfully
- ✅ Images pushed to registry
- ✅ Integration tests pass
- ✅ Smoke tests pass on staging
- ✅ Services are healthy

---

### 3. Production Deployment Workflow (`deploy-production.yml`)

**Trigger**: Manual workflow dispatch with version input

**Inputs**:
- `version` - Version tag to deploy (e.g., `v1.2.3`)
- `skip_tests` - Skip tests if needed (use with caution)

**Jobs**:
- **Pre-Deployment Checks** - Verify version tag exists
- **Tests** - Final tests before production (unless skipped)
- **Backup Database** - Create PostgreSQL backup + upload to S3
- **Deploy to Production** - Build images and deploy
- **Health Checks** - Verify services are healthy
- **Post-Deployment** - Create release notes and notifications

**Safety Features**:
- ✅ Database backup before deployment
- ✅ All tests run unless explicitly skipped
- ✅ Health checks with 10 retries
- ✅ Automatic rollback on failure
- ✅ Detailed release notes created
- ✅ Slack notifications sent

**Rollback Strategy**:
If deployment fails:
1. Pre-deployment backup prevents data loss
2. Rollback script restores previous version
3. Database restored from backup
4. Health checks verify rollback success
5. Team notified of failure and action taken

---

### 4. Security Scanning Workflow (`security.yml`)

**Trigger**: On push to `main` or `develop`, or on schedule (weekly)

**Scans**:
- **Dependency Scanning** - npm audit + GitHub SBOM
- **Secret Scanning** - Gitleaks for hardcoded secrets
- **Code Quality** - ESLint security checks + SonarQube (optional)
- **Container Scanning** - Trivy vulnerability scan on images
- **API Security** - OWASP checks on running API
- **License Compliance** - Check for GPL/incompatible licenses

**Findings**:
- Results uploaded to GitHub Security tab
- SARIF reports for integration with tools
- Weekly summary report generated

---

## GitHub Secrets Configuration

The following secrets must be configured in GitHub repository settings:

### Container Registry
```
GITHUB_TOKEN              # Automatically provided by GitHub Actions
```

### AWS (For backups)
```
AWS_ACCESS_KEY_ID        # AWS access key
AWS_SECRET_ACCESS_KEY    # AWS secret key
AWS_REGION               # AWS region (e.g., us-east-1)
S3_BACKUP_BUCKET         # S3 bucket for backups (netawin-backups)
```

### Deployment Credentials (Staging)
```
STAGING_DEPLOY_KEY       # SSH private key for deploy user
STAGING_DEPLOY_USER      # Deploy user (e.g., deploy)
STAGING_BACKEND_HOST     # Backend server hostname/IP
STAGING_FRONTEND_HOST    # Frontend server hostname/IP
STAGING_API_BASE_URL     # Backend API URL for frontend build
STAGING_SENTRY_DSN       # Sentry DSN for error tracking
```

### Deployment Credentials (Production)
```
PROD_DEPLOY_KEY          # SSH private key for deploy user
PROD_DEPLOY_USER         # Deploy user (e.g., deploy)
PROD_BACKEND_HOST        # Backend server hostname/IP
PROD_FRONTEND_HOST       # Frontend server hostname/IP
PROD_API_BASE_URL        # Backend API URL for frontend build
PROD_SENTRY_DSN          # Sentry DSN for error tracking
PROD_DB_HOST             # Database hostname
PROD_DB_PORT             # Database port
PROD_DB_NAME             # Database name
PROD_DB_USER             # Database user
PROD_DB_PASSWORD         # Database password
```

### Notifications
```
SLACK_WEBHOOK_URL        # Slack webhook for notifications
```

### Code Quality (Optional)
```
CODECOV_TOKEN            # Codecov.io token for coverage tracking
SONAR_TOKEN              # SonarQube token for code quality
SONAR_HOST_URL           # SonarQube host URL
```

### Setup Instructions

1. Go to GitHub repository → Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Add each secret with the exact names above
4. For SSH keys:
   ```bash
   # Generate SSH key for deploy user
   ssh-keygen -t rsa -b 4096 -f deploy_key -N ""
   cat deploy_key          # Copy to STAGING_DEPLOY_KEY / PROD_DEPLOY_KEY
   cat deploy_key.pub      # Add to ~/.ssh/authorized_keys on servers
   ```

---

## Environment Variables

### Backend Environment Variables (in `.env.{environment}`)
```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://user:pass@host:5432/dbname
REDIS_URL=redis://host:6379
JWT_ACCESS_SECRET=<32+ random characters>
JWT_REFRESH_SECRET=<32+ random characters>
API_URL=https://api.netawin.com
FRONTEND_URL=https://netawin.com
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=<SendGrid API key>
LOG_LEVEL=info
SENTRY_DSN=<Sentry DSN>
RATE_LIMIT_WINDOW_MS=900000    # 15 minutes
RATE_LIMIT_MAX_REQUESTS=50      # Per window
```

### Frontend Build Arguments (passed to Docker build)
```dockerfile
VITE_API_BASE_URL=https://api.netawin.com/api/v1
VITE_APP_ENV=production
VITE_SENTRY_DSN=<Sentry public key>
```

---

## Scripts Reference

### Deploy Script (`scripts/deploy.sh`)
```bash
# Usage
./scripts/deploy.sh <environment> <service> [version]

# Examples
./scripts/deploy.sh staging backend v1.2.3
./scripts/deploy.sh production frontend v1.2.3
./scripts/deploy.sh production all v1.2.3
```

**Features**:
- Validates environment and service names
- Pulls Docker images from registry
- Connects to remote server via SSH
- Runs database migrations
- Performs health checks
- Colored output for status

---

### Backup Script (`scripts/backup-database.sh`)
```bash
# Usage
./scripts/backup-database.sh [environment]

# Examples
./scripts/backup-database.sh production
./scripts/backup-database.sh staging
```

**Features**:
- Creates PostgreSQL backup with compression
- Names with timestamp
- Creates `latest` symlink
- Validates backup success

---

### Upload Backup Script (`scripts/upload-backup.sh`)
```bash
# Usage
./scripts/upload-backup.sh [backup_file] [bucket]

# Examples
./scripts/upload-backup.sh backup_production_20240525_120000.sql.gz
./scripts/upload-backup.sh backup-latest.sql.gz netawin-backups
```

**Features**:
- Uploads to S3 with encryption
- Sets storage class (STANDARD_IA)
- Creates metadata file
- Verifies upload
- Sets lifecycle policy (prod only)

---

### Rollback Script (`scripts/rollback.sh`)
```bash
# Usage
./scripts/rollback.sh <environment> [version]

# Examples
./scripts/rollback.sh staging
./scripts/rollback.sh production v1.2.2
```

**Features**:
- Requires confirmation for production
- Gets previous version from git
- Restores database from backup
- Pulls previous Docker images
- Performs health checks
- Sends notifications

---

## Test Coverage Requirements

### Backend
- **Minimum**: 80% code coverage
- **Target**: 90%+ for critical paths
- **Coverage Report**: `npm run test:coverage`
- **Upload**: Codecov integration

**Test Types**:
- Unit tests: Service layer, utilities
- Integration tests: API endpoints, database
- Coverage includes: Statements, branches, functions, lines

### Frontend
- **Minimum**: 80% code coverage
- **Target**: 90%+ for components
- **Coverage Report**: `npm run test:coverage`
- **Upload**: Codecov integration

**Test Types**:
- Component tests: UI components, interactions
- Integration tests: Forms, auth flow, API integration
- Coverage includes: Component rendering, user interactions

---

## Deployment Checklist

### Before Deployment
- [ ] All tests passing (80%+ coverage)
- [ ] Code reviewed and approved
- [ ] No security vulnerabilities
- [ ] Database migrations tested
- [ ] Configuration validated
- [ ] Backup strategy verified

### During Deployment
- [ ] Staging deployment tested
- [ ] Smoke tests passing
- [ ] Health checks healthy
- [ ] Logs monitored for errors

### After Deployment
- [ ] All endpoints responding
- [ ] Database connectivity verified
- [ ] Cache working correctly
- [ ] Error tracking configured
- [ ] Monitoring dashboards active
- [ ] Team notifications received

---

## Troubleshooting

### CI Tests Failing

**Check ESLint errors**:
```bash
# Locally
npm run lint

# Fix automatically
npm run format
```

**Check TypeScript errors**:
```bash
npm run typecheck
```

**Check test failures**:
```bash
npm run test
npm run test:watch  # Watch mode
```

### Coverage Below 80%

```bash
# View coverage report
npm run test:coverage

# Find uncovered lines
open coverage/index.html  # or view in browser

# Add tests for uncovered code
# Aim for high coverage on critical paths
```

### Docker Build Failing

```bash
# Check Dockerfile syntax
docker build -f nw-backend/Dockerfile ./nw-backend

# Check dependencies
npm ci --prefix nw-backend

# Check build artifacts
npm run build --prefix nw-backend
```

### Deployment to Staging Failed

1. Check GitHub Actions logs
2. Review build errors
3. Verify Docker image pushed
4. Check deploy server connectivity
5. Review server logs: `docker-compose logs -f`

### Rollback Needed

```bash
# Automatic rollback on failure or manual trigger
./scripts/rollback.sh production

# Verify rollback success
# Check health endpoints
# Review logs
```

---

## Performance Metrics

### Build Times
- Backend CI: ~3-4 minutes (lint, test, build)
- Frontend CI: ~2-3 minutes (lint, test, build)
- Docker build: ~2-3 minutes (with layer caching)
- Full staging deployment: ~8-10 minutes

### Test Execution
- Backend unit tests: ~20-30 seconds
- Backend integration tests: ~1-2 minutes
- Frontend tests: ~30-45 seconds
- Total CI time: ~4-6 minutes

### Deployment Time
- Staging: ~5-8 minutes (after CI passes)
- Production: ~10-15 minutes (including backup + checks)

---

## Security Best Practices

1. **Secrets Management**
   - Use GitHub Secrets, not environment variables
   - Rotate secrets every 90 days
   - Never commit `.env` files

2. **SSH Keys**
   - Use unique keys for each environment
   - Store only private key in secrets
   - Restrict key permissions (600)

3. **Database Backups**
   - Encrypt at rest (S3 SSE-AES256)
   - Test restore procedure monthly
   - Keep 90 days of backups

4. **Docker Images**
   - Scan with Trivy for vulnerabilities
   - Use specific base image versions
   - Non-root users

5. **Access Control**
   - Limit who can approve deployments
   - Require manual approval for production
   - Audit deployment history

---

## Monitoring & Alerts

### Health Checks
- Backend: `GET /health` - 30s interval
- Frontend: `GET /health` - 30s interval
- Database: `SELECT 1` - 30s interval

### Logs
- Backend: Pino structured logging
- Frontend: Console + Sentry
- Docker: `docker-compose logs -f`

### Metrics
- Deployment duration
- Success/failure rates
- Test coverage trends
- Error rates (Sentry)

---

## Next Steps

1. **Configure GitHub Secrets** - Add all secrets from the list above
2. **Setup Deploy Servers** - Create deploy user with SSH key
3. **Configure S3 Bucket** - For backup storage
4. **Setup Slack Webhook** - For notifications
5. **Monitor First Deployment** - Watch logs and health checks

---

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Documentation](https://docs.docker.com/)
- [Codecov.io](https://codecov.io/)
- [SonarQube Community](https://www.sonarqube.org/)
- [Gitleaks](https://github.com/gitleaks/gitleaks)
- [Trivy Scanner](https://github.com/aquasecurity/trivy)

