import { Router } from 'express';
import authRoutes from './authRoutes';
import dashboardRoutes from './dashboardRoutes';
import workerRoutes from './workerRoutes';
import designationRoutes from './designationRoutes';
import attendanceRoutes from './attendanceRoutes';
import workerTransactionRoutes from './workerTransactionRoutes';
import billingRoutes from './billingRoutes';
import companyPaymentRoutes from './companyPaymentRoutes';
import expenseRoutes from './expenseRoutes';
import reportRoutes from './reportRoutes';
import exportRoutes from './exportRoutes';
import importRoutes from './importRoutes';
import noteRoutes from './noteRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/workers', workerRoutes);
router.use('/designations', designationRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/worker-transactions', workerTransactionRoutes);
router.use('/billing', billingRoutes);
router.use('/company-payments', companyPaymentRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/exports', exportRoutes);
router.use('/imports', importRoutes);
router.use('/notes', noteRoutes);

export default router;
