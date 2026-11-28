import { Router } from 'express';
import { ExportController } from '../controllers/exportController';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.use(requireAuth);

router.get('/excel', ExportController.exportExcel);
router.get('/pdf', ExportController.exportPdf);

export default router;
