import { NotificationService } from '../../../src/modules/notification/notification.service';

jest.mock('../../../src/config/database', () => ({
  prisma: {
    notificationPreference: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
  },
}));

import { prisma } from '../../../src/config/database';

const db = prisma as unknown as {
  notificationPreference: { findUnique: jest.Mock; upsert: jest.Mock };
};

const USER_ID = 'user-1';

beforeEach(() => jest.clearAllMocks());

describe('NotificationService', () => {
  describe('getPreferences', () => {
    it('returns the notification preference record for the user', async () => {
      const seededPreferences = {
        id: 'pref-1',
        userId: USER_ID,
        emailEnabled: true,
        emailTypes: ['PUBLISH_SUCCESS', 'PUBLISH_FAILED', 'SYSTEM'],
        pushEnabled: true,
        pushTypes: ['ALL'],
        whatsappEnabled: false,
        whatsappTypes: [],
        createdAt: new Date('2026-05-30T00:00:00.000Z'),
        updatedAt: new Date('2026-05-30T00:00:00.000Z'),
      };

      db.notificationPreference.findUnique.mockResolvedValue(seededPreferences);

      const result = await NotificationService.getPreferences(USER_ID);

      expect(result).toBe(seededPreferences);
      expect(db.notificationPreference.findUnique).toHaveBeenCalledWith({ where: { userId: USER_ID } });
    });
  });

  describe('updatePreferences', () => {
    it('updates an existing notification preference record', async () => {
      const updatedPreferences = {
        id: 'pref-1',
        userId: USER_ID,
        emailEnabled: false,
        emailTypes: ['SYSTEM'],
        pushEnabled: true,
        pushTypes: ['ALL'],
        whatsappEnabled: false,
        whatsappTypes: [],
        createdAt: new Date('2026-05-30T00:00:00.000Z'),
        updatedAt: new Date('2026-05-30T00:00:00.000Z'),
      };

      db.notificationPreference.upsert.mockResolvedValue(updatedPreferences);

      const result = await NotificationService.updatePreferences(USER_ID, {
        emailEnabled: false,
        emailTypes: ['SYSTEM'],
      });

      expect(result).toBe(updatedPreferences);
      expect(db.notificationPreference.upsert).toHaveBeenCalledWith({
        where: { userId: USER_ID },
        update: { emailEnabled: false, emailTypes: ['SYSTEM'] },
        create: {
          userId: USER_ID,
          emailEnabled: false,
          emailTypes: ['SYSTEM'],
        },
      });
    });
  });
});
