import mongoose, { Schema, Document } from 'mongoose';
import { IPaymentAllocation } from '../types';

export interface PaymentAllocationDocument extends Omit<IPaymentAllocation, '_id'>, Document {}

const PaymentAllocationSchema = new Schema<PaymentAllocationDocument>(
  {
    companyPaymentId: {
      type: Schema.Types.ObjectId as any,
      ref: 'CompanyPayment',
      required: true,
      index: true,
    },
    billingPeriodId: {
      type: Schema.Types.ObjectId as any,
      ref: 'BillingPeriod',
      required: true,
      index: true,
    },
    allocatedAmountPaise: { type: Number, required: true, min: 1 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const PaymentAllocation = mongoose.model<PaymentAllocationDocument>(
  'PaymentAllocation',
  PaymentAllocationSchema
);
