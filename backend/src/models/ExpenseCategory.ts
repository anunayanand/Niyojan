import mongoose, { Schema, Document } from 'mongoose';
import { IExpenseCategory } from '../types';

export interface ExpenseCategoryDocument extends Omit<IExpenseCategory, '_id'>, Document {}

const ExpenseCategorySchema = new Schema<ExpenseCategoryDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

export const ExpenseCategory = mongoose.model<ExpenseCategoryDocument>(
  'ExpenseCategory',
  ExpenseCategorySchema
);
