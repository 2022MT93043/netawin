/**
 * Test data factories for generating consistent test data
 */

export const createMockUser = (overrides = {}) => ({
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  role: 'USER',
  avatar: 'https://api.example.com/avatars/user-123.jpg',
  permissions: ['read', 'create', 'update'],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

export const createMockAuthResponse = (overrides = {}) => ({
  success: true,
  data: createMockUser(),
  token: 'mock-jwt-token',
  expiresIn: 86400,
  ...overrides,
});

export const createMockCampaign = (overrides = {}) => ({
  id: 'campaign-123',
  title: 'Test Campaign',
  description: 'A test campaign',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  status: 'ACTIVE',
  budget: 10000,
  spent: 2500,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

export const createMockContent = (overrides = {}) => ({
  id: 'content-123',
  title: 'Test Content',
  body: 'This is test content',
  type: 'POST',
  campaignId: 'campaign-123',
  status: 'DRAFT',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

export const createMockAgent = (overrides = {}) => ({
  id: 'agent-123',
  name: 'Test Agent',
  email: 'agent@example.com',
  phone: '+1234567890',
  campaignId: 'campaign-123',
  status: 'ACTIVE',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

export const createMockVoter = (overrides = {}) => ({
  id: 'voter-123',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '+1234567890',
  campaignId: 'campaign-123',
  engagementScore: 85,
  lastInteraction: '2024-01-15T00:00:00Z',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

export const createMockAnalytics = (overrides = {}) => ({
  period: 'MONTHLY',
  campaignId: 'campaign-123',
  impressions: 5000,
  clicks: 500,
  conversions: 50,
  engagementRate: 0.1,
  ctr: 0.05,
  conversionRate: 0.01,
  date: '2024-01-01',
  ...overrides,
});

export const createMockLoginFormData = (overrides = {}) => ({
  email: 'test@example.com',
  password: 'Password123!',
  rememberMe: false,
  ...overrides,
});

export const createMockRegisterFormData = (overrides = {}) => ({
  email: 'newuser@example.com',
  password: 'Password123!',
  confirmPassword: 'Password123!',
  fullName: 'New User',
  agreeToTerms: true,
  ...overrides,
});

export const createMockForgotPasswordFormData = (overrides = {}) => ({
  email: 'test@example.com',
  ...overrides,
});

export const createMockResetPasswordFormData = (overrides = {}) => ({
  password: 'NewPassword123!',
  confirmPassword: 'NewPassword123!',
  token: 'reset-token-12345',
  ...overrides,
});

/**
 * Factory for creating lists of mock data
 */
export const createMockList = <T>(factory: (index: number) => T, count: number): T[] => {
  return Array.from({ length: count }, (_, index) => factory(index));
};

/**
 * Mock paginated response
 */
export const createMockPaginatedResponse = <T>(data: T[], overrides = {}) => ({
  success: true,
  data,
  pagination: {
    page: 1,
    limit: 20,
    total: data.length,
    pages: Math.ceil(data.length / 20),
  },
  ...overrides,
});
