export const APP_NAME = 'Niyojan';

export const COLORS = {
  primaryNavy: '#173B70',
  primaryBlue: '#2563EB',
  secondaryBlue: '#4F83E9',
  lightBlue: '#F2F7FF',
  softBlueSurface: '#E8F0FE',
  mainBackground: '#F7F9FC',
  white: '#FFFFFF',
  primaryText: '#172B4D',
  secondaryText: '#64748B',
  border: '#E2E8F0',
  success: '#15803D',
  successBg: '#ECFDF3',
  warning: '#B45309',
  warningBg: '#FFF7E6',
  error: '#DC2626',
  errorBg: '#FEF2F2',
} as const;

export const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  HALF_DAY: 'half_day',
  ABSENT: 'absent',
} as const;

export type AttendanceStatusType = typeof ATTENDANCE_STATUS[keyof typeof ATTENDANCE_STATUS];

export const ATTENDANCE_FRACTIONS: Record<AttendanceStatusType, number> = {
  [ATTENDANCE_STATUS.PRESENT]: 1.0,
  [ATTENDANCE_STATUS.HALF_DAY]: 0.5,
  [ATTENDANCE_STATUS.ABSENT]: 0.0,
};

export const WORKER_TRANSACTION_TYPES = {
  SALARY_PAYMENT: 'salary_payment',
  ADVANCE: 'advance',
  ADJUSTMENT: 'adjustment',
  REVERSAL: 'reversal',
} as const;

export type WorkerTransactionType = typeof WORKER_TRANSACTION_TYPES[keyof typeof WORKER_TRANSACTION_TYPES];

export const PAYMENT_METHODS = {
  CASH: 'cash',
  UPI: 'upi',
  BANK_TRANSFER: 'bank_transfer',
} as const;

export type PaymentMethod = typeof PAYMENT_METHODS[keyof typeof PAYMENT_METHODS];

export const BILLING_STATUSES = {
  DRAFT: 'draft',
  FINALIZED: 'finalized',
  PARTIALLY_PAID: 'partially_paid',
  PAID: 'paid',
} as const;

export type BillingStatus = typeof BILLING_STATUSES[keyof typeof BILLING_STATUSES];

export const DEFAULT_EXPENSE_CATEGORIES = [
  'Transport',
  'Food',
  'Equipment',
  'Maintenance',
  'Accommodation',
  'Fuel',
  'Office',
  'Miscellaneous',
] as const;

export const TIMEZONE = 'Asia/Kolkata';
