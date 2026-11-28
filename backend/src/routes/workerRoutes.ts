import { Router } from 'express';
import { WorkerController } from '../controllers/workerController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import { createWorkerSchema, updateWorkerSchema } from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/', WorkerController.list);
router.post('/', validateBody(createWorkerSchema), WorkerController.create);
router.get('/:id', WorkerController.getById);
router.patch('/:id', validateBody(updateWorkerSchema), WorkerController.update);
router.patch('/:id/status', WorkerController.updateStatus);

router.get('/:id/summary', WorkerController.getSummary);
router.get('/:id/attendance', WorkerController.getAttendance);
router.get('/:id/transactions', WorkerController.getTransactions);
router.get('/:id/statement', WorkerController.getStatement);

export default router;
