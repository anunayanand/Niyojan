import mongoose, { Schema, Document } from 'mongoose';
import { IDesignation } from '../types';

export interface DesignationDocument extends Omit<IDesignation, '_id'>, Document {}

const DesignationSchema = new Schema<DesignationDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    defaultCompanyDailyRatePaise: { type: Number, required: true, min: 0 },
    defaultWorkerDailyWagePaise: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
  }
);

export const Designation = mongoose.model<DesignationDocument>('Designation', DesignationSchema);
