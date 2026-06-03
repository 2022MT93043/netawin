import { Router } from 'express';
import { NotificationController } from './notification.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';

const router = Router();
router.use(authenticate, enforceTenancy);

router.get('/', NotificationController.list);
router.get('/unread-count', NotificationController.unreadCount);
router.post('/read', NotificationController.markRead);
router.post('/read-all', NotificationController.markAllRead);
router.delete('/:id', NotificationController.delete);

router.get('/preferences', NotificationController.getPreferences);
router.put('/preferences', NotificationController.updatePreferences);
router.post('/fcm-token', NotificationController.registerFcmToken);

export default router;
