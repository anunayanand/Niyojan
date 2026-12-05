'use client';

import React, { useState } from 'react';
import { FileText, Printer, AlertCircle } from 'lucide-react';
import { useDemoStore } from '@/lib/demo-store';
import {
  calculateWorkerSummary,
  calculateCompanyBillingSummary,
  calculateDashboardTotals,
} from '@/lib/calculations';
import { formatINR, formatINRCompact, formatDateDisplay } from '@/lib/formatters';
import { DEMO_SAMPLE_DATES } from '@/data/demo-attendance';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Logo } from '@/components/brand/Logo';

type ReportType =
  | 'worker_salary'
  | 'attendance_register'
  | 'company_billing'
  | 'expense_report'
  | 'profit_loss'
  | 'complete_financial';

const REPORT_TYPES: { id: ReportType; title: string; subtitle: string }[] = [
  {
    id: 'worker_salary',
    title: 'Worker Salary Statement',
    subtitle: 'Individual or full-team earnings, advances, and net payable',
  },
  {
    id: 'attendance_register',
    title: 'Attendance Register',
    subtitle: 'Day-by-day attendance matrix across sample period',
  },
  {
    id: 'company_billing',
    title: 'Company Billing Statement',
    subtitle: 'Client invoices, receipts collected, and outstanding dues',
  },
  {
    id: 'expense_report',
    title: 'Expense Report',
    subtitle: 'Site materials, fuel, transport, and operational spend',
  },
  {
    id: 'profit_loss',
    title: 'Profit & Loss Statement',
    subtitle: 'Client billing vs labour wages and site expenses',
  },
  {
    id: 'complete_financial',
    title: 'Complete Financial Summary',
    subtitle: 'Executive overview of all projects, cash flow, and liabilities',
  },
];

