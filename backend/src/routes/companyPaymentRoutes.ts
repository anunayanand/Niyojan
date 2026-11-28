import { Router } from 'express';
import { CompanyPaymentController } from '../controllers/companyPaymentController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import { createCompanyPaymentSchema } from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/', CompanyPaymentController.list);
router.post('/', validateBody(createCompanyPaymentSchema), CompanyPaymentController.create);
router.get('/outstanding', CompanyPaymentController.getOutstanding);

export default router;
