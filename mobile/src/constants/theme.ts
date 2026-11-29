export const THEME = {
  colors: {
    primaryNavy: '#173B70',
    primaryBlue: '#2563EB',
    secondaryBlue: '#4F83E9',
    lightBlue: '#F2F7FF',
    softBlueSurface: '#E8F0FE',
    mainBackground: '#F7F9FD',
    white: '#FFFFFF',
    primaryText: '#172033',
    secondaryText: '#7B8496',
    border: '#E8EDF5',
    success: '#16A36A',
    successBg: '#EDF9F3',
    warning: '#E99A27',
    warningBg: '#FEF8EC',
    danger: '#DC5252',
    dangerBg: '#FDF2F2',
    error: '#DC5252',
    errorBg: '#FDF2F2',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    screenPadding: 20,
    headerTopMargin: 14,
    headerToContent: 20,
  },
  radius: {
    xs: 6,
    sm: 10,
    md: 14,
    card: 18,
    pill: 24,
    fab: 28,
    full: 9999,
  },
  shadows: {
    subtle: {
      shadowColor: '#172033',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
    card: {
      shadowColor: '#172033',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
      elevation: 3,
    },
    floating: {
      shadowColor: '#172033',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.09,
      shadowRadius: 20,
      elevation: 8,
    },
    fab: {
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.38,
      shadowRadius: 14,
      elevation: 7,
    },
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
  const rupees = (paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatINRRaw(paise: number = 0): string {
  const rupees = (paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(rupees);
}
