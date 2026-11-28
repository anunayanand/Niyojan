import { z } from 'zod';
import {
  ATTENDANCE_STATUS,
  WORKER_TRANSACTION_TYPES,
  PAYMENT_METHODS,
} from '../constants';

// Password requirement: at least 10 chars, includes uppercase, lowercase, number, and special char
export const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Recovery token is required'),
  newPassword: passwordSchema,
});

export const createDesignationSchema = z.object({
  name: z.string().min(1, 'Designation name is required').trim(),
  defaultCompanyDailyRatePaise: z.number().int().min(0, 'Company rate cannot be negative'),
  defaultWorkerDailyWagePaise: z.number().int().min(0, 'Worker wage cannot be negative'),
  description: z.string().trim().optional(),
});

export const updateDesignationSchema = createDesignationSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const createWorkerSchema = z.object({
  workerCode: z.string().min(1, 'Worker code is required').trim().toUpperCase(),
  name: z.string().min(1, 'Worker name is required').trim(),
  phone: z.string().min(10, 'Phone must be at least 10 digits').max(15).trim(),
  designationId: z.string().min(1, 'Designation ID is required'),
  joiningDate: z.string().optional(), // ISO string or YYYY-MM-DD
  companyDailyRatePaise: z.number().int().min(0, 'Company daily rate cannot be negative'),
  workerDailyWagePaise: z.number().int().min(0, 'Worker daily wage cannot be negative'),
  notes: z.string().trim().optional(),
});

export const updateWorkerSchema = createWorkerSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const markAttendanceSchema = z.object({
  workerId: z.string().min(1, 'Worker ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  status: z.enum([
    ATTENDANCE_STATUS.PRESENT,
    ATTENDANCE_STATUS.HALF_DAY,
    ATTENDANCE_STATUS.ABSENT,
  ]),
  notes: z.string().trim().optional(),
});

export const bulkAttendanceSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  records: z.array(
    z.object({
      workerId: z.string().min(1, 'Worker ID is required'),
      status: z.enum([
        ATTENDANCE_STATUS.PRESENT,
        ATTENDANCE_STATUS.HALF_DAY,
        ATTENDANCE_STATUS.ABSENT,
      ]),
      notes: z.string().trim().optional(),
    })
  ).min(1, 'At least one worker attendance record is required'),
});

export const correctAttendanceSchema = z.object({
  status: z.enum([
    ATTENDANCE_STATUS.PRESENT,
    ATTENDANCE_STATUS.HALF_DAY,
    ATTENDANCE_STATUS.ABSENT,
  ]),
  correctionReason: z.string().min(3, 'Correction reason is required (min 3 characters)'),
  notes: z.string().trim().optional(),
});

export const createWorkerTransactionSchema = z
  .object({
    workerId: z.string().min(1, 'Worker ID is required'),
    type: z.enum([
      WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
      WORKER_TRANSACTION_TYPES.ADVANCE,
      WORKER_TRANSACTION_TYPES.ADJUSTMENT,
    ]),
    amountPaise: z.number().int().positive('Amount must be positive'),
    paymentDate: z.string().optional(),
    paymentMethod: z.enum([
      PAYMENT_METHODS.CASH,
      PAYMENT_METHODS.UPI,
      PAYMENT_METHODS.BANK_TRANSFER,
    ]),
    transactionReference: z.string().trim().optional(),
    notes: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === PAYMENT_METHODS.UPI && (!data.transactionReference || data.transactionReference.trim() === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Transaction ID is required for UPI payments',
        path: ['transactionReference'],
      });
    }
    if (data.paymentMethod === PAYMENT_METHODS.BANK_TRANSFER && (!data.transactionReference || data.transactionReference.trim() === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Bank reference number or UTR is required for bank transfers',
        path: ['transactionReference'],
      });
    }
  });

export const reverseWorkerTransactionSchema = z.object({
  reversalReason: z.string().min(3, 'Reversal reason is required (min 3 characters)'),
});

export const generateBillingSchema = z.object({
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
  periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format'),
  notes: z.string().trim().optional(),
});

export const createCompanyPaymentSchema = z
  .object({
    amountPaise: z.number().int().positive('Amount must be positive'),
    paymentDate: z.string().optional(),
    paymentMethod: z.enum([
      PAYMENT_METHODS.CASH,
      PAYMENT_METHODS.UPI,
      PAYMENT_METHODS.BANK_TRANSFER,
    ]),
    transactionReference: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    allocations: z
      .array(
        z.object({
          billingPeriodId: z.string().min(1),
          amountPaise: z.number().int().positive(),
        })
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === PAYMENT_METHODS.UPI && (!data.transactionReference || data.transactionReference.trim() === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Transaction ID is required for UPI payments',
        path: ['transactionReference'],
      });
    }
    if (data.paymentMethod === PAYMENT_METHODS.BANK_TRANSFER && (!data.transactionReference || data.transactionReference.trim() === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Bank reference number or UTR is required for bank transfers',
        path: ['transactionReference'],
      });
    }
  });

export const createExpenseSchema = z.object({
  title: z.string().min(1, 'Title is required').trim(),
  categoryId: z.string().min(1, 'Category ID is required'),
  amountPaise: z.number().int().positive('Amount must be positive'),
  expenseDate: z.string().optional(),
  paymentMethod: z.enum([
    PAYMENT_METHODS.CASH,
    PAYMENT_METHODS.UPI,
    PAYMENT_METHODS.BANK_TRANSFER,
  ]),
  description: z.string().trim().optional(),
  receiptUrl: z.string().trim().optional(),
  isPaid: z.boolean().default(true),
});

export const updateExpenseSchema = createExpenseSchema.partial();
