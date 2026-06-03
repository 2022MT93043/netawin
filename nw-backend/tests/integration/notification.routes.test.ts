/**
 * Integration tests for notification routes.
 * Middleware is mocked so the route handlers can be exercised directly.
 */

jest.mock('../../src/config/database', () => ({ prisma: {} }));
jest.mock('../../src/config/supabase', () => ({ supabase: {}, supabaseAdmin: {} }));
jest.mock('../../src/config/redis', () => ({ getCached: jest.fn().mockResolvedValue(null), setCached: jest.fn(), invalidateCache: jest.fn() }));

jest.mock('../../src/middleware/auth', () => ({
  authenticate: (req: any, _res: any, next: any) => {
    req.user = {
      sub: 'user-1',
      candidateId: 'cand-1',
      role: 'CAMPAIGN_MANAGER',
      email: 'user@test.com',
    };
    req.tenantId = 'cand-1';
    next();
  },
  optionalAuth: (_req: any, _res: any, next: any) => next(),
}));

jest.mock('../../src/middleware/tenancy', () => ({
  enforceTenancy: (req: any, _res: any, next: any) => {
    req.tenantId = req.tenantId || 'cand-1';
    next();
  },
}));

jest.mock('../../src/middleware/rbac', () => ({ requireMinRole: () => (_req: any, _res: any, next: any) => next() }));

const mockNotificationService = {
  getPreferences: jest.fn(),
  updatePreferences: jest.fn(),
};

jest.mock('../../src/modules/notification/notification.service', () => ({ NotificationService: mockNotificationService }));

import request from 'supertest';
import express from 'express';
import notificationRouter from '../../src/modules/notification/notification.routes';
import { errorHandler, notFoundHandler } from '../../src/middleware/errorHandler';

const app = express();
app.use(express.json());
app.use('/notifications', notificationRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const seededPreferences = {
  id: 'pref-1',
  userId: 'user-1',
  emailEnabled: true,
  emailTypes: ['PUBLISH_SUCCESS', 'PUBLISH_FAILED', 'SYSTEM'],
  pushEnabled: true,
  pushTypes: ['ALL'],
  whatsappEnabled: false,
  whatsappTypes: [],
  createdAt: '2026-05-30T00:00:00.000Z',
  updatedAt: '2026-05-30T00:00:00.000Z',
};

beforeEach(() => jest.clearAllMocks());

describe('Notification routes', () => {
  describe('GET /notifications/preferences', () => {
    it('returns the current user notification preferences', async () => {
      mockNotificationService.getPreferences.mockResolvedValue(seededPreferences);

      const res = await request(app).get('/notifications/preferences');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(seededPreferences);
      expect(mockNotificationService.getPreferences).toHaveBeenCalledWith('user-1');
    });
  });

  describe('PUT /notifications/preferences', () => {
    it('updates current user notification preferences', async () => {
      const updatePayload = {
        emailEnabled: false,
        emailTypes: ['SYSTEM'],
        pushEnabled: false,
      };
      const updatedPreferences = { ...seededPreferences, ...updatePayload, updatedAt: '2026-05-30T01:00:00.000Z' };
      mockNotificationService.updatePreferences.mockResolvedValue(updatedPreferences);

      const res = await request(app).put('/notifications/preferences').send(updatePayload);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(updatedPreferences);
      expect(mockNotificationService.updatePreferences).toHaveBeenCalledWith('user-1', updatePayload);
    });
  });
});
