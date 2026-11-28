import { Router } from 'express';
import { ExpenseController } from '../controllers/expenseController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import { createExpenseSchema, updateExpenseSchema } from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/categories', ExpenseController.getCategories);
router.post('/categories', ExpenseController.createCategory);
router.get('/summary', ExpenseController.getSummary);

router.get('/', ExpenseController.list);
router.post('/', validateBody(createExpenseSchema), ExpenseController.create);
router.get('/:id', ExpenseController.getById);
router.patch('/:id', validateBody(updateExpenseSchema), ExpenseController.update);

export default router;
