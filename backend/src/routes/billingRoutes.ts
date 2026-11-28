import { Router } from 'express';
import { BillingController } from '../controllers/billingController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import { generateBillingSchema } from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/', BillingController.list);
router.post('/generate', validateBody(generateBillingSchema), BillingController.generate);
router.get('/:id', BillingController.getById);
router.post('/:id/finalize', BillingController.finalize);
router.get('/:id/statement', BillingController.getStatement);

export default router;
