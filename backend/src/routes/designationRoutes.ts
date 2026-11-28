import { Router } from 'express';
import { DesignationController } from '../controllers/designationController';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../middleware/validateRequest';
import { createDesignationSchema, updateDesignationSchema } from '../validators';

const router = Router();

router.use(requireAuth);

router.get('/', DesignationController.list);
router.post('/', validateBody(createDesignationSchema), DesignationController.create);
router.get('/:id', DesignationController.getById);
router.patch('/:id', validateBody(updateDesignationSchema), DesignationController.update);
router.patch('/:id/status', DesignationController.updateStatus);

export default router;
