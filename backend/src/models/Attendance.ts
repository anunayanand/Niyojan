import mongoose, { Schema, Document } from 'mongoose';
import { IAttendance } from '../types';
import { ATTENDANCE_STATUS } from '../constants';

export interface AttendanceDocument extends Omit<IAttendance, '_id'>, Document {}

const AttendanceSchema = new Schema<AttendanceDocument>(
  {
    workerId: {
      type: Schema.Types.ObjectId as any,
      ref: 'Worker',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(ATTENDANCE_STATUS),
    },
    attendanceFraction: { type: Number, required: true, min: 0, max: 1 },
    companyRateSnapshotPaise: { type: Number, required: true, min: 0 },
    workerWageSnapshotPaise: { type: Number, required: true, min: 0 },
    companyAmountPaise: { type: Number, required: true, min: 0 },
    workerWagePaise: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId as any, ref: 'Admin', required: true },
    updatedBy: { type: Schema.Types.ObjectId as any, ref: 'Admin' },
    correctionReason: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

// One attendance record per worker per date
AttendanceSchema.index({ workerId: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model<AttendanceDocument>('Attendance', AttendanceSchema);
