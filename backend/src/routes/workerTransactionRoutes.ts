import { Router } from 'express';
import { WorkerTransactionController } from '../controllers/workerTransactionController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import {
  createWorkerTransactionSchema,
  reverseWorkerTransactionSchema,
} from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/', WorkerTransactionController.list);
router.post('/', validateBody(createWorkerTransactionSchema), WorkerTransactionController.create);
router.get('/:id', WorkerTransactionController.getById);
router.post('/:id/reverse', validateBody(reverseWorkerTransactionSchema), WorkerTransactionController.reverse);

export default router;
