'use client';

import React from 'react';
import { ArrowLeft, Pencil, Phone, IndianRupee } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useDemoStore } from '@/lib/demo-store';
import { calculateWorkerSummary } from '@/lib/calculations';
import { formatINR, formatDateDisplay } from '@/lib/formatters';
import type { DemoWorker } from '@/types/worker';

interface WorkerProfileProps {
  worker: DemoWorker;
  onBack: () => void;
  onEdit: (worker: DemoWorker) => void;
  onPay: (workerId: string) => void;
}

export function WorkerProfile({ worker, onBack, onEdit, onPay }: WorkerProfileProps) {
  const { attendance, transactions, projects } = useDemoStore();
  const summary = calculateWorkerSummary(worker, attendance, transactions);
  const project = projects.find((p) => p.id === worker.projectId);
  const workerTx = transactions.filter((t) => t.workerId === worker.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          Back to Workers
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => onEdit(worker)}>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button size="sm" onClick={() => onPay(worker.id)}>
            <IndianRupee className="h-3.5 w-3.5" />
            Pay / Advance
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-xl font-bold text-navy">{worker.name}</h3>
              <Badge variant={worker.status === 'active' ? 'success' : 'neutral'}>
                {worker.status === 'active' ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-secondary-text">
              {worker.code} • {worker.designation} • {project?.name || 'Unassigned'}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <Phone className="h-3.5 w-3.5" />
              {worker.phone}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-bg px-4 py-2.5 text-right">
            <p className="text-[11px] text-secondary-text">Per-Day Wage / Company Rate</p>
            <p className="text-sm font-bold text-navy">
              {formatINR(worker.perDayWage)} / {formatINR(worker.companyDailyRate)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface-bg p-3">
            <p className="text-[11px] text-secondary-text">Total Earnings</p>
            <p className="mt-1 text-base font-bold text-navy tabular-nums">
              {formatINR(summary.totalEarnings)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-bg p-3">
            <p className="text-[11px] text-secondary-text">Payments Made</p>
            <p className="mt-1 text-base font-bold text-success tabular-nums">
              {formatINR(summary.totalPayments)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-bg p-3">
            <p className="text-[11px] text-secondary-text">Remaining Wages</p>
            <p className="mt-1 text-base font-bold text-warning tabular-nums">
              {formatINR(summary.remainingWages)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-bg p-3">
            <p className="text-[11px] text-secondary-text">Advance Balance</p>
            <p className="mt-1 text-base font-bold text-primary tabular-nums">
              {formatINR(summary.advanceBalance)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-border bg-light-blue/50 p-3 text-xs text-navy">
          Attendance Summary: <strong>{summary.presentDays} Present</strong> •{' '}
          <strong>{summary.halfDays} Half-Day</strong> •{' '}
          <strong>{summary.absentDays} Absent</strong> ({summary.payableUnits} payable units)
        </div>
      </Card>

      <Card className="p-5">
        <h4 className="text-sm font-bold text-navy">Transaction History ({workerTx.length})</h4>
        {workerTx.length === 0 ? (
          <p className="mt-3 text-xs text-secondary-text">No payments or advances recorded yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {workerTx.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-navy">
                    {tx.type === 'salary' ? 'Salary Payment' : 'Advance Given'} • {tx.method}
                  </p>
                  <p className="text-secondary-text">
                    {formatDateDisplay(tx.date)}
                    {tx.notes ? ` • ${tx.notes}` : ''}
                  </p>
                </div>
                <span className="font-bold text-navy tabular-nums">{formatINR(tx.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
