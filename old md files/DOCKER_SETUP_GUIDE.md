# Docker & Containerization Setup Guide

## Overview

This guide covers the complete Docker setup for the NetaWin application, including development and production configurations.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Production Setup                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Frontend (Nginx)    ←→    Backend (Node.js)   ←→   Database │
│    Port 80/443                Port 3001           PostgreSQL  │
│    (SPA Routing)              + Redis             (Backup)    │
│                                                               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                 Development Setup (Docker Compose)           │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Frontend        Backend        Database     Redis    MailHog │
│  (Vite Dev)      (Hot Reload)   (PostgreSQL) (Cache)  (Email) │
│  Port 8080       Port 3001      Port 5432   Port 6379 Port... │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Files Overview

### Backend
- **`nw-backend/Dockerfile`** - Multi-stage build with health checks and signal handling
- **`nw-backend/.dockerignore`** - Excludes unnecessary files from image

### Frontend
- **`nw-frontend/Dockerfile`** - Nginx-based SPA server with build and runtime stages
- **`nw-frontend/nginx.conf`** - Nginx configuration with SPA routing
- **`nw-frontend/nginx-headers.conf`** - Security headers configuration
- **`nw-frontend/.dockerignore`** - Excludes build/dev files from image

### Compose
- **`docker-compose.yml`** - Development environment with hot reload
- **`docker-compose.prod.yml`** - Production environment with health checks and resource limits

---

## 🚀 Quick Start

### Prerequisites

