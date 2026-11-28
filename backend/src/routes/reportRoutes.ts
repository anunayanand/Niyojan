import { Router } from 'express';
import { ReportController } from '../controllers/reportController';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.use(requireAuth);

router.get('/attendance', ReportController.getAttendanceReport);
router.get('/worker-earnings', ReportController.getWorkerEarningsReport);
router.get('/company-billing', ReportController.getCompanyBillingReport);
router.get('/expenses', ReportController.getExpenseReport);
router.get('/financial-summary', ReportController.getFinancialSummaryReport);

export default router;
