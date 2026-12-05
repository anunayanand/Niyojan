import { z } from 'zod';

export const workerFormSchema = z.object({
  name: z.string().trim().min(2, 'Worker name must be at least 2 characters'),
  phone: z.string().trim().min(8, 'Enter a valid phone number'),
  designation: z.string().trim().min(1, 'Designation is required'),
  baseSalary: z.coerce.number().min(0, 'Base salary cannot be negative'),
  perDayWage: z.coerce.number().positive('Per-day wage must be greater than 0'),
  companyDailyRate: z.coerce.number().positive('Company daily rate must be greater than 0'),
  projectId: z.string().min(1, 'Project is required'),
  status: z.enum(['active', 'inactive']),
});

export const paymentFormSchema = z.object({
  workerId: z.string().min(1, 'Select a worker'),
  type: z.enum(['salary', 'advance']),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  method: z.enum(['Bank Transfer', 'UPI', 'Cash']),
  reference: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const receiptFormSchema = z.object({
  billingId: z.string().min(1, 'Select a billing record'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  method: z.enum(['Bank Transfer', 'UPI', 'Cash']),
  reference: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const expenseFormSchema = z.object({
  title: z.string().trim().min(2, 'Expense title is required'),
  category: z.string().trim().min(1, 'Category is required'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  date: z.string().min(1, 'Date is required'),
  projectId: z.string().min(1, 'Project is required'),
  method: z.enum(['Bank Transfer', 'UPI', 'Cash']),
  notes: z.string().trim().optional(),
});
