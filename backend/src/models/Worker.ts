import mongoose, { Schema, Document } from 'mongoose';
import { IWorker } from '../types';

export interface WorkerDocument extends Omit<IWorker, '_id'>, Document {}

const WorkerSchema = new Schema<WorkerDocument>(
  {
    workerCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, index: true },
    designationId: {
      type: Schema.Types.ObjectId as any,
      ref: 'Designation',
      required: true,
      index: true,
    },
    joiningDate: { type: Date, required: true, default: Date.now },
    companyDailyRatePaise: { type: Number, required: true, min: 0 },
    workerDailyWagePaise: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
  }
);

WorkerSchema.index({ name: 'text', phone: 'text', workerCode: 'text' });

export const Worker = mongoose.model<WorkerDocument>('Worker', WorkerSchema);
