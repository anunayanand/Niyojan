import { Request, Response } from 'express';
import { Attendance, Worker, BillingPeriod, WorkerTransaction, CompanyPayment, Expense } from '../models';
import { FinancialEngine } from '../services/financialEngine';

export class ReportController {
  static async getAttendanceReport(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate, designationId } = req.query as {
        startDate?: string;
        endDate?: string;
        designationId?: string;
      };

      const filter: Record<string, unknown> = {};
      if (startDate && endDate) {
        filter.date = { $gte: startDate, $lte: endDate };
      }

      let workers = await Worker.find(designationId ? { designationId } : {}).populate('designationId', 'name');
      const workerMap = new Map(workers.map((w) => [w._id.toString(), w]));

      if (designationId) {
        filter.workerId = { $in: Array.from(workerMap.keys()) };
      }

      const records = await Attendance.find(filter).sort({ date: 1 });

      // Aggregate worker wise
      const workerWiseStats = new Map<string, {
        workerId: string;
        name: string;
        workerCode: string;
        designation: string;
        presentDays: number;
        halfDays: number;
        absentDays: number;
        effectiveDays: number;
        totalCompanyBillingPaise: number;
        totalWorkerWagesPaise: number;
      }>();

      for (const rec of records) {
        const wId = rec.workerId.toString();
        const worker = workerMap.get(wId);
        if (!worker) continue;

        if (!workerWiseStats.has(wId)) {
          const des = (worker.designationId as any)?.name || 'Worker';
          workerWiseStats.set(wId, {
            workerId: wId,
            name: worker.name,
            workerCode: worker.workerCode,
            designation: des,
            presentDays: 0,
            halfDays: 0,
            absentDays: 0,
            effectiveDays: 0,
            totalCompanyBillingPaise: 0,
            totalWorkerWagesPaise: 0,
          });
        }

        const stat = workerWiseStats.get(wId)!;
        if (rec.status === 'present') stat.presentDays += 1;
        else if (rec.status === 'half_day') stat.halfDays += 1;
        else if (rec.status === 'absent') stat.absentDays += 1;

        stat.effectiveDays += rec.attendanceFraction;
        stat.totalCompanyBillingPaise += rec.companyAmountPaise;
        stat.totalWorkerWagesPaise += rec.workerWagePaise;
      }

      res.status(200).json({
        success: true,
        data: {
          period: { startDate, endDate },
          totalRecords: records.length,
          workerSummary: Array.from(workerWiseStats.values()),
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'ATTENDANCE_REPORT_ERROR', message: 'Failed to generate attendance report' },
      });
    }
  }

  static async getWorkerEarningsReport(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const workers = await Worker.find({ isActive: true }).populate('designationId', 'name');

      const workerEarnings = [];
      let grandTotalEarnedPaise = 0;
      let grandTotalSalaryPaidPaise = 0;
      let grandTotalAdvancesPaise = 0;
      let grandTotalRemainingWagesPaise = 0;
      let grandTotalAdvanceBalancePaise = 0;

      for (const worker of workers) {
        const summary = await FinancialEngine.getWorkerFinancialSummary(
          worker._id.toString(),
          startDate,
          endDate
        );

        grandTotalEarnedPaise += summary.totalEarnedWagesPaise;
        grandTotalSalaryPaidPaise += summary.totalSalaryPaidPaise;
        grandTotalAdvancesPaise += summary.totalAdvancesPaise;
        grandTotalRemainingWagesPaise += summary.remainingWagesPaise;
        grandTotalAdvanceBalancePaise += summary.advanceBalancePaise;

        workerEarnings.push({
          worker: {
            id: worker._id,
            name: worker.name,
            workerCode: worker.workerCode,
            phone: worker.phone,
            designation: (worker.designationId as any)?.name || 'Worker',
          },
          summary,
        });
      }

      res.status(200).json({
        success: true,
        data: {
          period: { startDate, endDate },
          totals: {
            grandTotalEarnedPaise,
            grandTotalSalaryPaidPaise,
            grandTotalAdvancesPaise,
            grandTotalRemainingWagesPaise,
            grandTotalAdvanceBalancePaise,
          },
          workerEarnings,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_EARNINGS_REPORT_ERROR', message: 'Failed to generate earnings report' },
      });
    }
  }

  static async getCompanyBillingReport(req: Request, res: Response): Promise<void> {
    try {
      const billings = await BillingPeriod.find().sort({ periodStart: -1 });
      const summary = await FinancialEngine.getCompanyFinancialSummary();

      res.status(200).json({
        success: true,
        data: {
          summary,
          billings,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'BILLING_REPORT_ERROR', message: 'Failed to generate company billing report' },
      });
    }
  }

  static async getExpenseReport(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const filter: Record<string, unknown> = {};

      if (startDate && endDate) {
        filter.expenseDate = {
          $gte: new Date(startDate),
          $lte: new Date(`${endDate}T23:59:59.999Z`),
        };
      }

      const expenses = await Expense.find(filter).populate('categoryId', 'name').sort({ expenseDate: -1 });

      let totalAmountPaise = 0;
      let totalPaidPaise = 0;
      const categoryTotals = new Map<string, number>();

      for (const e of expenses) {
        totalAmountPaise += e.amountPaise;
        if (e.isPaid) totalPaidPaise += e.amountPaise;

        const catName = (e.categoryId as any)?.name || 'Uncategorized';
        categoryTotals.set(catName, (categoryTotals.get(catName) || 0) + e.amountPaise);
      }

      res.status(200).json({
        success: true,
        data: {
          period: { startDate, endDate },
          totalAmountPaise,
          totalPaidPaise,
          categoryBreakdown: Array.from(categoryTotals.entries()).map(([category, amountPaise]) => ({
            category,
            amountPaise,
          })),
          expenses,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'EXPENSE_REPORT_ERROR', message: 'Failed to generate expense report' },
      });
    }
  }

  static async getFinancialSummaryReport(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const summary = await FinancialEngine.getDashboardFinancialSummary(startDate, endDate);

      res.status(200).json({
        success: true,
        data: {
          period: { startDate, endDate },
          financials: summary,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'FINANCIAL_REPORT_ERROR', message: 'Failed to generate financial summary report' },
      });
    }
  }
}
