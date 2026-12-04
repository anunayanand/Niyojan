export interface IAdmin {
  id: string;
  name: string;
  email: string;
  role: string;
  clerkUserId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface IDesignation {
  _id: string;
  name: string;
  defaultCompanyDailyRatePaise: number;
  defaultWorkerDailyWagePaise: number;
  description?: string;
  isActive: boolean;
  activeWorkerCount?: number;
}

export interface IWorker {
  _id: string;
  workerCode: string;
  name: string;
  phone: string;
  designationId: IDesignation | string;
  joiningDate: string;
  companyDailyRatePaise: number;
  workerDailyWagePaise: number;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface IAttendance {
  _id: string;
  workerId: IWorker | string;
  date: string;
  status: 'present' | 'half_day' | 'absent';
  attendanceFraction: number;
  companyRateSnapshotPaise: number;
  workerWageSnapshotPaise: number;
  companyAmountPaise: number;
  workerWagePaise: number;
  notes?: string;
  correctionReason?: string;
}

export interface IWorkerTransaction {
  _id: string;
  workerId: IWorker | string;
  type: 'salary_payment' | 'advance' | 'adjustment' | 'reversal';
  amountPaise: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer';
  transactionReference?: string;
  reversalReason?: string;
  notes?: string;
  createdAt: string;
}

export interface IBillingItem {
  workerId: string;
  workerName: string;
  workerCode: string;
  designationName: string;
  presentDays: number;
  halfDays: number;
  absentDays: number;
  effectiveDays: number;
  companyDailyRatePaise: number;
  totalAmountPaise: number;
}

export interface IBillingPeriod {
  _id: string;
  periodStart: string;
  periodEnd: string;
  billingNumber: string;
  status: 'draft' | 'finalized' | 'partially_paid' | 'paid';
  totalAmountPaise: number;
  totalReceivedPaise: number;
  outstandingPaise: number;
  items: IBillingItem[];
  finalizedAt?: string;
  notes?: string;
}

export interface ICompanyPayment {
  _id: string;
  amountPaise: number;
  grossAmountPaise?: number;
  commissionPercent?: number;
  commissionAmountPaise?: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer';
  transactionReference?: string;
  notes?: string;
  allocations?: Array<{
    _id: string;
    billingPeriodId: IBillingPeriod;
    allocatedAmountPaise: number;
  }>;
}

export interface IExpense {
  _id: string;
  title: string;
  categoryId: { _id: string; name: string } | string;
  amountPaise: number;
  expenseDate: string;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer';
  description?: string;
  receiptUrl?: string;
  isPaid: boolean;
}

export interface IExpenseCategory {
  _id: string;
  name: string;
  isDefault: boolean;
}

export interface IFinancialDashboardSummary {
  revenueEarnedPaise: number;
  companyReceiptsPaise: number;
  companyReceivablesPaise: number;
  workerWagesAccruedPaise: number;
  workerPaymentsPaise: number;
  outstandingWorkerWagesPaise: number;
  advancesPaidPaise: number;
  advanceBalancePaise: number;
  businessExpensesPaise: number;
  grossMarginPaise: number;
  netOperatingProfitPaise: number;
  cashPositionPaise: number;
}

export interface IWorkerFinancialSummary {
  workerId: string;
  totalEarnedWagesPaise: number;
  totalSalaryPaidPaise: number;
  totalAdvancesPaise: number;
  totalAdjustmentsPaise: number;
  totalReceivedPaise: number;
  remainingWagesPaise: number;
  advanceBalancePaise: number;
}
