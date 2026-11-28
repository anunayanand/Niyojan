import mongoose, { Schema, Document } from 'mongoose';
import { IBillingPeriod } from '../types';
import { BILLING_STATUSES } from '../constants';

export interface BillingPeriodDocument extends Omit<IBillingPeriod, '_id'>, Document {}

const BillingItemSchema = new Schema(
  {
    workerId: { type: Schema.Types.ObjectId, ref: 'Worker', required: true },
    workerName: { type: String, required: true },
    workerCode: { type: String, required: true },
    designationName: { type: String, required: true },
    presentDays: { type: Number, required: true, default: 0 },
    halfDays: { type: Number, required: true, default: 0 },
    absentDays: { type: Number, required: true, default: 0 },
    effectiveDays: { type: Number, required: true, default: 0 },
    companyDailyRatePaise: { type: Number, required: true, min: 0 },
    totalAmountPaise: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const BillingPeriodSchema = new Schema<BillingPeriodDocument>(
  {
    periodStart: { type: String, required: true, index: true }, // YYYY-MM-DD
    periodEnd: { type: String, required: true, index: true }, // YYYY-MM-DD
    billingNumber: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      required: true,
      enum: Object.values(BILLING_STATUSES),
      default: BILLING_STATUSES.DRAFT,
      index: true,
    },
    totalAmountPaise: { type: Number, required: true, min: 0, default: 0 },
    totalReceivedPaise: { type: Number, required: true, min: 0, default: 0 },
    outstandingPaise: { type: Number, required: true, min: 0, default: 0 },
    items: [BillingItemSchema],
    finalizedAt: { type: Date },
    notes: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

export const BillingPeriod = mongoose.model<BillingPeriodDocument>(
  'BillingPeriod',
  BillingPeriodSchema
);