export function ReportPreview() {
  const { workers, projects, attendance, transactions, billings, receipts, expenses, selectedDate } =
    useDemoStore();

  const [reportType, setReportType] = useState<ReportType>('worker_salary');
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('all');

  const totals = calculateDashboardTotals({
    workers,
    attendance,
    transactions,
    billings,
    receipts,
    expenses,
    activeDate: selectedDate,
  });

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const filteredWorkers =
    selectedWorkerId === 'all' ? workers : workers.filter((w) => w.id === selectedWorkerId);

  const activeReportMeta = REPORT_TYPES.find((r) => r.id === reportType)!;
  const periodLabel = `${formatDateDisplay(DEMO_SAMPLE_DATES[0])} – ${formatDateDisplay(
    DEMO_SAMPLE_DATES[DEMO_SAMPLE_DATES.length - 1]
  )}`;

  const totalCost = totals.totalWagesEarned + totals.totalExpenses;
  const netProfit = totals.totalBilled - totalCost;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <Card className="p-4 sm:p-5 print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <Select
              label="Report Type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              options={REPORT_TYPES.map((r) => ({ value: r.id, label: r.title }))}
            />

            {reportType === 'worker_salary' ? (
              <Select
                label="Worker Scope"
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                options={[
                  { value: 'all', label: 'All Workers (Team Statement)' },
                  ...workers.map((w) => ({ value: w.id, label: `${w.name} (${w.code})` })),
                ]}
              />
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#172033]">
                  Reporting Period
                </label>
                <div className="flex h-10 items-center rounded-xl border border-[#E8EDF5] bg-[#F7F9FD] px-3 text-sm text-[#172033]">
                  {periodLabel}
                </div>
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={() => window.print()}
            className="shrink-0"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E8EDF5] bg-[#F2F7FF] px-3.5 py-2.5 text-xs text-[#173B70]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#2563EB]" />
          <span>
            <strong>Sample Report:</strong> Generated live in your browser from the current demo
            state. Add a payment, expense, or attendance mark and watch this report update.
          </span>
        </div>
      </Card>

      {/* Printable Report Sheet */}
      <Card className="overflow-hidden border-[#E8EDF5] bg-white p-5 sm:p-8 print:border-0 print:shadow-none">
        {/* Report Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8EDF5] pb-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-3">
              <Logo variant="icon" size="sm" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Niyojan Financial Report
                </div>
                <h2 className="text-xl font-bold text-[#172033]">{activeReportMeta.title}</h2>
              </div>
            </div>
            <p className="mt-2 text-xs text-[#7B8496]">{activeReportMeta.subtitle}</p>
          </div>

          <div className="text-left sm:text-right">
            <Badge variant="blue">Sample Report</Badge>
            <div className="mt-2 text-xs text-[#7B8496]">
              Period: <span className="font-medium text-[#172033]">{periodLabel}</span>
            </div>
            <div className="mt-0.5 text-xs text-[#7B8496]">
              Currency: <span className="font-medium text-[#172033]">INR (₹)</span>
            </div>
          </div>
        </div>

        {/* Report Body */}
        <div className="mt-6">
          {reportType === 'worker_salary' && (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8EDF5] bg-[#F7F9FD] text-xs font-semibold uppercase text-[#7B8496]">
                      <th className="px-3 py-2.5">Worker</th>
                      <th className="px-3 py-2.5 text-right">Payable Days</th>
                      <th className="px-3 py-2.5 text-right">Earned</th>
                      <th className="px-3 py-2.5 text-right">Salary Paid</th>
                      <th className="px-3 py-2.5 text-right">Advances</th>
                      <th className="px-3 py-2.5 text-right">Net Payable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDF5]">
                    {filteredWorkers.map((w) => {
                      const s = calculateWorkerSummary(w, attendance, transactions);
                      return (
                        <tr key={w.id}>
                          <td className="px-3 py-3">
                            <div className="font-semibold text-[#172033]">{w.name}</div>
                            <div className="text-xs text-[#7B8496]">
                              {w.code} · {w.designation} · {formatINRCompact(w.perDayWage)}/day
                            </div>
                          </td>
                          <td className="px-3 py-3 text-right text-[#172033]">{s.payableUnits}</td>
                          <td className="px-3 py-3 text-right font-medium text-[#172033]">
                            {formatINR(s.totalEarnings)}
                          </td>
                          <td className="px-3 py-3 text-right text-[#16A36A]">
                            {formatINR(s.salaryPaid)}
                          </td>
                          <td className="px-3 py-3 text-right text-[#E99A27]">
                            {formatINR(s.advancesTaken)}
                          </td>
                          <td className="px-3 py-3 text-right font-bold text-[#173B70]">
                            {formatINR(s.remainingWages)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {reportType === 'attendance_register' && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8EDF5] bg-[#F7F9FD] text-xs font-semibold uppercase text-[#7B8496]">
                    <th className="px-3 py-2.5">Worker</th>
                    {DEMO_SAMPLE_DATES.map((d) => (
                      <th key={d} className="px-2 py-2.5 text-center">
                        {d.slice(8)} Dec
                      </th>
                    ))}
                    <th className="px-3 py-2.5 text-right">Units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF5]">
                  {workers.map((w) => {
                    const summary = calculateWorkerSummary(w, attendance, transactions);
                    return (
                      <tr key={w.id}>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-[#172033]">{w.name}</div>
                          <div className="text-xs text-[#7B8496]">{w.code}</div>
                        </td>
                        {DEMO_SAMPLE_DATES.map((d) => {
                          const st = attendance.find(
                            (a) => a.workerId === w.id && a.date === d
                          )?.status;
                          const label =
                            st === 'present'
                              ? 'P'
                              : st === 'half_day'
                                ? 'H'
                                : st === 'absent'
                                  ? 'A'
                                  : st === 'weekly_off'
                                    ? 'WO'
                                    : '-';
                          const cls =
                            st === 'present'
                              ? 'bg-[#16A36A]/10 text-[#16A36A]'
                              : st === 'half_day'
                                ? 'bg-[#E99A27]/15 text-[#E99A27]'
                                : st === 'absent'
                                  ? 'bg-[#DC5252]/10 text-[#DC5252]'
                                  : 'bg-[#F7F9FD] text-[#7B8496]';
                          return (
                            <td key={d} className="px-2 py-3 text-center">
                              <span
                                className={`inline-flex h-7 w-8 items-center justify-center rounded-md text-xs font-semibold ${cls}`}
                              >
                                {label}
                              </span>
                            </td>
                          );
                        })}
                        <td className="px-3 py-3 text-right font-semibold text-[#173B70]">
                          {summary.payableUnits}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {reportType === 'company_billing' && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8EDF5] bg-[#F7F9FD] text-xs font-semibold uppercase text-[#7B8496]">
                    <th className="px-3 py-2.5">Invoice #</th>
                    <th className="px-3 py-2.5">Client / Project</th>
                    <th className="px-3 py-2.5 text-right">Billed</th>
                    <th className="px-3 py-2.5 text-right">Received</th>
                    <th className="px-3 py-2.5 text-right">Outstanding</th>
                    <th className="px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF5]">
                  {billings.map((b) => {
                    const s = calculateCompanyBillingSummary(b, receipts);
                    const project = projectMap.get(b.projectId);
                    return (
                      <tr key={b.id}>
                        <td className="px-3 py-3 font-medium text-[#172033]">
                          {b.billingNumber}
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-medium text-[#172033]">{b.companyName}</div>
                          <div className="text-xs text-[#7B8496]">{project?.name}</div>
                        </td>
                        <td className="px-3 py-3 text-right">{formatINR(b.billingAmount)}</td>
                        <td className="px-3 py-3 text-right text-[#16A36A]">
                          {formatINR(s.received)}
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-[#DC5252]">
                          {formatINR(s.outstanding)}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <Badge
                            variant={
                              s.status === 'paid'
                                ? 'success'
                                : s.status === 'partial'
                                  ? 'warning'
                                  : 'danger'
                            }
                          >
                            {s.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {reportType === 'expense_report' && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8EDF5] bg-[#F7F9FD] text-xs font-semibold uppercase text-[#7B8496]">
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Title & Project</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Method</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF5]">
                  {expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className="px-3 py-3 text-xs text-[#7B8496]">
                        {formatDateDisplay(exp.date)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-[#172033]">{exp.title}</div>
                        <div className="text-xs text-[#7B8496]">
                          {projectMap.get(exp.projectId)?.name}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <Badge variant="neutral">{exp.category}</Badge>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#7B8496]">{exp.method}</td>
                      <td className="px-3 py-3 text-right font-semibold text-[#172033]">
                        {formatINR(exp.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(reportType === 'profit_loss' || reportType === 'complete_financial') && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E8EDF5] bg-[#F7F9FD] p-4 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#7B8496]">
                  Revenue & Collections
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#7B8496]">Total Client Billing</span>
                  <span className="font-semibold text-[#172033]">
                    {formatINR(totals.totalBilled)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#7B8496]">Receipts Collected</span>
                  <span className="font-semibold text-[#16A36A]">
                    {formatINR(totals.totalCompanyReceipts)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E8EDF5] pt-2 text-sm">
                  <span className="font-medium text-[#172033]">Client Outstanding</span>
                  <span className="font-bold text-[#DC5252]">
                    {formatINR(totals.companyOutstanding)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#E8EDF5] bg-[#F7F9FD] p-4 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#7B8496]">
                  Costs & Operating Margin
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#7B8496]">Labour Wages Earned</span>
                  <span className="font-semibold text-[#172033]">
                    {formatINR(totals.totalWagesEarned)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#7B8496]">Site & Material Expenses</span>
                  <span className="font-semibold text-[#172033]">
                    {formatINR(totals.totalExpenses)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E8EDF5] pt-2 text-sm">
                  <span className="font-semibold text-[#173B70]">Projected Net Margin</span>
                  <span
                    className={`font-bold ${netProfit >= 0 ? 'text-[#16A36A]' : 'text-[#DC5252]'}`}
                  >
                    {formatINR(netProfit)}
                  </span>
                </div>
              </div>

              {reportType === 'complete_financial' && (
                <div className="sm:col-span-2 rounded-xl border border-[#E8EDF5] bg-[#F2F7FF] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173B70]">
                    <FileText className="h-4 w-4 text-[#2563EB]" />
                    <span>Workforce Liability Snapshot</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
                    <div>
                      <div className="text-xs text-[#7B8496]">Active Workers</div>
                      <div className="font-bold text-[#172033]">{totals.totalWorkers}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#7B8496]">Pending Worker Wages</div>
                      <div className="font-bold text-[#173B70]">
                        {formatINR(totals.pendingWorkerWages)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#7B8496]">Advance Balance</div>
                      <div className="font-bold text-[#E99A27]">
                        {formatINR(totals.totalAdvanceBalance)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
