'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { paymentFormSchema } from '@/lib/validation';
import { useDemoStore } from '@/lib/demo-store';
import { calculateWorkerSummary } from '@/lib/calculations';
import { formatINR } from '@/lib/formatters';

type PaymentFormValues = z.infer<typeof paymentFormSchema>;

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  defaultWorkerId?: string;
  defaultType?: 'salary' | 'advance';
}

export function PaymentDialog({
  open,
  onClose,
  defaultWorkerId,
  defaultType = 'salary',
}: PaymentDialogProps) {
  const { workers, attendance, transactions, addWorkerTransaction } = useDemoStore();
  const [balanceWarning, setBalanceWarning] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      workerId: defaultWorkerId || workers[0]?.id || '',
      type: defaultType,
      amount: 500,
      method: 'UPI',
      reference: '',
      notes: '',
    },
  });

  useEffect(() => {
    setBalanceWarning('');
    reset({
      workerId: defaultWorkerId || workers[0]?.id || '',
      type: defaultType,
      amount: 500,
      method: 'UPI',
      reference: '',
      notes: '',
    });
  }, [open, defaultWorkerId, defaultType, workers, reset]);

  const selectedWorkerId = watch('workerId');
  const selectedType = watch('type');
  const selectedWorker = workers.find((w) => w.id === selectedWorkerId);
  const summary = selectedWorker
    ? calculateWorkerSummary(selectedWorker, attendance, transactions)
    : null;

  const onSubmit = (values: PaymentFormValues) => {
    setBalanceWarning('');
    if (
      values.type === 'salary' &&
      summary &&
      values.amount > summary.remainingWages
    ) {
      setBalanceWarning(
        `Salary payment (${formatINR(values.amount)}) exceeds remaining earned wages (${formatINR(
          summary.remainingWages
        )}). Switch Type to "Advance" if paying ahead of earned wages.`
      );
      return;
    }

    addWorkerTransaction({
      workerId: values.workerId,
      type: values.type,
      amount: values.amount,
      method: values.method,
      reference: values.reference,
      notes: values.notes,
    });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record Sample Payment / Advance"
      description="Updates worker ledger and dashboard totals in this browser session."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Select
          label="Select Worker"
          options={workers.map((w) => ({ label: `${w.name} (${w.designation})`, value: w.id }))}
          error={errors.workerId?.message}
          {...register('workerId')}
        />

        {summary ? (
          <div className="rounded-xl border border-border bg-light-blue/60 px-3.5 py-2.5 text-xs text-navy">
            Remaining Wages: <strong>{formatINR(summary.remainingWages)}</strong> • Advance Balance:{' '}
            <strong>{formatINR(summary.advanceBalance)}</strong>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Transaction Type"
            options={[
              { label: 'Salary Payment', value: 'salary' },
              { label: 'Advance', value: 'advance' },
            ]}
            error={errors.type?.message}
            {...register('type')}
          />
          <Input
            label="Amount (₹)"
            type="number"
            error={errors.amount?.message}
            {...register('amount')}
          />
        </div>

        {balanceWarning ? (
          <div className="rounded-xl border border-danger/30 bg-[#FDECEC] p-3 text-xs font-medium text-danger">
            {balanceWarning}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Payment Method"
            options={[
              { label: 'UPI', value: 'UPI' },
              { label: 'Bank Transfer', value: 'Bank Transfer' },
              { label: 'Cash', value: 'Cash' },
            ]}
            error={errors.method?.message}
            {...register('method')}
          />
          <Input
            label="Reference (Optional)"
            placeholder="e.g. UPI-99102"
            {...register('reference')}
          />
        </div>

        <Input
          label="Notes (Optional)"
          placeholder={selectedType === 'advance' ? 'e.g. Site advance' : 'e.g. Weekly payout'}
          {...register('notes')}
        />

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Record Transaction</Button>
        </div>
      </form>
    </Dialog>
  );
}
