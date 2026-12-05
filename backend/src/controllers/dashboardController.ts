import { Request, Response } from 'express';
import { DateTime } from 'luxon';
import { Worker, Attendance, BillingPeriod, WorkerTransaction, CompanyPayment, Expense } from '../models';
import { FinancialEngine } from '../services/financialEngine';
import { ATTENDANCE_STATUS, BILLING_STATUSES, TIMEZONE } from '../constants';

export class DashboardController {
  static async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const todayDate = DateTime.now().setZone(TIMEZONE).toFormat('yyyy-MM-dd');

      // 1. Worker KPIs
      const totalActiveWorkers = await Worker.countDocuments({ isActive: true });

      // 2. Today's attendance
      const todayAttendance = await Attendance.find({ date: todayDate });
      const presentCount = todayAttendance.filter((a) => a.status === ATTENDANCE_STATUS.PRESENT).length;
      const halfDayCount = todayAttendance.filter((a) => a.status === ATTENDANCE_STATUS.HALF_DAY).length;
      const absentCount = todayAttendance.filter((a) => a.status === ATTENDANCE_STATUS.ABSENT).length;
      const workersPresentToday = presentCount + halfDayCount * 0.5;

      const todayBillingPaise = todayAttendance.reduce(
        (sum, a) => sum + (a.companyAmountPaise || 0),
        0
      );

      // 3. Central Financial Engine Metrics
      const financials = await FinancialEngine.getDashboardFinancialSummary();

      res.status(200).json({
        success: true,
        data: {
          todayDate,
          totalActiveWorkers,
          workersPresentToday,
          todayAttendance: {
            present: presentCount,
            halfDay: halfDayCount,
            absent: absentCount,
            totalRecorded: todayAttendance.length,
          },
          todayBillingPaise,
          financials,
        },
      });
    } catch (err) {
      console.error('[Dashboard Summary Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'DASHBOARD_ERROR', message: 'Failed to load dashboard summary' },
      });
    }
  }

  static async getAttendance(req: Request, res: Response): Promise<void> {
    try {
      const todayDate = DateTime.now().setZone(TIMEZONE).toFormat('yyyy-MM-dd');
      const attendance = await Attendance.find({ date: todayDate })
        .populate('workerId', 'name workerCode phone')
        .lean();

      res.status(200).json({
        success: true,
        data: {
          date: todayDate,
          attendance,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'ATTENDANCE_SUMMARY_ERROR', message: 'Failed to load attendance summary' },
      });
    }
  }

  static async getFinancials(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const summary = await FinancialEngine.getDashboardFinancialSummary(startDate, endDate);

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'FINANCIALS_ERROR', message: 'Failed to load financial breakdown' },
      });
    }
  }

  static async getProfitTrend(req: Request, res: Response): Promise<void> {
    try {
      // Return last 6 months trends
      const now = DateTime.now().setZone(TIMEZONE);
      const trends = [];

      for (let i = 5; i >= 0; i--) {
        const monthDate = now.minus({ months: i });
        const startOfMonth = monthDate.startOf('month').toFormat('yyyy-MM-dd');
        const endOfMonth = monthDate.endOf('month').toFormat('yyyy-MM-dd');
        const monthLabel = monthDate.toFormat('LLL yyyy');

        // Billed
        const billings = await BillingPeriod.find({
          periodStart: { $gte: startOfMonth },
          periodEnd: { $lte: endOfMonth },
          status: { $in: [BILLING_STATUSES.FINALIZED, BILLING_STATUSES.PARTIALLY_PAID, BILLING_STATUSES.PAID] },
        });
        const billingPaise = billings.reduce((sum, b) => sum + (b.totalAmountPaise || 0), 0);

        // Attendance wages & billable
        const attendance = await Attendance.find({
          date: { $gte: startOfMonth, $lte: endOfMonth },
        });
        const attendanceBillablePaise = attendance.reduce(
          (sum, a) => sum + ((a as any).companyBillablePaise || 0),
          0
        );
        const wagesPaise = attendance.reduce((sum, a) => sum + (a.workerWagePaise || 0), 0);

        // Company Receipts
        const receipts = await CompanyPayment.find({
          paymentDate: {
            $gte: new Date(startOfMonth),
            $lte: new Date(`${endOfMonth}T23:59:59.999Z`),
          },
        });
        const receiptsPaise = receipts.reduce((sum, r) => sum + (r.amountPaise || 0), 0);

        // Expenses
        const expenses = await Expense.find({
          expenseDate: {
            $gte: new Date(startOfMonth),
            $lte: new Date(`${endOfMonth}T23:59:59.999Z`),
          },
        });
        const expensePaise = expenses.reduce((sum, e) => sum + (e.amountPaise || 0), 0);

        const effectiveBillingPaise =
          billingPaise > 0
            ? Math.max(billingPaise, receiptsPaise)
            : Math.max(attendanceBillablePaise, receiptsPaise);
        const grossMarginPaise = effectiveBillingPaise - wagesPaise;
        const netProfitPaise = grossMarginPaise - expensePaise;

        trends.push({
          month: monthLabel,
          periodStart: startOfMonth,
          periodEnd: endOfMonth,
          billingPaise,
          wagesPaise,
          receiptsPaise,
          expensePaise,
          grossMarginPaise,
          netProfitPaise,
        });
      }

      res.status(200).json({
        success: true,
        data: trends,
      });
    } catch (err) {
      console.error('[ProfitTrend Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'PROFIT_TREND_ERROR', message: 'Failed to calculate profit trends' },
      });
    }
  }

  static async getPendingActions(req: Request, res: Response): Promise<void> {
    try {
      // 1. Draft billing periods waiting for finalization
      const pendingBillings = await BillingPeriod.find({ status: BILLING_STATUSES.DRAFT })
        .select('billingNumber periodStart periodEnd totalAmountPaise')
        .limit(5);

      // 2. Unallocated company receipts
      const companyFinancials = await FinancialEngine.getCompanyFinancialSummary();

      // 3. Recent 5 worker payments & company receipts
      const recentWorkerTx = await WorkerTransaction.find()
        .sort({ paymentDate: -1 })
        .limit(5)
        .populate('workerId', 'name workerCode');

      const recentReceipts = await CompanyPayment.find()
        .sort({ paymentDate: -1 })
        .limit(5);

      const recentExpenses = await Expense.find()
        .sort({ expenseDate: -1 })
        .limit(5)
        .populate('categoryId', 'name');

      res.status(200).json({
        success: true,
        data: {
          pendingBillings,
          unallocatedReceiptsPaise: companyFinancials.unallocatedReceiptsPaise,
          recentWorkerTransactions: recentWorkerTx,
          recentCompanyReceipts: recentReceipts,
          recentExpenses,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'PENDING_ACTIONS_ERROR', message: 'Failed to load pending actions' },
      });
    }
  }
}
