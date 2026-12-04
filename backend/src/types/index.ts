import {
  AttendanceStatusType,
  WorkerTransactionType,
  PaymentMethod,
  BillingStatus,
} from '../constants';

export interface IAdmin {
  _id: string;
  name: string;
  email: string;
  clerkUserId?: string;
  passwordHash: string;
  pinHash?: string;
  role: 'admin';
  isActive: boolean;
  lastLoginAt?: Date;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdminSession {
  _id: string;
  adminId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  deviceInfo?: string;
  lastUsedAt: Date;
  createdAt: Date;
}

export interface IPasswordResetToken {
  _id: string;
  adminId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date;
  createdAt: Date;
}

export interface IDesignation {
  _id: string;
  name: string;
  defaultCompanyDailyRatePaise: number;
  defaultWorkerDailyWagePaise: number;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWorker {
  _id: string;
  workerCode: string;
  name: string;
  phone: string;
  designationId: string;
  joiningDate: Date;
  companyDailyRatePaise: number;
  workerDailyWagePaise: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAttendance {
  _id: string;
  workerId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatusType;
  attendanceFraction: number;
  companyRateSnapshotPaise: number;
  workerWageSnapshotPaise: number;
  companyAmountPaise: number;
  workerWagePaise: number;
  notes?: string;
  createdBy: string;
  updatedBy?: string;
  correctionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWorkerTransaction {
  _id: string;
  workerId: string;
  type: WorkerTransactionType;
  amountPaise: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  relatedTransactionId?: string;
  reversalReason?: string;
  notes?: string;
  createdBy: string;
  createdAt: Date;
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
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  billingNumber: string;
  status: BillingStatus;
  totalAmountPaise: number;
  totalReceivedPaise: number;
  outstandingPaise: number;
  items: IBillingItem[];
  finalizedAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICompanyPayment {
  _id: string;
  amountPaise: number;
  grossAmountPaise?: number;
  commissionPercent?: number;
  commissionAmountPaise?: number;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  notes?: string;
  createdBy: string;
  createdAt: Date;
}

export interface IPaymentAllocation {
  _id: string;
  companyPaymentId: string;
  billingPeriodId: string;
  allocatedAmountPaise: number;
  createdAt: Date;
}

export interface IExpense {
  _id: string;
  title: string;
  categoryId: string;
  amountPaise: number;
  expenseDate: Date;
  paymentMethod: PaymentMethod;
  description?: string;
  receiptUrl?: string;
  isPaid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExpenseCategory {
  _id: string;
  name: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAuditLog {
  _id: string;
  adminId: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: Date;
}

export interface ISettings {
  _id: string;
  companyName: string;
  billingCycleDays: number;
  defaultGracePeriod: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IImportBatch {
  _id: string;
  fileName: string;
  fileType: string;
  totalRows: number;
  importedRows: number;
  failedRows: number;
  rowErrors: Array<{ row?: number; sheet?: string; field?: string; message: string }>;
  createdAt: Date;
}

// Financial Summary Interfaces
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

export interface ICompanyFinancialSummary {
  totalRevenueEarnedPaise: number; // Finalized billable attendance + valid adjustments
  totalBilledPaise: number;
  totalReceiptsPaise: number;
  totalCompanyCommissionPaise: number;
  allocatedReceiptsPaise: number;
  unallocatedReceiptsPaise: number;
  totalReceivablesPaise: number; // Finalized billing - allocated receipts
}

export interface IFinancialDashboardSummary {
  revenueEarnedPaise: number;
  companyReceiptsPaise: number;
  companyCommissionPaise: number;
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
