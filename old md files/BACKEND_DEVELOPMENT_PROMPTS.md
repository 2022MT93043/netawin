# Backend Development Prompts: Phase 1-2 Specifications

## For Reference: What Backend Should Already Have

Based on the existing nw-backend project structure, the following should be implemented:

---

## Phase 1: API Design & Data Models

### Prompt 1.1: Complete API Specification for NetaWin

**API Base**: `/api/v1`

#### Authentication Endpoints

**POST /auth/register**
- Request: `{ fullName, email, password, phone?, inviteToken? }`
- Response 201: `{ user: AuthUser, tokens: { accessToken, refreshToken } }`
- Response 400: `{ error: "Email already registered" }`
- Validation: Email format, password strength, terms acceptance

**POST /auth/login**
- Request: `{ email, password, rememberMe? }`
- Response 200: `{ user: AuthUser, tokens: AuthTokens }`
- Response 401: `{ error: "Invalid credentials" }`
- Rate limit: 5 attempts per 15 minutes per IP

**POST /auth/refresh**
- Request: `{ refreshToken }`
- Response 200: `{ accessToken, refreshToken }`
- Response 401: `{ error: "Refresh token expired" }`

**POST /auth/logout**
- Response 200: `{ success: true }`
- Auth Required: Yes

**POST /auth/forgot-password**
- Request: `{ email }`
- Response 200: `{ message: "Reset link sent to email" }`

**POST /auth/reset-password**
- Request: `{ token, newPassword }`
- Response 200: `{ message: "Password reset successful" }`
- Response 400: `{ error: "Invalid or expired token" }`

**GET /auth/me**
- Response 200: `{ user: AuthUser }`
- Auth Required: Yes

---

#### Campaign Endpoints

**GET /campaigns**
- Query Params: `page=1&limit=20&status=active&search=query`
- Response 200: `{ items: Campaign[], meta: PaginationMeta }`
- Auth Required: Yes

**POST /campaigns**
- Request: `{ name, description, budget, startDate, endDate, goals[] }`
- Response 201: `{ campaign: Campaign }`
- Auth Required: Yes (CAMPAIGN_MANAGER+)

**GET /campaigns/:id**
- Response 200: `{ campaign: Campaign }`
- Auth Required: Yes

**PUT /campaigns/:id**
- Request: `{ name?, description?, budget?, status?, ... }`
- Response 200: `{ campaign: Campaign }`
- Auth Required: Yes (Owner/Admin)

**DELETE /campaigns/:id**
- Response 200: `{ message: "Campaign deleted" }`
- Auth Required: Yes (Owner/Admin)

---

#### Content Endpoints

**GET /content**
- Query Params: `page=1&limit=20&campaignId=&type=&status=`
- Response 200: `{ items: Content[], meta: PaginationMeta }`
- Auth Required: Yes

**POST /content**
- Request: `{ campaignId, title, body, type, mediaUrls[] }`
- Response 201: `{ content: Content }`
- Auth Required: Yes

**PUT /content/:id**
- Request: `{ title?, body?, status?, ... }`
- Response 200: `{ content: Content }`
- Auth Required: Yes

**POST /content/:id/publish**
- Request: `{ platform, scheduledTime? }`
- Response 200: `{ publishJob: PublishJob }`
- Auth Required: Yes

---

#### Agent & Voter Endpoints

**GET /agents**
- Query Params: `page=1&limit=20&campaignId=&status=`
- Response 200: `{ items: Agent[], meta: PaginationMeta }`
- Auth Required: Yes (CAMPAIGN_MANAGER+)

**POST /agents**
- Request: `{ email, fullName, phone, campaignId, role }`
- Response 201: `{ agent: Agent }`
- Auth Required: Yes

**GET /voters**
- Query Params: `page=1&limit=20&campaignId=&search=&engagementMin=`
- Response 200: `{ items: Voter[], meta: PaginationMeta }`
- Auth Required: Yes

**POST /voters/import**
- Request: FormData with CSV file
- Response 201: `{ job: ImportJob, importedCount: number }`
- Auth Required: Yes

---

#### Analytics Endpoints

