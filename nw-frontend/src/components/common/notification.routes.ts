import { Router } from 'express';
import { NotificationController } from './notification.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', NotificationController.list);
router.get('/unread-count', NotificationController.unreadCount);
router.post('/read', NotificationController.markRead);
router.post('/read-all', NotificationController.markAllRead);
router.delete('/:id', NotificationController.delete);

export default router;
