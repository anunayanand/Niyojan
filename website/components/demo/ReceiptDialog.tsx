'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { receiptFormSchema } from '@/lib/validation';
import { useDemoStore } from '@/lib/demo-store';
import { calculateCompanyBillingSummary } from '@/lib/calculations';
import { formatINR } from '@/lib/formatters';

type ReceiptFormValues = z.infer<typeof receiptFormSchema>;

interface ReceiptDialogProps {
  open: boolean;
  onClose: () => void;
  defaultBillingId?: string;
}

export function ReceiptDialog({ open, onClose, defaultBillingId }: ReceiptDialogProps) {
  const { billings, receipts, addCompanyReceipt } = useDemoStore();
  const [limitError, setLimitError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReceiptFormValues>({
    resolver: zodResolver(receiptFormSchema),
    defaultValues: {
      billingId: defaultBillingId || billings[0]?.id || '',
      amount: 5000,
      method: 'Bank Transfer',
      reference: '',
      notes: '',
    },
  });

  useEffect(() => {
    setLimitError('');
    reset({
      billingId: defaultBillingId || billings[0]?.id || '',
      amount: 5000,
      method: 'Bank Transfer',
      reference: '',
      notes: '',
    });
  }, [open, defaultBillingId, billings, reset]);

  const selectedBillingId = watch('billingId');
  const selectedBilling = billings.find((b) => b.id === selectedBillingId);
  const summary = selectedBilling
    ? calculateCompanyBillingSummary(selectedBilling, receipts)
    : null;

  const onSubmit = (values: ReceiptFormValues) => {
    setLimitError('');
    if (summary && values.amount > summary.outstanding) {
      setLimitError(
        `Receipt (${formatINR(values.amount)}) exceeds outstanding balance (${formatINR(
          summary.outstanding
        )}).`
      );
      return;
    }

    addCompanyReceipt({
      billingId: values.billingId,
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
      title="Record Sample Company Receipt"
      description="Updates client billing outstanding balance in this demo session."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Select
          label="Company Billing Invoice"
          options={billings.map((b) => ({
            label: `${b.billingNumber} — ${b.companyName}`,
            value: b.id,
          }))}
          error={errors.billingId?.message}
          {...register('billingId')}
        />

        {summary ? (
          <div className="rounded-xl border border-border bg-light-blue/60 px-3.5 py-2.5 text-xs text-navy">
            Outstanding Balance: <strong>{formatINR(summary.outstanding)}</strong>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Amount Received (₹)"
            type="number"
            error={errors.amount?.message}
            {...register('amount')}
          />
          <Select
            label="Method"
            options={[
              { label: 'Bank Transfer', value: 'Bank Transfer' },
              { label: 'UPI', value: 'UPI' },
              { label: 'Cash', value: 'Cash' },
            ]}
            error={errors.method?.message}
            {...register('method')}
          />
        </div>

        {limitError ? (
          <div className="rounded-xl border border-danger/30 bg-[#FDECEC] p-3 text-xs font-medium text-danger">
            {limitError}
          </div>
        ) : null}

        <Input label="Reference (Optional)" placeholder="e.g. NEFT-91021" {...register('reference')} />
        <Input label="Notes (Optional)" placeholder="e.g. Installment received" {...register('notes')} />

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Receipt</Button>
        </div>
      </form>
    </Dialog>
  );
}
