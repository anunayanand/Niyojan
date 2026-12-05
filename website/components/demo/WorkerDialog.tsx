'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { workerFormSchema } from '@/lib/validation';
import { useDemoStore } from '@/lib/demo-store';
import type { DemoWorker } from '@/types/worker';

type WorkerFormValues = z.infer<typeof workerFormSchema>;

interface WorkerDialogProps {
  open: boolean;
  onClose: () => void;
  editingWorker: DemoWorker | null;
}

export function WorkerDialog({ open, onClose, editingWorker }: WorkerDialogProps) {
  const { projects, addWorker, updateWorker } = useDemoStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkerFormValues>({
    resolver: zodResolver(workerFormSchema),
    defaultValues: {
      name: '',
      phone: '',
      designation: 'Mason',
      baseSalary: 24000,
      perDayWage: 800,
      companyDailyRate: 1150,
      projectId: projects[0]?.id || 'site-a',
      status: 'active',
    },
  });

  useEffect(() => {
    if (editingWorker) {
      reset({
        name: editingWorker.name,
        phone: editingWorker.phone,
        designation: editingWorker.designation,
        baseSalary: editingWorker.baseSalary,
        perDayWage: editingWorker.perDayWage,
        companyDailyRate: editingWorker.companyDailyRate,
        projectId: editingWorker.projectId,
        status: editingWorker.status,
      });
    } else {
      reset({
        name: '',
        phone: '',
        designation: 'Mason',
        baseSalary: 24000,
        perDayWage: 800,
        companyDailyRate: 1150,
        projectId: projects[0]?.id || 'site-a',
        status: 'active',
      });
    }
  }, [editingWorker, open, projects, reset]);

  const onSubmit = (values: WorkerFormValues) => {
    if (editingWorker) {
      updateWorker(editingWorker.id, values);
    } else {
      addWorker(values);
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editingWorker ? 'Edit Sample Worker' : 'Add Sample Worker'}
      description="Changes update your local browser demo state immediately."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Input
          label="Worker Name"
          placeholder="e.g. Vikram Yadav"
          error={errors.name?.message}
          {...register('name')}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Phone"
            placeholder="+91 98765 00000"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Select
            label="Designation"
            options={[
              { label: 'Mason', value: 'Mason' },
              { label: 'Helper', value: 'Helper' },
              { label: 'Supervisor', value: 'Supervisor' },
              { label: 'Electrician', value: 'Electrician' },
              { label: 'Carpenter', value: 'Carpenter' },
            ]}
            error={errors.designation?.message}
            {...register('designation')}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Base Salary (₹)"
            type="number"
            error={errors.baseSalary?.message}
            {...register('baseSalary')}
          />
          <Input
            label="Per-Day Wage (₹)"
            type="number"
            error={errors.perDayWage?.message}
            {...register('perDayWage')}
          />
          <Input
            label="Company Rate (₹)"
            type="number"
            error={errors.companyDailyRate?.message}
            {...register('companyDailyRate')}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Assigned Project"
            options={projects.map((p) => ({ label: p.name, value: p.id }))}
            error={errors.projectId?.message}
            {...register('projectId')}
          />
          <Select
            label="Status"
            options={[
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ]}
            error={errors.status?.message}
            {...register('status')}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {editingWorker ? 'Save Changes' : 'Add Worker'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
