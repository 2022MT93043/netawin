# Backend Documentation

**Last Updated**: Current Session
**Version**: 1.0.0

---

## Table of Contents

1. [Setup & Installation](#setup--installation)
2. [Project Structure](#project-structure)
3. [Configuration & Environment](#configuration--environment)
4. [Database Management](#database-management)
5. [API Design & Implementation](#api-design--implementation)
6. [Authentication & Authorization](#authentication--authorization)
7. [Adding New Endpoints](#adding-new-endpoints)
8. [Testing](#testing)
9. [Deployment](#deployment)
10. [Troubleshooting](#troubleshooting)

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- npm or yarn

### Initial Setup

**1. Install dependencies:**
```bash
cd nw-backend
npm install
```

**2. Configure environment:**
```bash
# Copy development template
cp .env.example .env.development

# Update database credentials if needed
# DATABASE_URL=postgresql://postgres:password@localhost:5432/netawin_dev
# REDIS_URL=redis://localhost:6379
```

**3. Setup database:**
```bash
# Run migrations
npm run db:migrate:dev

# Optional: Seed with test data
npm run db:seed
```

**4. Start development server:**
```bash
npm run dev
# Server starts on http://localhost:3001
```

**5. Verify setup:**
```bash
curl http://localhost:3001/health
# Should return: {"status":"ok"}
```

---

## Project Structure

```
src/
├── config/
│   ├── env.ts              # Environment variables with Zod validation
│   └── database.ts         # Prisma setup
├── middleware/
│   ├── auth.ts             # JWT authentication
│   ├── errorHandler.ts     # Error handling
│   ├── cors.ts             # CORS configuration
│   └── rateLimit.ts        # Rate limiting
├── routes/
│   ├── auth.routes.ts      # Authentication endpoints
│   ├── campaigns.routes.ts # Campaign endpoints
│   ├── content.routes.ts   # Content endpoints
│   └── ...                 # Other route modules
├── services/
│   ├── auth.service.ts     # Auth business logic
│   ├── campaign.service.ts # Campaign business logic
│   ├── content.service.ts  # Content business logic
│   └── ...                 # Other services
├── controllers/
│   ├── auth.controller.ts  # Auth request handlers
│   ├── campaign.controller.ts
│   └── ...                 # Other controllers
├── types/
│   ├── auth.types.ts       # Auth types
│   ├── campaign.types.ts   # Campaign types
│   └── index.ts            # Shared types
├── utils/
│   ├── jwt.ts              # JWT utilities
│   ├── password.ts         # Password hashing
│   ├── validators.ts       # Validation helpers
│   └── errors.ts           # Error classes
├── constants/
│   └── index.ts            # Constants
└── main.ts                 # Application entry point

prisma/
├── schema.prisma           # Database schema
├── migrations/             # Migration files
└── seed.ts                 # Seed script

tests/
├── services/               # Service tests
├── controllers/            # Controller tests
└── integration/            # Integration tests

package.json
tsconfig.json
.env.development
.env.example
```

---

## Configuration & Environment

### Environment Variables

**Development (.env.development):**
```
NODE_ENV=development
PORT=3001
LOG_LEVEL=debug
DEBUG=netawin:*

DATABASE_URL=postgresql://postgres:password@localhost:5432/netawin_dev
REDIS_URL=redis://localhost:6379

JWT_ACCESS_SECRET=dev-access-secret-min-32-chars
JWT_REFRESH_SECRET=dev-refresh-secret-min-32-chars

CORS_ORIGINS=http://localhost:5173,http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000
```

**Staging (.env.staging):**
```
NODE_ENV=staging
PORT=3001
LOG_LEVEL=info

DATABASE_URL=postgresql://user:pass@staging-db.com:5432/netawin
REDIS_URL=redis://staging-redis.com:6379

JWT_ACCESS_SECRET=staging-secure-secret-min-32-chars
JWT_REFRESH_SECRET=staging-refresh-secret-min-32-chars

CORS_ORIGINS=https://staging.netawin.com
RATE_LIMIT_MAX_REQUESTS=100
```

**Production (via environment variables/secrets manager):**
```
NODE_ENV=production
PORT=3001
LOG_LEVEL=warn

DATABASE_URL=postgresql://produser:PROD_PASS@prod-db.com:5432/netawin
REDIS_URL=redis://prod-redis.com:6379

JWT_ACCESS_SECRET=PROD_SECURE_SECRET_MIN_32_CHARS
JWT_REFRESH_SECRET=PROD_SECURE_SECRET_MIN_32_CHARS

CORS_ORIGINS=https://netawin.com
RATE_LIMIT_MAX_REQUESTS=50
```

### Environment Loading

```typescript
// src/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']),
  PORT: z.coerce.number().default(3001),
  DATABASE_URL: z.string().url(),
  // ... more validations
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error('Invalid environment:', result.error);
  process.exit(1);
}

export const env = result.data;
```

---

## Database Management

### Prisma Basics

**Schema Example:**
```prisma
// prisma/schema.prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  role      Role     @default(VIEWER)
  campaigns Campaign[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Campaign {
  id        String   @id @default(cuid())
  name      String
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  budget    Decimal
  content   Content[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
}

enum Role {
  ADMIN
  CAMPAIGN_MANAGER
  AGENT
  VIEWER
}
```

### Common Commands

```bash
# Create migration
npm run db:migrate:dev
# Asks for migration name, updates schema.prisma, creates migration file

# Apply migrations (production)
npm run db:migrate:prod

# Seed database
npm run db:seed
# Runs seed script, useful for test data

# Reset database (removes all data!)
npm run db:migrate:reset

# Open Prisma Studio (visual DB editor)
npm run db:studio

# Format schema
npm run db:format

# Validate schema
npm run db:validate
```

### Using Prisma in Code

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    password: hashedPassword,
    name: 'John Doe',
  },
});

// READ
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' },
  include: { campaigns: true },  // Include related data
});

// UPDATE
const user = await prisma.user.update({
  where: { id: userId },
  data: { name: 'Jane Doe' },
});

// DELETE
await prisma.user.delete({ where: { id: userId } });

// LIST with filtering
const campaigns = await prisma.campaign.findMany({
  where: { userId },
  orderBy: { createdAt: 'desc' },
  take: 20,
  skip: (page - 1) * 20,
});
```

---

## API Design & Implementation

### Response Format

All API responses follow this format:

```typescript
type SuccessResponse<T> = {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
};

type ErrorResponse = {
  success: false;
  error: string;
  code: string;
  details?: Record<string, string>;
};
```

### API Endpoints Overview

**Base URL:** `/api/v1`

**Authentication Endpoints:**
```
POST   /auth/register         Register new user
POST   /auth/login            Login user
POST   /auth/refresh          Refresh token
POST   /auth/logout           Logout user
POST   /auth/forgot-password  Initiate password reset
POST   /auth/reset-password   Reset password with token
GET    /auth/me               Get current user
```

**Campaign Endpoints:**
```
GET    /campaigns             List campaigns (with pagination)
POST   /campaigns             Create campaign
GET    /campaigns/:id         Get campaign details
PUT    /campaigns/:id         Update campaign
DELETE /campaigns/:id         Delete campaign
```

**Content Endpoints:**
```
GET    /content               List content
POST   /content               Create content
GET    /content/:id           Get content
PUT    /content/:id           Update content
DELETE /content/:id           Delete content
POST   /content/:id/publish   Publish content
```

### Documenting Endpoints

Add JSDoc comments to controllers:

```typescript
/**
 * Create new campaign
 * @route POST /campaigns
 * @authentication Required (Bearer token)
 * @body {string} name - Campaign name (required)
 * @body {number} budget - Campaign budget (required)
 * @body {string} [description] - Campaign description
 * @returns {201} Campaign created
 * @example
 * POST /api/v1/campaigns
 * Content-Type: application/json
 * Authorization: Bearer eyJhbGc...
 * 
 * {
 *   "name": "Q4 Campaign",
 *   "budget": 10000,
 *   "description": "Our Q4 election campaign"
 * }
 * 
 * Response (201):
 * {
 *   "success": true,
 *   "data": {
 *     "id": "cuid123",
 *     "name": "Q4 Campaign",
 *     "budget": "10000",
 *     "userId": "user123",
 *     "createdAt": "2024-01-01T00:00:00Z"
 *   }
 * }
 */
export async function createCampaign(
  req: Request,
  res: Response,
): Promise<void> {
  // implementation
}
```

---

## Authentication & Authorization

### JWT Tokens

**Token Structure:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6InVzZXIxMjMiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE2OTAwMDAwMDAsImV4cCI6MTY5MDAwMzYwMH0.
signature
```

**Token Flow:**
```
1. User logs in → Backend generates tokens
   - accessToken (15m expiry)
   - refreshToken (7d expiry)

2. Frontend stores tokens in localStorage

3. Each request includes: Authorization: Bearer <accessToken>

4. Backend verifies token in authMiddleware

5. If expired, frontend calls /auth/refresh with refreshToken

6. Backend returns new accessToken

7. Frontend retries original request with new token
```

### Using Auth in Endpoints

```typescript
// Protected endpoint example
router.get('/campaigns', authMiddleware, async (req, res) => {
  // req.user is available (set by authMiddleware)
  const campaigns = await campaignService.listByUser(req.user.id);
  res.json({ success: true, data: campaigns });
});

// With role check
router.delete('/users/:id', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  // Only ADMIN can delete users
  await userService.delete(req.params.id);
  res.json({ success: true });
});

// With permission check
router.put('/campaigns/:id', authMiddleware, async (req, res) => {
  // Check user owns the campaign
  const campaign = await campaignService.get(req.params.id);
  if (campaign.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new ForbiddenError('You cannot edit this campaign');
  }
  // ... update logic
});
```

---

## Adding New Endpoints

### Step-by-Step Guide

**1. Update Database Schema (if needed):**
```prisma
// prisma/schema.prisma
model MyEntity {
  id    String   @id @default(cuid())
  name  String
  userId String
  user  User     @relation(fields: [userId], references: [id])
}
```

**2. Create Migration:**
```bash
npm run db:migrate:dev
# Specify migration name when prompted
```

**3. Create Service:**
```typescript
// src/services/myEntity.service.ts
export class MyEntityService {
  async create(userId: string, data: CreateMyEntityDTO): Promise<MyEntity> {
    return prisma.myEntity.create({
      data: { ...data, userId },
    });
  }

  async list(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.myEntity.findMany({
        where: { userId },
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.myEntity.count({ where: { userId } }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async get(id: string, userId: string): Promise<MyEntity> {
    const entity = await prisma.myEntity.findUnique({ where: { id } });
    if (!entity || entity.userId !== userId) {
      throw new NotFoundError('Entity not found');
    }
    return entity;
  }

  async update(id: string, userId: string, data: UpdateMyEntityDTO) {
    const entity = await this.get(id, userId);  // Auth check
    return prisma.myEntity.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, userId: string) {
    await this.get(id, userId);  // Auth check
    return prisma.myEntity.delete({ where: { id } });
  }
}
```

**4. Create Routes:**
```typescript
// src/routes/myEntity.routes.ts
import { Router } from 'express';
import { authMiddleware } from '@/middleware/auth';
import { MyEntityController } from '@/controllers/myEntity.controller';

export const myEntityRoutes = Router();
const controller = new MyEntityController();

myEntityRoutes.get('/', authMiddleware, controller.list);
myEntityRoutes.post('/', authMiddleware, controller.create);
myEntityRoutes.get('/:id', authMiddleware, controller.get);
myEntityRoutes.put('/:id', authMiddleware, controller.update);
myEntityRoutes.delete('/:id', authMiddleware, controller.delete);
```

**5. Create Controller:**
```typescript
// src/controllers/myEntity.controller.ts
export class MyEntityController {
  private service = new MyEntityService();

  list = async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const result = await this.service.list(req.user.id, page, limit);
    res.json({ success: true, ...result });
  };

  create = async (req: Request, res: Response) => {
    const { name, description } = createSchema.parse(req.body);
    const entity = await this.service.create(req.user.id, {
      name,
      description,
    });
    res.status(201).json({ success: true, data: entity });
  };

  // ... other methods
}
```

**6. Register Routes in main.ts:**
```typescript
// src/main.ts
import { myEntityRoutes } from '@/routes/myEntity.routes';

app.use('/api/v1/my-entities', myEntityRoutes);
```

**7. Write Tests:**
```typescript
// tests/services/myEntity.service.test.ts
describe('MyEntityService', () => {
  let service: MyEntityService;

  beforeEach(() => {
    service = new MyEntityService();
  });

  it('should create entity', async () => {
    const entity = await service.create('user1', {
      name: 'Test Entity',
    });
    expect(entity).toHaveProperty('id');
  });
});
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- auth.service.test.ts

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Structure

```typescript
describe('CampaignService', () => {
  let service: CampaignService;

  beforeEach(() => {
    service = new CampaignService();
    // Setup test data, mocks, etc.
  });

  describe('create', () => {
    it('should create campaign', async () => {
      const campaign = await service.create('user1', {
        name: 'Test Campaign',
        budget: 1000,
      });

      expect(campaign).toHaveProperty('id');
      expect(campaign.name).toBe('Test Campaign');
    });

    it('should throw error if name is empty', async () => {
      await expect(
        service.create('user1', { name: '', budget: 1000 })
      ).rejects.toThrow('Name is required');
    });
  });
});
```

### Mocking Database

```typescript
import { vi } from 'vitest';

// Mock Prisma
vi.mock('@/database', () => ({
  prisma: {
    campaign: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));
```

---

## Deployment

### Build for Production

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Output in ./dist/ directory
```

### Environment Setup

Create `.env` with production values (or set via environment variables):
```
NODE_ENV=production
DATABASE_URL=<production-db-url>
REDIS_URL=<production-redis-url>
JWT_ACCESS_SECRET=<secure-random-string>
JWT_REFRESH_SECRET=<secure-random-string>
```

### Deployment Options

**Option 1: Render.com**
```bash
# 1. Connect GitHub repository
# 2. Create new Web Service
# 3. Set build command: npm run build
# 4. Set start command: npm run start
# 5. Add environment variables
# 6. Deploy
```

**Option 2: Railway.app**
```bash
# 1. Install Railway CLI: npm i -g @railway/cli
# 2. Login: railway login
# 3. Create project: railway init
# 4. Add PostgreSQL and Redis services
# 5. Set environment variables
# 6. Deploy: railway up
```

**Option 3: Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "run", "start"]
```

### Post-Deployment

1. Verify health check: `GET /health`
2. Check logs for errors
3. Test API endpoints
4. Monitor error tracking (Sentry)
5. Check database connectivity

---

## Troubleshooting

### Database Connection Issues

**Error:** `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution:**
```bash
# Verify PostgreSQL is running
brew services list | grep postgres

# Check DATABASE_URL is correct
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

### Redis Connection Issues

**Error:** `Error: connect ECONNREFUSED 127.0.0.1:6379`

**Solution:**
```bash
# Verify Redis is running
redis-cli ping

# Start Redis if not running
redis-server
```

### Migration Issues

**Error:** `error: relation "User" does not exist`

**Solution:**
```bash
# Run pending migrations
npm run db:migrate:dev

# Or reset database
npm run db:migrate:reset
npm run db:seed
```

### JWT Token Errors

**Error:** `Invalid token`

**Solution:**
- Check JWT_ACCESS_SECRET is set in .env
- Ensure token is not expired
- Verify Authorization header format: `Bearer <token>`

### TypeScript Compilation Errors

**Error:** `error TS2322: Type 'X' is not assignable to type 'Y'`

**Solution:**
```bash
# Check strict mode violations
npm run build

# Fix type issues or add type assertions
const value = someVar as DesiredType;
```

---

## Next Steps

- Review API_DOCUMENTATION.md for all endpoints
- Check DATABASE.md for schema details
- Read TESTING.md for testing setup
- See DEPLOYMENT.md for deployment procedures

## Additional Resources

- Prisma Docs: https://www.prisma.io/docs/
- Express.js Guide: https://expressjs.com/
- TypeScript Handbook: https://www.typescriptlang.org/docs/
- JWT.io: https://jwt.io/