1. Install Docker and Docker Compose
   - [Docker Desktop](https://www.docker.com/products/docker-desktop) (includes Compose)
   - Or install separately:
     - [Docker](https://docs.docker.com/engine/install/)
     - [Docker Compose](https://docs.docker.com/compose/install/)

2. Verify installation:
```bash
docker --version
docker-compose --version
```

### Development Environment

#### 1. Setup Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy example environment file
cp .env.example .env

# Edit with your local development values
nano .env  # or use your editor
```

**Minimum required variables:**
```env
# Database
DB_USER=netawin_user
DB_PASSWORD=netawin_password_dev
DB_NAME=netawin_dev
DB_PORT=5432

# Redis
REDIS_PORT=6379

# JWT Secrets (must be at least 32 characters)
JWT_ACCESS_SECRET=your-dev-access-secret-minimum-32-characters-required
JWT_REFRESH_SECRET=your-dev-refresh-secret-minimum-32-characters-required

# Ports
BACKEND_PORT=3001
FRONTEND_PORT=8080

# SMTP (optional, will use MailHog)
SMTP_HOST=mailhog
SMTP_PORT=1025
SMTP_FROM=noreply@netawin.local
```

#### 2. Build and Start Services

```bash
# Build all images
docker-compose build

# Start services in background
docker-compose up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

#### 3. Initial Setup

```bash
# Run database migrations
docker-compose exec backend npm run db:migrate

# Seed database (if seed script exists)
docker-compose exec backend npm run db:seed
```

#### 4. Access Services

- **Frontend**: http://localhost:8080
- **Backend**: http://localhost:3001
- **API**: http://localhost:3001/api/v1
- **Database**: localhost:5432
- **Redis**: localhost:6379
- **MailHog (Email Testing)**: http://localhost:8025

#### 5. Development Workflow

The development setup includes hot reload for both frontend and backend:

```bash
# Changes to frontend code are automatically reflected
# Changes to backend src/ are reloaded via nodemon (configured in package.json)

# View live logs
docker-compose logs -f backend frontend

# Stop services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

### Production Environment

#### 1. Build Production Images

```bash
# Build images with docker-compose.prod.yml
docker-compose -f docker-compose.prod.yml build --no-cache
```

#### 2. Configure Environment

Create `.env.production`:

```env
# Database (use managed service URL in production)
DB_USER=prod_user
DB_PASSWORD=${RANDOM_SECURE_PASSWORD}
DB_NAME=netawin_prod

# Redis (use managed service URL)
REDIS_PASSWORD=${RANDOM_SECURE_PASSWORD}

# JWT Secrets (use strong, random values from secrets manager)
JWT_ACCESS_SECRET=${GENERATED_SECRET_32_CHARS_MIN}
JWT_REFRESH_SECRET=${GENERATED_SECRET_32_CHARS_MIN}

# URLs
API_URL=https://api.netawin.com
FRONTEND_URL=https://netawin.com
VITE_API_BASE_URL=https://api.netawin.com/api/v1

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=${SENDGRID_API_KEY}
SMTP_FROM=noreply@netawin.com

# Monitoring
SENTRY_DSN=${SENTRY_DSN}
VITE_SENTRY_DSN=${VITE_SENTRY_DSN}
```

#### 2. Deploy

```bash
# Pull latest code
git pull origin main

# Build production images
docker-compose -f docker-compose.prod.yml build --no-cache

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Verify services are healthy
docker-compose -f docker-compose.prod.yml ps
```

#### 3. Post-Deployment

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f backend frontend

# Test health endpoints
curl http://localhost:3001/health
curl http://localhost:8080/health

# Run migrations if needed
docker-compose -f docker-compose.prod.yml exec backend npm run db:migrate
```

---

## 🏥 Health Checks

All services include health checks that Docker monitors:

### Backend Health Check
```bash
# Manual test
curl http://localhost:3001/health

# Response
{ "status": "ok", "timestamp": "2024-05-25T10:30:00Z" }
```

**Location**: `src/routes/health.ts` (create if not exists)

Example implementation:
```typescript
import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

### Frontend Health Check
```bash
# Manual test
curl http://localhost:8080/health

# Response
healthy
```

Nginx returns a simple 200 response at `/health` endpoint.

### Database Health Check
```bash
# Docker monitors automatically
docker-compose ps
# Shows health status: (healthy), (unhealthy), or (starting)
```

---

## 📊 Service Ports

### Development
| Service | Port | URL |
|---------|------|-----|
| Frontend | 8080 | http://localhost:8080 |
| Backend | 3001 | http://localhost:3001 |
| Database | 5432 | localhost:5432 |
| Redis | 6379 | localhost:6379 |
| MailHog SMTP | 1025 | localhost:1025 |
| MailHog UI | 8025 | http://localhost:8025 |

### Production
| Service | Port | Note |
|---------|------|------|
| Frontend (HTTP) | 80 | Redirects to HTTPS |
| Frontend (HTTPS) | 443 | Main entry point |
| Backend | 3001 | Internal only (behind proxy) |
| Database | 5432 | Internal only |
| Redis | 6379 | Internal only |

---

## 🔧 Docker Compose Commands

### Manage Services

```bash
# Start services (foreground)
docker-compose up

# Start services (background)
docker-compose up -d

# Stop services
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop, remove containers, and volumes (clean slate)
docker-compose down -v

# Restart services
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### View Logs

```bash
# All services
docker-compose logs

# Last 50 lines
docker-compose logs --tail 50

# Follow logs (live)
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Specific time period
docker-compose logs --since 2024-05-25T10:00:00
```

### Execute Commands

```bash
# Run command in service container
docker-compose exec backend npm run db:migrate

# Run without interactive terminal
docker-compose exec -T backend npm run db:migrate

# Open shell
docker-compose exec backend sh
```

### View Status

```bash
# Service status
docker-compose ps

# Service status with all details
docker-compose ps -a

# Show config (after interpolation)
docker-compose config
```

### Rebuild Images

```bash
# Rebuild all
docker-compose build

# Rebuild specific service
docker-compose build backend

# Rebuild without cache
docker-compose build --no-cache

# Rebuild and restart
docker-compose up -d --build
```

---

## 🐛 Troubleshooting

### Container Fails to Start

```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. Port already in use
#    Solution: Change port in .env or docker-compose.yml
#
# 2. Database connection failed
#    Solution: Ensure db service is running (wait ~10s)
#    docker-compose logs db
#
# 3. Out of memory
#    Solution: Increase Docker memory limit or reduce service count
```

### Database Connection Issues

```bash
# Test connection manually
docker-compose exec db psql -U netawin_user -d netawin_dev -c "SELECT 1"

# Reset database
docker-compose down -v
docker-compose up -d db
docker-compose exec db psql -U netawin_user -d netawin_dev -f /docker-entrypoint-initdb.d/init.sql
```

### Frontend Not Loading

```bash
# Check frontend logs
docker-compose logs frontend

# Verify nginx is serving files
docker-compose exec frontend ls -la /usr/share/nginx/html

# Test directly
docker-compose exec frontend curl http://localhost:8080/
```

### Redis Connection Issues

```bash
# Test Redis connection
docker-compose exec redis redis-cli ping

# Get Redis info
docker-compose exec redis redis-cli info

# Monitor Redis commands
docker-compose exec redis redis-cli monitor
```

### Build Issues

```bash
# Clean build
docker-compose down -v
docker-compose build --no-cache
docker-compose up

# Check Docker disk usage
docker system df

# Prune unused images/volumes
docker system prune -a --volumes
```

---

## 🔐 Security Considerations

### Development
- ✅ Permissive CORS (localhost only)
- ✅ Unencrypted secrets (acceptable for dev)
- ✅ Debug logging enabled
- ✅ Hot reload enabled for faster development

### Production
- ✅ Non-root user (nginx, nodejs)
- ✅ `no-new-privileges` security option
- ✅ Dropped unused Linux capabilities
- ✅ Resource limits (CPU, Memory)
- ✅ Health checks enabled
- ✅ Security headers configured
- ✅ HTTPS enforced (via reverse proxy)
- ✅ Secrets from environment variables
- ✅ Info-level logging only

### Additional Hardening

```bash
# Run vulnerability scan
docker scan netawin/backend:latest
docker scan netawin/frontend:latest

# Check for secrets in code
docker run --rm -v $(pwd):/path ghcr.io/trufflesecurity/trufflehog:latest filesystem /path
```

---

## 📈 Scaling & Performance

### Horizontal Scaling

For production deployments with multiple backend instances:

```yaml
# Use docker-compose with replicas (requires Swarm or Kubernetes)
services:
  backend:
    deploy:
      replicas: 3  # Run 3 instances
    ports:
      - "3001-3003:3001"  # Port range
```

### Load Balancing

When using multiple backend instances, add a reverse proxy:

```bash
# Option 1: Nginx reverse proxy
# Option 2: HAProxy
# Option 3: AWS Load Balancer (when using ECS)
# Option 4: Kubernetes Service
```

### Database Optimization

```bash
# Monitor queries
docker-compose exec db psql -U netawin_user -d netawin_dev -c "SELECT * FROM pg_stat_statements LIMIT 10;"

# Analyze slow queries
docker-compose exec db psql -U netawin_user -d netawin_dev -c "ANALYZE;"
```

---

## 📝 Backup & Recovery

### Database Backup

```bash
# Full backup
docker-compose exec db pg_dump -U netawin_user netawin_dev > backup.sql

# With compression
docker-compose exec db pg_dump -U netawin_user -Fc netawin_dev > backup.dump

# Restore
docker-compose exec -T db pg_restore -U netawin_user -d netawin_dev < backup.dump
```

### Redis Backup

```bash
# Copy Redis data volume
docker cp netawin-redis-dev:/data redis_backup/

# Restore
docker cp redis_backup/ netawin-redis-dev:/data
```

---

## 🚢 Deployment Options

### Option 1: Docker Compose (Single Server)
- **Best for**: Small projects, staging
- **Infrastructure**: Single Linux server with Docker
- **Scalability**: Limited
- **Cost**: Low

### Option 2: Docker Swarm
- **Best for**: Medium projects
- **Infrastructure**: 3+ Linux servers
- **Scalability**: Good
- **Cost**: Medium

### Option 3: Kubernetes (EKS, GKE, AKS)
- **Best for**: Large projects, high availability
- **Infrastructure**: Managed Kubernetes cluster
- **Scalability**: Excellent
- **Cost**: Medium-High

### Option 4: Platform as a Service
- **Heroku**: `docker push heroku.com/...`
- **Railway**: Connect GitHub repo
- **Render**: Connect Docker registry
- **DigitalOcean App Platform**: Container-native

---

## ✅ Production Checklist

Before deploying to production:

- [ ] All environment variables set securely
- [ ] Database backups configured
- [ ] Health checks verified
- [ ] SSL/TLS certificate configured
- [ ] Monitoring and logging setup
- [ ] Rate limiting configured
- [ ] Resource limits set appropriately
- [ ] Database migrations tested
- [ ] Backup and recovery tested
- [ ] Load testing completed
- [ ] Security audit passed
- [ ] Documentation updated

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Best Practices for Node.js in Docker](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
- [Nginx Docker Image](https://hub.docker.com/_/nginx)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)
- [Redis Docker Image](https://hub.docker.com/_/redis)

