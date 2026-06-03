# Continuing the Testing Implementation

This guide shows how to continue testing for other pages and components using the patterns established in Prompt 3.7.

---

## Next Components to Test

### 1. RegisterPage Tests

Follow the same structure as `LoginPage.test.tsx`:

```typescript
// src/pages/auth/RegisterPage.test.tsx

import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterPage from '@/pages/auth/RegisterPage';
import { render } from '@/test/test-utils';
import { createMockRegisterFormData } from '@/test/factories';

describe('RegisterPage', () => {
  describe('Component Rendering', () => {
    it('should render registration form', () => {
      render(<RegisterPage />, { route: '/auth/register' });
      
      expect(screen.getByText('Create your account')).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: /agree to terms/i })).toBeInTheDocument();
    });

    it('should have link to login page', () => {
      render(<RegisterPage />, { route: '/auth/register' });
      
      const loginLink = screen.getByRole('link', { name: /already have an account/i });
      expect(loginLink).toHaveAttribute('href', '/auth/login');
    });
  });

  describe('Form Validation', () => {
    it('should validate password confirmation', async () => {
      const user = userEvent.setup();
      render(<RegisterPage />, { route: '/auth/register' });

      const formData = createMockRegisterFormData({ confirmPassword: 'Different123!' });
      
      await user.type(screen.getByLabelText(/^password/i), formData.password);
      await user.type(screen.getByLabelText(/confirm password/i), formData.confirmPassword);
      await user.click(screen.getByRole('button', { name: /create account/i }));

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });

    it('should validate terms acceptance', async () => {
      const user = userEvent.setup();
      render(<RegisterPage />, { route: '/auth/register' });

      const formData = createMockRegisterFormData();
      
      await user.type(screen.getByLabelText(/email/i), formData.email);
      await user.type(screen.getByLabelText(/^password/i), formData.password);
      await user.type(screen.getByLabelText(/confirm password/i), formData.confirmPassword);
      await user.type(screen.getByLabelText(/full name/i), formData.fullName);
      
      // Don't check terms
      await user.click(screen.getByRole('button', { name: /create account/i }));

      await waitFor(() => {
        expect(screen.getByText(/must agree to terms/i)).toBeInTheDocument();
      });
    });
  });

  describe('User Interactions', () => {
    it('should submit valid registration', async () => {
      const user = userEvent.setup();
      render(<RegisterPage />, { route: '/auth/register' });

      const formData = createMockRegisterFormData();
      
      await user.type(screen.getByLabelText(/email/i), formData.email);
      await user.type(screen.getByLabelText(/^password/i), formData.password);
      await user.type(screen.getByLabelText(/confirm password/i), formData.confirmPassword);
      await user.type(screen.getByLabelText(/full name/i), formData.fullName);
      await user.click(screen.getByRole('checkbox', { name: /agree to terms/i }));
      await user.click(screen.getByRole('button', { name: /create account/i }));

      await waitFor(() => {
        expect(screen.queryByText(/error/i)).not.toBeInTheDocument();
      });
    });
  });
});
```

### 2. Input Component Tests

```typescript
// src/components/ui/Input.test.tsx

import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';
import { render } from '@/test/test-utils';

describe('Input', () => {
  describe('Rendering', () => {
    it('should render input field', () => {
      render(<Input label="Email" />);
      
      expect(screen.getByLabelText('Email')).toBeInTheDocument();
    });

    it('should render with placeholder', () => {
      render(<Input placeholder="Enter email" />);
      
      expect(screen.getByPlaceholderText('Enter email')).toBeInTheDocument();
    });

    it('should render error message', () => {
      render(<Input label="Email" error="Email is required" />);
      
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });

    it('should mark required fields', () => {
      render(<Input label="Email" required />);
      
      const label = screen.getByText(/email/i);
      expect(label.querySelector('[aria-label*="required"]')).toBeInTheDocument();
    });
  });

  describe('User Input', () => {
    it('should accept typed input', async () => {
      const user = userEvent.setup();
      render(<Input label="Email" type="email" data-testid="email-input" />);
      
      const input = screen.getByTestId('email-input') as HTMLInputElement;
      await user.type(input, 'test@example.com');
      
      expect(input.value).toBe('test@example.com');
    });

    it('should handle different input types', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Input type="password" data-testid="pwd-input" />);
      
      let input = screen.getByTestId('pwd-input') as HTMLInputElement;
      expect(input.type).toBe('password');
      
      rerender(<Input type="email" data-testid="email-input" />);
      input = screen.getByTestId('email-input') as HTMLInputElement;
      expect(input.type).toBe('email');
    });
  });

  describe('Disabled State', () => {
    it('should be disabled when disabled prop is true', () => {
      render(<Input label="Name" disabled />);
      
      const input = screen.getByLabelText('Name');
      expect(input).toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('should have associated label', () => {
      render(<Input label="Email" htmlFor="email-input" id="email-input" />);
      
      const label = screen.getByText('Email');
      expect(label).toHaveAttribute('for', 'email-input');
    });

    it('should have aria-invalid when error', () => {
      render(<Input label="Email" error="Invalid" aria-invalid />);
      
      const input = screen.getByLabelText('Email');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  });
});
```

