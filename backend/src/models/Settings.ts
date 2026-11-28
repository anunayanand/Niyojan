import mongoose, { Schema, Document } from 'mongoose';
import { ISettings } from '../types';

export interface SettingsDocument extends Omit<ISettings, '_id'>, Document {}

const SettingsSchema = new Schema<SettingsDocument>(
  {
    companyName: { type: String, required: true, default: 'My Company' },
    billingCycleDays: { type: Number, default: 15 },
    defaultGracePeriod: { type: Number, default: 7 },
  },
  {
    timestamps: true,
  }
);

export const Settings = mongoose.model<SettingsDocument>('Settings', SettingsSchema);
