import mongoose, { Schema, Document } from 'mongoose';
import { IExpense } from '../types';
import { PAYMENT_METHODS } from '../constants';

export interface ExpenseDocument extends Omit<IExpense, '_id'>, Document {}

const ExpenseSchema = new Schema<ExpenseDocument>(
  {
    title: { type: String, required: true, trim: true, index: true },
    categoryId: {
      type: Schema.Types.ObjectId as any,
      ref: 'ExpenseCategory',
      required: true,
      index: true,
    },
    amountPaise: { type: Number, required: true, min: 1 },
    expenseDate: { type: Date, required: true, default: Date.now, index: true },
    paymentMethod: {
      type: String,
      required: true,
      enum: Object.values(PAYMENT_METHODS),
    },
    description: { type: String, trim: true },
    receiptUrl: { type: String, trim: true },
    isPaid: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
  }
);

export const Expense = mongoose.model<ExpenseDocument>('Expense', ExpenseSchema);
