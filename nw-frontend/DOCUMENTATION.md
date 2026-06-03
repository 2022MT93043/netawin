# Frontend Documentation

**Last Updated**: Current Session
**Version**: 1.0.0

---

## Table of Contents

1. [Setup & Installation](#setup--installation)
2. [Project Structure](#project-structure)
3. [Configuration & Environment](#configuration--environment)
4. [Component Library](#component-library)
5. [State Management](#state-management)
6. [API Integration](#api-integration)
7. [Styling Guide](#styling-guide)
8. [Adding Pages & Components](#adding-pages--components)
9. [Testing](#testing)
10. [Deployment](#deployment)
11. [Browser Support](#browser-support)
12. [Troubleshooting](#troubleshooting)

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Modern browser (Chrome, Firefox, Safari, Edge)

### Initial Setup

**1. Install dependencies:**
```bash
cd nw-frontend
npm install
```

**2. Configure environment:**
```bash
# Copy development template
cp .env.example .env.development

# Update API base URL if backend is on different port
# VITE_API_BASE_URL=http://localhost:3001/api/v1
```

**3. Start development server:**
```bash
npm run dev
# Server starts on http://localhost:5173
```

**4. Verify setup:**
```
Open http://localhost:5173 in browser
Should load without console errors
```

---

## Project Structure

```
src/
├── components/
│   ├── ui/
│   │   ├── Button.tsx              # Basic button component
│   │   ├── Input.tsx               # Form input
│   │   ├── Modal.tsx               # Modal dialog
│   │   ├── Card.tsx                # Card component
│   │   └── ...                     # Other UI components
│   ├── forms/
│   │   ├── LoginForm.tsx           # Login form
│   │   ├── CampaignForm.tsx        # Campaign form
│   │   └── ...                     # Other forms
│   ├── layouts/
│   │   ├── MainLayout.tsx          # Main layout
│   │   └── AuthLayout.tsx          # Auth pages layout
│   └── ...                         # Feature components
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx           # Login page
│   │   ├── RegisterPage.tsx        # Registration page
│   │   └── ...                     # Other auth pages
│   ├── campaigns/
│   │   ├── CampaignListPage.tsx    # Campaign list
│   │   ├── CampaignDetailPage.tsx  # Campaign detail
│   │   └── ...                     # Other campaign pages
│   ├── DashboardPage.tsx           # Main dashboard
│   └── NotFoundPage.tsx            # 404 page
├── services/
│   ├── auth.service.ts             # Auth API calls
│   ├── campaign.service.ts         # Campaign API calls
│   ├── content.service.ts          # Content API calls
│   └── ...                         # Other services
├── store/
│   ├── auth.store.ts               # Auth state (Zustand)
│   ├── campaign.store.ts           # Campaign state
│   └── ...                         # Other stores
├── hooks/
│   ├── useAuth.ts                  # Auth hook
│   ├── useCampaigns.ts             # Campaigns hook
│   └── ...                         # Other hooks
├── types/
│   ├── auth.types.ts               # Auth types
│   ├── campaign.types.ts           # Campaign types
│   └── index.ts                    # Shared types
├── utils/
│   ├── validators.ts               # Validation helpers
│   ├── formatters.ts               # Data formatting
│   └── ...                         # Other utilities
├── config/
│   ├── env.ts                      # Environment config
│   └── constants.ts                # Constants
├── styles/
│   └── globals.css                 # Global styles
├── locales/
│   ├── en.json                     # English translations
│   └── ...                         # Other languages
├── router/
│   └── index.tsx                   # Route definitions
├── test/
│   ├── test-utils.tsx              # Test utilities
│   ├── mock-api.ts                 # MSW handlers
│   └── factories.ts                # Test data factories
├── App.tsx                         # Root component
├── main.tsx                        # Entry point
└── vite-env.d.ts                   # Vite types

public/
├── favicon.ico
└── ...                             # Static assets

tests/
├── components/                     # Component tests
├── pages/                          # Page tests
└── integration/                    # Integration tests

.storybook/
├── main.ts                         # Storybook config
└── preview.ts                      # Storybook preview

package.json
tsconfig.json
vite.config.ts
tailwind.config.js
```

---

## Configuration & Environment

### Environment Variables

**Development (.env.development):**
```
VITE_API_BASE_URL=http://localhost:3001/api/v1
VITE_APP_ENV=development

VITE_SUPABASE_URL=https://dev-project.supabase.co
VITE_SUPABASE_ANON_KEY=dev-anon-key

VITE_TURNSTILE_SITE_KEY=dev-site-key

VITE_ENABLE_DEVTOOLS=true
VITE_ENABLE_DEBUG_PANEL=true
VITE_ENABLE_REQUEST_MOCK=true

VITE_LOG_LEVEL=debug
VITE_LOG_TO_CONSOLE=true
```

**Staging (.env.staging):**
```
VITE_API_BASE_URL=https://staging-api.netawin.com/api/v1
VITE_APP_ENV=staging

VITE_SUPABASE_URL=https://staging-project.supabase.co
VITE_SUPABASE_ANON_KEY=staging-anon-key

VITE_TURNSTILE_SITE_KEY=staging-site-key

VITE_ENABLE_DEVTOOLS=false
VITE_ENABLE_DEBUG_PANEL=false
VITE_ENABLE_REQUEST_MOCK=false

VITE_SENTRY_DSN=https://key@sentry.io/staging
VITE_ANALYTICS_ENABLED=true
VITE_LOG_LEVEL=info
```

**Production (.env.production):**
```
VITE_API_BASE_URL=https://api.netawin.com/api/v1
VITE_APP_ENV=production

VITE_SUPABASE_URL=https://production-project.supabase.co
VITE_SUPABASE_ANON_KEY=prod-anon-key

VITE_TURNSTILE_SITE_KEY=prod-site-key

VITE_ENABLE_DEVTOOLS=false
VITE_SENTRY_DSN=https://key@sentry.io/production
VITE_ANALYTICS_ENABLED=true
VITE_LOG_LEVEL=error
```

### Using Environment Variables

```typescript
// src/config/env.ts
import { z } from 'zod';

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  appEnv: import.meta.env.VITE_APP_ENV as 'development' | 'staging' | 'production',
  isDevelopment: import.meta.env.VITE_APP_ENV === 'development',
  isProduction: import.meta.env.VITE_APP_ENV === 'production',
  enableDevTools: import.meta.env.VITE_ENABLE_DEVTOOLS === 'true',
  // ... other configs
};

// In components
import { env } from '@/config/env';

if (env.isDevelopment) {
  console.log('Development mode');
}
```

---

## Component Library

### Creating Components

**Example: Button Component**
```typescript
// src/components/ui/Button.tsx
import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  fullWidth?: boolean;
}

const buttonVariants = cva(
  'inline-flex items-center justify-center font-medium transition-colors',
  {
    variants: {
      variant: {
        primary: 'bg-netawin-primary text-white hover:bg-netawin-primary-dark',
        secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
        danger: 'bg-red-600 text-white hover:bg-red-700',
        ghost: 'text-gray-700 hover:bg-gray-100',
      },
      size: {
        sm: 'px-3 py-1 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant, size, isLoading, fullWidth, className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={buttonVariants({ variant, size })}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading && <Spinner className="mr-2 h-4 w-4" />}
        {props.children}
      </button>
    );
  },
);
```

### Component Patterns

**Controlled vs Uncontrolled:**
```typescript
// ✅ Controlled component (recommended for forms)
interface InputProps {
  value: string;
  onChange: (value: string) => void;
}

export function Input({ value, onChange }: InputProps) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// Usage
const [email, setEmail] = useState('');
<Input value={email} onChange={setEmail} />
```

### Component Composition

```typescript
// ✅ Composable components
export function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border p-4">{children}</div>;
}

export function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 border-b pb-2">{children}</div>;
}

// Usage
<Card>
  <CardHeader>
    <h2>Title</h2>
  </CardHeader>
  <div>Content here</div>
</Card>
```

### Component Documentation (Storybook)

```typescript
// src/components/ui/Button.stories.tsx
import { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  component: Button,
  title: 'UI/Button',
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'danger', 'ghost'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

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
    children: 'Saving...',
    isLoading: true,
  },
};
```

**View Storybook:**
```bash
npm run storybook
# Opens http://localhost:6006
```

---

## State Management

### Global State with Zustand

**Define Store:**
```typescript
// src/store/auth.store.ts
import { create } from 'zustand';

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await authService.login(email, password);
      localStorage.setItem('token', response.accessToken);
      set({
        user: response.user,
        token: response.accessToken,
        error: null,
      });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  setUser: (user) => set({ user }),
}));
```

**Use in Components:**
```typescript
export function Profile() {
  const { user, logout } = useAuthStore();

  if (!user) return <div>Not logged in</div>;

  return (
    <div>
      <h1>{user.name}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Server State with React Query

**Setup:**
```typescript
// src/main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
);
```

**Use in Components:**
```typescript
export function CampaignList() {
  const {
    data: campaigns,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => campaignService.list(),
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {campaigns?.map((campaign) => (
        <div key={campaign.id}>{campaign.name}</div>
      ))}
    </div>
  );
}
```

**Mutations:**
```typescript
export function CreateCampaign() {
  const { mutate, isPending, error } = useMutation({
    mutationFn: (data) => campaignService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutate(formData);
      }}
    >
      {/* form fields */}
      <button disabled={isPending}>
        {isPending ? 'Creating...' : 'Create'}
      </button>
    </form>
  );
}
```

---

## API Integration

### Creating Services

```typescript
// src/services/campaign.service.ts
import axios from 'axios';
import { env } from '@/config/env';

interface Campaign {
  id: string;
  name: string;
  budget: number;
  createdAt: string;
}

class CampaignService {
  private baseUrl = `${env.apiBaseUrl}/campaigns`;

  async list(page = 1, limit = 20) {
    const response = await axios.get(this.baseUrl, {
      params: { page, limit },
    });
    return response.data.data;
  }

  async get(id: string) {
    const response = await axios.get(`${this.baseUrl}/${id}`);
    return response.data.data;
  }

  async create(data: Omit<Campaign, 'id' | 'createdAt'>) {
    const response = await axios.post(this.baseUrl, data);
    return response.data.data;
  }

  async update(id: string, data: Partial<Campaign>) {
    const response = await axios.put(`${this.baseUrl}/${id}`, data);
    return response.data.data;
  }

  async delete(id: string) {
    await axios.delete(`${this.baseUrl}/${id}`);
  }
}

export const campaignService = new CampaignService();
```

### Axios Configuration

```typescript
// src/config/axios.ts
import axios from 'axios';
import { env } from './env';

const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30000,
  withCredentials: true,
});

// Request interceptor: Add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle 401 and refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await axios.post(
            `${env.apiBaseUrl}/auth/refresh`,
            { refreshToken },
          );
          const newToken = response.data.data.accessToken;
          localStorage.setItem('token', newToken);

          // Retry original request
          error.config.headers.Authorization = `Bearer ${newToken}`;
          return api(error.config);
        } catch {
          // Refresh failed, redirect to login
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
```

---

## Styling Guide

### Tailwind CSS

**Configuration:**
```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'netawin-primary': '#1a1a2e',
        'netawin-secondary': '#16213e',
        'netawin-accent': '#0f3460',
        'netawin-light': '#f5f5f5',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
```

### Using Tailwind

```typescript
// ✅ Use Tailwind classes
<div className="bg-netawin-primary text-white p-4 rounded-lg">
  Content
</div>

// ✅ Responsive classes
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Items */}
</div>

// ✅ State classes
<button className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50">
  Click me
</button>
```

### Never Use Standard Dark Mode

⚠️ **CRITICAL**: Use branded colors only, never standard gray-900.

```typescript
// ❌ NEVER
<div className="bg-gray-900 text-white">

// ✅ ALWAYS
<div className="bg-netawin-primary text-netawin-light">
```

---

## Adding Pages & Components

### Adding a New Page

**1. Create page component:**
```typescript
// src/pages/CampaignListPage.tsx
import { useQuery } from '@tanstack/react-query';
import { campaignService } from '@/services/campaign.service';
import { CampaignCard } from '@/components/CampaignCard';

export function CampaignListPage() {
  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => campaignService.list(),
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Campaigns</h1>
      <div className="grid gap-4">
        {campaigns?.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </div>
  );
}
```

**2. Add to router:**
```typescript
// src/router/index.tsx
import { CampaignListPage } from '@/pages/CampaignListPage';

export const routes = [
  // ... other routes
  {
    path: '/campaigns',
    element: <CampaignListPage />,
    protected: true,
  },
];
```

**3. Add navigation link:**
```typescript
<Link to="/campaigns">Campaigns</Link>
```

**4. Write tests:**
```typescript
// tests/pages/CampaignListPage.test.tsx
describe('CampaignListPage', () => {
  it('should display campaigns', async () => {
    render(<CampaignListPage />);
    expect(await screen.findByText('Campaigns')).toBeInTheDocument();
  });
});
```

### Adding a New Component

**1. Create component:**
```typescript
// src/components/CampaignForm.tsx
interface CampaignFormProps {
  onSubmit: (data: Campaign) => Promise<void>;
  initialData?: Campaign;
}

export function CampaignForm({ onSubmit, initialData }: CampaignFormProps) {
  const form = useForm({ defaultValues: initialData });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Input {...form.register('name')} placeholder="Campaign name" />
      {/* Other fields */}
      <Button type="submit">Save</Button>
    </form>
  );
}
```

**2. Use in pages:**
```typescript
import { CampaignForm } from '@/components/CampaignForm';

export function CreateCampaignPage() {
  const navigate = useNavigate();

  const handleSubmit = async (data: Campaign) => {
    await campaignService.create(data);
    navigate('/campaigns');
  };

  return <CampaignForm onSubmit={handleSubmit} />;
}
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test
npm test -- LoginForm.test.tsx

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Component Tests

```typescript
// tests/components/LoginForm.test.tsx
import { render, screen } from '@/test/test-utils';
import { userEvent } from '@testing-library/user-event';
import { LoginForm } from '@/components/LoginForm';

describe('LoginForm', () => {
  it('should render form fields', () => {
    render(<LoginForm onSubmit={() => {}} />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('should validate email', async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={() => {}} />);

    const emailInput = screen.getByLabelText('Email');
    await user.type(emailInput, 'invalid');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });
});
```

---

## Deployment

### Build for Production

```bash
npm run build
# Creates dist/ directory with optimized build
```

### Deployment Options

**Option 1: Vercel** (Recommended for React)
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Deploy
vercel

# 3. Configure environment variables in Vercel dashboard
```

**Option 2: Netlify**
```bash
# 1. Connect GitHub to Netlify
# 2. Set build command: npm run build
# 3. Set publish directory: dist
# 4. Add environment variables
```

**Option 3: GitHub Pages**
```bash
# 1. Update vite.config.ts
# base: '/repo-name/'

# 2. Create GitHub Actions workflow
# to build and deploy on push
```

### Environment for Production

Set environment variables on deployment platform:
```
VITE_API_BASE_URL=https://api.netawin.com/api/v1
VITE_SENTRY_DSN=<production-sentry-dsn>
VITE_ANALYTICS_ENABLED=true
```

---

## Browser Support

### Supported Browsers

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari 14+, Chrome Android 90+)

### Checking Browser Compatibility

```typescript
// src/utils/browser.ts
export function checkBrowserSupport(): boolean {
  const ua = navigator.userAgent;
  
  // Check for ES2020 support (arrow functions, destructuring, etc.)
  try {
    eval('(async () => {})');
    return true;
  } catch {
    return false;
  }
}

// Use in App
if (!checkBrowserSupport()) {
  return <OldBrowserWarning />;
}
```

### Polyfills

Most modern polyfills are handled automatically by:
- Vite (transforms modern syntax)
- Browserslist configuration
- `@vitejs/plugin-legacy` (if supporting older browsers)

---

## Troubleshooting

### Blank Page on Load

**Error:** Page shows blank, no console errors

**Solution:**
1. Check network tab - see if JS bundle loaded
2. Check if API is accessible: `curl http://localhost:3001/health`
3. Check environment variables: `VITE_API_BASE_URL` must be set
4. Clear browser cache: Hard refresh (Cmd+Shift+R or Ctrl+Shift+R)

### API 404 Errors

**Error:** `404 GET /api/v1/endpoint`

**Solution:**
1. Verify backend is running
2. Check endpoint path is correct
3. Check VITE_API_BASE_URL in .env
4. Verify Axios is using correct base URL

### State Not Updating

**Issue:** Component not re-rendering after state change

**Solution:**
```typescript
// ✅ Create new object instead of mutating
// Wrong
campaigns.push(newCampaign);  
setCampaigns(campaigns);

// Right
setCampaigns([...campaigns, newCampaign]);

// Or use Zustand
useCampaignStore.setState(state => ({
  campaigns: [...state.campaigns, newCampaign]
}));
```

### Build Size Too Large

**Error:** Bundle size warning during build

**Solution:**
```bash
# Analyze bundle
npm run build -- --analyze

# Or use dedicated tool
npm install -g bundlesize
```

---

## Next Steps

- Review TESTING.md for comprehensive testing guide
- Check COMPONENTS.md for all component documentation
- See API_INTEGRATION.md for API patterns
- Refer to CODE_STYLE_GUIDE.md for coding standards

## Resources

- React Docs: https://react.dev/
- Vite Docs: https://vitejs.dev/
- Tailwind CSS: https://tailwindcss.com/
- React Hook Form: https://react-hook-form.com/
- Zustand: https://github.com/pmndrs/zustand
- React Query: https://tanstack.com/query/latest
