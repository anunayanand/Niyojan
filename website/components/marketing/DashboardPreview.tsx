import React from 'react';
import { Users, CalendarCheck, IndianRupee, Clock, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export function DashboardPreview() {
  return (
    <Card className="overflow-hidden border-border bg-white p-4 sm:p-5 shadow-elevated">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <p className="text-xs font-semibold text-secondary-text">Workforce Overview</p>
          <p className="text-sm font-bold text-navy">Niyojan Admin Console</p>
        </div>
        <Badge variant="blue">Illustrative Sample Data</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-surface-bg p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-light-blue text-primary">
              <Users className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-success">Active</span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-navy sm:text-2xl tabular-nums">24</p>
          <p className="text-xs font-medium text-secondary-text">Total Workers</p>
        </div>

        <div className="rounded-xl border border-border bg-surface-bg p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF8F1] text-success">
              <CalendarCheck className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-success">91.7%</span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-navy sm:text-2xl tabular-nums">22</p>
          <p className="text-xs font-medium text-secondary-text">Present Today</p>
        </div>

        <div className="rounded-xl border border-border bg-surface-bg p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF6E7] text-warning">
              <Clock className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-warning">Due</span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-navy sm:text-2xl tabular-nums">₹42,800</p>
          <p className="text-xs font-medium text-secondary-text">Pending Worker Wages</p>
        </div>

        <div className="rounded-xl border border-border bg-surface-bg p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-light-blue text-navy">
              <IndianRupee className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-primary">Receivable</span>
          </div>
          <p className="mt-2.5 text-xl font-bold text-navy sm:text-2xl tabular-nums">₹1,18,500</p>
          <p className="text-xs font-medium text-secondary-text">Company Outstanding</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-light-blue/60 p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-navy">Daily Attendance &amp; Wage Sync</span>
          <span className="inline-flex items-center gap-1 font-medium text-success">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Sample Snapshot
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-white p-2 border border-border">
            <p className="text-xs font-bold text-success">22 Present</p>
          </div>
          <div className="rounded-lg bg-white p-2 border border-border">
            <p className="text-xs font-bold text-warning">1 Half-Day</p>
          </div>
          <div className="rounded-lg bg-white p-2 border border-border">
            <p className="text-xs font-bold text-danger">1 Absent</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
