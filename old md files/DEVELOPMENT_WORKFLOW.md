# Development Workflow & Conventions

**Last Updated**: Current Session
**Version**: 1.0.0

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Daily Workflow](#daily-workflow)
3. [Before Starting Development](#before-starting-development)
4. [Development Process](#development-process)
5. [Testing Requirements](#testing-requirements)
6. [Code Review Process](#code-review-process)
7. [Debugging Tips](#debugging-tips)
8. [Common Tasks](#common-tasks)

---

## Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL running locally
- Redis running locally
- Git configured with your name and email

### Initial Setup

**1. Clone the repository:**
```bash
git clone <repository-url>
cd netawin
```

**2. Verify environment (optional):**
```bash
# macOS/Linux
chmod +x verify-environment.sh
./verify-environment.sh

# Windows
powershell -ExecutionPolicy Bypass -File verify-environment.ps1
```

**3. Install backend dependencies:**
```bash
cd nw-backend
npm install
```

**4. Set up backend database:**
```bash
# Run Prisma migrations
npm run db:migrate:dev

# Optional: Seed with test data
npm run db:seed
```

**5. Install frontend dependencies:**
```bash
cd ../nw-frontend
npm install
```

**6. Verify both environments:**
```bash
# Backend
cd nw-backend
npm run config:validate

# Frontend
cd ../nw-frontend
npm run build
```

---

## Daily Workflow

### Morning: Starting Your Day

**1. Pull latest changes:**
```bash
git checkout develop
git pull origin develop
```

**2. Create feature branch:**
```bash
git checkout -b feature/your-feature-name
```

**3. Install any new dependencies:**
```bash
npm install  # in respective directory
```

**4. Run existing tests to ensure everything works:**
```bash
npm test
```

**5. Start development servers:**
```bash
# Terminal 1 - Backend
cd nw-backend
npm run dev

# Terminal 2 - Frontend (new terminal)
cd nw-frontend
npm run dev
```

**6. Open in browser:**
```
http://localhost:5173
```

---

## Before Starting Development

### Pre-flight Checklist

- [ ] On correct branch: `feature/your-feature-name` (not `main` or `develop`)
- [ ] Latest code pulled: `git pull origin feature/your-feature-name`
- [ ] All dependencies installed: `npm install`
- [ ] No uncommitted changes: `git status` (should be clean)
- [ ] Database is running: Try `psql -U postgres -d netawin_dev -c "SELECT 1"`
- [ ] Redis is running: `redis-cli ping` returns `PONG`
- [ ] Tests passing: `npm test` in both directories
- [ ] No TypeScript errors: `npm run build` completes successfully

---

## Development Process

### Step 1: Feature Planning

**Before coding:**
1. Create an issue/ticket with requirements
2. Assign to yourself
3. Move to "In Progress"
4. Review the REQUIREMENTS_TEMPLATE.md for feature guidelines

**Understand the scope:**
- What component/module needs changes?
- What endpoints/services are affected?
- What database changes are needed?
- What tests need to be written?
- What UI changes are needed?

### Step 2: Start Development

**Backend changes:**
```bash
cd nw-backend

# Create/update endpoints in src/routes/
# Create/update services in src/services/
# Create/update controllers in src/controllers/
# Update database schema if needed in prisma/schema.prisma

# Run migrations if schema changed
npm run db:migrate:dev

# Test endpoint with curl or Postman
curl -X GET http://localhost:3001/api/v1/endpoint
```

**Frontend changes:**
```bash
cd nw-frontend

# Create/update components in src/components/
# Create/update pages in src/pages/
# Create/update services in src/services/
# Update types in src/types/

# Test component rendering
npm run dev  # Check browser
```

### Step 3: Run Tests Locally

**Backend:**
```bash
cd nw-backend

# Run all tests
npm test

# Run specific test file
npm test -- src/services/auth.service.test.ts

# Run in watch mode (re-run on file changes)
npm run test:watch

# Check coverage
npm run test:coverage
```

**Frontend:**
```bash
cd nw-frontend

# Run all tests
npm test

# Run specific test file
npm test -- src/components/Button.test.tsx

# Run in watch mode
npm run test:watch

# Check coverage
npm run test:coverage
```

### Step 4: Build & Verify

**Backend:**
```bash
cd nw-backend

# Check for TypeScript errors
npm run build

# Verify tests still pass
npm test

# Check code quality
npm run lint  # If linter configured
```

**Frontend:**
```bash
cd nw-frontend

# Build for production
npm run build

# Check bundle size
# (output shows after successful build)

# Preview production build
npm run preview
```

### Step 5: Commit Code

```bash
# Stage specific files (or all with .)
git add src/services/feature.service.ts
git add src/components/FeatureComponent.tsx

# Commit with message
git commit -m "feat: add feature X

- Added new endpoint POST /api/v1/feature
- Added FeatureComponent with tests
- Updated state management for feature

Closes #123"

# Or use interactive commit (recommended)
git commit  # Opens editor for detailed commit message
```

**Commit Message Format**:
```
<type>(<scope>): <subject>

<body>

<footer>
```

See [Commit Message Conventions](#commit-message-conventions) below.

### Step 6: Push & Create Pull Request

**Push to remote:**
```bash
git push origin feature/your-feature-name
```

**Create PR on GitHub:**
1. Go to repository on GitHub
2. Click "New Pull Request"
3. Select `develop` as base branch
4. Write description:
   - **What**: Brief summary of changes
   - **Why**: Business reason or issue number
   - **How**: Technical approach
   - **Testing**: How to test the changes
   - **Screenshots** (if UI changes): Before/after

**PR Template:**
```markdown
## What
Fixed login validation issue, now checks password length

## Why
Closes #456 - Users could submit invalid passwords

## How
- Added client-side validation with Zod schema
- Added server-side validation check
- Returns 400 with error message for invalid password

## Testing
1. Try to login with password < 8 characters
2. Should see error message
3. Try with valid password
4. Should proceed to dashboard

## Screenshots
[Before]: Login accepted invalid password
[After]: Shows "Password must be at least 8 characters"
```

---

## Testing Requirements

### Minimum Coverage

- **Lines**: 80% minimum
- **Branches**: 80% minimum
- **Functions**: 90% minimum
- **Critical paths**: 100% coverage

### What to Test

**Backend:**
- ✅ All service methods
- ✅ All API endpoints
- ✅ All error scenarios
- ✅ All validation rules
- ✅ Edge cases (empty arrays, null values, etc.)

**Frontend:**
- ✅ Component rendering
- ✅ User interactions
- ✅ Form validation
- ✅ API integration
- ✅ State management
- ✅ Error boundaries

### Test Pattern

**Backend Example:**
```typescript
describe('AuthService', () => {
  describe('login', () => {
    it('should return user and tokens on valid credentials', async () => {
      const user = await authService.login('test@example.com', 'password123');
      expect(user).toHaveProperty('accessToken');
      expect(user).toHaveProperty('refreshToken');
    });

    it('should throw error on invalid email', async () => {
      await expect(
        authService.login('invalid@example.com', 'password123')
      ).rejects.toThrow('User not found');
    });
  });
});
```

**Frontend Example:**
```typescript
describe('LoginForm', () => {
  it('should render form fields', () => {
    render(<LoginForm />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('should show validation error for invalid email', async () => {
    render(<LoginForm />);
    const emailInput = screen.getByLabelText('Email');
    
    await userEvent.type(emailInput, 'invalid-email');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    
    expect(screen.getByText('Invalid email format')).toBeInTheDocument();
  });
});
```

---

## Code Review Process

### Before Requesting Review

1. **Ensure tests pass locally:**
   ```bash
   npm test
   npm run build
   ```

2. **Self-review your code:**
   - Does it match the requirements?
   - Is it well-commented?
   - Are there edge cases?
   - Did I add tests?
   - Does it follow code style?

3. **Update documentation:**
   - API endpoints documented in comments?
   - README updated if needed?
   - Migration guide if database changed?

### During Code Review

**Reviewers should check:**
- [ ] Code follows style guide
- [ ] Tests cover all scenarios
- [ ] No security issues
- [ ] No performance issues
- [ ] Backward compatible
- [ ] Documentation updated
- [ ] Error handling complete

**Reviewer Comments:**
- ✅ **LGTM** (Looks Good To Me) - Ready to merge
- 💬 **Comment** - Non-blocking suggestion
- 🤔 **Question** - Need clarification
- ⚠️ **Change Requested** - Must fix before merge

### Addressing Review Comments

```bash
# Make requested changes
git add .
git commit -m "chore: address review comments

- Fixed validation check
- Added test for edge case
- Updated comment for clarity"

# Push changes (no need to create new PR)
git push origin feature/your-feature-name
```

### Merging

**Only after:**
- ✅ All CI/CD checks pass (tests, linting, builds)
- ✅ At least 1 approval from code review
- ✅ No conflicts with `develop` branch
- ✅ Branch is up-to-date with `develop`

**Merge process:**
1. Click "Squash and merge" or "Rebase and merge" on GitHub
2. Delete the branch after merging
3. Close related issue

---

## Debugging Tips

### Backend Debugging

**Enable verbose logging:**
```bash
# In .env.development
DEBUG=netawin:*
LOG_LEVEL=debug
VERBOSE_LOGGING=true
```

**Debug specific request:**
```bash
# Add console.log in your service
console.log('🔍 Debug info:', { userId, campaignId });

# Or use debugger
debugger;  // Pauses execution (if running with --inspect)

npm run dev --inspect
# Then open chrome://inspect
```

**Test endpoint directly:**
```bash
# Test GET endpoint
curl -X GET http://localhost:3001/api/v1/campaigns \
  -H "Authorization: Bearer <token>"

# Test POST endpoint
curl -X POST http://localhost:3001/api/v1/campaigns \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"Test","budget":1000}'
```

**Check database directly:**
```bash
# Open PostgreSQL shell
psql -U postgres -d netawin_dev

# Check tables
\dt

# Query table
SELECT * FROM "User" LIMIT 5;

# Exit
\q
```

### Frontend Debugging

**React DevTools:**
1. Install React DevTools browser extension
2. Open DevTools (F12)
3. Go to "Components" tab
4. Inspect component tree
5. Check props and state

**Check network requests:**
1. Open DevTools (F12)
2. Go to "Network" tab
3. Perform action
4. See API requests and responses

**Check application state:**
```typescript
// In browser console
import { useAuthStore } from '@/store/auth';
const store = useAuthStore.getState();
console.log('Auth state:', store);
```

**Debug component rendering:**
```typescript
// Add at top of component
console.log('ComponentName rendered', { props, state });

// Or use React.memo + debugger
const MyComponent = React.memo(({ data }) => {
  debugger;  // Pauses here when component renders
  return <div>{data}</div>;
});
```

---

## Common Tasks

### Adding a New Backend Endpoint

**1. Define database schema (if needed):**
```prisma
// prisma/schema.prisma
model MyEntity {
  id        String   @id @default(cuid())
  name      String
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**2. Create migration:**
```bash
npm run db:migrate:dev
# Adds to prisma/migrations/
```

**3. Create service:**
```typescript
// src/services/myEntity.service.ts
export class MyEntityService {
  async create(data: CreateMyEntityDTO) {
    return prisma.myEntity.create({ data });
  }

  async list(userId: string) {
    return prisma.myEntity.findMany({ where: { userId } });
  }

  async get(id: string) {
    return prisma.myEntity.findUnique({ where: { id } });
  }

  async update(id: string, data: UpdateMyEntityDTO) {
    return prisma.myEntity.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.myEntity.delete({ where: { id } });
  }
}
```

**4. Create routes:**
```typescript
// src/routes/myEntity.routes.ts
router.get('/', getList);  // GET /my-entities
router.post('/', create);  // POST /my-entities
router.get('/:id', get);   // GET /my-entities/:id
router.put('/:id', update);  // PUT /my-entities/:id
router.delete('/:id', delete);  // DELETE /my-entities/:id
```

**5. Write tests:**
```typescript
// src/services/myEntity.service.test.ts
describe('MyEntityService', () => {
  it('should create entity', async () => {
    const entity = await service.create({ name: 'Test' });
    expect(entity).toHaveProperty('id');
  });
});
```

### Adding a New Frontend Page

**1. Create page component:**
```typescript
// src/pages/MyPage.tsx
export function MyPage() {
  return <div>My Page</div>;
}
```

**2. Add to router:**
```typescript
// src/router/index.tsx
const routes = [
  // ... other routes
  {
    path: '/my-page',
    element: <MyPage />,
    protected: true,  // if needs auth
  },
];
```

**3. Add navigation link:**
```typescript
// src/components/Navigation.tsx
<Link to="/my-page">My Page</Link>
```

**4. Write tests:**
```typescript
// src/pages/MyPage.test.tsx
describe('MyPage', () => {
  it('should render', () => {
    render(<MyPage />);
    expect(screen.getByText('My Page')).toBeInTheDocument();
  });
});
```

### Running Database Migrations

```bash
cd nw-backend

# Show pending migrations
npm run db:migrate:status

# Apply migrations (dev)
npm run db:migrate:dev

# Apply migrations (production)
npm run db:migrate:prod

# Reset database (careful! deletes all data)
npm run db:migrate:reset

# Seed database
npm run db:seed
```

### Checking for Dependency Updates

```bash
# Check for outdated packages
npm outdated

# Update to latest versions
npm update

# Update specific package
npm install <package>@latest
```

---

## Commit Message Conventions

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, semicolons, etc.)
- **refactor**: Code restructuring without feature changes
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **chore**: Build, dependency, or tooling changes
- **ci**: CI/CD changes

### Scope

Component, module, or feature affected. Examples:
- `auth`
- `campaign`
- `content`
- `login-form`
- `button`

### Subject

- Imperative mood: "add" not "adds" or "added"
- Don't capitalize first letter
- No period at end
- Max 50 characters

### Body

- Explain what and why, not how
- Each line max 72 characters
- Separate from subject with blank line

### Footer

- Breaking changes: `BREAKING CHANGE: description`
- Fixes issue: `Closes #123` or `Fixes #123`

### Examples

```
feat(auth): add password reset flow

- Add forgot password endpoint POST /auth/forgot-password
- Add reset password endpoint POST /auth/reset-password
- Add email service for password reset links
- Add frontend pages for password reset flow

Closes #456

---

fix(content): prevent duplicate content publishing

If a content item was in the queue twice, it could be
published twice. Now prevents duplicate publish jobs.

Closes #789

---

docs(readme): update setup instructions

Added instructions for Windows users and clarified
database setup steps.

---

refactor(campaign): extract filter logic to utility

Moved filtering logic from CampaignService to separate
utils/campaignFilters.ts for reusability.
```

---

## Next Steps

- Read backend-specific guide: `nw-backend/DOCUMENTATION.md`
- Read frontend-specific guide: `nw-frontend/DOCUMENTATION.md`
- Review code style guide: `CODE_STYLE_GUIDE.md`
- Review git workflow: `GIT_WORKFLOW.md`
