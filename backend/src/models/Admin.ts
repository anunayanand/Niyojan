import mongoose, { Schema, Document } from 'mongoose';
import { IAdmin } from '../types';

export interface AdminDocument extends Omit<IAdmin, '_id'>, Document {}

const AdminSchema = new Schema<AdminDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    clerkUserId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    pinHash: { type: String },
    role: { type: String, default: 'admin', enum: ['admin'] },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    passwordChangedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

export const Admin = mongoose.model<AdminDocument>('Admin', AdminSchema);
