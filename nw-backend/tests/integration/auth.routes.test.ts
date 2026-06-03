/**
 * Integration tests for auth routes.
 * Tests HTTP layer: request validation, middleware, response shape.
 * AuthService is mocked — business logic is covered in unit tests.
 */

// ── Infrastructure mocks (must be before any imports) ─────────────────────────
jest.mock('../../src/config/database', () => ({ prisma: {} }));
jest.mock('../../src/config/supabase', () => ({
  supabase:      { auth: { signInWithPassword: jest.fn() } },
  supabaseAdmin: { auth: { admin: { createUser: jest.fn() } } },
}));
jest.mock('../../src/config/redis', () => ({
  redis:          { incr: jest.fn(), expire: jest.fn() },
  getCached:      jest.fn().mockResolvedValue(null),
  setCached:      jest.fn().mockResolvedValue(undefined),
  invalidateCache: jest.fn().mockResolvedValue(undefined),
}));

// Skip rate limiting in tests
jest.mock('../../src/middleware/rateLimiter', () => ({
  globalRateLimiter: (_req: any, _res: any, next: any) => next(),
  authRateLimiter:   (_req: any, _res: any, next: any) => next(),
  apiRateLimiter:    (_req: any, _res: any, next: any) => next(),
}));

// ── Service mock ──────────────────────────────────────────────────────────────
const mockAuthService = {
  registerInitiate:  jest.fn(),
  registerComplete:  jest.fn(),
  login:             jest.fn(),
  refreshTokens:     jest.fn(),
  logout:            jest.fn(),
  getMe:             jest.fn(),
  updateMe:          jest.fn(),
  changePassword:    jest.fn(),
  requestOtp:        jest.fn(),
   verifyOtp:         jest.fn(),
   verifyOtpLogin:    jest.fn(),
  forgotPassword:    jest.fn(),
  resetPassword:     jest.fn(),
  listSessions:      jest.fn(),
  revokeSession:     jest.fn(),
  signAccessToken:   jest.fn(),
};

jest.mock('../../src/modules/auth/auth.service', () => ({
  AuthService:            mockAuthService,
  TwoFactorRequiredError: class TwoFactorRequiredError extends Error {
    constructor(public readonly tempToken: string) {
      super('2FA_REQUIRED');
      this.name = 'TwoFactorRequiredError';
    }
  },
}));

import request from 'supertest';
import express from 'express';
import authRouter from '../../src/modules/auth/auth.routes';
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler';

// Minimal test app
const app = express();
app.use(express.json());
app.use('/auth', authRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const TOKENS = {
  accessToken:  'access.token.here',
  refreshToken: 'refresh.token.here',
  expiresIn:    900,
};

const MOCK_USER = {
  id:       'user-1',
  email:    'test@netawin.com',
  fullName: 'Test User',
  role:     'CANDIDATE',
};

beforeEach(() => jest.clearAllMocks());

// ── POST /auth/login ───────────────────────────────────────────────────────────

describe('POST /auth/login', () => {
  it('returns 200 with tokens on valid credentials', async () => {
    mockAuthService.login.mockResolvedValue({
      tokens:    TOKENS,
      user:      MOCK_USER,
      candidate: { id: 'cand-1', name: 'Test Candidate' },
    });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'test@netawin.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tokens).toBeDefined();
    expect(res.body.data.tokens.accessToken).toBe('access.token.here');
    expect(mockAuthService.login).toHaveBeenCalledWith(
      'test@netawin.com', 'password123', expect.any(Object),
    );
  });

  it('returns 400 when email is missing', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(mockAuthService.login).not.toHaveBeenCalled();
  });

  it('returns 400 when password is too short', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'test@netawin.com', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 when email is invalid', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'not-an-email', password: 'password123' });

    expect(res.status).toBe(400);
  });

  it('propagates AuthenticationError from service as 401', async () => {
    const { AuthenticationError } = require('../../src/utils/errors');
    mockAuthService.login.mockRejectedValue(new AuthenticationError('Invalid email or password'));

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'wrong@test.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Invalid email or password');
  });
});

