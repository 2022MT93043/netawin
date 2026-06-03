import { Router } from 'express';
import { ExpenseController } from './expense.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';
import { requireMinRole } from '../../middleware/rbac';

const router = Router();
router.use(authenticate, enforceTenancy);

router.get('/', ExpenseController.listExpenses);
router.get('/summary', ExpenseController.summary);
router.post('/', requireMinRole('CAMPAIGN_MANAGER'), ExpenseController.createExpense);
router.put('/:id', requireMinRole('CAMPAIGN_MANAGER'), ExpenseController.updateExpense);
router.post('/:id/lock', requireMinRole('CAMPAIGN_MANAGER'), ExpenseController.lockExpense);
router.post('/form26a', requireMinRole('CAMPAIGN_MANAGER'), ExpenseController.generateForm26a);

export default router;
