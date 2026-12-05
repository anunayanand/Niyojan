'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { expenseFormSchema } from '@/lib/validation';
import { EXPENSE_CATEGORIES } from '@/data/demo-expenses';
import { useDemoStore } from '@/lib/demo-store';
import type { DemoExpense } from '@/types/finance';

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

interface ExpenseDialogProps {
  open: boolean;
  onClose: () => void;
  editingExpense: DemoExpense | null;
}

export function ExpenseDialog({ open, onClose, editingExpense }: ExpenseDialogProps) {
  const { projects, selectedDate, addExpense, updateExpense } = useDemoStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      title: '',
      category: EXPENSE_CATEGORIES[0],
      amount: 500,
      date: selectedDate,
      projectId: projects[0]?.id || 'site-a',
      method: 'Cash',
      notes: '',
    },
  });

  useEffect(() => {
    if (editingExpense) {
      reset({
        title: editingExpense.title,
        category: editingExpense.category,
        amount: editingExpense.amount,
        date: editingExpense.date,
        projectId: editingExpense.projectId,
        method: editingExpense.method,
        notes: editingExpense.notes || '',
      });
    } else {
      reset({
        title: '',
        category: EXPENSE_CATEGORIES[0],
        amount: 500,
        date: selectedDate,
        projectId: projects[0]?.id || 'site-a',
        method: 'Cash',
        notes: '',
      });
    }
  }, [editingExpense, open, projects, selectedDate, reset]);

  const onSubmit = (values: ExpenseFormValues) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, values);
    } else {
      addExpense(values);
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editingExpense ? 'Edit Sample Expense' : 'Add Sample Expense'}
      description="Updates expense totals across the demo dashboard."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Input
          label="Expense Title"
          placeholder="e.g. Site safety helmets"
          error={errors.title?.message}
          {...register('title')}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Category"
            options={EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c }))}
            error={errors.category?.message}
            {...register('category')}
          />
          <Input
            label="Amount (₹)"
            type="number"
            error={errors.amount?.message}
            {...register('amount')}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Date"
            type="date"
            error={errors.date?.message}
            {...register('date')}
          />
          <Select
            label="Project"
            options={projects.map((p) => ({ label: p.name, value: p.id }))}
            error={errors.projectId?.message}
            {...register('projectId')}
          />
          <Select
            label="Method"
            options={[
              { label: 'Cash', value: 'Cash' },
              { label: 'UPI', value: 'UPI' },
              { label: 'Bank Transfer', value: 'Bank Transfer' },
            ]}
            error={errors.method?.message}
            {...register('method')}
          />
        </div>
        <Input label="Notes (Optional)" placeholder="Extra details..." {...register('notes')} />

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{editingExpense ? 'Save Expense' : 'Add Expense'}</Button>
        </div>
      </form>
    </Dialog>
  );
}
