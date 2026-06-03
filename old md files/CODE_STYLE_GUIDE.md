# Code Style Guide & Conventions

**Last Updated**: Current Session
**Version**: 1.0.0

---

## Table of Contents

1. [General Conventions](#general-conventions)
2. [TypeScript](#typescript)
3. [Backend (Express.js)](#backend-expressjs)
4. [Frontend (React)](#frontend-react)
5. [Testing](#testing)
6. [Comments & Documentation](#comments--documentation)
7. [Naming Conventions](#naming-conventions)
8. [Error Handling](#error-handling)

---

## General Conventions

### File Organization

**Backend:**
```
src/
├── config/           # Configuration files
├── middleware/       # Express middleware
├── routes/           # Route handlers
├── services/         # Business logic (keep these focused)
├── controllers/      # Request handlers
├── types/            # TypeScript types/interfaces
├── utils/            # Utility functions
├── constants/        # Constants
└── main.ts           # Entry point
```

**Frontend:**
```
src/
├── components/       # Reusable components
├── pages/            # Page components
├── services/         # API services
├── store/            # Zustand stores
├── hooks/            # Custom hooks
├── types/            # TypeScript types
├── utils/            # Utility functions
├── styles/           # Global styles
├── config/           # Configuration
├── locales/          # i18n translations
└── main.tsx          # Entry point
```

### Import Organization

```typescript
// 1. External packages
import express from 'express';
import { z } from 'zod';

// 2. Internal modules (absolute imports)
import { authMiddleware } from '@/middleware/auth';
import { UserService } from '@/services/user.service';

// 3. Relative imports
import { helper } from '../utils/helper';

// 4. Side-effect imports (CSS, etc.)
import './styles.css';
```

### Line Length & Formatting

- **Max line length**: 100 characters (hard limit: 120)
- **Indentation**: 2 spaces (never tabs)
- **Semicolons**: Always required
- **Trailing commas**: Use in multi-line objects/arrays

```typescript
// ✅ Good
const config = {
  database: 'postgres',
  port: 3001,
  retries: 3,
};

// ❌ Bad
const config = {
  database: 'postgres',
  port: 3001,
  retries: 3
};
```

---

## TypeScript

### Types & Interfaces

**Use `interface` for object shapes, `type` for unions:**

```typescript
// ✅ Object shapes
interface User {
  id: string;
  email: string;
  role: Role;
}

// ✅ Unions, tuples, primitives
type Role = 'admin' | 'user' | 'viewer';
type Nullable<T> = T | null;
type Result<T> = { success: true; data: T } | { success: false; error: string };

// ✅ Combine when needed
interface ApiResponse extends Result<User> {
  timestamp: Date;
}
```

### Type Annotations

```typescript
// ✅ Always annotate function parameters and return types
function getUserCampaigns(userId: string): Promise<Campaign[]> {
  // ...
}

// ✅ Annotate complex variables
const campaigns: Campaign[] = [];
const userMap: Map<string, User> = new Map();

// ⭕ Type inference okay for obvious cases
const count = 0;  // inferred as number
const name = user.name;  // inferred from user object
```

### Avoid `any`

```typescript
// ❌ Never use 'any'
function process(data: any) {
  return data.value;
}

// ✅ Use unknown when type is truly unknown
function process(data: unknown) {
  if (typeof data === 'object' && data !== null && 'value' in data) {
    return (data as Record<string, unknown>).value;
  }
  throw new Error('Invalid data');
}

// ✅ Or use generics
function process<T>(data: T): T['value'] {
  return data.value;
}
```

### Strict Mode

All projects run with `strict: true` in `tsconfig.json`:
- No implicit `any`
- Strict null checks
- Strict function types
- Strict binding

---

## Backend (Express.js)

### Service Layer Structure

```typescript
// src/services/user.service.ts
export class UserService {
  // Constructor for dependencies
  constructor(
    private emailService: EmailService,
    private cryptoService: CryptoService,
  ) {}

  // Public methods (business logic)
  async register(email: string, password: string): Promise<User> {
    // Validation
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new ConflictError('User already exists');
    }

    // Business logic
    const hashedPassword = await this.cryptoService.hash(password);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    // Side effects
    await this.emailService.sendWelcome(user.email);

    return user;
  }

  // Private helper methods
  private async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }
}
```

### Middleware Pattern

```typescript
// src/middleware/auth.ts
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const token = extractToken(req);
    if (!token) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const user = verifyToken(token);
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

### Controller Pattern

```typescript
// src/controllers/user.controller.ts
export async function register(req: Request, res: Response): Promise<void> {
  try {
    // Validate input
    const { email, password } = registerSchema.parse(req.body);

    // Call service
    const user = await userService.register(email, password);

    // Return response
    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    // Error handling delegated to middleware
    throw error;
  }
}
```

### API Response Format

```typescript
// Always return consistent response format
type SuccessResponse<T> = {
  success: true;
  data: T;
  meta?: { page: number; total: number };
};

type ErrorResponse = {
  success: false;
  error: string;
  code: string;
  details?: Record<string, string>;
};

type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

// Usage
res.json({
  success: true,
  data: campaigns,
  meta: { page: 1, total: 100 },
});
```

### Route Organization

```typescript
// src/routes/campaigns.ts
export const campaignRoutes = Router();

// GET /campaigns
campaignRoutes.get('/', authMiddleware, async (req, res) => {
  const campaigns = await campaignService.list(req.user.id);
  res.json({ success: true, data: campaigns });
});

// POST /campaigns
campaignRoutes.post('/', authMiddleware, async (req, res) => {
  const campaign = await campaignService.create(req.user.id, req.body);
  res.status(201).json({ success: true, data: campaign });
});

// GET /campaigns/:id
campaignRoutes.get('/:id', authMiddleware, async (req, res) => {
  const campaign = await campaignService.get(req.params.id, req.user.id);
  res.json({ success: true, data: campaign });
});
```

---

## Frontend (React)

### Component Structure

```typescript
// src/components/Campaign/CampaignCard.tsx

// 1. Imports
import React from 'react';
import { Campaign } from '@/types/campaign';
import { Button } from '@/components/ui/Button';
import './CampaignCard.css';

// 2. Types
interface CampaignCardProps {
  campaign: Campaign;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

// 3. Component
export const CampaignCard: React.FC<CampaignCardProps> = ({
  campaign,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="campaign-card">
      <h3>{campaign.name}</h3>
      <p>{campaign.description}</p>
      <div className="actions">
        <Button onClick={() => onEdit(campaign.id)}>Edit</Button>
        <Button variant="danger" onClick={() => onDelete(campaign.id)}>
          Delete
        </Button>
      </div>
    </div>
  );
};
```

### Hooks Best Practices

```typescript
// ✅ Custom hook for fetching campaigns
export function useCampaigns() {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    campaignService.list()
      .then(setCampaigns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { campaigns, loading, error };
}

// ✅ Using custom hook
function CampaignList() {
  const { campaigns, loading, error } = useCampaigns();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {campaigns.map((c) => (
        <CampaignCard key={c.id} campaign={c} />
      ))}
    </div>
  );
}
```

### State Management with Zustand

```typescript
// src/store/campaignStore.ts

// 1. Define store interface
interface CampaignStore {
  campaigns: Campaign[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchCampaigns: () => Promise<void>;
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (id: string, campaign: Partial<Campaign>) => void;
  deleteCampaign: (id: string) => void;
}

// 2. Create store
export const useCampaignStore = create<CampaignStore>((set) => ({
  campaigns: [],
  loading: false,
  error: null,

  fetchCampaigns: async () => {
    set({ loading: true });
    try {
      const campaigns = await campaignService.list();
      set({ campaigns, error: null });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  addCampaign: (campaign) =>
    set((state) => ({
      campaigns: [...state.campaigns, campaign],
    })),

  updateCampaign: (id, updates) =>
    set((state) => ({
      campaigns: state.campaigns.map((c) =>
        c.id === id ? { ...c, ...updates } : c,
      ),
    })),

  deleteCampaign: (id) =>
    set((state) => ({
      campaigns: state.campaigns.filter((c) => c.id !== id),
    })),
}));

// 3. Use in components
function CampaignList() {
  const { campaigns, fetchCampaigns } = useCampaignStore();

  React.useEffect(() => {
    fetchCampaigns();
  }, []);

  return <div>{campaigns.map((c) => <div key={c.id}>{c.name}</div>)}</div>;
}
```

### Form Handling

```typescript
// Using React Hook Form + Zod
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// 1. Define schema
const createCampaignSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  budget: z.number().positive('Budget must be positive'),
  description: z.string().optional(),
});

type CreateCampaignFormData = z.infer<typeof createCampaignSchema>;

// 2. Use in component
function CreateCampaignForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCampaignFormData>({
    resolver: zodResolver(createCampaignSchema),
  });

  const onSubmit = async (data: CreateCampaignFormData) => {
    await campaignService.create(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('name')} placeholder="Campaign name" />
      {errors.name && <span>{errors.name.message}</span>}

      <input {...register('budget', { valueAsNumber: true })} type="number" />
      {errors.budget && <span>{errors.budget.message}</span>}

      <button type="submit">Create Campaign</button>
    </form>
  );
}
```

---

## Testing

### Backend Test Structure

```typescript
describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService(mockEmailService, mockCryptoService);
  });

  describe('register', () => {
    it('should register new user', async () => {
      const user = await userService.register('test@example.com', 'password');
      expect(user).toHaveProperty('id');
      expect(user.email).toBe('test@example.com');
    });

    it('should throw error if email already exists', async () => {
      await expect(
        userService.register('existing@example.com', 'password'),
      ).rejects.toThrow('User already exists');
    });
  });
});
```

### Frontend Test Structure

```typescript
describe('CampaignCard', () => {
  it('should render campaign information', () => {
    const campaign = { id: '1', name: 'Test', description: 'Desc' };
    render(<CampaignCard campaign={campaign} onEdit={() => {}} onDelete={() => {}} />);

    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('Desc')).toBeInTheDocument();
  });

  it('should call onEdit when edit button clicked', async () => {
    const onEdit = vi.fn();
    const campaign = { id: '1', name: 'Test', description: 'Desc' };
    render(<CampaignCard campaign={campaign} onEdit={onEdit} onDelete={() => {}} />);

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalledWith('1');
  });
});
```

---

## Comments & Documentation

### JSDoc Comments

```typescript
/**
 * Registers a new user in the system
 * @param email - User's email address
 * @param password - User's password (min 8 chars)
 * @returns Promise<User> - Created user object
 * @throws {ConflictError} If email already exists
 * @throws {ValidationError} If password is too weak
 */
export async function register(
  email: string,
  password: string,
): Promise<User> {
  // implementation
}

/**
 * Fetches campaigns for the current user
 * @returns Array of campaigns with associated content
 * @example
 * const campaigns = await fetchCampaigns();
 * console.log(campaigns[0].name);
 */
function fetchCampaigns(): Promise<Campaign[]> {
  // implementation
}
```

### Inline Comments

```typescript
// ✅ Good: Explains WHY, not WHAT
// Retry with exponential backoff to handle temporary network failures
let delay = 1000;
while (retries < MAX_RETRIES) {
  try {
    return await makeRequest();
  } catch (error) {
    await sleep(delay);
    delay *= 2;
    retries++;
  }
}

// ❌ Bad: Explains obvious WHAT
// Increment retries counter
retries++;

// Multiply delay by 2
delay *= 2;
```

---

## Naming Conventions

### Variables & Functions

```typescript
// ✅ Clear, descriptive names
const userCampaigns = await fetchCampaignsByUser(userId);
const isValidEmail = validateEmail(email);
const MAX_RETRIES = 3;

// ❌ Avoid single letters (except loop indices)
const uc = await fetchCampaignsByUser(userId);  // What is 'uc'?
const valid = validateEmail(email);  // Too generic

// ✅ Boolean variables/functions start with 'is', 'has', 'should'
const isAuthenticated = true;
const hasPermission = user.role === 'admin';
const shouldRefreshToken = expiresAt < Date.now();

function isValidEmail(email: string): boolean {}
function hasUserRole(role: string): boolean {}
```

### File Names

```
// ✅ Good
src/services/campaign.service.ts
src/components/CampaignCard.tsx
src/pages/CampaignList.tsx
src/types/campaign.types.ts

// ❌ Bad
src/services/CampaignService.ts        // Wrong casing for service
src/components/campaigncard.tsx        // All lowercase for component
src/pages/CampaignListPage.tsx         // "Page" suffix redundant
```

### Class & Interface Names

```typescript
// ✅ Use PascalCase, service suffix for services
export class CampaignService {}
export class UserRepository {}

// ✅ Use PascalCase with 'I' prefix for interfaces (optional)
export interface User {}
export interface ICampaignService {}  // Or without 'I'

// ❌ Avoid
export class campaignService {}  // Should be PascalCase
export interface user {}  // Should be PascalCase
```

### Constants

```typescript
// ✅ Uppercase with underscores
const MAX_CAMPAIGNS_PER_USER = 100;
const API_TIMEOUT_MS = 30000;
const DEFAULT_PAGE_SIZE = 20;

// ❌ Avoid
const maxCampaigns = 100;  // Should be UPPER_CASE
const max_campaigns = 100;  // Not conventional
```

---

## Error Handling

### Error Classes

```typescript
// src/types/errors.ts
export class ApplicationError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends ApplicationError {
  constructor(
    message: string,
    public details?: Record<string, string>,
  ) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

export class UnauthorizedError extends ApplicationError {
  constructor(message = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 401);
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message = 'Resource not found') {
    super(message, 'NOT_FOUND', 404);
  }
}

export class ConflictError extends ApplicationError {
  constructor(message = 'Resource already exists') {
    super(message, 'CONFLICT', 409);
  }
}
```

### Backend Error Handling

```typescript
// ✅ Throw specific errors
async function createCampaign(data: CreateCampaignDTO): Promise<Campaign> {
  // Validate
  if (!data.name) {
    throw new ValidationError('Campaign name is required');
  }

  // Check for existing
  const existing = await prisma.campaign.findFirst({
    where: { name: data.name, userId: data.userId },
  });
  if (existing) {
    throw new ConflictError(`Campaign "${data.name}" already exists`);
  }

  // Create and return
  return prisma.campaign.create({ data });
}

// ✅ Catch and handle
try {
  const campaign = await createCampaign(data);
  res.status(201).json({ success: true, data: campaign });
} catch (error) {
  if (error instanceof ValidationError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      details: error.details,
    });
  } else if (error instanceof ApplicationError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      code: error.code,
    });
  } else {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
```

### Frontend Error Handling

```typescript
// ✅ Handle API errors
async function handleCreateCampaign(data: Campaign) {
  try {
    const result = await campaignService.create(data);
    showSuccessToast('Campaign created successfully');
    navigate('/campaigns');
  } catch (error) {
    if (error.response?.status === 409) {
      showErrorToast('Campaign already exists');
    } else if (error.response?.status === 400) {
      showErrorToast(error.response.data.message);
    } else {
      showErrorToast('Failed to create campaign');
    }
  }
}

// ✅ Error boundary
export class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return <ErrorPage error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

---

## Linting & Formatting

All projects use:
- **ESLint**: TypeScript rules configured
- **Prettier**: Code formatting (2-space indent, 100-char line)

### Pre-commit Hook

Automatically runs `npm run lint` before committing (configured in git hooks).

**To run manually:**
```bash
npm run lint           # Check linting errors
npm run lint:fix      # Auto-fix linting errors
npm run format        # Format with Prettier
```

---

## Design Principle

### Never Use Standard Dark Mode

⚠️ **CRITICAL**: Never use standard dark-mode or generic gray-900 backgrounds.

Instead, use custom branded colors specified in REQUIREMENTS_TEMPLATE.md section 14.

**Example:**
```typescript
// ❌ NEVER use standard dark colors
className="bg-gray-900 text-white"

// ✅ Use branded colors
className="bg-netawin-dark text-netawin-light"

// In Tailwind config:
theme: {
  colors: {
    'netawin-dark': '#1a1a2e',    // Custom brand color
    'netawin-light': '#f5f5f5',   // Custom brand color
  }
}
```

---

## References

- TypeScript Handbook: https://www.typescriptlang.org/docs/
- React Best Practices: https://react.dev/
- Express.js Guide: https://expressjs.com/
- Prettier Docs: https://prettier.io/docs/
- ESLint Docs: https://eslint.org/docs/
