# Testing & Storybook Guide

## Overview

This project includes comprehensive testing setup with:
- ✅ **Unit Tests** - Component and function testing with Vitest
- ✅ **Integration Tests** - Full workflow testing (auth flows, navigation)
- ✅ **Component Testing** - React component tests with React Testing Library
- ✅ **Test Utilities** - Custom render functions, test data factories, mock APIs
- ✅ **Storybook** - Interactive component documentation and development
- ✅ **MSW (Mock Service Worker)** - API mocking for consistent tests

---

## Quick Start

### Install dependencies
```bash
npm install
```

### Run tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm run test:coverage
```

### Start Storybook
```bash
npm run storybook
```

---

## File Structure

```
src/
├── test/
│   ├── test-utils.tsx          # Custom render with providers
│   ├── mock-api.ts              # Mock API responses (MSW)
│   ├── factories.ts             # Test data factories
│   └── integration.auth.test.tsx # Auth flow integration tests
├── pages/
│   └── auth/
│       ├── LoginPage.tsx        # Component
│       └── LoginPage.test.tsx   # Unit tests
├── components/
│   └── ui/
│       ├── Button.tsx           # Component
│       ├── Button.test.tsx      # Unit tests
│       └── Button.stories.tsx   # Storybook stories
└── test-setup.ts               # Global test configuration
```

---

## Test Types

### 1. Unit Tests

Test individual components in isolation.

**Example: LoginPage.test.tsx**
- Component rendering
- Form validation
- User interactions
- Accessibility
- State changes

```bash
npm test -- LoginPage.test
```

**Example: Button.test.tsx**
- Rendering with different props
- Variants and sizes
- Disabled and loading states
- Event handlers
- Accessibility attributes

```bash
npm test -- Button.test
```

### 2. Integration Tests

Test complete workflows and feature interactions.

**Example: integration.auth.test.tsx**
- Full login workflow
- User registration flow
- Password reset flow
- Protected route access

```bash
npm test -- integration
```

### 3. E2E Tests (Optional)

For end-to-end testing across the entire application, consider:
- [Playwright](https://playwright.dev/)
- [Cypress](https://www.cypress.io/)

---

## Test Utilities

### Custom Render Function

Wraps components with all necessary providers (Router, React Query, etc).

```typescript
import { render, screen } from '@/test/test-utils';
import MyComponent from '@/pages/MyComponent';

test('renders component', () => {
  render(<MyComponent />, { route: '/my-route' });
  expect(screen.getByText('Hello')).toBeInTheDocument();
});
```

### Test Data Factories

Generate consistent mock data for tests.

```typescript
import { createMockUser, createMockLoginFormData } from '@/test/factories';

test('login with mock user', () => {
  const user = createMockUser({ email: 'custom@example.com' });
  const formData = createMockLoginFormData();
  
  // Use in tests...
});
```

### Mock API Responses

MSW handles API mocking automatically via test-setup.ts.

```typescript
// API calls are automatically mocked based on handlers in mock-api.ts
// To override for specific tests:

import { server } from 'vitest/setup'; // From test-setup.ts
import { http, HttpResponse } from 'msw';

