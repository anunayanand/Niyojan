import mongoose, { Schema, Document } from 'mongoose';
import { IPasswordResetToken } from '../types';

export interface PasswordResetTokenDocument extends Omit<IPasswordResetToken, '_id'>, Document {}

const PasswordResetTokenSchema = new Schema<PasswordResetTokenDocument>(
  {
    adminId: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    usedAt: { type: Date },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const PasswordResetToken = mongoose.model<PasswordResetTokenDocument>('PasswordResetToken', PasswordResetTokenSchema);
