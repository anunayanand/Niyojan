import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FinancialEngine } from '../services/financialEngine';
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
  PAYMENT_METHODS,
} from '../constants';

vi.mock('../models', () => ({
  Attendance: {
    find: vi.fn(),
  },
  WorkerTransaction: {
    find: vi.fn(),
  },
  BillingPeriod: {
    find: vi.fn(),
  },
  CompanyPayment: {
    find: vi.fn(),
  },
  PaymentAllocation: {
    find: vi.fn(),
  },
  Expense: {
    find: vi.fn(),
  },
}));

describe('FinancialEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getWorkerFinancialSummary', () => {
    it('accurately calculates wages, payments, advances, and remaining wages when earned > received', async () => {
      // Scenario from prompt:
      // Total earned wages: ₹17,600 (1760000 paise)
      // Salary payments: ₹9,000 (900000 paise)
      // Advances: ₹3,000 (300000 paise)
      // Total money received: ₹12,000 (1200000 paise)
      // Remaining wages: ₹5,600 (560000 paise)
      // Advance balance: ₹0
      (Attendance.find as any).mockResolvedValue([
        { workerWagePaise: 1000000 },
        { workerWagePaise: 760000 },
      ]);

      (WorkerTransaction.find as any).mockResolvedValue([
        { type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT, amountPaise: 900000 },
        { type: WORKER_TRANSACTION_TYPES.ADVANCE, amountPaise: 300000 },
      ]);

      const summary = await FinancialEngine.getWorkerFinancialSummary('64b8a1c9f000000000000001');

      expect(summary.totalEarnedWagesPaise).toBe(1760000);
      expect(summary.totalSalaryPaidPaise).toBe(900000);
      expect(summary.totalAdvancesPaise).toBe(300000);
      expect(summary.totalReceivedPaise).toBe(1200000);
      expect(summary.remainingWagesPaise).toBe(560000);
      expect(summary.advanceBalancePaise).toBe(0);
    });

    it('carries forward excess payment as advance balance when received > earned', async () => {
      // Total earned wages: ₹5,000 (500000 paise)
      // Total received: ₹8,000 (800000 paise)
      // Remaining wages: 0
      // Advance balance: ₹3,000 (300000 paise)
      (Attendance.find as any).mockResolvedValue([
        { workerWagePaise: 500000 },
      ]);

      (WorkerTransaction.find as any).mockResolvedValue([
        { type: WORKER_TRANSACTION_TYPES.ADVANCE, amountPaise: 800000 },
      ]);

      const summary = await FinancialEngine.getWorkerFinancialSummary('64b8a1c9f000000000000002');

      expect(summary.totalEarnedWagesPaise).toBe(500000);
      expect(summary.totalReceivedPaise).toBe(800000);
      expect(summary.remainingWagesPaise).toBe(0);
      expect(summary.advanceBalancePaise).toBe(300000);
    });
  });

  describe('getCompanyFinancialSummary', () => {
    it('calculates total billed, total receipts, allocated, unallocated, and receivables', async () => {
      // Total billing: ₹1,50,000
      // Receipts: ₹1,00,000
      // Allocated: ₹90,000
      // Unallocated: ₹10,000
      // Receivables: ₹60,000 (150,000 - 90,000)
      (BillingPeriod.find as any).mockResolvedValue([
        { status: BILLING_STATUSES.FINALIZED, totalAmountPaise: 15000000 },
      ]);

      (CompanyPayment.find as any).mockResolvedValue([
        { amountPaise: 6000000 },
        { amountPaise: 4000000 },
      ]);

      (PaymentAllocation.find as any).mockResolvedValue([
        { allocatedAmountPaise: 5000000 },
        { allocatedAmountPaise: 4000000 },
      ]);

      const summary = await FinancialEngine.getCompanyFinancialSummary();

      expect(summary.totalRevenueEarnedPaise).toBe(15000000);
      expect(summary.totalReceiptsPaise).toBe(10000000);
      expect(summary.allocatedReceiptsPaise).toBe(9000000);
      expect(summary.unallocatedReceiptsPaise).toBe(1000000);
      expect(summary.totalReceivablesPaise).toBe(6000000);
    });
  });

  describe('getDashboardFinancialSummary', () => {
    it('strictly separates accrual profit and cash position formulas', async () => {
      // Finalized billing (Revenue earned): ₹2,00,000 (20000000 paise)
      // Worker wages accrued: ₹1,20,000 (12000000 paise)
      // Gross margin: 2,00,000 - 1,20,000 = ₹80,000 (8000000 paise)
      // Business expenses: ₹20,000 (2000000 paise)
      // Net operating profit: 80,000 - 20,000 = ₹60,000 (6000000 paise)
      // Company receipts (Cash in): ₹1,50,000 (15000000 paise)
      // Worker disbursed (Cash out): ₹1,00,000 (10000000 paise)
      // Expenses paid: ₹15,000 (1500000 paise)
      // Cash position: 1,50,000 - 1,00,000 - 15,000 = ₹35,000 (3500000 paise)

      (BillingPeriod.find as any).mockResolvedValue([
        { status: BILLING_STATUSES.FINALIZED, totalAmountPaise: 20000000 },
      ]);

      (CompanyPayment.find as any).mockResolvedValue([
        { amountPaise: 15000000 },
      ]);

      (PaymentAllocation.find as any).mockResolvedValue([
        { allocatedAmountPaise: 15000000 },
      ]);

      (Attendance.find as any).mockResolvedValue([
        { workerWagePaise: 12000000 },
      ]);

      (WorkerTransaction.find as any).mockResolvedValue([
        { type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT, amountPaise: 8000000 },
        { type: WORKER_TRANSACTION_TYPES.ADVANCE, amountPaise: 2000000 },
      ]);

      (Expense.find as any).mockResolvedValue([
        { amountPaise: 1500000, isPaid: true },
        { amountPaise: 500000, isPaid: false },
      ]);

      const dash = await FinancialEngine.getDashboardFinancialSummary();

      expect(dash.revenueEarnedPaise).toBe(20000000);
      expect(dash.workerWagesAccruedPaise).toBe(12000000);
      expect(dash.grossMarginPaise).toBe(8000000);
      expect(dash.businessExpensesPaise).toBe(2000000);
      expect(dash.netOperatingProfitPaise).toBe(6000000);

      expect(dash.companyReceiptsPaise).toBe(15000000);
      expect(dash.cashPositionPaise).toBe(3500000);
    });
  });
});