**GET /analytics/dashboard**
- Query Params: `campaignId=&dateFrom=&dateTo=`
- Response 200: `{ metrics: DashboardMetrics }`
- Auth Required: Yes

**GET /analytics/content/:contentId**
- Query Params: `dateFrom=&dateTo=`
- Response 200: `{ analytics: ContentAnalytics }`
- Auth Required: Yes

---

### Prompt 1.2: Data Models & Schemas

#### User Model
```
id: UUID (primary key)
email: string (unique, indexed)
passwordHash: string (bcrypt)
fullName: string
phone: string (optional)
role: ADMIN | CAMPAIGN_MANAGER | AGENT | VIEWER
permissions: string[] (RBAC)
isEmailVerified: boolean
emailVerifiedAt: timestamp (optional)
lastLoginAt: timestamp (optional)
isActive: boolean
createdAt: timestamp
updatedAt: timestamp
deletedAt: timestamp (soft delete)
```

#### Campaign Model
```
id: UUID (primary key)
name: string (indexed)
description: text
status: DRAFT | ACTIVE | PAUSED | COMPLETED
budget: decimal
spent: decimal
startDate: date
endDate: date
ownerId: UUID (foreign key → User)
organizationId: UUID (foreign key → Organization)
goals: JSON
metrics: JSON (cached analytics)
createdAt: timestamp
updatedAt: timestamp
deletedAt: timestamp (soft delete)

Indexes:
- (ownerId, status, createdAt)
- (organizationId, status)
```

#### Content Model
```
id: UUID (primary key)
campaignId: UUID (foreign key → Campaign, indexed)
title: string (indexed)
body: text
type: POST | IMAGE | VIDEO | CAROUSEL | STORY
status: DRAFT | SCHEDULED | PUBLISHED | ARCHIVED
mediaUrls: string[] (JSON)
createdBy: UUID (foreign key → User)
publishedAt: timestamp (optional)
scheduledFor: timestamp (optional)
platforms: string[] (FACEBOOK | INSTAGRAM | TWITTER | TIKTOK)
engagement: JSON (likes, comments, shares)
createdAt: timestamp
updatedAt: timestamp

Indexes:
- (campaignId, status, createdAt)
- (campaignId, publishedAt)
```

#### Agent Model
```
id: UUID (primary key)
campaignId: UUID (foreign key → Campaign, indexed)
email: string (unique per campaign)
fullName: string
phone: string (optional)
role: MANAGER | CONTENT_CREATOR | ANALYST
assignedVoterCount: integer
performance: JSON (metrics)
lastActivityAt: timestamp
invitedAt: timestamp
inviteAcceptedAt: timestamp (optional)
createdAt: timestamp
updatedAt: timestamp

Indexes:
- (campaignId, email)
- (campaignId, role)
```

#### Voter Model
```
id: UUID (primary key)
campaignId: UUID (foreign key → Campaign, indexed)
email: string (optional, unique per campaign)
phone: string (optional, unique per campaign)
fullName: string (indexed)
location: string
demographics: JSON (age, gender, interests)
engagementScore: decimal (0-100)
interactionCount: integer
lastInteractionAt: timestamp
tags: string[] (JSON)
customFields: JSON
consentGiven: boolean
consentChannels: string[] (EMAIL | SMS | PUSH)
createdAt: timestamp
updatedAt: timestamp

Indexes:
- (campaignId, email)
- (campaignId, phone)
- (campaignId, engagementScore)
- (campaignId, tags)
```

---

## Phase 2: Backend Implementation

### Prompt 2.1: Authentication & Authorization System

**Requirements**:

1. **User Registration**
   - Validate email format and uniqueness
   - Validate password strength (min 12 chars, mixed case, numbers, special)
   - Hash password with bcrypt (12 rounds)
   - Generate JWT tokens
   - Send verification email
   - Rate limiting: 5 registrations per hour per IP

2. **User Login**
   - Email/password verification
   - Generate access token (15 min expiry)
   - Generate refresh token (7 day expiry)
   - Store refresh token in Redis
   - Rate limiting: 5 failed attempts = 15 min lockout
   - Return user object with permissions