// ── POST /auth/register/initiate ───────────────────────────────────────────────

describe('POST /auth/register/initiate', () => {
  const validPayload = {
    email:        'new@test.com',
    fullName:     'Ramesh Kumar',
    planTier:     'PLAN_1',
    electionType: 'VIDHAN_SABHA',
    constituency: 'Lucknow West',
    state:        'Uttar Pradesh',
  };

  it('returns 201 with Razorpay order details', async () => {
    mockAuthService.registerInitiate.mockResolvedValue({
      orderId:   'order_test123',
      amount:    199900,
      currency:  'INR',
      keyId:     'rzp_test_xxx',
      planTier:  'PLAN_1',
      expiresAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post('/auth/register/initiate')
      .send(validPayload);

    expect(res.status).toBe(201);
    expect(res.body.data.orderId).toBe('order_test123');
  });

  it('returns 400 for unknown planTier', async () => {
    const res = await request(app)
      .post('/auth/register/initiate')
      .send({ ...validPayload, planTier: 'INVALID_PLAN' });

    expect(res.status).toBe(400);
    expect(mockAuthService.registerInitiate).not.toHaveBeenCalled();
  });

  it('returns 409 when email already exists', async () => {
    const { ConflictError } = require('../../src/utils/errors');
    mockAuthService.registerInitiate.mockRejectedValue(
      new ConflictError('An account with this email already exists'),
    );

    const res = await request(app)
      .post('/auth/register/initiate')
      .send(validPayload);

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CONFLICT');
  });
});

// ── POST /auth/refresh ─────────────────────────────────────────────────────────

describe('POST /auth/refresh', () => {
  it('returns 200 with new tokens', async () => {
    mockAuthService.refreshTokens.mockResolvedValue(TOKENS);

    const res = await request(app)
      .post('/auth/refresh')
      .send({ refreshToken: 'valid.refresh.token' });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('returns 400 when refreshToken is missing', async () => {
    const res = await request(app).post('/auth/refresh').send({});
    expect(res.status).toBe(400);
  });
});

// ── POST /auth/otp/request ────────────────────────────────────────────────────

describe('POST /auth/otp/request', () => {
  it('returns 200 for valid phone and purpose', async () => {
    mockAuthService.requestOtp.mockResolvedValue(undefined);

    const res = await request(app)
      .post('/auth/otp/request')
      .send({ phone: '+919876543210', purpose: 'LOGIN' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('returns 400 for invalid phone format', async () => {
    const res = await request(app)
      .post('/auth/otp/request')
      .send({ phone: '9876543210', purpose: 'LOGIN' });

    expect(res.status).toBe(400);
    expect(mockAuthService.requestOtp).not.toHaveBeenCalled();
  });
});

  // ── POST /auth/otp/verify ────────────────────────────────────────────────────

  describe('POST /auth/otp/verify', () => {
    it('returns 200 and tokens on valid otp', async () => {
      mockAuthService.verifyOtp.mockResolvedValue({ verified: true, accessToken: TOKENS.accessToken, refreshToken: TOKENS.refreshToken, user: MOCK_USER });

      const res = await request(app)
        .post('/auth/otp/verify')
        .send({ phone: '+919876543210', otp: '123456', purpose: 'LOGIN' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.verified).toBe(true);
      expect(mockAuthService.verifyOtp).toHaveBeenCalledWith('+919876543210', '123456', 'LOGIN');
    });

    it('returns 400 for invalid otp format', async () => {
      const res = await request(app)
        .post('/auth/otp/verify')
        .send({ phone: '+919876543210', otp: 'abc', purpose: 'LOGIN' });

      expect(res.status).toBe(400);
      expect(mockAuthService.verifyOtp).not.toHaveBeenCalled();
    });
  });

// ── Authenticated routes — no token ───────────────────────────────────────────

describe('Protected routes without token', () => {
  it('GET /auth/me returns 401 without Authorization header', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTHENTICATION_ERROR');
  });

  it('POST /auth/logout returns 401 without token', async () => {
    const res = await request(app).post('/auth/logout').send({ refreshToken: 'tok' });
    expect(res.status).toBe(401);
  });
});
