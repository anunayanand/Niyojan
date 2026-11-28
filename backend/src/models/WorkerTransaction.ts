import mongoose, { Schema, Document } from 'mongoose';
import { IWorkerTransaction } from '../types';
import { WORKER_TRANSACTION_TYPES, PAYMENT_METHODS } from '../constants';

export interface WorkerTransactionDocument extends Omit<IWorkerTransaction, '_id'>, Document {}

const WorkerTransactionSchema = new Schema<WorkerTransactionDocument>(
  {
    workerId: {
      type: Schema.Types.ObjectId as any,
      ref: 'Worker',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: Object.values(WORKER_TRANSACTION_TYPES),
      index: true,
    },
    amountPaise: { type: Number, required: true, min: 1 },
    paymentDate: { type: Date, required: true, default: Date.now, index: true },
    paymentMethod: {
      type: String,
      required: true,
      enum: Object.values(PAYMENT_METHODS),
    },
    transactionReference: { type: String, trim: true },
    relatedTransactionId: {
      type: Schema.Types.ObjectId as any,
      ref: 'WorkerTransaction',
    },
    reversalReason: { type: String, trim: true },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId as any, ref: 'Admin', required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

WorkerTransactionSchema.index({ workerId: 1, paymentDate: -1 });

export const WorkerTransaction = mongoose.model<WorkerTransactionDocument>(
  'WorkerTransaction',
  WorkerTransactionSchema
);