3. **Token Refresh**
   - Validate refresh token
   - Check against Redis store
   - Issue new access token
   - Optionally rotate refresh token

4. **Role-Based Access Control (RBAC)**
   - Roles: ADMIN, CAMPAIGN_MANAGER, AGENT, VIEWER
   - Permissions based on role
   - Resource-level permissions (can user edit this campaign?)
   - Middleware to check permissions

5. **Password Reset Flow**
   - Generate 32-char random token
   - Store with 1-hour expiry in Redis
   - Send reset link via email
   - Validate token and new password
   - Hash new password

6. **Email Verification**
   - Send verification link on registration
   - 24-hour token expiry
   - Mark email as verified

**Implementation Files**:
- `src/modules/auth/auth.controller.ts`
- `src/modules/auth/auth.service.ts`
- `src/modules/auth/auth.routes.ts`
- `src/middleware/auth.ts` (JWT validation)
- `src/middleware/authorization.ts` (RBAC checks)
- `tests/integration/auth.test.ts`

---

### Prompt 2.2: Campaign Management

**Requirements**:

1. **Create Campaign**
   - Validate all required fields
   - Create campaign with DRAFT status
   - Set owner to current user
   - Initialize metrics
   - Create audit log entry

2. **List Campaigns**
   - Paginate with configurable limit
   - Filter by: status, owner, organization
   - Search by: name, description
   - Sort by: createdAt, name, status
   - Only show campaigns user has access to
   - Include pagination metadata

3. **Get Campaign Details**
   - Include campaign stats
   - Include assigned agents count
   - Include content count by status
   - Include analytics summary
   - Check user permission

4. **Update Campaign**
   - Only owner/admin can update
   - Validate status transitions (DRAFT → ACTIVE, etc.)
   - Update metrics if needed
   - Log changes to audit

5. **Delete Campaign**
   - Only owner/admin can delete
   - Soft delete (set deletedAt)
   - Delete related content/agents
   - Archive analytics

**Implementation Files**:
- `src/modules/campaign/campaign.controller.ts`
- `src/modules/campaign/campaign.service.ts`
- `src/modules/campaign/campaign.routes.ts`
- `src/middleware/campaign-permission.ts`

---

### Prompt 2.3: Content Management & Publishing

**Requirements**:

1. **Create Content**
   - Validate title, body, type
   - Store media URLs (S3, Cloudinary, etc.)
   - Default status: DRAFT
   - Track creator

2. **List Content**
   - Filter by: campaignId, status, type
   - Search by: title
   - Paginate results
   - Include engagement metrics

3. **Update Content**
   - Only creator/owner can update
   - Cannot update if already published (unless update content, not metadata)

4. **Publish Content**
   - Validate content is complete
   - Create publish job for each platform
   - Schedule if future date provided
   - Use BullMQ for async publishing
   - Webhook integration with social platforms

5. **Analytics Tracking**
   - Webhook from platforms to track engagement
   - Store: likes, comments, shares, reach
   - Calculate engagement rate
   - Update cached metrics

**Implementation Files**:
- `src/modules/content/content.controller.ts`
- `src/modules/content/content.service.ts`
- `src/modules/publishing/publishing.service.ts` (async jobs)
- `src/modules/analytics/analytics.service.ts` (track metrics)
- `src/workers/publish-content.worker.ts`

---

### Prompt 2.4: Agent & Voter Management

**Requirements**:

1. **Invite Agent**
   - Send email invitation with token
   - Agent accepts and creates account
   - Link to campaign
   - Assign initial voters

2. **List Agents**
   - Show all agents in campaign
   - Include performance metrics
   - Paginate

3. **Import Voters**
   - Accept CSV file
   - Validate and parse rows
   - Check for duplicates
   - Create bulk import job
   - Return job status

4. **List Voters**
   - Filter by: tags, engagement level, interaction
   - Search by: name, email, phone
   - Paginate
   - Include interaction history

5. **Voter Interaction Tracking**
   - Log each interaction with voter
   - Update engagement score
   - Track interaction channels

**Implementation Files**:
- `src/modules/agent-voter/agent-voter.controller.ts`
- `src/modules/agent-voter/agent-voter.service.ts`
- `src/workers/import-voters.worker.ts`

