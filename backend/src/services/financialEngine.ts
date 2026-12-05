import { Types } from 'mongoose';
import {
  Attendance,
  WorkerTransaction,
  BillingPeriod,
  CompanyPayment,
  PaymentAllocation,
  Expense,
} from '../models';
import {
  BILLING_STATUSES,
  WORKER_TRANSACTION_TYPES,
} from '../constants';
import {
  IWorkerFinancialSummary,
  ICompanyFinancialSummary,
  IFinancialDashboardSummary,
} from '../types';

export class FinancialEngine {
  /**
   * Calculates financial summary for a single worker.
   * Money is tracked in integer paise.
   */
  static async getWorkerFinancialSummary(
    workerId: string | Types.ObjectId,
    startDate?: string,
    endDate?: string
  ): Promise<IWorkerFinancialSummary> {
    const objectId = typeof workerId === 'string' ? new Types.ObjectId(workerId) : workerId;

    // 1. Accrued wages from attendance
    const attendanceFilter: Record<string, unknown> = { workerId: objectId };
    if (startDate && endDate) {
      attendanceFilter.date = { $gte: startDate, $lte: endDate };
    }

    const attendanceRecords = await Attendance.find(attendanceFilter);
    const totalEarnedWagesPaise = attendanceRecords.reduce(
      (sum, att) => sum + (att.workerWagePaise || 0),
      0
    );

    // 2. Transactions
    const txFilter: Record<string, unknown> = { workerId: objectId };
    if (startDate && endDate) {
      txFilter.paymentDate = {
        $gte: new Date(startDate),
        $lte: new Date(`${endDate}T23:59:59.999Z`),
      };
    }

    const transactions = await WorkerTransaction.find(txFilter);

    let totalSalaryPaidPaise = 0;
    let totalAdvancesPaise = 0;
    let totalAdjustmentsPaise = 0;

    for (const tx of transactions) {
      if (tx.type === WORKER_TRANSACTION_TYPES.SALARY_PAYMENT) {
        totalSalaryPaidPaise += tx.amountPaise;
      } else if (tx.type === WORKER_TRANSACTION_TYPES.ADVANCE) {
        totalAdvancesPaise += tx.amountPaise;
      } else if (tx.type === WORKER_TRANSACTION_TYPES.ADJUSTMENT) {
        totalAdjustmentsPaise += tx.amountPaise;
      } else if (tx.type === WORKER_TRANSACTION_TYPES.REVERSAL) {
        // Reversal reduces the amount depending on what it reversed, but usually reversals have their own negative or balance impact
        // Handled via relatedTransaction reference if needed, or subtracted directly
        totalAdjustmentsPaise -= tx.amountPaise;
      }
    }

    const totalReceivedPaise = totalSalaryPaidPaise + totalAdvancesPaise + totalAdjustmentsPaise;

    // If earned >= received, remaining wages = earned - received, advance balance = 0
    // If received > earned, remaining wages = 0, advance balance = received - earned (excess carried forward)
    let remainingWagesPaise = 0;
    let advanceBalancePaise = 0;

    if (totalEarnedWagesPaise >= totalReceivedPaise) {
      remainingWagesPaise = totalEarnedWagesPaise - totalReceivedPaise;
      advanceBalancePaise = 0;
    } else {
      remainingWagesPaise = 0;
      advanceBalancePaise = totalReceivedPaise - totalEarnedWagesPaise;
    }

    return {
      workerId: objectId.toString(),
      totalEarnedWagesPaise,
      totalSalaryPaidPaise,
      totalAdvancesPaise,
      totalAdjustmentsPaise,
      totalReceivedPaise,
      remainingWagesPaise,
      advanceBalancePaise,
    };
  }

  /**
   * Calculates company financial summary:
   * - Revenue earned (finalized billable attendance)
   * - Total billed
   * - Total receipts
   * - Allocated receipts
   * - Unallocated receipts
   * - Receivables (finalized billing - allocated receipts)
   */
  static async getCompanyFinancialSummary(): Promise<ICompanyFinancialSummary> {
    // 1. Total finalized and partially paid billing periods
    const billedPeriods = await BillingPeriod.find({
      status: { $in: [BILLING_STATUSES.FINALIZED, BILLING_STATUSES.PARTIALLY_PAID, BILLING_STATUSES.PAID] },
    });

    const totalRevenueEarnedPaise = billedPeriods.reduce(
      (sum, b) => sum + (b.totalAmountPaise || 0),
      0
    );
    const totalBilledPaise = totalRevenueEarnedPaise;

    // 2. Company payments & allocations
    const allCompanyPayments = await CompanyPayment.find();
    const totalReceiptsPaise = allCompanyPayments.reduce(
      (sum, p) => sum + (p.amountPaise || 0),
      0
    );
    const totalCompanyCommissionPaise = allCompanyPayments.reduce(
      (sum, p) => sum + (p.commissionAmountPaise || 0),
      0
    );

    const allAllocations = await PaymentAllocation.find();
    const allocatedReceiptsPaise = allAllocations.reduce(
      (sum, a) => sum + (a.allocatedAmountPaise || 0),
      0
    );

    const unallocatedReceiptsPaise = Math.max(0, totalReceiptsPaise - allocatedReceiptsPaise);
    const totalReceivablesPaise = Math.max(0, totalBilledPaise - allocatedReceiptsPaise);

    return {
      totalRevenueEarnedPaise,
      totalBilledPaise,
      totalReceiptsPaise,
      totalCompanyCommissionPaise,
      allocatedReceiptsPaise,
      unallocatedReceiptsPaise,
      totalReceivablesPaise,
    };
  }

