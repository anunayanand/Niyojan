import mongoose, { Schema, Document } from 'mongoose';
import { ICompanyPayment } from '../types';
import { PAYMENT_METHODS } from '../constants';

export interface CompanyPaymentDocument extends Omit<ICompanyPayment, '_id'>, Document {}

const CompanyPaymentSchema = new Schema<CompanyPaymentDocument>(
  {
    amountPaise: { type: Number, required: true, min: 1 },
    grossAmountPaise: { type: Number, min: 0 },
    commissionPercent: { type: Number, default: 0, min: 0, max: 100 },
    commissionAmountPaise: { type: Number, default: 0, min: 0 },
    paymentDate: { type: Date, required: true, default: Date.now, index: true },
    paymentMethod: {
      type: String,
      required: true,
      enum: Object.values(PAYMENT_METHODS),
    },
    transactionReference: { type: String, trim: true },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId as any, ref: 'Admin', required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const CompanyPayment = mongoose.model<CompanyPaymentDocument>(
  'CompanyPayment',
  CompanyPaymentSchema
);
