// Jest global test setup — runs once per test suite after the framework is installed.
// Sets required env vars before any module is loaded so config/env.ts validation passes.

process.env.NODE_ENV                  = 'test';
process.env.PORT                      = '3002';
process.env.API_VERSION               = 'v1';
process.env.DATABASE_URL              = 'postgresql://test:test@localhost:5432/test_nw';
process.env.SUPABASE_URL              = 'https://test.supabase.co';
process.env.SUPABASE_ANON_KEY         = 'test-anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
process.env.JWT_SECRET                = 'test-jwt-secret-at-least-32-chars-long!!';
process.env.JWT_REFRESH_SECRET        = 'test-refresh-secret-at-least-32-chars!!';
process.env.JWT_EXPIRES_IN            = '15m';
process.env.JWT_REFRESH_EXPIRES_IN    = '7d';
process.env.UPSTASH_REDIS_REST_URL    = 'https://test.upstash.io';
process.env.UPSTASH_REDIS_REST_TOKEN  = 'test-redis-token';
process.env.CORS_ORIGINS              = 'http://localhost:5173';
process.env.LOG_LEVEL                 = 'error'; // suppress pino output during tests

// Clear all mock state after each test to prevent bleed-through between tests
afterEach(() => {
  jest.clearAllMocks();
});