  /**
   * Calculates complete dashboard financials with strict accrual vs cash accounting.
   * All figures in integer paise.
   */
  static async getDashboardFinancialSummary(
    startDate?: string,
    endDate?: string
  ): Promise<IFinancialDashboardSummary> {
    // 1. Company Revenue Earned (Finalized billing, or billable attendance / receipts if not yet finalized)
    const finalizedBillings = await BillingPeriod.find({
      status: { $in: [BILLING_STATUSES.FINALIZED, BILLING_STATUSES.PARTIALLY_PAID, BILLING_STATUSES.PAID] },
    });

    const finalizedRevenuePaise = finalizedBillings.reduce(
      (sum, b) => sum + (b.totalAmountPaise || 0),
      0
    );

    // 2. Company Receipts & Allocations
    const companyPayments = await CompanyPayment.find();
    const companyReceiptsPaise = companyPayments.reduce((sum, p) => sum + (p.amountPaise || 0), 0);
    const companyCommissionPaise = companyPayments.reduce((sum, p) => sum + (p.commissionAmountPaise || 0), 0);

    const allocations = await PaymentAllocation.find();
    const allocatedReceiptsPaise = allocations.reduce((sum, a) => sum + (a.allocatedAmountPaise || 0), 0);

    // 3. Worker Wages Accrued & Attendance Billable (All attendance records)
    const allAttendance = await Attendance.find();
    const attendanceBillablePaise = allAttendance.reduce(
      (sum, att) => sum + ((att as any).companyBillablePaise || 0),
      0
    );
    const workerWagesAccruedPaise = allAttendance.reduce(
      (sum, att) => sum + (att.workerWagePaise || 0),
      0
    );

    const revenueEarnedPaise =
      finalizedRevenuePaise > 0
        ? Math.max(finalizedRevenuePaise, companyReceiptsPaise)
        : Math.max(attendanceBillablePaise, companyReceiptsPaise);

    const companyReceivablesPaise = Math.max(0, revenueEarnedPaise - allocatedReceiptsPaise);

    // 4. Worker Payments and Advances
    const allWorkerTransactions = await WorkerTransaction.find();
    let workerSalaryPaymentsPaise = 0;
    let advancesPaidPaise = 0;
    let workerAdjustmentsPaise = 0;

    for (const tx of allWorkerTransactions) {
      if (tx.type === WORKER_TRANSACTION_TYPES.SALARY_PAYMENT) {
        workerSalaryPaymentsPaise += tx.amountPaise;
      } else if (tx.type === WORKER_TRANSACTION_TYPES.ADVANCE) {
        advancesPaidPaise += tx.amountPaise;
      } else if (tx.type === WORKER_TRANSACTION_TYPES.ADJUSTMENT) {
        workerAdjustmentsPaise += tx.amountPaise;
      } else if (tx.type === WORKER_TRANSACTION_TYPES.REVERSAL) {
        workerAdjustmentsPaise -= tx.amountPaise;
      }
    }

    const totalWorkerDisbursedPaise = workerSalaryPaymentsPaise + advancesPaidPaise + workerAdjustmentsPaise;

    let outstandingWorkerWagesPaise = 0;
    let advanceBalancePaise = 0;

    if (workerWagesAccruedPaise >= totalWorkerDisbursedPaise) {
      outstandingWorkerWagesPaise = workerWagesAccruedPaise - totalWorkerDisbursedPaise;
      advanceBalancePaise = 0;
    } else {
      outstandingWorkerWagesPaise = 0;
      advanceBalancePaise = totalWorkerDisbursedPaise - workerWagesAccruedPaise;
    }

    // 5. Business Expenses
    const allExpenses = await Expense.find();
    const businessExpensesPaise = allExpenses.reduce((sum, e) => sum + (e.amountPaise || 0), 0);
    const paidExpensesPaise = allExpenses
      .filter((e) => e.isPaid)
      .reduce((sum, e) => sum + (e.amountPaise || 0), 0);

    // 6. Accrual Calculations
    // Gross Margin = Company Revenue Earned - Worker Wages Accrued
    const grossMarginPaise = revenueEarnedPaise - workerWagesAccruedPaise;

    // Net Operating Profit = Gross Margin - Business Expenses
    const netOperatingProfitPaise = grossMarginPaise - businessExpensesPaise;

    // 7. Cash Position
    // Cash Position = Company Receipts - Worker Payments and Advances - Expenses Paid
    const cashPositionPaise = companyReceiptsPaise - totalWorkerDisbursedPaise - paidExpensesPaise;

    return {
      revenueEarnedPaise,
      companyReceiptsPaise,
      companyCommissionPaise,
      companyReceivablesPaise,
      workerWagesAccruedPaise,
      workerPaymentsPaise: workerSalaryPaymentsPaise,
      outstandingWorkerWagesPaise,
      advancesPaidPaise,
      advanceBalancePaise,
      businessExpensesPaise,
      grossMarginPaise,
      netOperatingProfitPaise,
      cashPositionPaise,
    };
  }
}
