# Test Directory

This directory contains all test utilities, mock data, and integration tests for the NetaWin frontend.

## File Structure

```
test/
├── test-utils.tsx              # Custom React Testing Library setup with providers
├── mock-api.ts                 # MSW (Mock Service Worker) API handlers
├── factories.ts                # Test data factory functions
└── integration.auth.test.tsx   # Integration tests for auth flows
```

## Quick Start

### Run Tests
```bash
npm test                  # Run all tests
npm test -- --watch      # Watch mode
npm run test:coverage    # With coverage report
npm run test:ui          # Visual UI
```

### Create a New Test

```typescript
import { describe, it, expect } from 'vitest';
import { screen } from '@/test/test-utils';
import { render } from '@/test/test-utils';

describe('MyComponent', () => {
  it('should render', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

## Key Utilities

### test-utils.tsx

Custom render function that wraps components with necessary providers:

```typescript
import { render, screen } from '@/test/test-utils';

// Renders with Router, React Query, and all providers
render(<MyComponent />, { route: '/my-route' });
```

### mock-api.ts

Pre-configured MSW handlers for API mocking:

```typescript
// Automatically mocked in tests
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout
POST /api/auth/refresh
POST /api/auth/forgot-password
POST /api/auth/reset-password
GET /api/users/profile
```

### factories.ts

Generate consistent test data:

```typescript
import { createMockUser, createMockLoginFormData } from '@/test/factories';

const user = createMockUser({ email: 'custom@test.com' });
const formData = createMockLoginFormData();
```

## Available Factories

- `createMockUser()` - Test user object
- `createMockAuthResponse()` - Auth response
- `createMockCampaign()` - Campaign object
- `createMockContent()` - Content object
- `createMockAgent()` - Agent object
- `createMockVoter()` - Voter object
- `createMockAnalytics()` - Analytics data
- `createMockLoginFormData()` - Login form data
- `createMockRegisterFormData()` - Register form data
- `createMockForgotPasswordFormData()` - Password reset request
- `createMockResetPasswordFormData()` - Password reset
- `createMockList()` - Generate multiple objects
- `createMockPaginatedResponse()` - Paginated API response

## Test Patterns

### Component Rendering
```typescript
test('renders component', () => {
  render(<MyComponent />);
  expect(screen.getByText('text')).toBeInTheDocument();
});
```

### User Interaction
```typescript
test('handles click', async () => {
  const user = userEvent.setup();
  render(<MyComponent />);
  
  await user.click(screen.getByRole('button'));
  
  expect(screen.getByText('result')).toBeInTheDocument();
});
```

### Form Submission
```typescript
test('submits form', async () => {
  const user = userEvent.setup();
  render(<LoginPage />);
  
  const formData = createMockLoginFormData();
  await user.type(screen.getByLabelText(/email/i), formData.email);
  await user.type(screen.getByLabelText(/password/i), formData.password);
  await user.click(screen.getByRole('button', { name: /submit/i }));
  
  // Verify result
  await waitFor(() => {
    expect(screen.getByText(/success/i)).toBeInTheDocument();
  });
});
```

### API Mocking
```typescript
import { server } from 'vitest/setup';
import { http, HttpResponse } from 'msw';

test('handles API error', async () => {
  server.use(
    http.get('/api/data', () => {
      return HttpResponse.json({ error: 'Server error' }, { status: 500 });
    }),
  );
  
  render(<MyComponent />);
  
  await waitFor(() => {
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });
});
```

## Coverage Goals

- **Lines**: 80%+
- **Functions**: 80%+
- **Branches**: 80%+
- **Statements**: 80%+

Check coverage with: `npm run test:coverage`

## Best Practices

✅ **Use semantic queries**: `getByRole`, `getByLabelText`, `getByText`
✅ **Test user behavior**: Not implementation details
✅ **Keep tests isolated**: No dependencies between tests
✅ **Use factories**: For consistent mock data
✅ **Mock APIs**: Use MSW handlers
✅ **Test accessibility**: Verify ARIA attributes

## Common Issues

**Tests timeout?**
- Use `waitFor()` for async operations
- Increase timeout: `{ timeout: 5000 }`

**Module not found errors?**
- Ensure `@/` alias is in `vitest.config.ts`
- Check `tsconfig.json` paths

**API calls failing?**
- Verify handlers in `mock-api.ts`
- Check MSW is running (`test-setup.ts`)

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [MSW Documentation](https://mswjs.io/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

**For complete testing guide, see**: `../TESTING.md`
