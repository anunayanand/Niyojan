import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.use(requireAuth);

router.get('/summary', DashboardController.getSummary);
router.get('/attendance', DashboardController.getAttendance);
router.get('/financials', DashboardController.getFinancials);
router.get('/profit-trend', DashboardController.getProfitTrend);
router.get('/pending-actions', DashboardController.getPendingActions);

export default router;
