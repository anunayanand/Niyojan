import { describe, it, expect } from 'vitest';
import {
  passwordSchema,
  createWorkerSchema,
  createWorkerTransactionSchema,
  createCompanyPaymentSchema,
  markAttendanceSchema,
} from '../validators';
import { PAYMENT_METHODS, WORKER_TRANSACTION_TYPES, ATTENDANCE_STATUS } from '../constants';

describe('Validation Schemas', () => {
  describe('passwordSchema', () => {
    it('accepts strong password with >= 10 chars, uppercase, lowercase, number, and special character', () => {
      const result = passwordSchema.safeParse('SecurePass123!');
      expect(result.success).toBe(true);
    });

    it('rejects short passwords (< 10 chars)', () => {
      const result = passwordSchema.safeParse('Pass1!');
      expect(result.success).toBe(false);
    });

    it('rejects passwords without numbers or special chars', () => {
      const result = passwordSchema.safeParse('PasswordOnlyNoNumber');
      expect(result.success).toBe(false);
    });
  });

  describe('createWorkerSchema', () => {
    it('validates a correct worker input', () => {
      const result = createWorkerSchema.safeParse({
        workerCode: 'w-101',
        name: 'Ramesh Kumar',
        phone: '9876543210',
        designationId: '64b8a1c9f000000000000001',
        companyDailyRatePaise: 120000,
        workerDailyWagePaise: 90000,
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.workerCode).toBe('W-101');
      }
    });

    it('rejects negative rates', () => {
      const result = createWorkerSchema.safeParse({
        workerCode: 'W-102',
        name: 'Suresh',
        phone: '9876543210',
        designationId: '64b8a1c9f000000000000001',
        companyDailyRatePaise: -500,
        workerDailyWagePaise: 90000,
      });

      expect(result.success).toBe(false);
    });
  });

  describe('createWorkerTransactionSchema - Payment Method Validation', () => {
    it('accepts cash payment without transaction reference', () => {
      const result = createWorkerTransactionSchema.safeParse({
        workerId: '64b8a1c9f000000000000001',
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 500000,
        paymentMethod: PAYMENT_METHODS.CASH,
      });

      expect(result.success).toBe(true);
    });

    it('rejects UPI payment without transaction reference', () => {
      const result = createWorkerTransactionSchema.safeParse({
        workerId: '64b8a1c9f000000000000001',
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 500000,
        paymentMethod: PAYMENT_METHODS.UPI,
      });

      expect(result.success).toBe(false);
    });

    it('accepts UPI payment with valid transaction ID', () => {
      const result = createWorkerTransactionSchema.safeParse({
        workerId: '64b8a1c9f000000000000001',
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 500000,
        paymentMethod: PAYMENT_METHODS.UPI,
        transactionReference: 'UPI1234567890',
      });

      expect(result.success).toBe(true);
    });

    it('rejects bank transfer without UTR/reference', () => {
      const result = createWorkerTransactionSchema.safeParse({
        workerId: '64b8a1c9f000000000000001',
        type: WORKER_TRANSACTION_TYPES.SALARY_PAYMENT,
        amountPaise: 500000,
        paymentMethod: PAYMENT_METHODS.BANK_TRANSFER,
      });

      expect(result.success).toBe(false);
    });
  });

  describe('markAttendanceSchema', () => {
    it('validates correct attendance format', () => {
      const result = markAttendanceSchema.safeParse({
        workerId: '64b8a1c9f000000000000001',
        date: '2026-11-28',
        status: ATTENDANCE_STATUS.HALF_DAY,
      });

      expect(result.success).toBe(true);
    });

    it('rejects invalid date format', () => {
      const result = markAttendanceSchema.safeParse({
        workerId: '64b8a1c9f000000000000001',
        date: '28-11-2026',
        status: ATTENDANCE_STATUS.PRESENT,
      });

      expect(result.success).toBe(false);
    });
  });
});