test('custom API response', () => {
  server.use(
    http.get('/api/users', () => {
      return HttpResponse.json({ data: [] });
    }),
  );
});
```

---

## Writing Tests

### 1. Component Rendering Test

```typescript
test('should render component', () => {
  render(<MyComponent />);
  expect(screen.getByText('Expected text')).toBeInTheDocument();
});
```

### 2. User Interaction Test

```typescript
test('should handle user input', async () => {
  const user = userEvent.setup();
  render(<MyComponent />);
  
  await user.type(screen.getByLabelText('Input'), 'text');
  await user.click(screen.getByRole('button'));
  
  expect(screen.getByText('Success')).toBeInTheDocument();
});
```

### 3. Form Validation Test

```typescript
test('should validate form', async () => {
  const user = userEvent.setup();
  render(<LoginPage />);
  
  await user.type(screen.getByLabelText('Email'), 'invalid');
  await user.click(screen.getByRole('button', { name: /submit/i }));
  
  expect(screen.getByText('Invalid email')).toBeInTheDocument();
});
```

### 4. Integration Test

```typescript
test('complete login flow', async () => {
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  
  // Navigate to login
  await user.click(screen.getByRole('link', { name: /login/i }));
  
  // Fill form
  await user.type(screen.getByLabelText('Email'), 'test@example.com');
  await user.type(screen.getByLabelText('Password'), 'Password123!');
  
  // Submit
  await user.click(screen.getByRole('button', { name: /sign in/i }));
  
  // Verify redirect
  await waitFor(() => {
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});
```

---

## Coverage Goals

- **Lines**: 80%+
- **Functions**: 80%+
- **Branches**: 80%+
- **Statements**: 80%+

Check coverage:
```bash
npm run test:coverage
```

Coverage report will be generated in `coverage/` directory.

---

## Storybook

Interactive component documentation and development environment.

### Start Storybook
```bash
npm run storybook
```

Opens at `http://localhost:6006`

### Writing Stories

Create a `.stories.tsx` file next to your component:

```typescript
// Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta = {
  title: 'Components/UI/Button',
  component: Button,
  tags: ['autodocs'],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Click me',
    variant: 'primary',
  },
};

export const Loading: Story = {
  args: {
    children: 'Loading...',
    isLoading: true,
  },
};
```

### Story Best Practices

1. **One file per story type** - Create separate story for each variant
2. **Use args** - Make components interactive with Storybook controls
3. **Document props** - Use argTypes to document prop options
4. **Show states** - Display all component states
5. **Include playground** - Show interactive prop combinations

---

## Common Testing Patterns

### Testing Async Operations

```typescript
test('async operation', async () => {
  render(<MyComponent />);
  
  // Trigger async action
  await user.click(screen.getByRole('button'));
  
  // Wait for async result
  await waitFor(() => {
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });
});
```

### Testing Error States

```typescript
test('error handling', async () => {
  server.use(
    http.get('/api/data', () => {
      return HttpResponse.json(
        { error: 'Server error' },
        { status: 500 },
      );
    }),
  );
  
  render(<MyComponent />);
  
  await waitFor(() => {
    expect(screen.getByText('Error occurred')).toBeInTheDocument();
  });
});
```

### Testing Navigation

```typescript
test('navigation', async () => {
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  
  await user.click(screen.getByRole('link', { name: /go to page/i }));
  
  await waitFor(() => {
    expect(screen.getByText('Page Content')).toBeInTheDocument();
  });
});
```

### Testing Conditional Rendering

```typescript
test('conditional rendering', () => {
  const { rerender } = render(<Component isVisible={true} />);
  expect(screen.getByText('Visible')).toBeInTheDocument();
  
  rerender(<Component isVisible={false} />);
  expect(screen.queryByText('Visible')).not.toBeInTheDocument();
});
```

---

## Best Practices

✅ **DO:**
- Write tests that reflect user behavior
- Use semantic queries (`getByRole`, `getByLabelText`)
- Test component contracts, not implementation
- Keep tests focused and readable
- Use descriptive test names
- Mock external dependencies
- Isolate tests from each other

❌ **DON'T:**
- Test implementation details
- Use `querySelector` for tests
- Create tests that depend on other tests
- Mock what you're testing
- Write tests that are too specific
- Ignore accessibility in tests
- Copy-paste test code

---

## Troubleshooting

### Tests not running
```bash
# Make sure dependencies are installed
npm install

# Clear cache
rm -rf node_modules/.vitest
npm test
```

### Import errors in tests
- Ensure path aliases (@/) are configured in both:
  - `vite.config.ts` ✓
  - `vitest.config.ts` ✓
  - `tsconfig.json` ✓

### Async test failures
- Use `waitFor()` for async assertions
- Increase timeout if needed: `{ timeout: 5000 }`
- Check if API mocks are set up in `test-setup.ts`

### Storybook build errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Storybook cache
rm -rf node_modules/.cache

# Try again
npm run storybook
```

---

## Additional Resources

- [Vitest Docs](https://vitest.dev/)
- [React Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [MSW Documentation](https://mswjs.io/)
- [Storybook Docs](https://storybook.js.org/docs/react/get-started)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## Running Tests in CI/CD

### GitHub Actions Example

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm test
      - run: npm run test:coverage
```

---

**Last Updated**: May 24, 2026