---

### Prompt 2.5: Error Handling & Validation

**Requirements**:

1. **Input Validation**
   - Use Zod schemas for all endpoints
   - Validate query params, body, path params
   - Return 400 with detailed field errors
   - Client-friendly error messages

2. **Error Responses**
   - All errors return standard format:
     ```json
     {
       "success": false,
       "error": "Human readable message",
       "code": "ERROR_CODE",
       "details": { "field": "error message" }
     }
     ```
   - Status codes: 400, 401, 403, 404, 409, 422, 500

3. **Global Error Handler**
   - Catch all errors
   - Log with context
   - Return appropriate status code
   - Never expose stack traces in production

4. **Audit Logging**
   - Log all mutations (create, update, delete)
   - Include: user ID, action, resource, timestamp
   - Store in audit table
   - Can be queried by admin

**Implementation Files**:
- `src/middleware/error-handler.ts`
- `src/utils/api-error.ts`
- `src/modules/audit/audit.service.ts`
- `src/validation/schemas.ts` (Zod schemas)

---

### Prompt 2.6: Database Setup & Migrations

**Requirements**:

1. **Prisma Configuration**
   - Data source: PostgreSQL
   - Generate Prisma Client
   - Setup migrations folder

2. **Run Migrations**
   - Create all tables from schemas
   - Create indexes for performance
   - Setup foreign key constraints
   - Enable RLS (Row Level Security) on Supabase

3. **Seed Database**
   - Create test users (admin, manager, agent, viewer)
   - Create sample campaign
   - Create sample content
   - Create sample voters
   - For development only

4. **Backups**
   - Daily automated backups
   - Retention: 30 days

**Implementation Files**:
- `prisma/schema.prisma`
- `prisma/migrations/[timestamp]_init.sql`
- `prisma/seed.ts`
- `prisma/rls-setup.ts` (Row Level Security)

---

## Phase 2.7: Testing & Quality

### Unit Tests
```bash
npm run test:unit

# Should test:
- Auth service (register, login, token refresh)
- Campaign service (CRUD operations)
- Content service (create, publish, update)
- Permission checks
- Error scenarios
```

### Integration Tests
```bash
npm run test:integration

# Should test:
- Complete auth flow (register → login → access protected route)
- Campaign workflow (create → add agents → create content → publish)
- Error scenarios with real DB
- Concurrent operations
```

### Test Coverage
```bash
npm run test:coverage

# Targets: 80%+ coverage
# - src/modules/**/: 80%
# - src/middleware/: 90%
# - src/utils/: 90%
```

---

## Implementation Order

1. **Database Schema** (Prisma models)
2. **Auth Module** (user registration, login, tokens)
3. **Middleware** (auth, authorization, error handling)
4. **Campaign Module** (CRUD, permissions)
5. **Content Module** (CRUD, validation)
6. **Publishing Module** (async jobs with BullMQ)
7. **Analytics Module** (tracking, calculations)
8. **Agent/Voter Module** (management, import)
9. **Tests** (unit, integration, E2E)
10. **Documentation** (API docs, deployment guide)

---

## Success Criteria

✅ All endpoints documented with request/response examples
✅ All endpoints implemented and tested
✅ 80%+ test coverage
✅ All validations in place
✅ Error handling comprehensive
✅ Database optimized with appropriate indexes
✅ Ready for frontend integration
✅ Performance tested (response times < 200ms avg)
✅ Rate limiting active
✅ Security headers configured
✅ CORS properly configured for frontend origin

---

## References

**Backend Project Structure**:
- Main: `nw-backend/src/server.ts`
- App: `nw-backend/src/app.ts`
- Database: `nw-backend/prisma/schema.prisma`
- Config: `nw-backend/src/config/`
- Modules: `nw-backend/src/modules/` (each has controller, service, routes)

**Key Dependencies**:
- Express.js - Web framework
- Prisma - ORM
- JWT (jose) - Token management
- Zod - Validation
- BullMQ - Job queue
- Pino - Logging
- Nodemailer - Email

---

**Last Updated**: May 24, 2026
**Status**: Reference specification for completed backend
