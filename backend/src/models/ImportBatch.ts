import mongoose, { Schema, Document } from 'mongoose';
import { IImportBatch } from '../types';

export interface ImportBatchDocument extends Omit<IImportBatch, '_id' | 'rowErrors'>, Document {
  rowErrors: Array<{ row?: number; sheet?: string; field?: string; message: string }>;
}

const ImportBatchSchema = new Schema<ImportBatchDocument>(
  {
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    totalRows: { type: Number, default: 0 },
    importedRows: { type: Number, default: 0 },
    failedRows: { type: Number, default: 0 },
    rowErrors: [
      {
        row: { type: Number },
        sheet: { type: String },
        field: { type: String },
        message: { type: String },
      },
    ],
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const ImportBatch = mongoose.model<ImportBatchDocument>(
  'ImportBatch',
  ImportBatchSchema
);
