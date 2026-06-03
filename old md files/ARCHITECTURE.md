# NetaWin: System Architecture Overview

**Last Updated**: Current Session
**Version**: 1.0.0
**Status**: Production Ready

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Core Components](#core-components)
6. [Data Flow](#data-flow)
7. [Authentication & Authorization](#authentication--authorization)
8. [Deployment Architecture](#deployment-architecture)
9. [Scalability & Performance](#scalability--performance)

---

## System Overview

NetaWin is a full-stack campaign management and voter engagement platform designed for political campaigns, voter outreach, and engagement analytics.

**Architecture Type**: Microservices-inspired monolithic backend + Single-page application frontend

**Key Characteristics**:
- RESTful API backend with clear module separation
- React-based SPA frontend with component-driven architecture
- Service-based business logic organization
- Role-based access control (RBAC)
- Real-time updates and notifications
- Multi-environment support (dev/staging/production)

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Browser / Client App                            │
│                        (React 18 + TypeScript)                         │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                         HTTP / HTTPS / WebSocket
                                     │
┌────────────────────────────────────▼────────────────────────────────────┐
│                        Frontend (Vite + React Router)                   │
├─────────────────────────────────────────────────────────────────────────┤
│  Components │ Pages │ Services │ Hooks │ State (Zustand) │ React Query │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                         REST API (HTTP/HTTPS)
                    Base URL: /api/v1, Timeout: 30s
                                     │
┌────────────────────────────────────▼────────────────────────────────────┐
│                    Backend (Express.js + TypeScript)                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    API Routes & Controllers                      │  │
│  │  /auth   /campaigns   /content   /agents   /voters  /analytics  │  │
│  │  /publishing  /notifications  /billing  /admin  +more           │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                      Service Layer                               │  │
│  │  AuthService  CampaignService  ContentService  AnalyticsService │  │
│  │  NotificationService  BillingService  AdminService  +more       │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    Middleware & Utilities                        │  │
│  │  Auth  CORS  ErrorHandling  Logging  Validation  RateLimit      │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                  ┌──────────────────┼──────────────────┐
                  │                  │                  │
            PostgreSQL          Redis            Other Services
         (Prisma ORM)        (Caching)         (Email, Storage, etc)
                  │                  │                  │
┌─────────────────▼────┐  ┌─────────▼──────┐  ┌──────┴──────────┐
│  Database Tables     │  │  Cache Store   │  │  Third-party   │
│  Users, Campaigns    │  │  Sessions      │  │  - SendGrid    │
│  Content, Agents     │  │  Tokens        │  │  - AWS S3      │
│  Voters, Analytics   │  │  Rate Limits   │  │  - Supabase    │
└──────────────────────┘  └────────────────┘  │  - Stripe      │
                                              │  - Sentry      │
                                              └────────────────┘
```

---

## Technology Stack

### Backend

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Runtime** | Node.js | 18+ | JavaScript runtime |
| **Language** | TypeScript | 5.x | Type-safe JavaScript |
| **Framework** | Express.js | 4.x | Web framework |
| **ORM** | Prisma | 5.x | Database abstraction |
| **Database** | PostgreSQL | 13+ | Relational database |
| **Cache** | Redis | 6+ | Caching & sessions |
| **Auth** | JWT (jose) | - | Token-based auth |
| **Validation** | Zod | 3.x | Schema validation |
| **Logging** | Pino | 8.x | Structured logging |
| **Jobs** | BullMQ | 5.x | Job queue |
| **Email** | Nodemailer | 6.x | Email sending |
| **Security** | Helmet | 7.x | Security headers |
| **Testing** | Vitest/Jest | 2.x | Test framework |

### Frontend

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Runtime** | Browser / Node.js | - | JavaScript runtime |
| **Language** | TypeScript | 5.x | Type-safe JavaScript |
| **Framework** | React | 18.x | UI library |
| **Build Tool** | Vite | 5.x | Build & dev server |
| **Router** | React Router | 6.x | Client-side routing |
| **State** | Zustand | 4.x | Global state |
| **Server State** | React Query | 5.x | Server state management |
| **Forms** | React Hook Form | 7.x | Form management |
| **Validation** | Zod | 3.x | Schema validation |
| **Styling** | Tailwind CSS | 3.x | Utility CSS |
| **HTTP Client** | Axios | 1.x | API client |
| **Icons** | React Icons | - | Icon library |
| **i18n** | i18next | 23.x | Internationalization |
| **Testing** | Vitest/RTL | 2.x | Test framework |
| **Storybook** | Storybook | 8.x | Component docs |

### Infrastructure

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Version Control** | Git | Code versioning |
| **CI/CD** | GitHub Actions | Automated testing & deployment |
| **Containerization** | Docker | Application containerization |
| **Container Orchestration** | Docker Compose | Local dev environment |
| **Deployment** | Render/Railway/Heroku | Platform-as-a-service |
| **Database Hosting** | Managed PostgreSQL | Production database |
| **Error Tracking** | Sentry | Error monitoring |
| **Logging** | Platform logs | Application logging |

---

## Project Structure

```
netawin/
├── nw-backend/                     # Backend application
│   ├── src/
│   │   ├── config/                 # Configuration (env, database)
│   │   ├── middleware/             # Express middleware
│   │   ├── routes/                 # API route handlers
│   │   ├── services/               # Business logic services
│   │   ├── controllers/            # Request handlers
│   │   ├── utils/                  # Helper functions
│   │   ├── types/                  # TypeScript types
│   │   └── main.ts                 # Application entry point
│   ├── prisma/
│   │   ├── schema.prisma           # Database schema
│   │   └── migrations/             # Database migrations
│   ├── tests/                      # Test files
│   ├── .env.development            # Dev environment
│   ├── .env.staging                # Staging environment
│   ├── .env.production.template    # Prod template
│   ├── package.json                # Dependencies
│   └── tsconfig.json               # TypeScript config
│
├── nw-frontend/                    # Frontend application
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   ├── pages/                  # Page components
│   │   ├── services/               # API client services
│   │   ├── store/                  # Zustand stores
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── types/                  # TypeScript types
│   │   ├── utils/                  # Helper functions
│   │   ├── styles/                 # Global styles
│   │   ├── config/                 # Configuration
│   │   ├── locales/                # i18n translations
│   │   ├── test/                   # Test utilities
│   │   ├── router/                 # Route configuration
│   │   ├── App.tsx                 # Root component
│   │   └── main.tsx                # Entry point
│   ├── public/                     # Static assets
│   ├── tests/                      # Test files
│   ├── .storybook/                 # Storybook configuration
│   ├── .env.development            # Dev environment
│   ├── .env.staging                # Staging environment
│   ├── .env.production.template    # Prod template
│   ├── package.json                # Dependencies
│   ├── tsconfig.json               # TypeScript config
│   ├── vite.config.ts              # Vite configuration
│   └── tailwind.config.js          # Tailwind configuration
│
├── Documentation Files
│   ├── ARCHITECTURE.md             # This file
│   ├── DEVELOPMENT_WORKFLOW.md     # Development workflow
│   ├── CODE_STYLE_GUIDE.md         # Code conventions
│   ├── GIT_WORKFLOW.md             # Git workflow
│   └── ...
│
└── Configuration Files
    ├── docker-compose.yml          # Local dev environment
    ├── docker-compose.prod.yml     # Production setup
    ├── .gitignore                  # Git ignore rules
    └── .prettierrc                 # Code formatting
```

---

## Core Components

### Backend Modules (15 total)

| Module | Purpose | Key Entities |
|--------|---------|--------------|
| **auth** | Authentication & authorization | User, Role, Permission |
| **campaign** | Campaign management | Campaign, Budget, Schedule |
| **content** | Content creation & management | Content, Draft, Publish |
| **publishing** | Content publishing workflow | PublishJob, Schedule |
| **agents** | Agent/staff management | Agent, Assignment |
| **voters** | Voter database & management | Voter, Engagement, Import |
| **analytics** | Analytics & reporting | Analytics, Metrics, Report |
| **notifications** | Notification system | Notification, Queue |
| **billing** | Subscription & payment | Subscription, Invoice, Plan |
| **admin** | Administrative functions | AdminUser, AuditLog |
| **consent** | Privacy & consent management | ConsentRecord, Preference |
| **audit** | Audit logging | AuditLog, UserActivity |
| **ai** | AI-powered features | AIGeneration, AIModel |
| **geo** | Geographic features | Location, Territory |
| **uploads** | File upload handling | Upload, StorageFile |

### Frontend Services (13 total)

| Service | Purpose | API Endpoints |
|---------|---------|--------------|
| `auth.service.ts` | Authentication | /auth/login, /auth/register, /auth/refresh |
| `campaign.service.ts` | Campaign operations | /campaigns (CRUD) |
| `content.service.ts` | Content management | /content (CRUD, publish) |
| `agent.service.ts` | Agent management | /agents (CRUD) |
| `voter.service.ts` | Voter management | /voters (CRUD, import) |
| `analytics.service.ts` | Analytics queries | /analytics/dashboard, /analytics/content/:id |
| `publishing.service.ts` | Publishing workflow | /content/:id/publish, /publishing/schedule |
| `notification.service.ts` | Notifications | /notifications (list, mark-read) |
| `billing.service.ts` | Billing operations | /billing/plans, /billing/subscribe |
| `media.service.ts` | Media/file handling | /uploads (create, list, delete) |
| `settings.service.ts` | User settings | /settings (get, update) |
| Plus 2 more specialized services | Domain-specific | Various |

---

## Data Flow

### Typical Request Flow

```
1. User Action (click button, submit form)
        ↓
2. React Component Event Handler
        ↓
3. Service Call (e.g., campaignService.getList())
        ↓
4. Axios HTTP Request
        ↓
5. Request Interceptor (add auth token)
        ↓
6. Express Middleware
        ├─ CORS Check
        ├─ Auth Verification
        ├─ Rate Limiting
        └─ Request Logging
        ↓
7. Route Handler → Controller Method
        ↓
8. Service Layer (business logic)
        ↓
9. Database Query (Prisma ORM)
        ↓
10. PostgreSQL Database
        ↓
11. Response with data
        ↓
12. Response Interceptor (on success/error)
        ↓
13. React Query Cache Update
        ↓
14. Component Re-render (if data changed)
        ↓
15. UI Update
```

### Error Handling Flow

```
Error Occurs (validation, auth, DB, etc)
        ↓
Error Middleware (catches error)
        ↓
Log Error (with context)
        ↓
Format Error Response
        ├─ Status Code (400, 401, 403, 404, 500)
        ├─ Error Message
        └─ Request ID (for tracking)
        ↓
Send JSON Response to Frontend
        ↓
Response Interceptor (detects error)
        ↓
Handle Specific Error
        ├─ 401 → Refresh token if available, retry
        ├─ 403 → Show "Permission Denied" message
        ├─ 404 → Show "Not Found" message
        └─ 500 → Show "Server Error" message
        ↓
Display Toast/Error Alert to User
```

---

## Authentication & Authorization

### JWT Token Flow

```
1. User Login
   POST /auth/login { email, password }
        ↓
2. Backend validates credentials
   ├─ Hash password against stored hash
   └─ Generate tokens if valid
        ↓
3. Return response
   {
     accessToken: "eyJhbGc...",
     refreshToken: "eyJhbGc...",
     user: { id, email, name, role }
   }
        ↓
4. Frontend stores tokens
   ├─ accessToken → localStorage (short-lived: 15m)
   └─ refreshToken → localStorage (long-lived: 7d)
        ↓
5. Subsequent requests include Bearer token
   Authorization: Bearer <accessToken>
        ↓
6. Backend validates token in middleware
   ├─ Decode token
   ├─ Check expiration
   └─ Verify signature
        ↓
7. On 401 (token expired)
   POST /auth/refresh { refreshToken }
        ↓
8. Backend returns new accessToken
   ├─ Validate refresh token
   ├─ Check if still valid
   └─ Generate new access token
        ↓
9. Frontend retries original request with new token
```

### Role-Based Access Control (RBAC)

```
User
  ├─ Role: ADMIN
  │  ├─ Permission: manage_users
  │  ├─ Permission: manage_campaigns
  │  ├─ Permission: view_analytics
  │  └─ Permission: manage_billing
  │
  ├─ Role: CAMPAIGN_MANAGER
  │  ├─ Permission: create_campaign
  │  ├─ Permission: manage_own_campaign
  │  ├─ Permission: view_analytics
  │  └─ Permission: manage_team
  │
  ├─ Role: AGENT
  │  ├─ Permission: view_campaign
  │  ├─ Permission: engage_voters
  │  └─ Permission: view_own_analytics
  │
  └─ Role: VIEWER
     ├─ Permission: view_campaign (read-only)
     └─ Permission: view_analytics (read-only)

Permission Check:
User wants to access resource
        ↓
Backend middleware checks:
1. User authenticated? (token valid)
2. User has required role?
3. User has required permission?
4. Resource ownership check? (if applicable)
        ↓
✓ All checks pass → Grant access
✗ Any check fails → Return 403 Forbidden
```

---

## Deployment Architecture

### Development Environment

```
Developer's Machine
├── PostgreSQL (local)
├── Redis (local)
├── Backend (npm run dev on :3001)
└── Frontend (npm run dev on :5173)
```

### Staging Environment

```
Cloud Platform (Render/Railway/Heroku)
├── Backend Container
│   ├── Express.js Server
│   └── Environment: .env.staging
├── PostgreSQL Managed Service
├── Redis Cache
└── Frontend (Vercel/Netlify)
    ├── React SPA Build
    └── Environment: .env.staging
```

### Production Environment

```
Cloud Platform (High Availability Setup)
├── Backend Auto-scaling Group
│   ├── Multiple Express.js Containers
│   ├── Load Balancer (distribute requests)
│   └── Environment: Secrets Manager
├── PostgreSQL (Primary + Replica)
├── Redis Cluster (high availability)
├── CDN (CloudFront/Cloudflare)
├── Frontend (Static Hosting + CDN)
│   ├── React SPA Build (cached)
│   └── Environment: Secrets Manager
└── Monitoring & Logging
    ├── Error Tracking (Sentry)
    ├── Performance Monitoring (APM)
    └── Logs (CloudWatch/Stackdriver)
```

---

## Scalability & Performance

### Backend Scalability

**Current State**: Monolithic, can scale horizontally

**Strategies**:
1. **Stateless Design**: Each backend instance is stateless (no server-side sessions)
2. **Shared Redis**: All instances use same Redis for caching/sessions
3. **Load Balancing**: Distribute requests across multiple backend instances
4. **Database Connection Pooling**: Share DB connections efficiently
5. **Background Jobs**: Use BullMQ + Redis for async processing (not blocking API)
6. **Caching**: Redis caching to reduce DB queries

**Scale-out Approach**:
```
User Requests
       ↓
  Load Balancer (nginx/AWS ELB)
       ├─ Backend Instance 1
       ├─ Backend Instance 2
       ├─ Backend Instance 3
       └─ Backend Instance N
       ↓
  Shared PostgreSQL Database (managed service)
  Shared Redis Cache (managed service)
```

### Frontend Performance

**Optimization Strategies**:
1. **Code Splitting**: Lazy load routes (React Router)
2. **Bundle Optimization**: Tree-shake unused code
3. **Image Optimization**: Compress and lazy-load images
4. **Caching**: Long-term caching with cache-busting
5. **CDN**: Serve static files from CDN
6. **Service Worker**: Optional offline support
7. **Memoization**: Prevent unnecessary re-renders

### Database Performance

**Strategies**:
1. **Indexing**: Optimize frequently queried columns
2. **Query Optimization**: Use Prisma efficiently, avoid N+1 queries
3. **Connection Pooling**: Managed by Prisma
4. **Read Replicas**: For analytics queries (if needed)
5. **Caching**: Redis for frequently accessed data

---

## Security Architecture

### Authentication & Authorization
- ✅ JWT-based authentication
- ✅ Password hashing (bcrypt)
- ✅ Token refresh mechanism
- ✅ Role-based access control (RBAC)
- ✅ Permission-based checks

### API Security
- ✅ CORS configuration (environment-specific)
- ✅ Rate limiting on endpoints
- ✅ HTTPS/TLS enforcement (production)
- ✅ Security headers (Helmet middleware)
- ✅ CSRF protection (if needed)

### Data Security
- ✅ Input validation (Zod schemas)
- ✅ SQL injection prevention (Prisma ORM)
- ✅ XSS prevention (React auto-escapes)
- ✅ Secure database (managed service)
- ✅ Environment variable secrets management

### Infrastructure Security
- ✅ Secrets in environment variables (not in code)
- ✅ .env files in .gitignore
- ✅ GitHub Secrets for CI/CD
- ✅ HTTPS/TLS for all communication
- ✅ Managed database (automatic backups)

---

## Monitoring & Observability

### Logging
- **Backend**: Pino structured logging
- **Frontend**: Console logs + Sentry error tracking
- **Level**: Development=debug, Staging=info, Production=error/warn

### Error Tracking
- **Service**: Sentry
- **Coverage**: Backend errors, Frontend errors, API errors
- **Alerts**: Configured per environment

### Performance Monitoring
- **Backend**: Response times, slow queries, resource usage
- **Frontend**: Lighthouse scores, Core Web Vitals, load times
- **Database**: Query performance, connection pool usage

### Health Checks
- **Backend**: `/health` endpoint (database, Redis, external services)
- **Frontend**: Bundle size monitoring, test coverage

---

## Integration Points

### Third-party Services

| Service | Purpose | Integration |
|---------|---------|-------------|
| **Supabase** | File storage, real-time | SDK/REST API |
| **SendGrid** | Email delivery | SMTP/API |
| **AWS S3** | File storage (backup) | SDK |
| **Stripe** | Payment processing | Webhook + SDK |
| **Sentry** | Error tracking | SDK |
| **AI APIs** | Content generation | Groq/OpenAI API |
| **SMS** | Notifications | Twilio API |

---

## Next Steps

After understanding the architecture:

1. **Read specific guides**:
   - Backend: `nw-backend/DOCUMENTATION.md`
   - Frontend: `nw-frontend/DOCUMENTATION.md`
   - API: `nw-backend/API.md`
   - Database: `nw-backend/DATABASE.md`

2. **Development workflow**: See `DEVELOPMENT_WORKFLOW.md`

3. **Code standards**: See `CODE_STYLE_GUIDE.md` and `GIT_WORKFLOW.md`

4. **Deployment**: See backend/frontend `DEPLOYMENT.md`

---

## Questions?

Refer to:
- Backend troubleshooting: `nw-backend/TROUBLESHOOTING.md`
- Frontend troubleshooting: `nw-frontend/TROUBLESHOOTING.md`
- General FAQ: Search documentation files