### 3. Add More Stories for Components

```typescript
// src/components/ui/Input.stories.tsx

import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const meta = {
  title: 'Components/UI/Input',
  component: Input,
  tags: ['autodocs'],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Email Address',
    placeholder: 'you@example.com',
    type: 'email',
  },
};

export const WithError: Story = {
  args: {
    label: 'Email Address',
    error: 'Please enter a valid email',
    'aria-invalid': true,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Name',
    value: 'John Doe',
    disabled: true,
  },
};

export const PasswordType: Story = {
  args: {
    label: 'Password',
    type: 'password',
    placeholder: 'Enter password',
  },
};

export const Required: Story = {
  args: {
    label: 'Full Name',
    required: true,
    placeholder: 'Enter your full name',
  },
};
```

---

## Testing Strategy for Each Component Type

### 1. Form Components
- Rendering with label
- Input handling
- Validation display
- Error states
- Disabled states
- Accessibility

### 2. UI Components (Button, Card, Badge, etc.)
- All variants
- All sizes
- States (disabled, loading, selected)
- Props combinations
- Event handlers
- Accessibility

### 3. Layout Components
- Responsive rendering
- Children rendering
- Spacing/padding
- Class combinations

### 4. Page Components
- Route rendering
- Form interaction
- API calls
- Navigation
- Protected route access
- Error handling

### 5. Integration Flows
- Multi-step workflows
- API interaction
- State management
- Navigation between pages
- Error recovery

---

## Test Data Needs

Extend `factories.ts` as needed:

```typescript
// Add more factories for your specific entities
export const createMockBillingPlan = (overrides = {}) => ({
  id: 'plan-123',
  name: 'Professional',
  price: 99,
  features: ['Feature 1', 'Feature 2'],
  ...overrides,
});

export const createMockNotification = (overrides = {}) => ({
  id: 'notif-123',
  type: 'success',
  message: 'Operation completed',
  timestamp: new Date().toISOString(),
  ...overrides,
});
```

---

## Mock API Needs

Extend `mock-api.ts` for new endpoints:

```typescript
import { http, HttpResponse } from 'msw';

export const mockCampaignResponses = {
  listCampaigns: http.get('/api/campaigns', () => {
    return HttpResponse.json({
      success: true,
      data: [createMockCampaign(), createMockCampaign()],
      pagination: { page: 1, limit: 20, total: 2 },
    });
  }),

  createCampaign: http.post('/api/campaigns', () => {
    return HttpResponse.json(
      {
        success: true,
        data: createMockCampaign(),
      },
      { status: 201 },
    );
  }),

  getCampaign: http.get('/api/campaigns/:id', () => {
    return HttpResponse.json({
      success: true,
      data: createMockCampaign(),
    });
  }),

  updateCampaign: http.put('/api/campaigns/:id', () => {
    return HttpResponse.json({
      success: true,
      data: createMockCampaign(),
    });
  }),

  deleteCampaign: http.delete('/api/campaigns/:id', () => {
    return HttpResponse.json({
      success: true,
      message: 'Campaign deleted',
    });
  }),
};
```

Then add to `test-setup.ts`:

```typescript
beforeAll(() => {
  server.listen();
  // Add new handlers
  server.use(
    mockCampaignResponses.listCampaigns,
    mockCampaignResponses.createCampaign,
    // ... etc
  );
});
```

---

## Implementation Order

Recommended order to implement remaining tests:

1. **Auth Pages** (RegisterPage, ForgotPasswordPage, ResetPasswordPage)
2. **UI Components** (Input, Alert, Card, Modal, etc.)
3. **Auth Components** (ProtectedRoute, AuthLayout)
4. **Dashboard Page**
5. **Campaigns Pages** (List, Detail)
6. **Content Pages** (List, Editor)
7. **Other Pages** (Publishing, Analytics, Billing, Settings)
8. **Complex Workflows** (Integration tests)

---

## Running Tests as You Implement

```bash
# Test your new component
npm test -- MyComponent.test

# Watch while developing
npm test -- --watch MyComponent

# Check coverage
npm run test:coverage

# View in browser
npm run test:ui
```

---

## Storybook Stories

Create stories alongside tests:

```bash
# After component is tested, create stories
# src/components/ui/MyComponent.stories.tsx
```

View all stories:
```bash
npm run storybook
```

---

## CI/CD Integration

Tests run automatically in GitHub Actions:

```yaml
# .github/workflows/test.yml
name: Tests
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

## Quick Checklist for Each Test File

- [ ] Import necessary utilities
- [ ] Use `render` from `@/test/test-utils`
- [ ] Use factories for mock data
- [ ] Test rendering
- [ ] Test user interactions
- [ ] Test validation/errors
- [ ] Test accessibility
- [ ] Test edge cases
- [ ] Aim for 80%+ coverage
- [ ] Document complex tests

---

**Happy testing!** 🧪

Use these patterns and templates to continue building comprehensive test coverage for all components and pages.
