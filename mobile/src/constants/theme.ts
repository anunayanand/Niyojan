export const THEME = {
  colors: {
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
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  radius: {
    sm: 8,
    md: 12,
    card: 16,
    full: 9999,
  },
} as const;

export const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  HALF_DAY: 'half_day',
  ABSENT: 'absent',
} as const;

export const WORKER_TRANSACTION_TYPES = {
  SALARY_PAYMENT: 'salary_payment',
  ADVANCE: 'advance',
  ADJUSTMENT: 'adjustment',
  REVERSAL: 'reversal',
} as const;

export const PAYMENT_METHODS = {
  CASH: 'cash',
  UPI: 'upi',
  BANK_TRANSFER: 'bank_transfer',
} as const;

export const BILLING_STATUSES = {
  DRAFT: 'draft',
  FINALIZED: 'finalized',
  PARTIALLY_PAID: 'partially_paid',
  PAID: 'paid',
} as const;

export function formatINR(paise: number = 0): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatINRRaw(paise: number = 0): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(rupees);
}
