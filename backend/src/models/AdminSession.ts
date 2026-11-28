import mongoose, { Schema, Document } from 'mongoose';
import { IAdminSession } from '../types';

export interface AdminSessionDocument extends Omit<IAdminSession, '_id'>, Document {}

const AdminSessionSchema = new Schema<AdminSessionDocument>(
  {
    adminId: { type: String, required: true, index: true },
    refreshTokenHash: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    revokedAt: { type: Date },
    deviceInfo: { type: String },
    lastUsedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const AdminSession = mongoose.model<AdminSessionDocument>('AdminSession', AdminSessionSchema);
